type Props = { failed: boolean; seconds: number; onRetry: () => void };

export default function WakeScreen({ failed, seconds, onRetry }: Props) {
  return (
    <main className="fixed inset-0 flex flex-col items-center justify-center gap-8 bg-[#EEF1F6] px-8 text-center font-['Instrument_Sans'] text-slate-900">
      <div
        aria-hidden="true"
        className={`size-24 rounded-full ring-4 ring-blue-500 shadow-[0_0_40px_10px_rgba(59,130,246,0.5)] ${
          failed ? "" : "motion-safe:animate-pulse"
        }`}
      />
      <h1 className="flex items-center gap-3 text-left max-w-xl font-['Bricolage_Grotesque'] text-3xl font-bold tracking-tight lg:text-5xl">
        <img src="/favicon.svg" alt="" className="size-12 shrink-0 lg:size-16" />
        Real-time sign language recognition
      </h1>

      <div role="status" className="flex flex-col gap-1">
        <p className="font-medium">
          {failed ? "The server didn’t respond." : "Starting the model…"}
        </p>
        <p className="text-sm text-slate-600">
          {failed
            ? "Check your connection, then try again."
            : "The first visit after a quiet spell can take about a minute."}
        </p>
      </div>

      {failed ? (
        <button onClick={onRetry} className="min-h-12 rounded-2xl bg-blue-600 px-8 font-bold text-white hover:bg-blue-700">
          Try again
        </button>
      ) : (
        <p className="text-sm tabular-nums text-slate-500">{seconds}s</p>
      )}
    </main>
  );
}