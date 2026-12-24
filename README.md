# Sign Language Recognition

A real-time, vision-based sign language recognition system that uses hand, face, and body landmarks to identify isolated ASL signs through deep learning.

**Live Demo:** https://sign-recognition-ycvr.onrender.com/

## Overview

This project recognizes 250 isolated American Sign Language (ASL) signs from live webcam input. It combines MediaPipe landmark extraction with a PyTorch-based Bidirectional GRU and Attention model to classify sign sequences.

The system captures gestures in the browser, extracts landmark features, and sends completed sequences to a backend for prediction.

## Tech Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS |
| Landmark Extraction | MediaPipe Tasks Vision |
| Backend | Python, FastAPI, WebSockets |
| Deep Learning | PyTorch, BiGRU, Attention |
| Data Processing | NumPy |
| Deployment | Render |

## Model Architecture

The recognition model uses a **Bidirectional GRU with Attention**.

- Input: 916 engineered features per frame.
- Architecture: 2-layer Bidirectional GRU.
- Hidden dimensions: 256 per direction.
- Attention mechanism: Learns to emphasize informative frames.
- Output: 250 sign classes.

The model processes variable-length gesture sequences, with a maximum sequence length of 136 frames.

## Dataset

Trained using the [Google - Isolated Sign Language Recognition dataset](https://www.kaggle.com/competitions/asl-signs).

- 94,477 sign sequences.
- 250 unique sign classes.
- 21 participants.
- Participant-based training, validation, and testing splits.

## Feature Engineering

Each frame initially contains 143 landmarks:

- 68 facial landmarks.
- 33 pose landmarks.
- 21 left-hand landmarks.
- 21 right-hand landmarks.

The preprocessing pipeline expands the original 429 coordinate values into 687 engineered coordinates, incorporating:

- Original landmark coordinates.
- Wrist-relative hand coordinates.
- Body-relative wrist positions.
- Temporal hand displacement.

An additional 229 validity masks are appended, producing **916 input features per frame**.

## Model Performance

| Metric | Result |
|---|---:|
| Test Top-1 Accuracy | 40.02% |
| Test Top-5 Accuracy | 66.92% |
| Number of Classes | 250 |
| Model Parameters | 3.25M |

*Results are from the held-out test split. Performance is experimental and may vary with camera conditions, signing style, and gesture execution.*

## System Workflow

1. Access webcam through the browser.
2. Extract face, pose, and hand landmarks using MediaPipe.
3. Detect gesture movement and segment completed gestures.
4. Send landmark sequences to the FastAPI backend through WebSockets.
5. Apply feature engineering and normalization.
6. Run BiGRU Attention inference using PyTorch.
7. Return the predicted sign and confidence score.

## Running Locally

### Backend

```bash
cd backend

pip install -r requirements.txt

uv run uvicorn app.main:app --reload
```

Backend runs at `http://localhost:8000`.

### Frontend

```bash
cd frontend

npm install

npm run dev
```

Open the local development URL provided by Vite.

## Current Scope

- Recognition of isolated ASL signs.
- Real-time webcam-based landmark extraction.
- Motion-based gesture segmentation.
- Variable-length sequence processing.
- Backend inference through WebSockets.

**Note:** This is an isolated sign recognition system, not a continuous sign language translation system. It does not currently interpret full sentences or provide grammatical translation.

## Future Improvements

- Improve recognition accuracy and generalization.
- Refine gesture segmentation.
- Improve robustness across different signers and environments.
- Explore continuous sign language recognition.

---

**Developed by Punjan Pandey**
