
const MAX_SEQUENCE_LENGTH = 136;
const FEATURE_DIM = 429;
const MASK_DIM = 143;

export type FrameData = {
  features: number[];
  masks: number[];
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

    if (this.frames.length > MAX_SEQUENCE_LENGTH) {
      this.frames.shift();
    }
  }

  getSequence() {
    return {
      features: this.frames.map((frame) => frame.features),
      masks: this.frames.map((frame) => frame.masks),
    };
  }

  get length() {
    return this.frames.length;
  }

  clear() {
    this.frames = [];
  }
}
