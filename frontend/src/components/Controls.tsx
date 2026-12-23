type Props = {
  cameraOn: boolean;
  starting: boolean;
  modelReady: boolean;
  onStart: () => void;
  onStop: () => void;
};

export default function Controls({ cameraOn, starting, modelReady, onStart, onStop }: Props) {
  return (
    <button
      type="button"
      onClick={cameraOn ? onStop : onStart}
      disabled={!cameraOn && (starting || !modelReady)}
      className={`min-h-14 w-full rounded-2xl px-6 font-['Manrope'] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 ${
        cameraOn
          ? "bg-white text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50"
          : "bg-indigo-600 text-white hover:bg-indigo-700"
      }`}
    >
      {cameraOn ? "Stop camera" : starting ? "Starting…" : "Start camera"}
    </button>
  );
}