
type Landmark = {
  x: number;
  y: number;
  z: number;
};

type HolisticResult = {
  faceLandmarks?: Landmark[][];
  poseLandmarks?: Landmark[][];
  leftHandLandmarks?: Landmark[][];
  rightHandLandmarks?: Landmark[][];
};

const FACE_LIPS = [
  61, 185, 40, 39, 37, 0, 267, 269, 270, 409,
  291, 146, 91, 181, 84, 17, 314, 405, 321, 375,
  78, 191, 80, 81, 82, 13, 312, 311, 310, 415,
  95, 88, 178, 87, 14, 317, 402, 318, 324, 308,
];

const FACE_EYEBROWS = [
  46, 53, 52, 65, 55, 70, 63, 105, 66, 107,
  276, 283, 282, 295, 285, 300, 293, 334, 296, 336,
];

const FACE_EYES = [
  33, 133, 159, 145,
  263, 362, 386, 374,
];

const FACE_INDICES = [
  ...FACE_LIPS,
  ...FACE_EYEBROWS,
  ...FACE_EYES,
];

function appendLandmarks(
  target: number[],
  mask: number[],
  landmarks: Landmark[] | undefined,
  indices: number[],
) {
  for (const index of indices) {
    const point = landmarks?.[index];

    const valid =
      point !== undefined &&
      Number.isFinite(point.x) &&
      Number.isFinite(point.y) &&
      Number.isFinite(point.z);

    if (valid && point) {
      target.push(point.x, point.y, point.z);
      mask.push(1);
    } else {
      target.push(0, 0, 0);
      mask.push(0);
    }
  }
}

export function mapLandmarks(result: HolisticResult) {
  const features: number[] = [];
  const masks: number[] = [];

  // 1. Face: 68 selected landmarks
  appendLandmarks(
    features,
    masks,
    result.faceLandmarks?.[0],
    FACE_INDICES,
  );

  // 2. Pose: all 33 landmarks
  appendLandmarks(
    features,
    masks,
    result.poseLandmarks?.[0],
    Array.from({ length: 33 }, (_, i) => i),
  );

  // 3. Left hand: all 21 landmarks
  appendLandmarks(
    features,
    masks,
    result.leftHandLandmarks?.[0],
    Array.from({ length: 21 }, (_, i) => i),
  );

  // 4. Right hand: all 21 landmarks
  appendLandmarks(
    features,
    masks,
    result.rightHandLandmarks?.[0],
    Array.from({ length: 21 }, (_, i) => i),
  );

  if (features.length !== 429 || masks.length !== 143) {
    throw new Error("Incorrect landmark dimensions.");
  }

  return {
    features,
    masks,
  };
}
