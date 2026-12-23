import { useEffect, useRef, useState } from "react";
import { initializeLandmarker } from "../utils/landmarkDetector";
import { clearCanvas, drawLandmarks } from "../utils/drawLandmarks";
import { processFrame } from "../utils/frameProcessor";
import { startCamera, stopCamera } from "../utils/camera";
import { SequenceBuffer } from "../utils/sequenceBuffer";
import { GestureDetector } from "../utils/gestureDetector";
import {
  createPredictionSocket,
  sendSequence,
  type PredictionResult,
} from "../utils/websocket";

export type Detection = {
  face: boolean;
  pose: boolean;
  leftHand: boolean;
  rightHand: boolean;
};

export function useSignRecognition() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const showLandmarksRef = useRef(false);
  const streamRef = useRef<MediaStream | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const bufferRef = useRef(new SequenceBuffer());
  const detectorRef = useRef(new GestureDetector());

  const [showLandmarks, setShowLandmarks] = useState(false);
  const [status, setStatus] = useState("Loading hand tracking…");
  const [modelReady, setModelReady] = useState(false);
  const [starting, setStarting] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [signing, setSigning] = useState(false);
  const [predicting, setPredicting] = useState(false);
  const [bufferCount, setBufferCount] = useState(0);
  const [detection, setDetection] = useState<Detection | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);

  // Stops the camera and socket, and resets the live state.
  function release() {
    const socket = socketRef.current;
    socketRef.current = null;
    if (socket) {
      // Detach first, so a late close event can't affect a new session.
      socket.onopen = socket.onclose = socket.onerror = socket.onmessage = null;
      socket.close();
    }
    if (streamRef.current) {
      stopCamera(streamRef.current);
      streamRef.current = null;
    }
    clearCanvas(canvasRef.current);
    bufferRef.current.clear();
    detectorRef.current.reset();
    setStarting(false);
    setCameraOn(false);
    setSigning(false);
    setPredicting(false);
    setBufferCount(0);
    setDetection(null);
  }

  useEffect(() => {
    let mounted = true;

    initializeLandmarker()
      .then(() => {
        if (!mounted) return;
        setModelReady(true);
        setStatus("Ready when you are.");
      })
      .catch((error) => {
        console.error(error);
        if (mounted) setStatus("Hand tracking failed to load. Refresh the page.");
      });

    return () => {
      mounted = false;
      release();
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

          if (showLandmarksRef.current && canvasRef.current) {
            drawLandmarks(canvasRef.current, video, result.landmarks);
          }

          const frame = { features: result.features, masks: result.masks };
          const gesture = detectorRef.current.detect(frame);

          if (gesture.gestureEnded) {
            const sequence = bufferRef.current.finishGesture();

            if (sequence) {
              const socket = socketRef.current;
              if (socket?.readyState === WebSocket.OPEN) {
                try {
                  sendSequence(socket, sequence.features, sequence.masks);
                  setPredicting(true);
                } catch (error) {
                  console.error("Sequence sending error:", error);
                  setStatus("Couldn't send that sign. Try again.");
                }
              } else {
                setStatus("Server not connected.");
              }
            }

            setBufferCount(0);
            setSigning(false);
          } else if (gesture.isMoving) {
            bufferRef.current.addFrame(frame);
            setBufferCount(bufferRef.current.length);
            setSigning(true);
          } else {
            setSigning(false);
          }

          setDetection({
            face: result.faceDetected,
            pose: result.poseDetected,
            leftHand: result.leftHandDetected,
            rightHand: result.rightHandDetected,
          });
        } catch (error) {
          console.error("Frame processing error:", error);
        } finally {
          processing = false;
        }
      }

      if (active) animationId = requestAnimationFrame(detectLoop);
    }

    detectLoop();

    return () => {
      active = false;
      cancelAnimationFrame(animationId);
    };
  }, [cameraOn]);

  function start() {
    if (!videoRef.current || starting) return;
    release();
    setPrediction(null);
    setStarting(true);
    setStatus("Connecting…");

    try {
      const socket = createPredictionSocket();
      socketRef.current = socket;

      socket.onopen = async () => {
        try {
          if (!videoRef.current) return;
          const stream = await startCamera(videoRef.current);

          // The session may have ended while waiting for permission.
          if (socketRef.current !== socket || socket.readyState !== WebSocket.OPEN) {
            stopCamera(stream);
            return;
          }

          streamRef.current = stream;
          setStarting(false);
          setCameraOn(true);
          setStatus("Connected.");
        } catch (error) {
          console.error(error);
          release();
          setStatus("Camera blocked. Allow camera access, then try again.");
        }
      };

      socket.onerror = () => setStatus("Couldn't reach the server.");

      socket.onclose = () => {
        release();
        setStatus("Server disconnected. Start the camera to reconnect.");
      };

      socket.onmessage = (event) => {
        setPredicting(false);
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
          setStatus("Connected.");
        } catch (error) {
          console.error("Prediction response error:", error);
        }
      };
    } catch (error) {
      console.error(error);
      release();
      setStatus("Connection failed.");
    }
  }

  function stop() {
    release();
    setPrediction(null);
    setStatus("Camera stopped.");
  }

  function toggleLandmarks() {
    const next = !showLandmarksRef.current;
    showLandmarksRef.current = next;
    setShowLandmarks(next);
    if (!next) clearCanvas(canvasRef.current);
  }

  return {
    canvasRef, showLandmarks, toggleLandmarks,
    videoRef, status, modelReady, starting, cameraOn, signing,
    predicting, bufferCount, detection, prediction, start, stop,
  };
}