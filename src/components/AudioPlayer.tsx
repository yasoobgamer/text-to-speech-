import { useEffect, useRef, useState } from "react";
import { Download, Pause, Play, Share2, Volume2 } from "lucide-react";
import { base64ToBlobUrl, base64ToWavBlob } from "../utils/audioUtils";
import { SharedStoryPayload, triggerNativeShare } from "../utils/shareUtils";
import { ShareModal } from "./ShareModal";

interface AudioPlayerProps {
  audioBase64: string;
  title: string;
  subtitle?: string;
  modelUsed?: string;
  autoPlay?: boolean;
  storyPayload?: SharedStoryPayload;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function AudioPlayer({
  audioBase64,
  title,
  subtitle,
  modelUsed,
  autoPlay = false,
  storyPayload,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [blobUrl, setBlobUrl] = useState<string>("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    const nextUrl = base64ToBlobUrl(audioBase64);
    setBlobUrl(nextUrl);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);

    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [audioBase64]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !blobUrl) return;
    el.playbackRate = playbackRate;
    if (autoPlay) {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [blobUrl, autoPlay]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = audioRef.current;
    const val = Number(e.target.value);
    if (el && Number.isFinite(val)) {
      el.currentTime = val;
      setCurrentTime(val);
    }
  };

  const handleDownload = () => {
    const blob = base64ToWavBlob(audioBase64);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const safeSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    a.download = `${safeSlug || "kathavoice-story"}.wav`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleShareClick = async () => {
    const res = await triggerNativeShare({
      title: title || "KathaVoice Audio Story",
      text: subtitle ? `${title} — ${subtitle}` : title,
      url: window.location.origin,
      audioBase64,
      fileName: title,
    });
    if (res === "unsupported") {
      setShowShareModal(true);
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      <div className="border border-slate-200 bg-slate-50 rounded-xl p-4">
        <audio
          ref={audioRef}
          src={blobUrl || undefined}
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
          onEnded={() => setIsPlaying(false)}
        />

        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-semibold text-slate-900 truncate">{title}</h4>
            {(subtitle || modelUsed) && (
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {subtitle}
                {subtitle && modelUsed ? " · " : ""}
                {modelUsed ? `Synthesized (${modelUsed === "gemini-3.8-flash-tts" ? "Studio Expressive" : "Fast HD"})` : ""}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShareClick}
              className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              Share
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              WAV
            </button>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause audio" : "Play audio"}
            className="w-11 h-11 flex items-center justify-center rounded-full bg-blue-700 hover:bg-blue-800 text-white transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
            )}
          </button>

          <div className="flex-1 min-w-[160px]">
            <div className="relative flex items-center py-2 sm:py-1">
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                aria-label="Audio timeline"
                className="w-full h-2 sm:h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-700"
              />
            </div>
            <div className="flex items-center justify-between mt-1 text-[11px] font-mono tabular-nums text-slate-500">
              <span>{formatTime(currentTime)}</span>
              <div className="flex items-center gap-1">
                <Volume2 className="w-3 h-3 text-slate-400" aria-hidden="true" />
                <span>{Math.round(progressPct)}%</span>
              </div>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5 shrink-0">
            {[0.85, 1, 1.15].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setPlaybackRate(rate)}
                className={`min-h-[36px] sm:min-h-0 px-2.5 sm:px-2 py-1 text-[11px] font-mono tabular-nums rounded-md transition-colors cursor-pointer ${
                  playbackRate === rate
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>
        </div>
      </div>

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        mode="story"
        story={
          storyPayload || {
            title,
            script: subtitle || title,
          }
        }
        audioBase64={audioBase64}
        voiceLabel={subtitle}
      />
    </>
  );
}
