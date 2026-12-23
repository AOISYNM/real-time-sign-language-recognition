import { useEffect, useState } from "react";
import { createPredictionSocket } from "../utils/websocket";

const GIVE_UP_MS = 180_000;

// Opens a test WebSocket until the server answers. The first try wakes Render.
export function useBackendWake() {
  const [state, setState] = useState<"waking" | "ready" | "failed">("waking");
  const [seconds, setSeconds] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const started = Date.now();
    let socket: WebSocket | undefined;
    let retryTimer: number | undefined;
    let timeout: number | undefined;
    const clock = window.setInterval(
      () => setSeconds(Math.floor((Date.now() - started) / 1000)),
      1000
    );

    function stop() {
      clearInterval(clock);
      clearTimeout(retryTimer);
      clearTimeout(timeout);
      if (socket) {
        socket.onopen = socket.onclose = null;
        socket.close();
      }
    }

    function retry() {
      clearTimeout(timeout);
      if (Date.now() - started > GIVE_UP_MS) {
        stop();
        setState("failed");
      } else {
        retryTimer = window.setTimeout(probe, 3000);
      }
    }

    function probe() {
      try {
        socket = createPredictionSocket();
      } catch (error) {
        console.error(error);
        retry();
        return;
      }
      socket.onopen = () => {
        stop();
        setState("ready");
      };
      socket.onclose = retry;
      timeout = window.setTimeout(() => socket?.close(), 75_000);
    }

    probe();
    return stop;
  }, [run]);

  function tryAgain() {
    setSeconds(0);
    setState("waking");
    setRun((n) => n + 1);
  }

  return { state, seconds, tryAgain };
}