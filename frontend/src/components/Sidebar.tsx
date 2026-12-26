import {
  FileText,
  Globe,
  Hash,
  Layers,
  LogOut,
  MessageSquare,
  Pin,
  StickyNote,
  X,
  Youtube,
} from "lucide-react";
import { Logo } from "./Logo";
import type { ContentType } from "../types";

export type FilterKey = "all" | "pinned" | ContentType;

interface SidebarProps {
  activeFilter: FilterKey;
  activeTag: string | null;
  onSelectFilter: (filter: FilterKey) => void;
  onSelectTag: (tag: string | null) => void;
  counts: Record<FilterKey, number>;
  tags: { name: string; count: number }[];
  username?: string;
  onLogout?: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  readOnly?: boolean;
}

const NAV_ITEMS: { key: FilterKey; label: string; icon: typeof Layers }[] = [
  { key: "all", label: "All items", icon: Layers },
  { key: "pinned", label: "Pinned", icon: Pin },
  { key: "youtube", label: "Videos", icon: Youtube },
  { key: "twitter", label: "Posts / X", icon: MessageSquare },
  { key: "article", label: "Articles", icon: Globe },
  { key: "document", label: "Documents", icon: FileText },
  { key: "note", label: "Notes", icon: StickyNote },
];

export function Sidebar({
  activeFilter,
  activeTag,
  onSelectFilter,
  onSelectTag,
  counts,
  tags,
  username,
  onLogout,
  mobileOpen,
  onCloseMobile,
  readOnly = false,
}: SidebarProps) {
  const content = (
    <div className="flex h-full flex-col bg-white border-r border-zinc-200/80 w-64">
      <div className="flex items-center justify-between px-5 h-16 border-b border-zinc-100">
        <Logo size="sm" />
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-md text-zinc-500 hover:bg-zinc-100"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <p className="px-2.5 mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Library
          </p>
          <nav className="space-y-0.5">
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const isActive = activeFilter === key && !activeTag;
              return (
                <button
                  key={key}
                  onClick={() => {
                    onSelectTag(null);
                    onSelectFilter(key);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "bg-zinc-900 text-white font-medium"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? "text-zinc-200" : "text-zinc-400"
                      }`}
                    />
                    {label}
                  </span>
                  <span
                    className={`text-xs tabular-nums ${
                      isActive ? "text-zinc-300" : "text-zinc-400"
                    }`}
                  >
                    {counts[key] ?? 0}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {tags.length > 0 && (
          <div>
            <div className="flex items-center justify-between px-2.5 mb-2">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Tags
              </p>
              {activeTag && (
                <button
                  onClick={() => onSelectTag(null)}
                  className="text-[11px] text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="space-y-0.5">
              {tags.map((tag) => {
                const isSelected = activeTag === tag.name;
                return (
                  <button
                    key={tag.name}
                    onClick={() => {
                      onSelectTag(isSelected ? null : tag.name);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
                      isSelected
                        ? "bg-indigo-50 text-indigo-700 font-medium"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Hash className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                      <span className="truncate">{tag.name}</span>
                    </span>
                    <span className="text-xs text-zinc-400 tabular-nums">
                      {tag.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {!readOnly && username && (
        <div className="p-3 border-t border-zinc-100">
          <div className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-zinc-50 border border-zinc-200/60">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-7 w-7 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center uppercase shrink-0">
                {username.slice(0, 2)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-zinc-900 truncate">
                  @{username}
                </p>
                <p className="text-[11px] text-zinc-500">Personal vault</p>
              </div>
            </div>
            {onLogout && (
              <button
                onClick={onLogout}
                title="Sign out"
                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 transition-colors"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-30">
        {content}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-zinc-900/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
