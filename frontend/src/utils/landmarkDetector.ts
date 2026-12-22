import {
  FilesetResolver,
  HolisticLandmarker,
} from "@mediapipe/tasks-vision";

let holisticLandmarker: HolisticLandmarker | null = null;

export async function initializeLandmarker() {
  if (holisticLandmarker) {
    return holisticLandmarker;
  }

  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm"
  );

  holisticLandmarker = await HolisticLandmarker.createFromOptions(
    vision,
    {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/holistic_landmarker/holistic_landmarker/float16/1/holistic_landmarker.task",
        delegate: "GPU",
      },
      runningMode: "VIDEO",
      minFaceDetectionConfidence: 0.5,
      minPoseDetectionConfidence: 0.5,
    }
  );

  return holisticLandmarker;
}