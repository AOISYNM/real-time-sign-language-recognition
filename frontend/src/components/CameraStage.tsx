import type { RefObject } from "react";
import type { Detection } from "../hooks/useSignRecognition";
import type { PredictionResult } from "../utils/websocket";
import BodyMap from "./BodyMap";

const MAX_FRAMES = 136;

type Props = {
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  cameraOn: boolean;
  detection: Detection | null;
  prediction: PredictionResult | null;
  signing: boolean;
  predicting: boolean;
  bufferCount: number;
};

export default function CameraStage(p: Props) {
  const noHands = !p.detection?.leftHand && !p.detection?.rightHand;
  const activity = p.signing
    ? "Reading your sign…"
    : p.predicting
      ? "Recognizing…"
      : noHands
        ? "Show your hands"
        : "Ready for a sign";

  return (
    <section className="relative min-h-0 flex-1 overflow-hidden rounded-3xl bg-slate-950 ring-4 ring-blue-500 shadow-[0_0_28px_6px_rgba(59,130,246,0.55)]">
      <video ref={p.videoRef} autoPlay playsInline muted className="absolute inset-0 -scale-x-100 size-full object-contain" />

      <canvas ref={p.canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -scale-x-100 size-full object-contain" />

      {!p.cameraOn && (
        <p className="absolute inset-0 grid place-items-center px-10 text-center text-slate-300 lg:text-lg">
          Start the camera, then keep your face and hands in view.
        </p>
      )}

      {p.cameraOn && (
        <div className="absolute right-3 top-3 lg:right-5 lg:top-5">
          <BodyMap detection={p.detection} />
        </div>
      )}

      <div aria-live="polite" className="absolute inset-x-3 bottom-4 flex flex-col items-center gap-2 text-center text-white lg:bottom-6">
        {p.cameraOn && (
          <p className="rounded-md bg-black/55 px-2 py-1 text-sm">{activity}</p>
        )}
        {p.prediction && (
          <p className="max-w-full break-words rounded-xl bg-black/75 px-4 py-2 font-['Bricolage_Grotesque'] text-3xl font-bold lg:text-6xl">
            {p.prediction.prediction}
            <span className="ml-3 align-middle text-sm font-bold text-slate-300 lg:text-lg">
              {Math.round(p.prediction.confidence * 100)}%
            </span>
          </p>
        )}
      </div>

      <div
        className="absolute bottom-0 left-0 h-1.5 bg-blue-400"
        style={{ width: `${Math.min(p.bufferCount / MAX_FRAMES, 1) * 100}%` }}
      />
    </section>
  );
}