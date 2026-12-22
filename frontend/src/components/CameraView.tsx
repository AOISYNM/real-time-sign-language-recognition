
import { useEffect, useRef, useState } from "react";
import { initializeLandmarker } from "../utils/landmarkDetector";
import { processFrame } from "../utils/frameProcessor";
import { startCamera, stopCamera } from "../utils/camera";
import { SequenceBuffer } from "../utils/sequenceBuffer";
import { GestureDetector } from "../utils/gestureDetector";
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
  const gestureDetectorRef = useRef(new GestureDetector());

  const [status, setStatus] = useState("Initializing...");
  const [cameraOn, setCameraOn] = useState(false);
  const [detection, setDetection] = useState("Waiting for camera...");
  const [gestureStatus, setGestureStatus] = useState("Waiting");
  const [bufferCount, setBufferCount] = useState(0);
  const [completedFrames, setCompletedFrames] = useState(0);
  const [prediction, setPrediction] =
    useState<PredictionResult | null>(null);

  useEffect(() => {
    let mounted = true;

    async function setup() {
      try {
        setStatus("Loading MediaPipe...");
        await initializeLandmarker();

        if (mounted) {
          setStatus("Ready. Start your camera.");
        }
      } catch (error) {
        console.error(error);
        if (mounted) {
          setStatus("MediaPipe initialization failed.");
        }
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
          const result = await processFrame(
            video,
            performance.now()
          );

          if (!active) return;

          const frame = {
            features: result.features,
            masks: result.masks,
          };

          const gesture = gestureDetectorRef.current.detect(frame);

          if (gesture.gestureEnded) {
            const completedSequence =
              sequenceBufferRef.current.finishGesture();

            if (completedSequence) {
              setCompletedFrames(completedSequence.length);

              console.log(
                "Sending completed gesture:",
                completedSequence.length,
                "frames"
              );

              const socket = socketRef.current;

              if (socket && socket.readyState === WebSocket.OPEN) {
                try {
                  sendSequence(
                    socket,
                    completedSequence.features,
                    completedSequence.masks
                  );

                  setGestureStatus("Gesture sent. Predicting...");
                } catch (error) {
                  console.error("Sequence sending error:", error);
                  setStatus("Failed to send gesture.");
                }
              } else {
                setStatus("Backend is not connected.");
              }
            }

            setBufferCount(0);
            setGestureStatus("Gesture ended");
          } else if (gesture.isMoving) {
            sequenceBufferRef.current.addFrame(frame);
            setBufferCount(sequenceBufferRef.current.length);
            setGestureStatus("Signing...");
          } else {
            setGestureStatus("Waiting for movement...");
          }

          setDetection(
            `Face: ${result.faceDetected ? "Yes" : "No"} | ` +
            `Pose: ${result.poseDetected ? "Yes" : "No"} | ` +
            `Left hand: ${result.leftHandDetected ? "Yes" : "No"} | ` +
            `Right hand: ${result.rightHandDetected ? "Yes" : "No"}`
          );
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
          gestureDetectorRef.current.reset();

          setBufferCount(0);
          setCompletedFrames(0);
          setPrediction(null);
          setCameraOn(true);
          setGestureStatus("Waiting for movement...");
          setStatus("Camera running. Backend connected.");
        } catch (error) {
          console.error(error);
          setStatus("Camera access failed.");
          socket.close();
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

      socket.onmessage = (event) => {
        try {
          const result = JSON.parse(event.data);

          if (result.error) {
            console.error("Backend error:", result.error);
            setStatus(`Prediction error: ${result.error}`);
            return;
          }

          setPrediction({
            prediction: result.prediction,
            confidence: result.confidence,
          });

          setGestureStatus("Prediction complete.");
          console.log("Prediction:", result);
        } catch (error) {
          console.error("Prediction response error:", error);
        }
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
    gestureDetectorRef.current.reset();

    setBufferCount(0);
    setCompletedFrames(0);
    setCameraOn(false);
    setPrediction(null);
    setGestureStatus("Waiting");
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

      <p className="text-sm text-yellow-400">
        Gesture: {gestureStatus}
      </p>

      <p className="text-sm text-gray-400">
        Current gesture: {bufferCount} / 136 frames
      </p>

      <p className="text-sm text-green-400">
        Last completed gesture: {completedFrames} frames
      </p>

      {prediction && (
        <div className="w-full max-w-2xl rounded-xl border border-violet-500/30 bg-white/5 p-5">
          <h2 className="mb-2 text-lg font-semibold">Prediction</h2>

          <p className="text-3xl font-bold text-violet-400">
            {prediction.prediction}
          </p>

          <p className="mt-2 text-sm text-gray-400">
            Confidence: {(prediction.confidence * 100).toFixed(2)}%
          </p>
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
