
import numpy as np

# ==========================================
# MODEL 2 CONFIGURATION
# ==========================================

FACE = slice(0, 68)
POSE = slice(68, 101)
LEFT_HAND = slice(101, 122)
RIGHT_HAND = slice(122, 143)

ORIGINAL_DIM = 429
MODEL2_COORD_DIM = 687
MODEL2_MASK_DIM = 229
MODEL2_INPUT_DIM = 916


# ==========================================
# FEATURE TRANSFORMATION
# ==========================================

def transform_features(features, masks):

    # Convert only the current sequence to float32
    coords = np.asarray(features, dtype=np.float32).reshape(-1, 143, 3)
    masks = np.asarray(masks, dtype=bool)

    T = coords.shape[0]

    # Allocate final arrays once
    output = np.zeros((T, MODEL2_COORD_DIM), dtype=np.float32)
    output_masks = np.zeros((T, MODEL2_MASK_DIM), dtype=np.uint8)

    # ======================================
    # 1. ORIGINAL COORDINATES
    # ======================================

    original = output[:, :429].reshape(T, 143, 3)

    np.copyto(original, coords, where=masks[:, :, None])

    output_masks[:, :143] = masks

    # ======================================
    # 2. LANDMARK REFERENCES
    # ======================================

    pose = coords[:, POSE, :]
    left_hand = coords[:, LEFT_HAND, :]
    right_hand = coords[:, RIGHT_HAND, :]

    pose_mask = masks[:, POSE]
    left_mask = masks[:, LEFT_HAND]
    right_mask = masks[:, RIGHT_HAND]

    # Pose landmark 11 = left shoulder
    # Pose landmark 12 = right shoulder

    left_shoulder = pose[:, 11, :]
    right_shoulder = pose[:, 12, :]

    shoulders_valid = (
        pose_mask[:, 11] &
        pose_mask[:, 12]
    )

    # ======================================
    # 3. SHOULDER WIDTH NORMALIZATION
    # ======================================

    # X/Y only, excluding depth
    width = np.linalg.norm(
        left_shoulder[:, :2] - right_shoulder[:, :2],
        axis=1
    )

    # Ignore invalid or extremely small widths
    shoulders_valid &= (
        np.isfinite(width) &
        (width > 1e-4)
    )

    # One robust scale for the entire sequence
    scale = (
        np.median(width[shoulders_valid])
        if shoulders_valid.any()
        else 1.0
    )

    shoulder_width = max(float(scale), 1e-4)

    # Shoulder centre
    shoulder_center = (
        left_shoulder + right_shoulder
    ) * 0.5

    # ======================================
    # 4. WRIST-RELATIVE HAND COORDINATES
    # ======================================

    relative_start = 429
    relative_end = 555

    relative = output[:, relative_start:relative_end].reshape(
        T, 42, 3
    )

    relative_mask = output_masks[
        :, 143:185
    ]

    # Left hand relative to left wrist
    np.subtract(
        left_hand,
        left_hand[:, 0:1, :],
        out=relative[:, :21, :]
    )

    left_relative_valid = (
        left_mask & left_mask[:, 0:1]
    )

    # Right hand relative to right wrist
    np.subtract(
        right_hand,
        right_hand[:, 0:1, :],
        out=relative[:, 21:, :]
    )

    right_relative_valid = (
        right_mask & right_mask[:, 0:1]
    )

    relative_mask[:] = np.concatenate(
        [left_relative_valid, right_relative_valid],
        axis=1
    )

    relative[~relative_mask.astype(bool)] = 0

    # ======================================
    # 5. BODY-RELATIVE WRIST POSITIONS
    # ======================================

    body_relative = output[:, 555:561]

    left_wrist_valid = (
        left_mask[:, 0] & shoulders_valid
    )

    right_wrist_valid = (
        right_mask[:, 0] & shoulders_valid
    )

    body_relative_mask = output_masks[:, 185:187]

    # Left wrist
    np.subtract(
        left_hand[:, 0, :],
        shoulder_center,
        out=body_relative[:, :3]
    )

    body_relative[:, :3] /= shoulder_width

    # Right wrist
    np.subtract(
        right_hand[:, 0, :],
        shoulder_center,
        out=body_relative[:, 3:]
    )

    body_relative[:, 3:] /= shoulder_width

    body_relative_mask[:, 0] = left_wrist_valid
    body_relative_mask[:, 1] = right_wrist_valid

    body_relative[~np.repeat(
        body_relative_mask.astype(bool), 3, axis=1
    )] = 0

    # ======================================
    # 6. TEMPORAL HAND MOVEMENT
    # ======================================

    velocity = output[:, 561:687].reshape(T, 42, 3)
    velocity_mask = output_masks[:, 187:229]

    if T > 1:

        # Frame-to-frame displacement
        np.subtract(
            np.concatenate([left_hand[1:], right_hand[1:]], axis=1),
            np.concatenate([left_hand[:-1], right_hand[:-1]], axis=1),
            out=velocity[1:]
        )

        current_mask = np.concatenate(
            [left_mask[1:], right_mask[1:]],
            axis=1
        )

        previous_mask = np.concatenate(
            [left_mask[:-1], right_mask[:-1]],
            axis=1
        )

        velocity_mask[1:] = (
            current_mask & previous_mask
        )

        velocity[~velocity_mask.astype(bool)] = 0

    # First frame has no previous frame
    velocity_mask[0] = 0
    velocity[0] = 0

    # ======================================
    # FINAL VALIDATION
    # ======================================

    assert output.shape == (T, 687)
    assert output_masks.shape == (T, 229)

    assert np.isfinite(output).all()

    return output, output_masks
