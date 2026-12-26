import { useState } from "react";
import { Check, Copy, ExternalLink, Globe, Lock, X } from "lucide-react";

interface ShareModalProps {
  open: boolean;
  shared: boolean;
  hash: string | null;
  itemCount: number;
  loading: boolean;
  onClose: () => void;
  onToggleShare: (enable: boolean) => Promise<void>;
}

export function ShareModal({
  open,
  shared,
  hash,
  itemCount,
  loading,
  onClose,
  onToggleShare,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const shareUrl = hash ? `${window.location.origin}/share/${hash}` : "";

  async function handleCopy() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore if clipboard blocked
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-zinc-900/40 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white border border-zinc-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
          <h2 className="text-base font-semibold text-zinc-900">
            Share your Brain
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4">
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 rounded-lg p-2 ${
                  shared
                    ? "bg-indigo-100 text-indigo-700"
                    : "bg-zinc-200/70 text-zinc-600"
                }`}
              >
                {shared ? (
                  <Globe className="h-4 w-4" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-900">
                  {shared ? "Public link is active" : "Your brain is private"}
                </p>
                <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                  {shared
                    ? `Anyone with the link can view your ${itemCount} saved ${
                        itemCount === 1 ? "item" : "items"
                      } in read-only mode.`
                    : "Turn on sharing to generate a read-only link you can send to friends or teammates."}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => onToggleShare(!shared)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors disabled:opacity-50 ${
                shared ? "bg-indigo-600" : "bg-zinc-300"
              }`}
              role="switch"
              aria-checked={shared}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  shared ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {shared && shareUrl && (
            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-zinc-600">
                Public read-only link
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700 focus:outline-none"
                />
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800 transition-colors shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                Open public preview
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
