import type { useTranscript } from "../hooks/useTranscript";

const button =
  "min-h-11 flex-1 rounded-xl text-sm font-medium ring-1 ring-slate-200 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-40";

export default function Transcript({ words, sentence, undo, clear }: ReturnType<typeof useTranscript>) {
  const empty = words.length === 0;

  function speak() {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(sentence));
  }

  return (
    <aside className="flex shrink-0 flex-col gap-3 rounded-3xl bg-white p-4 ring-1 ring-slate-200 lg:min-h-0 lg:p-7">
      <h2 className="hidden font-['Bricolage_Grotesque'] text-xl font-bold lg:block">Your sentence</h2>

      {/* Reversed column keeps the newest words visible */}
      <div className="flex max-h-14 flex-col-reverse overflow-y-auto lg:max-h-64">
        <p className={empty ? "text-slate-500" : "break-words font-['Bricolage_Grotesque'] text-lg font-bold lg:text-3xl lg:leading-snug"}>
          {empty ? "Recognized signs build a sentence here." : sentence}
        </p>
      </div>

      <ol className="hidden min-h-0 flex-1 overflow-y-auto border-t border-slate-200 lg:block">
        {words
          .map((w, i) => (
            <li key={i} className="flex items-center justify-between gap-4 border-b border-slate-100 py-3">
              <span className="font-medium">{w.prediction}</span>
              <span className="text-sm text-slate-500">{Math.round(w.confidence * 100)}% sure</span>
            </li>
          ))
          .reverse()}
      </ol>

      <div className="flex gap-2 lg:mt-auto">
        <button type="button" className={button} disabled={empty} onClick={speak}>Speak</button>
        <button type="button" className={button} disabled={empty} onClick={() => navigator.clipboard?.writeText(sentence)}>Copy</button>
        <button type="button" className={button} disabled={empty} onClick={undo}>Undo</button>
        <button type="button" className={button} disabled={empty} onClick={clear}>Clear</button>
      </div>
    </aside>
  );
}