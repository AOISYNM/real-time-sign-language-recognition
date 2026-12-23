type Props = {
  cameraOn: boolean;
  starting: boolean;
  modelReady: boolean;
  showLandmarks: boolean;
  onStart: () => void;
  onStop: () => void;
  onToggleLandmarks: () => void;
};

const base =
  "min-h-14 flex-1 rounded-2xl px-4 font-['Bricolage_Grotesque'] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50";
const plain = "bg-white ring-1";

export default function Controls(p: Props) {
  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={p.cameraOn ? p.onStop : p.onStart}
        disabled={!p.cameraOn && (p.starting || !p.modelReady)}
        className={`${base} ${p.cameraOn ? `${plain} text-rose-700 ring-rose-200 hover:bg-rose-50` : "bg-blue-600 text-white hover:bg-blue-700"}`}
      >
        {p.cameraOn ? "Stop camera" : p.starting ? "Starting…" : "Start camera"}
      </button>
      <button
        type="button"
        onClick={p.onToggleLandmarks}
        disabled={!p.cameraOn}
        className={`${base} ${plain} text-blue-700 ring-blue-200 hover:bg-blue-50`}
      >
        {p.showLandmarks ? "Hide landmarks" : "Show landmarks"}
      </button>
    </div>
  );
}