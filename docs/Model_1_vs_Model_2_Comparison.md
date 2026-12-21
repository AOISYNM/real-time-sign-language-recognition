# Model 1 vs Model 2 — Google ASL Sign Recognition

## 1. Overview

Both models use the same Google Isolated Sign Language Recognition dataset and aim to classify **250 isolated sign classes**.

The main difference is the way the input features are represented.

- **Model 1** learns from the extracted landmark coordinates and validity masks.
- **Model 2** is designed to learn from the original features plus additional spatial and temporal features derived from those same landmarks.

Model 2 is an improvement experiment, not a completely new dataset pipeline.

## 2. Dataset and preprocessing

| Item | Model 1 | Model 2 |
|---|---|---|
| Dataset | Google Isolated Sign Language Recognition | Same dataset |
| Total sequences | 94,477 | Same 94,477 |
| Classes | 250 | Same 250 |
| Train / validation / test | 67,168 / 14,351 / 12,958 | Same split |
| Participant split | Participant-independent | Same split |
| Landmark extraction | Already completed | Reuses existing extracted landmarks |
| MediaPipe preprocessing | Completed before training | Not repeated |
| Stored feature files | Existing NPZ batches | Reuses the same NPZ batches |
| Extra dataset copy | No | No |
| Model-specific normalization | Model 1 statistics | New statistics may be calculated for transformed features |

**Important:** Model 2 does not require downloading the raw dataset again, running MediaPipe again, or saving a second copy of the extracted dataset. Its additional features are intended to be calculated in memory while batches are loaded for training.

## 3. Input features

### Model 1

Model 1 uses the existing extracted feature representation:

- 68 face landmarks
- 33 pose landmarks
- 21 left-hand landmarks
- 21 right-hand landmarks

That gives:

- 143 landmarks
- 3 coordinates per landmark (x, y, z)
- 429 coordinate values per frame
- 143 validity-mask values per frame
- **572 input values per frame** after coordinates and masks are combined

The model receives absolute landmark coordinates and validity information. It must learn spatial relationships from these values during training.

### Model 2 — planned feature improvements

Model 2 will retain the original information and add derived features:

1. **Wrist-relative hand coordinates**  
   Expresses each hand landmark relative to its wrist. This is intended to make hand shape easier to recognize even when the hand moves around the image.

2. **Body-relative hand position**  
   Expresses hand position relative to body reference landmarks, such as the shoulder centre and shoulder width. This is intended to describe where a sign is performed in relation to the signer.

3. **Pose-relative features**  
   Adds body-centred spatial information so that changes in body position are represented more consistently.

4. **Temporal movement features**  
   Adds frame-to-frame changes in landmark positions (movement/velocity information), helping the model distinguish signs with similar static shapes but different movement.

5. **Validity information**  
   Continues to use landmark masks so that missing or undetected landmarks are not treated as real zero-valued coordinates.

The exact feature dimensions and transformation details will be finalized after checking the stored feature layout and the existing normalization procedure. These features are planned; they have not yet been implemented or evaluated.

## 4. Model architecture

| Component | Model 1 | Model 2 |
|---|---|---|
| Sequence model | Bidirectional GRU | Initially the same Bidirectional GRU |
| Attention | Attention pooling | Same attention pooling initially |
| Classifier | Fully connected layers | Same classifier initially |
| Output classes | 250 | 250 |
| Trainable parameters | 2,718,971 | To be calculated after input features are finalized |

Keeping the architecture unchanged at first is deliberate. It helps isolate whether the improved feature representation itself makes recognition better. If that experiment is successful, the architecture can be investigated separately.

## 5. Model 1 baseline results

The first model has already completed training and evaluation.

| Metric | Model 1 result |
|---|---:|
| Best reported validation accuracy | 53.30% |
| Test top-1 accuracy | 34.10% |
| Test top-5 accuracy | 61.42% |
| Test loss | 3.3120 |
| Trainable parameters | 2,718,971 |

The validation and test results show that the model learned useful patterns, but performance on unseen participants remains a challenge.

These are the baseline figures that Model 2 must be compared against. They should not be presented as Model 2 results.

## 6. What Model 2 is trying to improve

The feature changes are intended to help with:

- Recognizing hand shapes independently of their position in the frame.
- Understanding hand position relative to the signer’s body.
- Capturing movement patterns across a sequence.
- Improving robustness to differences in signer position and recording conditions.
- Reducing confusion between signs whose distinction depends on spatial or movement details.

These are hypotheses to test, not guaranteed improvements. Some signs are naturally similar, and isolated-sign classification cannot use surrounding sentence context to resolve every ambiguity.

## 7. Storage and compute impact

| Resource | Expected impact for Model 2 |
|---|---|
| Raw dataset download | Not required |
| MediaPipe extraction | Not required |
| Duplicate feature dataset on Drive | Not required |
| Feature transformations | Calculated in memory during training |
| Normalization statistics | Small additional file may be saved |
| Model checkpoints | Saved separately under the Model 2 output folder |
| Training time | May increase because of extra feature calculations |
| RAM usage | Depends on the batch-loading and transformation implementation |

Model 1 files will remain untouched. Model 2 outputs will be stored separately in:

`Google_ASL_Training_Output/Model_2/`

## 8. Experiment plan

1. Reuse the existing train, validation, and test NPZ batches.
2. Verify the exact coordinate layout and normalization procedure.
3. Implement the additional features without writing a second dataset to Drive.
4. Calculate normalization statistics using training data only.
5. Train the initial Model 2 with the same BiGRU + Attention architecture.
6. Evaluate it on the same validation and test splits.
7. Compare Model 2 against Model 1 using top-1 accuracy, top-5 accuracy, loss, and participant-wise performance.

## 9. Summary

**Model 1:** Existing landmark coordinates + validity masks → BiGRU + Attention → 250 sign classes.

**Model 2:** Existing landmark coordinates + validity masks + derived spatial and temporal features → initially the same BiGRU + Attention → 250 sign classes.

The key change is the input representation, not a new dataset or a completely different training pipeline. Model 2 is still a proposed experiment until its features are implemented and its results are measured.
