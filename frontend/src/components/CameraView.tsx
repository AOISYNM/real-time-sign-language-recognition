
import { useEffect, useRef, useState } from "react";
import { initializeLandmarker } from "../utils/landmarkDetector";
import { processFrame } from "../utils/frameProcessor";
import { startCamera, stopCamera } from "../utils/camera";
import { SequenceBuffer } from "../utils/sequenceBuffer";
import {
  createPredictionSocket,
  sendSequence,
  type PredictionResult,
} from "../utils/websocket";

export default function CameraView() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const sequenceBufferRef = useRef(new SequenceBuffer());
  const waitingForPredictionRef = useRef(false);

  const [status, setStatus] = useState("Initializing...");
  const [cameraOn, setCameraOn] = useState(false);
  const [detection, setDetection] = useState("Waiting for camera...");
  const [bufferCount, setBufferCount] = useState(0);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);

  useEffect(() => {
    let mounted = true;

    async function setup() {
      try {
        setStatus("Loading MediaPipe...");
        await initializeLandmarker();

        if (mounted) setStatus("Ready. Start your camera.");
      } catch (error) {
        console.error(error);
        if (mounted) setStatus("MediaPipe initialization failed.");
      }
    }

    setup();

    return () => {
      mounted = false;

      if (streamRef.current) {
        stopCamera(streamRef.current);
        streamRef.current = null;
      }

      socketRef.current?.close();
      socketRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!cameraOn) return;

    let animationId = 0;
    let lastVideoTime = -1;
    let processing = false;
    let active = true;

    async function detectLoop() {
      const video = videoRef.current;

      if (
        video &&
        video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
        video.currentTime !== lastVideoTime &&
        !processing
      ) {
        lastVideoTime = video.currentTime;
        processing = true;

        try {
          const result = await processFrame(video, performance.now());

          if (!active) return;

          sequenceBufferRef.current.addFrame({
            features: result.features,
            masks: result.masks,
          });

          setBufferCount(sequenceBufferRef.current.length);

          setDetection(
            `Face: ${result.faceDetected ? "Yes" : "No"} | ` +
            `Pose: ${result.poseDetected ? "Yes" : "No"} | ` +
            `Left hand: ${result.leftHandDetected ? "Yes" : "No"} | ` +
            `Right hand: ${result.rightHandDetected ? "Yes" : "No"}`
          );

          const socket = socketRef.current;

          if (
            sequenceBufferRef.current.length === 136 &&
            socket?.readyState === WebSocket.OPEN &&
            !waitingForPredictionRef.current
          ) {
            const sequence = sequenceBufferRef.current.getSequence();

            waitingForPredictionRef.current = true;

            sendSequence(
              socket,
              sequence.features,
              sequence.masks
            );
          }
        } catch (error) {
          console.error("Frame processing error:", error);
        } finally {
          processing = false;
        }
      }

      if (active) {
        animationId = requestAnimationFrame(detectLoop);
      }
    }

    detectLoop();

    return () => {
      active = false;
      cancelAnimationFrame(animationId);
    };
  }, [cameraOn]);

  async function handleStartCamera() {
    try {
      if (!videoRef.current) return;

      setStatus("Connecting to backend...");

      const socket = createPredictionSocket();
      socketRef.current = socket;

      socket.onopen = async () => {
        try {
          if (!videoRef.current) return;

          const stream = await startCamera(videoRef.current);

          streamRef.current = stream;
          sequenceBufferRef.current.clear();
          waitingForPredictionRef.current = false;

          setBufferCount(0);
          setPrediction(null);
          setCameraOn(true);
          setStatus("Camera running. Backend connected.");
        } catch (error) {
          console.error(error);
          setStatus("Camera access failed.");
          socket.close();
        }
      };

      socket.onmessage = (event) => {
        try {
          const result: PredictionResult = JSON.parse(event.data);

          setPrediction(result);
          waitingForPredictionRef.current = false;

          console.log("Prediction:", result);
        } catch (error) {
          console.error("Prediction response error:", error);
          waitingForPredictionRef.current = false;
        }
      };

      socket.onerror = () => {
        setStatus("WebSocket connection failed.");
      };

      socket.onclose = () => {
        if (streamRef.current) {
          stopCamera(streamRef.current);
          streamRef.current = null;
        }

        setCameraOn(false);
        setStatus("Backend disconnected.");
      };
    } catch (error) {
      console.error(error);
      setStatus("Connection failed.");
    }
  }

  function handleStopCamera() {
    if (streamRef.current) {
      stopCamera(streamRef.current);
      streamRef.current = null;
    }

    socketRef.current?.close();
    socketRef.current = null;

    sequenceBufferRef.current.clear();
    waitingForPredictionRef.current = false;

    setBufferCount(0);
    setCameraOn(false);
    setPrediction(null);
    setStatus("Camera stopped.");
    setDetection("Waiting for camera...");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#0A0A0F] p-6 text-white">
      <h1 className="text-2xl font-bold">Sign Recognition</h1>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full max-w-2xl rounded-xl border border-white/10 bg-black"
      />

      <p className="text-sm text-gray-400">{status}</p>

      <p className="text-sm text-violet-400">{detection}</p>

      <p className="text-sm text-gray-400">
        Frames collected: {bufferCount} / 136
      </p>

      {prediction && (
        <div className="w-full max-w-2xl rounded-xl border border-violet-500/30 bg-white/5 p-5">
          <h2 className="mb-2 text-lg font-semibold">Prediction</h2>

          <p className="text-3xl font-bold text-violet-400">
            {prediction.prediction}
          </p>

          <p className="mt-1 text-sm text-gray-400">
            Confidence: {(prediction.confidence * 100).toFixed(2)}%
          </p>

          <h3 className="mt-5 mb-2 font-semibold">Top 5 Predictions</h3>

          {prediction.top5?.map((item, index) => (
            <div
              key={`${item.sign}-${index}`}
              className="flex justify-between border-b border-white/10 py-2 text-sm"
            >
              <span>{index + 1}. {item.sign}</span>
              <span>{(item.confidence * 100).toFixed(2)}%</span>
            </div>
          ))}
        </div>
      )}

      {!cameraOn ? (
        <button
          onClick={handleStartCamera}
          className="rounded-lg bg-violet-600 px-6 py-3 font-medium hover:bg-violet-700"
        >
          Start Camera
        </button>
      ) : (
        <button
          onClick={handleStopCamera}
          className="rounded-lg bg-red-600 px-6 py-3 font-medium hover:bg-red-700"
        >
          Stop Camera
        </button>
      )}
    </div>
  );
}
