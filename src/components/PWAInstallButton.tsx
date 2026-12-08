import { useState } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface PWAInstallButtonProps {
  variant?: "hero" | "compact";
}

export function PWAInstallButton({ variant = "hero" }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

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
        {isIOS ? "Install on iOS" : "Install on Device"}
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
                  {isIOS ? "Install KathaVoice on iPhone & iPad" : "Install KathaVoice App"}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Run full-screen with faster audio studio access across mobile, laptop, and desktop.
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
                    Tap the <strong className="font-semibold text-slate-900 inline-flex items-center gap-1">Share <Share className="w-3.5 h-3.5 inline" aria-hidden="true" /></strong> button in the Safari toolbar.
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
                  <span>Tap <strong className="font-semibold text-slate-900">Add</strong> to launch KathaVoice like a native iOS app.</span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-slate-500 mt-0.5">01.</span>
                  <span>Open browser menu or click the install icon in your desktop address bar (Chrome, Edge, or Safari).</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-slate-500 mt-0.5">02.</span>
                  <span>Choose <strong className="font-semibold text-slate-900">Install KathaVoice</strong> or <strong className="font-semibold text-slate-900">Add to Dock / Home Screen</strong>.</span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-6 w-full min-h-[44px] py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
