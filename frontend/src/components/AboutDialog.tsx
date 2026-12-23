import { useRef } from "react";

const REPO = "https://github.com/AOISYNM/real-time-sign-language-recognition";

const SECTIONS = [
  ["What it does", "This app recognizes single American Sign Language signs from your webcam and shows each one as text, with a confidence score. It knows 250 words, such as apple, bed, bird and airplane."],
  ["How it works", "MediaPipe finds points on your face, body and hands in the browser. When a sign ends, those points go to a FastAPI server, where a bidirectional GRU model with attention picks the closest word."],
  ["The model", "Built with PyTorch and trained on Google’s Isolated Sign Language Recognition dataset. It also looks at hand shape relative to the wrist and position relative to the body."],
  ["Your privacy", "Video stays on your device. Only the landmark points are sent to the server."],
  ["Limits", "It reads one sign at a time, not sentences or grammar, and it can be wrong. It is a learning project, not a replacement for an interpreter."],
];

export default function AboutDialog() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="min-h-10 shrink-0 rounded-xl bg-white px-4 text-sm font-semibold text-blue-700 ring-1 ring-blue-200 hover:bg-blue-50"
      >
        About
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="about-title"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto max-h-[85dvh] w-[min(36rem,92vw)] rounded-3xl bg-white p-0 text-slate-900 backdrop:bg-slate-900/60"
      >
        <div className="flex flex-col gap-5 p-6 lg:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 id="about-title" className="font-['Bricolage_Grotesque'] text-2xl font-bold">
              About this project
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} className="min-h-10 rounded-xl px-3 text-sm font-semibold ring-1 ring-slate-200 hover:bg-slate-100">
              Close
            </button>
          </div>

          {SECTIONS.map(([title, text]) => (
            <section key={title}>
              <h3 className="font-['Bricolage_Grotesque'] font-bold">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
            </section>
          ))}

          <a href={REPO} target="_blank" rel="noreferrer" className="font-semibold text-blue-700 underline underline-offset-4">
            View the code on GitHub
          </a>
        </div>
      </dialog>
    </>
  );
}