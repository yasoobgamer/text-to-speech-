import { useState } from "react";
import { Check, Copy, Download, Link2, MessageCircle, Share2, X } from "lucide-react";
import { base64ToWavBlob } from "../utils/audioUtils";
import { buildShareableStoryUrl, SharedStoryPayload, triggerNativeShare } from "../utils/shareUtils";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "app" | "story";
  story?: SharedStoryPayload;
  audioBase64?: string;
  voiceLabel?: string;
}

export function ShareModal({
  isOpen,
  onClose,
  mode,
  story,
  audioBase64,
  voiceLabel,
}: ShareModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  if (!isOpen) return null;

  const appUrl = window.location.origin;
  const storyUrl = story && story.script.trim() ? buildShareableStoryUrl(story) : appUrl;
  const shareTitle = mode === "story" && story?.title ? story.title : "KathaVoice — AI Story & Voice Studio";
  const shareSummary =
    mode === "story" && story?.script
      ? `${shareTitle}${voiceLabel ? ` (${voiceLabel})` : ""}\n\n${story.script.slice(0, 240)}${story.script.length > 240 ? "..." : ""}`
      : "Create AI stories and listen across 428 real Indian and global voices on mobile, iOS, and desktop.";

  const copyText = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setStatusNote(`${label} copied to clipboard.`);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setStatusNote("Could not access clipboard on this browser.");
    }
  };

  const handleNativeShare = async () => {
    const res = await triggerNativeShare({
      title: shareTitle,
      text: shareSummary,
      url: mode === "story" ? storyUrl : appUrl,
      audioBase64,
      fileName: shareTitle,
    });
    if (res === "shared") {
      onClose();
    } else if (res === "unsupported") {
      setStatusNote("System share sheet is unavailable in this browser — use copy or download below.");
    }
  };

  const handleDownloadWav = () => {
    if (!audioBase64) return;
    const blob = base64ToWavBlob(audioBase64);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const slug = shareTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    a.download = `${slug || "kathavoice-story"}.wav`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${shareSummary}\n\n${mode === "story" ? storyUrl : appUrl}`
  )}`;

  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-dialog-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl border border-slate-200 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="share-dialog-title" className="font-serif text-lg font-semibold text-slate-900">
              {mode === "story" ? "Share Story & Audio" : "Share KathaVoice"}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {mode === "story"
                ? "Send the playable story link, audio file, or script across any phone, tablet, or computer."
                : "Share the installable studio link with friends on Android, iOS, macOS, or Windows."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close share dialog"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-2.5">
          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full min-h-[44px] px-4 py-2.5 inline-flex items-center justify-center gap-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              {audioBase64 ? "Share Audio & Story via Device" : "Share via Device Menu"}
            </button>
          )}

          {mode === "story" && story?.script.trim() && (
            <button
              type="button"
              onClick={() => copyText("story-link", storyUrl, "Shareable story link")}
              className="w-full min-h-[44px] px-4 py-2.5 inline-flex items-center justify-between text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Link2 className="w-4 h-4 text-slate-600" aria-hidden="true" />
                Copy Story Link
              </span>
              {copiedKey === "story-link" ? (
                <Check className="w-4 h-4 text-blue-700" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => copyText("app-link", appUrl, "App link")}
            className="w-full min-h-[44px] px-4 py-2.5 inline-flex items-center justify-between text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Link2 className="w-4 h-4 text-slate-600" aria-hidden="true" />
              Copy App Link
            </span>
            {copiedKey === "app-link" ? (
              <Check className="w-4 h-4 text-blue-700" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
            )}
          </button>

          {mode === "story" && story?.script.trim() && (
            <button
              type="button"
              onClick={() =>
                copyText("script", `${story.title ? `${story.title}\n\n` : ""}${story.script}`, "Story script")
              }
              className="w-full min-h-[44px] px-4 py-2.5 inline-flex items-center justify-between text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Copy className="w-4 h-4 text-slate-600" aria-hidden="true" />
                Copy Story Script
              </span>
              {copiedKey === "script" ? (
                <Check className="w-4 h-4 text-blue-700" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
              )}
            </button>
          )}

          {audioBase64 && (
            <button
              type="button"
              onClick={handleDownloadWav}
              className="w-full min-h-[44px] px-4 py-2.5 inline-flex items-center justify-between text-sm font-medium text-slate-800 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Download className="w-4 h-4 text-slate-600" aria-hidden="true" />
                Download Audio File (.wav)
              </span>
            </button>
          )}

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] px-4 py-2.5 inline-flex items-center justify-between text-sm font-medium text-slate-800 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-slate-600" aria-hidden="true" />
              Send via WhatsApp
            </span>
          </a>
        </div>

        {statusNote && <p className="mt-3 text-xs text-blue-800 font-medium">{statusNote}</p>}
      </div>
    </div>
  );
}
