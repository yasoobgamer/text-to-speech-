import { useState } from "react";
import { Check, Copy, Download, Share, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface PWAInstallButtonProps {
  variant?: "hero" | "compact";
}

export function PWAInstallButton({ variant = "hero" }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleCopyAppLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === "compact"
            ? "inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            : "inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        }
      >
        <Download className="w-4 h-4" aria-hidden="true" />
        Install App
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuideModal(true)}
        className={
          variant === "compact"
            ? "inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            : "inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        }
      >
        <Smartphone className="w-4 h-4" aria-hidden="true" />
        {isIOS ? "Install on iOS" : "Install App"}
      </button>

      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl border border-slate-200 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="install-guide-title" className="font-serif text-lg font-semibold text-slate-900">
                  Install KathaVoice on Any Device
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Works as a standalone app on iPhone, iPad, Android, Windows PC, Mac, and Chromebook.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close install guide"
                onClick={() => setShowGuideModal(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-slate-500 mt-0.5">01.</span>
                  <span>
                    Open this page in <strong className="font-semibold text-slate-900">Safari</strong> on your iPhone or iPad and tap the{" "}
                    <strong className="font-semibold text-slate-900 inline-flex items-center gap-1">
                      Share <Share className="w-3.5 h-3.5 inline" aria-hidden="true" />
                    </strong>{" "}
                    button.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-slate-500 mt-0.5">02.</span>
                  <span>
                    Scroll down and tap <strong className="font-semibold text-slate-900">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-slate-500 mt-0.5">03.</span>
                  <span>
                    Tap <strong className="font-semibold text-slate-900">Add</strong> to launch KathaVoice full-screen from your home screen.
                  </span>
                </li>
              </ol>
            ) : (
              <div className="mt-4 space-y-3 text-sm text-slate-700">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs font-semibold text-slate-900">Android / Windows / Chromebook (Chrome or Edge)</p>
                  <p className="text-xs text-slate-600 mt-1">
                    Open the browser menu or click the Install icon in the address bar and choose{" "}
                    <strong className="text-slate-900">Install KathaVoice</strong>.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs font-semibold text-slate-900">Mac (Safari) &amp; iPhone / iPad</p>
                  <p className="text-xs text-slate-600 mt-1">
                    In macOS Safari click <strong className="text-slate-900">File → Add to Dock</strong>. On iPhone/iPad Safari tap{" "}
                    <strong className="text-slate-900">Share → Add to Home Screen</strong>.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleCopyAppLink}
                className="flex-1 min-h-[44px] px-4 py-2.5 inline-flex items-center justify-center gap-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                {copiedLink ? "App Link Copied" : "Copy Link for Another Device"}
              </button>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="flex-1 min-h-[44px] py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
