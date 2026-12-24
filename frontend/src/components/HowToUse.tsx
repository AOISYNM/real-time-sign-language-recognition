import Modal from "./Modal";

const STEPS = [
  ["Start the camera", "Tap Start camera and choose Allow when your browser asks."],
  ["Get in position", "Sit facing the camera in good light. Keep your face, shoulders and both hands in the picture."],
  ["Make one sign", "Sign a single word, such as airplane, apple, bed or bird. The blue bar fills while it reads you."],
  ["Pause", "Hold your hands still, or move them out of view, for about a second. That tells the app your sign is finished."],
  ["Read the result", "The word appears on the video with a confidence score, and is added to your sentence."],
  ["Use your sentence", "Speak reads it aloud, Copy copies it, Undo removes the last word and Clear starts over."],
];

const TIPS = [
  "The small figure on the video turns green for each part the camera can see.",
  "Show landmarks draws the tracked points over your video.",
  "Wrong word? Press Undo, then sign it again a little more clearly.",
  "It knows 250 American Sign Language words, one at a time.",
];

export default function HowToUse({ ready }: { ready: boolean }) {
  return (
    <Modal trigger="?" triggerLabel="How to use" title="How to use" autoOpen={ready}>
      <ol className="flex flex-col gap-4">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="flex gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-blue-600 text-sm font-bold text-white">
              {i + 1}
            </span>
            <div>
              <h3 className="font-['Bricolage_Grotesque'] font-bold">{title}</h3>
              <p className="text-sm leading-relaxed text-slate-600">{text}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="rounded-2xl bg-blue-50 p-4">
        <h3 className="font-['Bricolage_Grotesque'] font-bold">Tips</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
          {TIPS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl p-4 ring-1 ring-blue-200">
        <h3 className="font-['Bricolage_Grotesque'] font-bold">Try an example: “nose”</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Start the camera, raise your index finger, point to your nose and hold it there
          for about a second. The word “nose” should appear on the video.
        </p>
      </section>
    </Modal>
  );
}