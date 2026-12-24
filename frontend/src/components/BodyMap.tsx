import type { Detection } from "../hooks/useSignRecognition";

const tone = (seen?: boolean) =>
  seen ? "stroke-emerald-400 fill-emerald-400/25" : "stroke-white/35 fill-transparent";

// A small figure that lights up as each body part is tracked.
// It mirrors you like the video does, so your left hand is on the left.
export default function BodyMap({ detection }: { detection: Detection | null }) {
  const d = detection;
  const seen = [
    d?.face && "face",
    d?.pose && "body",
    d?.leftHand && "left hand",
    d?.rightHand && "right hand",
  ].filter(Boolean);

  return (
    <svg
      viewBox="0 0 88 76"
      role="img"
      aria-label={`Tracking: ${seen.join(", ") || "nothing yet"}`}
      className="w-20 rounded-2xl bg-black/55 p-2 lg:w-32 lg:p-3"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <circle cx="44" cy="17" r="12" className={tone(d?.face)} />
      <path d="M22 74V56c0-12 9-20 22-20s22 8 22 20v18" className={tone(d?.pose)} />
      <circle cx="10" cy="54" r="8" className={tone(d?.leftHand)} />
      <circle cx="78" cy="54" r="8" className={tone(d?.rightHand)} />
      <g className="fill-white text-[9px] font-medium" textAnchor="middle">
        <text x="10" y="57">L</text>
        <text x="78" y="57">R</text>
      </g>
    </svg>
  );
}