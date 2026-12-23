import { useSignRecognition } from "../hooks/useSignRecognition";
import Header from "./Header";
import CameraStage from "./CameraStage";
import PredictionPanel from "./PredictionPanel";
import Controls from "./Controls";
import "./fonts.css";

export default function CameraView() {
  const r = useSignRecognition();

  return (
    <main className="min-h-dvh bg-slate-50 px-4 py-6 font-['Inter'] text-slate-900 sm:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-5">
        <Header status={r.status} live={r.cameraOn} />

        <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr] lg:items-start">
          <CameraStage videoRef={r.videoRef} cameraOn={r.cameraOn} detection={r.detection} />

          <div className="flex flex-col gap-4">
            <PredictionPanel
              prediction={r.prediction}
              cameraOn={r.cameraOn}
              signing={r.signing}
              predicting={r.predicting}
              bufferCount={r.bufferCount}
            />
            <Controls
              cameraOn={r.cameraOn}
              starting={r.starting}
              modelReady={r.modelReady}
              onStart={r.start}
              onStop={r.stop}
            />
          </div>
        </div>
      </div>
    </main>
  );
}