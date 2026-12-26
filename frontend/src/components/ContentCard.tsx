import { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  MessageSquare,
  Pencil,
  Pin,
  StickyNote,
  Trash2,
  Youtube,
} from "lucide-react";
import type { ContentItem, ContentType } from "../types";
import {
  extractDomain,
  extractTwitterHandle,
  extractYouTubeId,
  formatShortDate,
} from "../utils/links";

interface ContentCardProps {
  item: ContentItem;
  onEdit?: (item: ContentItem) => void;
  onDelete?: (id: string) => void;
  onTogglePin?: (id: string) => void;
  onTagClick?: (tag: string) => void;
  readOnly?: boolean;
}

const TYPE_META: Record<
  ContentType,
  { label: string; icon: typeof Globe; badgeClass: string }
> = {
  youtube: {
    label: "Video",
    icon: Youtube,
    badgeClass: "bg-red-50 text-red-700 border-red-100",
  },
  twitter: {
    label: "Post",
    icon: MessageSquare,
    badgeClass: "bg-sky-50 text-sky-700 border-sky-100",
  },
  article: {
    label: "Article",
    icon: Globe,
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  document: {
    label: "Doc",
    icon: FileText,
    badgeClass: "bg-amber-50 text-amber-700 border-amber-100",
  },
  note: {
    label: "Note",
    icon: StickyNote,
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-100",
  },
};

export function ContentCard({
  item,
  onEdit,
  onDelete,
  onTogglePin,
  onTagClick,
  readOnly = false,
}: ContentCardProps) {
  const [copied, setCopied] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const meta = TYPE_META[item.type] || TYPE_META.article;
  const TypeIcon = meta.icon;
  const youtubeId = item.type === "youtube" ? extractYouTubeId(item.link) : null;
  const domain = extractDomain(item.link);
  const twitterHandle = item.type === "twitter" ? extractTwitterHandle(item.link) : null;

  async function handleCopyLink() {
    if (!item.link) return;
    try {
      await navigator.clipboard.writeText(item.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  }

  return (
    <article className="group flex flex-col justify-between rounded-xl bg-white border border-zinc-200/80 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-zinc-300 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all">
      <div>
        {/* Card header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
            >
              <TypeIcon className="h-3 w-3" />
              {meta.label}
            </span>
            {item.pinned && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600">
                <Pin className="h-3 w-3 fill-amber-500 text-amber-500" />
                Pinned
              </span>
            )}
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            {item.link && (
              <>
                <button
                  onClick={handleCopyLink}
                  title="Copy link"
                  className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 transition-colors"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open link"
                  className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </>
            )}

            {!readOnly && onTogglePin && (
              <button
                onClick={() => onTogglePin(item._id)}
                title={item.pinned ? "Unpin" : "Pin to top"}
                className={`p-1.5 rounded-md transition-colors ${
                  item.pinned
                    ? "text-amber-600 hover:bg-amber-50"
                    : "text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100"
                }`}
              >
                <Pin className="h-3.5 w-3.5" />
              </button>
            )}

            {!readOnly && onEdit && (
              <button
                onClick={() => onEdit(item)}
                title="Edit"
                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}

            {!readOnly && onDelete && (
              <>
                {confirmingDelete ? (
                  <div className="flex items-center gap-1 ml-1">
                    <button
                      onClick={() => {
                        onDelete(item._id);
                        setConfirmingDelete(false);
                      }}
                      className="px-2 py-0.5 rounded bg-red-600 text-white text-[11px] font-medium hover:bg-red-700"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setConfirmingDelete(false)}
                      className="px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600 text-[11px] hover:bg-zinc-200"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmingDelete(true)}
                    title="Delete"
                    className="p-1.5 rounded-md text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-[15px] font-semibold text-zinc-900 leading-snug mb-2 break-words">
          {item.link ? (
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-600 transition-colors"
            >
              {item.title}
            </a>
          ) : (
            item.title
          )}
        </h3>

        {/* Embedded YouTube player */}
        {youtubeId && (
          <div className="mb-3 overflow-hidden rounded-lg border border-zinc-200/80 bg-zinc-100 aspect-video">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${youtubeId}`}
              title={item.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        {/* Twitter / X link preview box */}
        {item.type === "twitter" && item.link && (
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-3 block rounded-lg border border-zinc-200 bg-zinc-50/70 p-3 hover:bg-zinc-100/70 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
              <span className="font-medium text-zinc-800">
                {twitterHandle || "X / Twitter Post"}
              </span>
              <span className="text-[11px]">Open on X</span>
            </div>
            <p className="text-xs text-zinc-500 truncate">{item.link}</p>
          </a>
        )}

        {/* Article / Document link pill */}
        {(item.type === "article" || item.type === "document") && item.link && (
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-3 flex items-center gap-2 rounded-lg border border-zinc-200/80 bg-zinc-50 px-3 py-2 text-xs text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80 transition-colors"
          >
            <Globe className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
            <span className="truncate">{domain || item.link}</span>
          </a>
        )}

        {/* Notes */}
        {item.notes && (
          <p className="text-sm text-zinc-600 leading-relaxed whitespace-pre-line line-clamp-5 mb-3">
            {item.notes}
          </p>
        )}
      </div>

      {/* Footer: tags + date */}
      <div className="pt-3 mt-1 border-t border-zinc-100 flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 min-w-0">
          {item.tags.length > 0 ? (
            item.tags.map((tag) => (
              <button
                key={tag}
                onClick={() => onTagClick?.(tag)}
                className="inline-flex items-center rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
              >
                #{tag}
              </button>
            ))
          ) : (
            <span className="text-[11px] text-zinc-400">Untagged</span>
          )}
        </div>
        <time className="text-[11px] text-zinc-400 shrink-0">
          {formatShortDate(item.createdAt)}
        </time>
      </div>
    </article>
  );
}
