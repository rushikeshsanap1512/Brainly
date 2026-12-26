import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  FileText,
  Globe,
  MessageSquare,
  StickyNote,
  X,
  Youtube,
} from "lucide-react";
import type { ContentItem, ContentPayload, ContentType } from "../types";
import { detectContentTypeFromUrl } from "../utils/links";

interface ContentModalProps {
  open: boolean;
  editingItem: ContentItem | null;
  onClose: () => void;
  onSubmit: (payload: ContentPayload, editingId?: string) => Promise<void>;
}

const TYPE_OPTIONS: { value: ContentType; label: string; icon: typeof Globe }[] = [
  { value: "article", label: "Article", icon: Globe },
  { value: "youtube", label: "YouTube", icon: Youtube },
  { value: "twitter", label: "Post / X", icon: MessageSquare },
  { value: "document", label: "Doc", icon: FileText },
  { value: "note", label: "Note", icon: StickyNote },
];

export function ContentModal({
  open,
  editingItem,
  onClose,
  onSubmit,
}: ContentModalProps) {
  const [type, setType] = useState<ContentType>("article");
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (editingItem) {
      setType(editingItem.type);
      setTitle(editingItem.title);
      setLink(editingItem.link || "");
      setNotes(editingItem.notes || "");
      setTags(editingItem.tags || []);
    } else {
      setType("article");
      setTitle("");
      setLink("");
      setNotes("");
      setTags([]);
    }
    setTagInput("");
    setError("");
  }, [open, editingItem]);

  if (!open) return null;

  function addTagFromInput(raw: string) {
    const cleaned = raw.trim().toLowerCase().replace(/^#/, "");
    if (!cleaned) return;
    if (tags.includes(cleaned) || tags.length >= 10) {
      setTagInput("");
      return;
    }
    setTags((prev) => [...prev, cleaned]);
    setTagInput("");
  }

  function handleTagKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTagFromInput(tagInput);
    } else if (e.key === "Backspace" && !tagInput && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  }

  function handleLinkChange(value: string) {
    setLink(value);
    if (!editingItem) {
      const detected = detectContentTypeFromUrl(value);
      if (detected) {
        setType(detected);
      }
    }
  }

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const finalTags = tagInput.trim()
      ? Array.from(new Set([...tags, tagInput.trim().toLowerCase().replace(/^#/, "")]))
      : tags;

    if (!title.trim()) {
      setError("Please add a title.");
      return;
    }

    if (type !== "note" && !link.trim()) {
      setError("Please paste a valid URL, or switch the type to Note.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(
        {
          title: title.trim(),
          link: type === "note" ? link.trim() : link.trim(),
          notes: notes.trim(),
          type,
          tags: finalTags,
        },
        editingItem?._id
      );
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save item");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-zinc-900/40 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white border border-zinc-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
          <h2 className="text-base font-semibold text-zinc-900">
            {editingItem ? "Edit item" : "Save to your brain"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
          {/* Type selector */}
          <div>
            <label className="block text-xs font-medium text-zinc-600 mb-2">
              Content type
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {TYPE_OPTIONS.map(({ value, label, icon: Icon }) => {
                const active = type === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setType(value)}
                    className={`flex flex-col items-center gap-1 rounded-lg border py-2 px-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Link */}
          <div>
            <label className="block text-xs font-medium text-zinc-600 mb-1.5">
              Link {type === "note" && <span className="text-zinc-400">(optional)</span>}
            </label>
            <input
              type="url"
              value={link}
              onChange={(e) => handleLinkChange(e.target.value)}
              placeholder={
                type === "youtube"
                  ? "https://www.youtube.com/watch?v=..."
                  : type === "twitter"
                  ? "https://x.com/username/status/..."
                  : "https://..."
              }
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-zinc-600 mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. System Design Primer, React Hooks Deep Dive..."
              required
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-zinc-600 mb-1.5">
              Notes <span className="text-zinc-400">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key takeaways, timestamps, or why you saved this..."
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 resize-none"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-medium text-zinc-600 mb-1.5">
              Tags <span className="text-zinc-400">(press Enter or comma)</span>
            </label>
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/15">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                    className="text-zinc-400 hover:text-zinc-700"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                onBlur={() => addTagFromInput(tagInput)}
                placeholder={tags.length === 0 ? "react, backend, interview..." : ""}
                className="flex-1 min-w-[120px] py-0.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
            >
              {submitting
                ? "Saving..."
                : editingItem
                ? "Save changes"
                : "Add to Brain"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
