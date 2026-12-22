
import asyncio
import json
import websockets


async def main():

    uri = "ws://127.0.0.1:8000/ws/predict"

    async with websockets.connect(uri) as websocket:

        tests = [
            {
                "name": "Missing features",
                "data": {"masks": [[1] * 143]}
            },
            {
                "name": "Empty sequence",
                "data": {"features": [], "masks": []}
            },
            {
                "name": "Mismatched frames",
                "data": {
                    "features": [[0.1] * 429],
                    "masks": []
                }
            },
            {
                "name": "Incorrect feature dimensions",
                "data": {
                    "features": [[0.1] * 100],
                    "masks": [[1] * 143]
                }
            }
        ]

        for test in tests:

            await websocket.send(json.dumps(test["data"]))

            response = await websocket.recv()

            print(f"\n{test['name']}:")
            print(response)


asyncio.run(main())
