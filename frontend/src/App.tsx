import CameraView from "./components/CameraView";
import WakeScreen from "./components/WakeScreen";
import { useBackendWake } from "./hooks/useBackendWake";

function App() {
  const { state, seconds, tryAgain } = useBackendWake();
  const ready = state === "ready";

  return (
    <>
      {/* Mounted but hidden, so hand tracking loads while the server wakes */}
      <div className={ready ? undefined : "invisible"}>
        <CameraView ready={ready} />
      </div>
      {!ready && (
        <WakeScreen failed={state === "failed"} seconds={seconds} onRetry={tryAgain} />
      )}
    </>
  );
}

export default App;