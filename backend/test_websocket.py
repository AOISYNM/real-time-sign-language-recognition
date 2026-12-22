
import asyncio
import json
import websockets
import numpy as np


async def main():

    uri = "ws://127.0.0.1:8000/ws/predict"

    async with websockets.connect(uri) as websocket:

        # Temporary random input for connection testing
        features = np.random.rand(30, 429).tolist()
        masks = np.ones((30, 143), dtype=int).tolist()

        await websocket.send(json.dumps({
            "features": features,
            "masks": masks
        }))

        response = await websocket.recv()

        print("SERVER RESPONSE:")
        print(json.dumps(json.loads(response), indent=4))


asyncio.run(main())
