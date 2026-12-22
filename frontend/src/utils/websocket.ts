
const WS_URL = "ws://localhost:8000/ws/predict";

export type PredictionResult = {
  prediction: string;
  confidence: number;
  top5: {
    sign: string;
    confidence: number;
  }[];
};

export function createPredictionSocket() {
  const socket = new WebSocket(WS_URL);

  return socket;
}

export function sendSequence(
  socket: WebSocket,
  features: number[][],
  masks: number[][]
) {
  if (socket.readyState !== WebSocket.OPEN) {
    throw new Error("WebSocket is not connected.");
  }

  socket.send(
    JSON.stringify({
      features,
      masks,
    })
  );
}
