import { useSignRecognition } from "../hooks/useSignRecognition";
import { useTranscript } from "../hooks/useTranscript";
import Header from "./Header";
import CameraStage from "./CameraStage";
import Controls from "./Controls";
import Transcript from "./Transcript";

export default function CameraView({ ready }: { ready: boolean }) {
  const r = useSignRecognition();
  const transcript = useTranscript(r.prediction);

  return (
    <main className="flex h-dvh flex-col gap-3 overflow-hidden bg-[#EEF1F6] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] font-['Instrument_Sans'] text-slate-900 lg:gap-5 lg:p-8">
      <Header status={r.status} live={r.cameraOn} ready={ready} />

      <div className="flex min-h-0 flex-1 flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_26rem] lg:grid-rows-[minmax(0,1fr)] lg:gap-6">
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          <CameraStage
            videoRef={r.videoRef}
            canvasRef={r.canvasRef}
            cameraOn={r.cameraOn}
            detection={r.detection}
            prediction={r.prediction}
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
            showLandmarks={r.showLandmarks}
            onToggleLandmarks={r.toggleLandmarks}
          />
        </div>

        <Transcript {...transcript} />
      </div>
    </main>
  );
}