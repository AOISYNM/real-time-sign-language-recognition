
const MAX_SEQUENCE_LENGTH = 136;
const FEATURE_DIM = 429;
const MASK_DIM = 143;

export type FrameData = {
  features: number[];
  masks: number[];
};

export type GestureSequence = {
  features: number[][];
  masks: number[][];
  length: number;
};

export class SequenceBuffer {
  private frames: FrameData[] = [];

  addFrame(frame: FrameData) {
    if (
      frame.features.length !== FEATURE_DIM ||
      frame.masks.length !== MASK_DIM
    ) {
      throw new Error("Invalid frame dimensions.");
    }

    this.frames.push({
      features: [...frame.features],
      masks: [...frame.masks],
    });

    // Keep only the most recent 136 frames.
    if (this.frames.length > MAX_SEQUENCE_LENGTH) {
      this.frames.shift();
    }
  }

  getSequence(): GestureSequence {
    return {
      features: this.frames.map((frame) => [...frame.features]),
      masks: this.frames.map((frame) => [...frame.masks]),
      length: this.frames.length,
    };
  }

  finishGesture(): GestureSequence | null {
    if (this.frames.length === 0) {
      return null;
    }

    const completedSequence = this.getSequence();

    this.clear();

    return completedSequence;
  }

  get length() {
    return this.frames.length;
  }

  get isFull() {
    return this.frames.length >= MAX_SEQUENCE_LENGTH;
  }

  clear() {
    this.frames = [];
  }
}
