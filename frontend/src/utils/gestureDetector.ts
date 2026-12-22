
type GestureFrame = {
  features: number[];
  masks: number[];
};

const LEFT_HAND_START = 101;
const RIGHT_HAND_START = 122;
const HAND_LANDMARK_COUNT = 42;
const COORDS_PER_LANDMARK = 3;

const MOVEMENT_THRESHOLD = 0.015;
const END_GESTURE_DELAY = 700;

export class GestureDetector {
  private previousFrame: GestureFrame | null = null;
  private isMoving = false;
  private lastMovementTime = 0;

  detect(frame: GestureFrame) {
    let totalMovement = 0;
    let validComparisons = 0;

    if (this.previousFrame) {
      const handStarts = [LEFT_HAND_START, RIGHT_HAND_START];

      for (const start of handStarts) {
        for (let i = 0; i < 21; i++) {
          const index = start + i;

          if (
            frame.masks[index] === 1 &&
            this.previousFrame.masks[index] === 1
          ) {
            const offset = index * COORDS_PER_LANDMARK;

            const dx =
              frame.features[offset] -
              this.previousFrame.features[offset];

            const dy =
              frame.features[offset + 1] -
              this.previousFrame.features[offset + 1];

            const dz =
              frame.features[offset + 2] -
              this.previousFrame.features[offset + 2];

            totalMovement += Math.sqrt(dx * dx + dy * dy + dz * dz);
            validComparisons++;
          }
        }
      }
    }

    const averageMovement =
      validComparisons > 0
        ? totalMovement / validComparisons
        : 0;

    const now = performance.now();

    if (averageMovement > MOVEMENT_THRESHOLD) {
      this.isMoving = true;
      this.lastMovementTime = now;
    }

    const gestureEnded =
      this.isMoving &&
      now - this.lastMovementTime >= END_GESTURE_DELAY;

    if (gestureEnded) {
      this.isMoving = false;
    }

    this.previousFrame = {
      features: [...frame.features],
      masks: [...frame.masks],
    };

    return {
      isMoving: this.isMoving,
      gestureEnded,
      averageMovement,
    };
  }

  reset() {
    this.previousFrame = null;
    this.isMoving = false;
    this.lastMovementTime = 0;
  }
}
