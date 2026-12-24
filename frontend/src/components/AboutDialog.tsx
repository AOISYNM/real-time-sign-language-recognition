import Modal from "./Modal";

const REPO = "https://github.com/AOISYNM/real-time-sign-language-recognition";

const SECTIONS = [
  ["What it does", "This app recognizes single American Sign Language signs from your webcam and shows each one as text, with a confidence score. It knows 250 words, such as apple, bed, bird and airplane."],
  ["How it works", "MediaPipe finds points on your face, body and hands in the browser. When a sign ends, those points go to a FastAPI server, where a bidirectional GRU model with attention picks the closest word."],
  ["The model", "Built with PyTorch and trained on Google’s Isolated Sign Language Recognition dataset. It also looks at hand shape relative to the wrist and position relative to the body."],
  ["Your privacy", "Video stays on your device. Only the landmark points are sent to the server."],
  ["Limits", "It reads one sign at a time, not sentences or grammar, and it can be wrong. It is a learning project, not a replacement for an interpreter."],
];

export default function AboutDialog() {
  return (
    <Modal trigger="About" title="About this project">
      {SECTIONS.map(([title, text]) => (
        <section key={title}>
          <h3 className="font-['Bricolage_Grotesque'] font-bold">{title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
        </section>
      ))}

      <a href={REPO} target="_blank" rel="noreferrer" className="font-semibold text-blue-700 underline underline-offset-4">
        View the code on GitHub
      </a>
    </Modal>
  );
}