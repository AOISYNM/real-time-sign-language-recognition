import {
  DrawingUtils,
  FaceLandmarker,
  HandLandmarker,
  PoseLandmarker,
  type HolisticLandmarkerResult,
} from "@mediapipe/tasks-vision";

export function clearCanvas(canvas: HTMLCanvasElement | null) {
  canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
}

export function drawLandmarks(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  result: HolisticLandmarkerResult,
) {
  // Match the video's pixel size so the points line up.
  if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const draw = new DrawingUtils(ctx);

  const parts = [
    { points: result.faceLandmarks?.[0], lines: FaceLandmarker.FACE_LANDMARKS_CONTOURS, color: "#93c5fd", radius: 0.6 },
    { points: result.poseLandmarks?.[0], lines: PoseLandmarker.POSE_CONNECTIONS, color: "#3b82f6", radius: 3 },
    { points: result.leftHandLandmarks?.[0], lines: HandLandmarker.HAND_CONNECTIONS, color: "#34d399", radius: 3 },
    { points: result.rightHandLandmarks?.[0], lines: HandLandmarker.HAND_CONNECTIONS, color: "#fbbf24", radius: 3 },
  ];

  for (const { points, lines, color, radius } of parts) {
    if (!points) continue;
    draw.drawConnectors(points, lines, { color, lineWidth: 2 });
    draw.drawLandmarks(points, { color, fillColor: color, radius, lineWidth: 1 });
  }
}