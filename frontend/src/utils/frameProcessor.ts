import { initializeLandmarker } from "./landmarkDetector";
import { mapLandmarks } from "./landmarkMapper";

export function processFrame(
  video: HTMLVideoElement,
  timestamp: number,
) {
  const landmarkerPromise = initializeLandmarker();

  return landmarkerPromise.then((landmarker) => {
    const result = landmarker.detectForVideo(video, timestamp);

    const mapped = mapLandmarks(result);

    return {
      landmarks: result,
      features: mapped.features,
      masks: mapped.masks,
      faceDetected: (result.faceLandmarks?.length ?? 0) > 0,
      poseDetected: (result.poseLandmarks?.length ?? 0) > 0,
      leftHandDetected: (result.leftHandLandmarks?.length ?? 0) > 0,
      rightHandDetected: (result.rightHandLandmarks?.length ?? 0) > 0,
    };
  });
}