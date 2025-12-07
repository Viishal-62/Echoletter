import {
  CheckCircle2,
  CopyCheckIcon,
  CopyIcon,
  LucideShare,
  Play,
  PlayCircle,
  Share,
  ShareIcon,
} from "lucide-react";
import { useUserPreferencesStore } from "../Apicalls/useApicalls";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

export const RecentActivityItem = () => {
  const { getNewsLetter, newsletters } = useUserPreferencesStore();
  const [playingNewsletterId, setPlayingNewsletterId] = useState(null);
  const [copied, setCopied] = useState(false);

  const [isLoading, setIsLoading] = useState(null);
  const wsRef = useRef(null);
  const audioContextRef = useRef(null);
  const playheadRef = useRef(0);
  const sourceRef = useRef(null);
  const audioQueueRef = useRef([]);
  const isPlayingRef = useRef(false);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 3;

  // Convert Base64 WAV to Float32
  const base64ToPCMFloat32 = (base64) => {
    const binary = atob(base64);
    let offset = 0;
    if (binary.length > 44 && binary.slice(0, 4) === "RIFF") offset = 44;
    const length = binary.length - offset;
    const byteArray = new Uint8Array(length);
    for (let i = 0; i < length; i++)
      byteArray[i] = binary.charCodeAt(i + offset);
    const view = new DataView(byteArray.buffer);
    const float32Array = new Float32Array(byteArray.length / 2);
    for (let i = 0; i < float32Array.length; i++) {
      float32Array[i] = view.getInt16(i * 2, true) / 32768;
    }
    return float32Array;
  };

  // Stop current playback completely
  const stopPlayback = () => {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
        sourceRef.current.disconnect();
      } catch (e) {
        console.log("Source already stopped");
      }
      sourceRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    playheadRef.current = 0;
    audioQueueRef.current = [];
    isPlayingRef.current = false;
    setPlayingNewsletterId(null);
    setIsLoading(null);
  };

  // Close WebSocket connection
  const closeWebSocket = () => {
    if (wsRef.current) {
      wsRef.current.onclose = null; // Remove handler to prevent reconnection
      wsRef.current.close();
    }
    wsRef.current = null;
    reconnectAttemptsRef.current = 0;
  };

  // Play audio chunk
  const playAudioChunk = (base64Audio) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext ||
        window.webkitAudioContext)({
        sampleRate: 44100,
      });
      playheadRef.current = audioContextRef.current.currentTime;
    }

    const float32Array = base64ToPCMFloat32(base64Audio);
    if (!float32Array || float32Array.length === 0) return;

    try {
      const buffer = audioContextRef.current.createBuffer(
        1,
        float32Array.length,
        44100
      );
      buffer.copyToChannel(float32Array, 0);

      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextRef.current.destination);
      sourceRef.current = source;

      const now = audioContextRef.current.currentTime;
      if (playheadRef.current < now + 0.15) playheadRef.current = now + 0.15;

      source.start(playheadRef.current);
      playheadRef.current += buffer.duration;

      source.onended = () => {
        sourceRef.current = null;
        // Check if there are more chunks in queue
        if (audioQueueRef.current.length > 0) {
          const nextChunk = audioQueueRef.current.shift();
          playAudioChunk(nextChunk);
        } else if (!isPlayingRef.current) {
          // All audio chunks played and no more coming
          console.log("All audio playback completed");
        }
      };
    } catch (error) {
      console.error("Error playing audio chunk:", error);
    }
  };

  // Handle WebSocket connection with reconnection
  const initializeWebSocket = (newsletter) => {
    closeWebSocket(); // Close any existing connection

    wsRef.current = new WebSocket("ws://localhost:8080");

    wsRef.current.onopen = () => {
      console.log("WebSocket connected");
      reconnectAttemptsRef.current = 0;
      setIsLoading(null);
      sendTextToMurf(newsletter);
    };

    wsRef.current.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        console.log("Received from server:", msg.type);

        if (msg.type === "audio" && msg.audio) {
          if (isPlayingRef.current) {
            playAudioChunk(msg.audio);
          } else {
            audioQueueRef.current.push(msg.audio);
          }
        } else if (msg.type === "ready") {
          console.log("Murf client ready");
        } else if (msg.type === "synthesis_complete") {
          console.log("Synthesis completed, waiting for audio to finish...");
          // Don't stop immediately, wait for audio queue to empty
          setTimeout(() => {
            if (audioQueueRef.current.length === 0 && !sourceRef.current) {
              console.log("All audio processed, stopping playback");
              stopPlayback();
              closeWebSocket();
            }
          }, 1000);
        } else if (msg.type === "connected") {
          console.log("Connected to audio server");
        } else if (msg.type === "error") {
          console.error("Server error:", msg.message);
          setIsLoading(null);
          setPlayingNewsletterId(null);
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

    wsRef.current.onclose = (event) => {
      console.log("WebSocket disconnected:", event.code, event.reason);

      // Only attempt reconnect if we didn't intentionally close it
      if (
        isPlayingRef.current &&
        reconnectAttemptsRef.current < maxReconnectAttempts
      ) {
        console.log("Attempting to reconnect...");
        reconnectAttemptsRef.current++;
        setTimeout(() => {
          if (isPlayingRef.current) {
            initializeWebSocket(newsletter);
          }
        }, 1000 * reconnectAttemptsRef.current);
      } else {
        setIsLoading(null);
        if (!isPlayingRef.current) {
          setPlayingNewsletterId(null);
        }
      }
    };

    wsRef.current.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
  };

  // Send newsletter text to Murf
  const sendTextToMurf = (newsletter) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      console.error("WebSocket not connected");
      return;
    }

    const textToSend =
      newsletter.audioVersion ||
      `Hello! This is a sample audio for your newsletter titled: "${newsletter.title}"`;

    const voicePreference = newsletter.voicePreference || {
      voice_id: "en-US-ken",
      style: "Conversational",
    };

    wsRef.current.send(
      JSON.stringify({
        type: "speak",
        text: textToSend,
        voicePreference,
      })
    );

    console.log("Sent to Murf:", textToSend.substring(0, 100) + "...");
    isPlayingRef.current = true;
  };

  // Handle play/stop per newsletter
  const handlePlay = (newsletter) => {
    // If clicking the same newsletter that's currently playing, stop it
    if (playingNewsletterId === newsletter._id && isPlayingRef.current) {
      console.log("Stopping current playback");
      stopPlayback();
      closeWebSocket();
      return;
    }

    // Stop any current playback and close connections
    stopPlayback();
    closeWebSocket();

    // Start new playback
    setPlayingNewsletterId(newsletter._id);
    setIsLoading(newsletter._id);
    initializeWebSocket(newsletter);
  };

  useEffect(() => {
    getNewsLetter();

    return () => {
      stopPlayback();
      closeWebSocket();
    };
  }, []);

  if (!newsletters || newsletters.length === 0) {
    return (
      <div className="text-gray-500 text-sm text-center py-8">
        No newsletters found yet.
      </div>
    );
  }

  const handleCopyUrl = async (id) => {
    try {
      const url = `http://localhost:5173/listen?newsletterid=${id}`;
      await navigator.clipboard.writeText(url);
      setCopied(id);

      setTimeout(() => setCopied(null), 2000);
    } catch (err) {
      console.error("Failed to copy URL:", err);
      toast.error("❌ Failed to copy URL");
    }
  };

  return (
    <div className="space-y-4">
      {newsletters.map((newsletter) => (
        <div
          key={newsletter._id}
          className="bg-white p-4 rounded-xl border border-gray-200 hover:border-fuchsia-300 hover:shadow-md transition-all duration-300"
        >
          <div className="flex justify-between items-start">
            <h4 className="font-semibold text-gray-800">
              {newsletter.textSummary?.[0]?.topic || "Untitled"}
            </h4>
            <span className="text-xs text-gray-400">
              {new Date(newsletter.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>

          <p className="text-sm text-gray-600 mt-2">
            {newsletter.textSummary?.[0]?.articles?.[0]?.headline ||
              "No headline available"}
          </p>

          <p className="text-xs text-gray-400 mt-1">
            {newsletter.textSummary?.[0]?.articles?.[0]?.source
              ? `Source: ${newsletter.textSummary?.[0]?.articles?.[0]?.source}`
              : ""}
          </p>

          <div className="mt-4 flex justify-between">
            <button
              onClick={() => handlePlay(newsletter)}
              disabled={isLoading === newsletter._id}
              className="text-sm text-fuchsia-800 font-semibold py-2 px-4 rounded-lg bg-fuchsia-100 hover:bg-fuchsia-200 transition-colors duration-300 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4" />
              <span>
                {isLoading === newsletter._id
                  ? "Loading..."
                  : playingNewsletterId === newsletter._id &&
                    isPlayingRef.current
                  ? "Stop Audio"
                  : "Play Audio"}
              </span>
            </button>
            <button
              onClick={() => handleCopyUrl(newsletter._id)}
              className={`relative overflow-hidden text-sm font-semibold py-2 px-5 rounded-xl 
    transition-all duration-300 flex items-center space-x-2 shadow-md 
    ${
      copied === newsletter._id
        ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
        : "bg-gradient-to-r from-fuchsia-500 to-pink-600 text-white hover:opacity-90"
    }`}
            >
              {copied === newsletter._id ? (
                <>
                  <CheckCircle2 className="w-4 h-4 animate-bounce" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <CopyIcon className="w-4 h-4" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
