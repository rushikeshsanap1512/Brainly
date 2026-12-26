import { CheckCircle2, AlertCircle, X } from "lucide-react";

export interface ToastState {
  message: string;
  tone: "success" | "error";
}

export function Toast({
  toast,
  onClose,
}: {
  toast: ToastState | null;
  onClose: () => void;
}) {
  if (!toast) return null;

  const isError = toast.tone === "error";

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div
        className={`flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm shadow-lg ${
          isError
            ? "bg-white border-red-200 text-red-700"
            : "bg-zinc-900 border-zinc-800 text-white"
        }`}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        )}
        <span className="leading-snug">{toast.message}</span>
        <button
          onClick={onClose}
          className={`ml-2 p-0.5 rounded ${
            isError
              ? "text-red-400 hover:text-red-600"
              : "text-zinc-400 hover:text-white"
          }`}
          aria-label="Dismiss notification"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
