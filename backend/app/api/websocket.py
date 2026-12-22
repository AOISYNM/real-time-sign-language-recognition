
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.inference.predict import predict_sign

router = APIRouter()

MAX_RECEIVED_FRAMES = 1000


@router.websocket("/ws/predict")
async def predict_websocket(websocket: WebSocket):

    await websocket.accept()

    model = websocket.app.state.model
    feature_mean = websocket.app.state.feature_mean
    feature_std = websocket.app.state.feature_std
    index_to_sign = websocket.app.state.index_to_sign

    try:

        while True:

            data = await websocket.receive_json()

            if not isinstance(data, dict):
                await websocket.send_json({
                    "error": "Invalid request format."
                })
                continue

            features = data.get("features")
            masks = data.get("masks")

            if features is None or masks is None:
                await websocket.send_json({
                    "error": "Features and masks are required."
                })
                continue

            try:

                if len(features) == 0:
                    raise ValueError("Empty sequence received.")

                if len(features) > MAX_RECEIVED_FRAMES:
                    raise ValueError("Sequence exceeds frame limit.")

                if len(features) != len(masks):
                    raise ValueError(
                        "Features and masks must have equal frame counts."
                    )

                result = predict_sign(
                    features=features,
                    masks=masks,
                    model=model,
                    feature_mean=feature_mean,
                    feature_std=feature_std,
                    index_to_sign=index_to_sign
                )

                await websocket.send_json(result)

            except (ValueError, TypeError, IndexError) as error:

                await websocket.send_json({
                    "error": str(error)
                })

    except WebSocketDisconnect:

        print("Client disconnected.")
