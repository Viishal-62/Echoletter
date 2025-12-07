import { useEffect, useRef, useState } from "react";
import { Play, StopCircle, Loader } from "lucide-react";
import { useSearchParams } from "react-router-dom";

export default function ListenPage() {
  const [searchParams] = useSearchParams();
  const newsletterId = searchParams.get("newsletterid");

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("Idle");
  const [showOverlay, setShowOverlay] = useState(false);

  const wsRef = useRef(null);
  const audioContextRef = useRef(null);
  const playheadRef = useRef(0);
  const sourceRef = useRef(null);
  const playbackTimerRef = useRef(null);

  // Convert base64 → Float32 PCM
  const base64ToPCMFloat32 = (base64) => {
    const binary = atob(base64);
    let offset = binary.startsWith("RIFF") ? 44 : 0;
    const len = binary.length - offset;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i + offset);
    const view = new DataView(bytes.buffer);
    const pcm = new Float32Array(len / 2);
    for (let i = 0; i < pcm.length; i++)
      pcm[i] = view.getInt16(i * 2, true) / 32768;
    return pcm;
  };

  const playAudioChunk = (base64Audio) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext ||
        window.webkitAudioContext)({ sampleRate: 44100 });
      playheadRef.current = audioContextRef.current.currentTime;
    }

    const float32Array = base64ToPCMFloat32(base64Audio);
    const buffer = audioContextRef.current.createBuffer(
      1,
      float32Array.length,
      44100
    );
    buffer.copyToChannel(float32Array, 0);

    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);

    const now = audioContextRef.current.currentTime;
    if (playheadRef.current < now + 0.15) playheadRef.current = now + 0.15;

    source.start(playheadRef.current);
    playheadRef.current += buffer.duration;

    source.onended = handlePlaybackComplete;
    sourceRef.current = source;
  };

  const handlePlaybackComplete = () => {
   
    clearTimeout(playbackTimerRef.current);
    playbackTimerRef.current = setTimeout(() => {
      stopPlayback();
      setStatus("✅ Playback complete");
      setShowOverlay(false);
    }, 500);
  };

  const stopPlayback = () => {
    if (sourceRef.current) {
      sourceRef.current.stop();
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    wsRef.current?.close();
    setIsPlaying(false);
    setIsLoading(false);
    setShowOverlay(false);
  };

  const handlePlay = () => {
    if (isPlaying) {
      stopPlayback();
      setStatus("Stopped");
      return;
    }

    if (!newsletterId) {
      alert("No newsletter ID found in URL!");
      return;
    }

    setShowOverlay(true);
    setIsLoading(true);
    setStatus("Connecting to audio server... Please wait 🔄");

    wsRef.current = new WebSocket("ws://localhost:8080");

    wsRef.current.onopen = () => {
      setStatus("Connected! Fetching your newsletter...");
      wsRef.current.send(JSON.stringify({ type: "speak", newsletterId }));
    };

    wsRef.current.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      if (msg.type === "connected") {
        setStatus("Connected to audio stream 🎤");
      } else if (msg.type === "ready") {
        setStatus("Starting voice synthesis...");
        setIsLoading(false);
        setIsPlaying(true);
      } else if (msg.audio) {
        playAudioChunk(msg.audio);
        setStatus("🎶 Streaming audio...");
      } else if (msg.type === "synthesis_complete") {
        handlePlaybackComplete();
      } else if (msg.type === "error") {
        setStatus(`❌ Error: ${msg.message}`);
        stopPlayback();
      }
    };

    wsRef.current.onerror = () => setStatus("❌ WebSocket Error");
    wsRef.current.onclose = () => {
      if (isPlaying) handlePlaybackComplete();
      else setStatus("🔌 Connection closed");
    };
  };

  useEffect(() => {
    return () => {
      wsRef.current?.close();
      stopPlayback();
      clearTimeout(playbackTimerRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-8 relative">
      {showOverlay && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-10">
          <Loader className="w-10 h-10 text-fuchsia-600 animate-spin mb-4" />
          <p className="text-lg font-medium text-gray-700">{status}</p>
          <p className="text-sm text-gray-500 mt-1">Please wait...</p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-8 w-full max-w-lg text-center">
        <h2 className="text-3xl font-bold mb-4 text-fuchsia-700">
          🎧 Listen to Your Newsletter
        </h2>

        <p className="text-gray-600 mb-6">{status}</p>

        <button
          onClick={handlePlay}
          className={`px-6 py-3 bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-700 hover:to-pink-700 text-white rounded-xl flex items-center justify-center gap-2 mx-auto shadow-lg transition-all ${
            isLoading ? "opacity-50 cursor-not-allowed" : ""
          }`}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader className="w-5 h-5 animate-spin" />
          ) : isPlaying ? (
            <StopCircle className="w-5 h-5" />
          ) : (
            <Play className="w-5 h-5" />
          )}
          <span>{isPlaying ? "Stop" : "Play"}</span>
        </button>

        <div className="mt-4 text-xs text-gray-400">
          Newsletter ID: {newsletterId || "—"}
        </div>
      </div>
    </div>
  );
}
