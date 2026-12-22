
import json
import numpy as np
import torch

from app.models.model import BiGRUAttention
from app.inference.preprocessing import transform_features

from app.config import (
    MODEL_PATH,
    NORMALIZATION_PATH,
    SIGN_MAPPING_PATH,
    DEVICE,
    INPUT_DIM,
    NUM_CLASSES,
    MAX_SEQUENCE_LENGTH
)


# ==========================================
# LOAD TRAINED MODEL
# ==========================================

def load_model():

    model = BiGRUAttention(
        input_dim=INPUT_DIM,
        num_classes=NUM_CLASSES
    ).to(DEVICE)

    checkpoint = torch.load(
        MODEL_PATH,
        map_location=DEVICE,
        weights_only=False
    )

    model.load_state_dict(
        checkpoint["model_state_dict"]
    )

    model.eval()

    # Load normalization statistics
    stats = np.load(NORMALIZATION_PATH)

    feature_mean = stats["mean"].astype(np.float32)
    feature_std = stats["std"].astype(np.float32)

    if feature_mean.shape != (687,):
        raise ValueError("Invalid normalization mean shape.")

    if feature_std.shape != (687,):
        raise ValueError("Invalid normalization std shape.")

    if not np.isfinite(feature_mean).all():
        raise ValueError("Invalid normalization mean values.")

    if not np.isfinite(feature_std).all():
        raise ValueError("Invalid normalization std values.")

    if np.any(feature_std <= 0):
        raise ValueError("Normalization std must be positive.")

    # Load sign mapping
    with open(SIGN_MAPPING_PATH, "r") as file:
        sign_mapping = json.load(file)

    index_to_sign = {
        int(index): sign
        for sign, index in sign_mapping.items()
    }

    if len(index_to_sign) != NUM_CLASSES:
        raise ValueError("Expected 250 sign classes.")

    print("Model loaded successfully!")
    print("Device:", DEVICE)
    print("Classes:", len(index_to_sign))

    return model, feature_mean, feature_std, index_to_sign


# ==========================================
# PREPARE INPUT SEQUENCE
# ==========================================

def prepare_input(
    features,
    masks,
    feature_mean,
    feature_std
):

    features = np.asarray(
        features,
        dtype=np.float32
    )

    masks = np.asarray(
        masks,
        dtype=bool
    )

    # Validate input dimensions
    if features.ndim != 2 or features.shape[1] != 429:
        raise ValueError(
            "Features must have shape (T, 429)."
        )

    if masks.ndim != 2 or masks.shape[1] != 143:
        raise ValueError(
            "Masks must have shape (T, 143)."
        )

    if len(features) != len(masks):
        raise ValueError(
            "Features and masks must have equal frame counts."
        )

    if len(features) == 0:
        raise ValueError("Empty sequence received.")

    if not np.isfinite(features).all():
        raise ValueError("Input features contain NaN or Inf.")

    # ======================================
    # FEATURE ENGINEERING
    # ======================================

    sequence, sequence_masks = transform_features(
        features,
        masks
    )

    # ======================================
    # FRAME SELECTION
    # Same strategy used during training
    # ======================================

    T = len(sequence)

    if T > MAX_SEQUENCE_LENGTH:

        frame_indices = np.linspace(
            0,
            T - 1,
            MAX_SEQUENCE_LENGTH
        ).astype(np.int32)

        sequence = sequence[frame_indices]
        sequence_masks = sequence_masks[frame_indices]

    length = len(sequence)

    # ======================================
    # NORMALIZATION
    # ======================================

    valid_coords = np.repeat(
        sequence_masks.astype(bool),
        3,
        axis=1
    )

    sequence = (
        sequence - feature_mean
    ) / feature_std

    # Invalid coordinates must remain zero
    sequence[~valid_coords] = 0

    # ======================================
    # APPEND VALIDITY MASKS
    # ======================================

    sequence = np.concatenate(
        [
            sequence,
            sequence_masks.astype(np.float32)
        ],
        axis=1
    )

    # ======================================
    # PAD TO 136 FRAMES
    # ======================================

    padded = np.zeros(
        (
            MAX_SEQUENCE_LENGTH,
            INPUT_DIM
        ),
        dtype=np.float32
    )

    padded[:length] = sequence

    assert padded.shape == (
        MAX_SEQUENCE_LENGTH,
        INPUT_DIM
    )

    return padded, length


# ==========================================
# PREDICT SIGN
# ==========================================

def predict_sign(
    features,
    masks,
    model,
    feature_mean,
    feature_std,
    index_to_sign
):

    # Prepare sequence
    sequence, length = prepare_input(
        features,
        masks,
        feature_mean,
        feature_std
    )

    # Convert to PyTorch tensor
    input_tensor = torch.from_numpy(
        sequence
    ).unsqueeze(0).to(DEVICE)

    lengths = torch.tensor(
        [length],
        dtype=torch.long
    )

    # ======================================
    # MODEL INFERENCE
    # ======================================

    model.eval()

    with torch.inference_mode():

        logits = model(
            input_tensor,
            lengths
        )

        probabilities = torch.softmax(
            logits,
            dim=1
        )

        confidence, predicted_index = (
            probabilities.max(dim=1)
        )

        top5_probabilities, top5_indices = (
            probabilities.topk(5, dim=1)
        )

    # ======================================
    # DECODE PREDICTIONS
    # ======================================

    predicted_index = int(
        predicted_index.item()
    )

    predicted_sign = index_to_sign[
        predicted_index
    ]

    confidence = float(
        confidence.item()
    )

    top5 = []

    for index, probability in zip(
        top5_indices[0].tolist(),
        top5_probabilities[0].tolist()
    ):

        top5.append({
            "sign": index_to_sign[int(index)],
            "confidence": float(probability)
        })

    return {
        "predicted_sign": predicted_sign,
        "class_index": predicted_index,
        "confidence": confidence,
        "top5": top5
    }
