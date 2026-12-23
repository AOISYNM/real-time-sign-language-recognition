import { useEffect, useState } from "react";
import type { PredictionResult } from "../utils/websocket";

// Keeps every recognized sign so they can be read as a sentence.
export function useTranscript(prediction: PredictionResult | null) {
  const [words, setWords] = useState<PredictionResult[]>([]);

  useEffect(() => {
    if (prediction) setWords((list) => [...list, prediction]);
  }, [prediction]);

  return {
    words,
    sentence: words.map((w) => w.prediction).join(" "),
    undo: () => setWords((list) => list.slice(0, -1)),
    clear: () => setWords([]),
  };
}