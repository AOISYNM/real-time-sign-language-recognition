import type { RefObject } from "react";
import type { Detection } from "../hooks/useSignRecognition";

const PARTS: [keyof Detection, string][] = [
  ["face", "Face"],
  ["pose", "Body"],
  ["leftHand", "Left hand"],
  ["rightHand", "Right hand"],
];

type Props = {
  videoRef: RefObject<HTMLVideoElement | null>;
  cameraOn: boolean;
  detection: Detection | null;
};

export default function CameraStage({ videoRef, cameraOn, detection }: Props) {
  return (
    <section className="flex flex-col gap-3">
      <div className="relative aspect-[3/4] max-h-[65vh] w-full overflow-hidden rounded-3xl bg-slate-900 sm:aspect-video">
        {/* object-contain: everything the model sees stays visible */}
        <video ref={videoRef} autoPlay playsInline muted className="size-full object-contain" />
        {!cameraOn && (
          <p className="absolute inset-0 grid place-items-center px-8 text-center text-sm text-slate-300">
            Start the camera, then keep your face and hands in view.
          </p>
        )}
      </div>

      <ul className="flex flex-wrap gap-2">
        {PARTS.map(([key, label]) => {
          const seen = detection?.[key] ?? false;
          return (
            <li
              key={key}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                seen ? "bg-emerald-100 text-emerald-800" : "bg-slate-200/70 text-slate-500"
              }`}
            >
              {label}
              <span className="sr-only">{seen ? " detected" : " not detected"}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}