
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.inference.predict import predict_sign

router = APIRouter()


@router.websocket("/ws/predict")
async def predict_websocket(websocket: WebSocket):

    await websocket.accept()

    # Get the already-loaded model
    model = websocket.app.state.model
    feature_mean = websocket.app.state.feature_mean
    feature_std = websocket.app.state.feature_std
    index_to_sign = websocket.app.state.index_to_sign

    try:

        while True:

            # Receive landmark sequence from React
            data = await websocket.receive_json()

            features = data.get("features")
            masks = data.get("masks")

            if features is None or masks is None:
                await websocket.send_json({
                    "error": "Features and masks are required."
                })
                continue

            try:

                result = predict_sign(
                    features=features,
                    masks=masks,
                    model=model,
                    feature_mean=feature_mean,
                    feature_std=feature_std,
                    index_to_sign=index_to_sign
                )

                await websocket.send_json(result)

            except (ValueError, TypeError) as error:

                await websocket.send_json({
                    "error": str(error)
                })

    except WebSocketDisconnect:
        print("Client disconnected.")
