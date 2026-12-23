import type { PredictionResult } from "../utils/websocket";

const MAX_FRAMES = 136;

type Props = {
  prediction: PredictionResult | null;
  cameraOn: boolean;
  signing: boolean;
  predicting: boolean;
  bufferCount: number;
};

export default function PredictionPanel(props: Props) {
  const { prediction, cameraOn, signing, predicting, bufferCount } = props;

  const activity = !cameraOn
    ? "Camera off"
    : signing
      ? "Reading your sign…"
      : predicting
        ? "Recognizing…"
        : "Waiting for a sign";

  return (
    <section className="flex flex-col gap-5 rounded-3xl bg-white p-6 ring-1 ring-slate-200">
      <div>
        <p className="text-sm font-medium text-indigo-600">{activity}</p>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-indigo-600"
            style={{ width: `${Math.min(bufferCount / MAX_FRAMES, 1) * 100}%` }}
          />
        </div>
      </div>

      <div aria-live="polite" className="min-h-28">
        {prediction ? (
          <>
            <p className="break-words font-['Manrope'] text-5xl font-extrabold tracking-tight">
              {prediction.prediction}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              {(prediction.confidence * 100).toFixed(1)}% confidence
            </p>
          </>
        ) : (
          <p className="text-slate-500">Your recognized sign will appear here.</p>
        )}
      </div>
    </section>
  );
}