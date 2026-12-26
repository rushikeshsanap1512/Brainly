import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Menu, Plus, Search, Share2, X } from "lucide-react";
import { api, getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Sidebar, type FilterKey } from "../components/Sidebar";
import { ContentCard } from "../components/ContentCard";
import { ContentModal } from "../components/ContentModal";
import { ShareModal } from "../components/ShareModal";
import { Toast, type ToastState } from "../components/Toast";
import type { ContentItem, ContentPayload, ShareStatus } from "../types";

export function Dashboard() {
  const { user, logout } = useAuth();

  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);

  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareStatus, setShareStatus] = useState<ShareStatus>({
    shared: false,
    hash: null,
  });
  const [shareLoading, setShareLoading] = useState(false);

  const [toast, setToast] = useState<ToastState | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback(
    (message: string, tone: "success" | "error" = "success") => {
      setToast({ message, tone });
      setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3000);
    },
    []
  );

  const fetchItems = useCallback(async () => {
    try {
      const res = await api.get<{ content: ContentItem[] }>("/content");
      setItems(res.data.content || []);
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to load saved items"), "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const fetchShareStatus = useCallback(async () => {
    try {
      const res = await api.get<ShareStatus>("/brain/share/status");
      setShareStatus(res.data);
    } catch {
      // Non-blocking
    }
  }, []);

  useEffect(() => {
    fetchItems();
    fetchShareStatus();
  }, [fetchItems, fetchShareStatus]);

  // Press "/" anywhere outside an input to focus search
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const counts = useMemo<Record<FilterKey, number>>(() => {
    return {
      all: items.length,
      pinned: items.filter((i) => i.pinned).length,
      youtube: items.filter((i) => i.type === "youtube").length,
      twitter: items.filter((i) => i.type === "twitter").length,
      article: items.filter((i) => i.type === "article").length,
      document: items.filter((i) => i.type === "document").length,
      note: items.filter((i) => i.type === "note").length,
    };
  }, [items]);

  const tags = useMemo(() => {
    const map = new Map<string, number>();
    items.forEach((item) => {
      item.tags.forEach((t) => {
        map.set(t, (map.get(t) || 0) + 1);
      });
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeTag) {
        if (!item.tags.includes(activeTag)) return false;
      } else if (activeFilter === "pinned") {
        if (!item.pinned) return false;
      } else if (activeFilter !== "all") {
        if (item.type !== activeFilter) return false;
      }

      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.notes || "").toLowerCase().includes(q) ||
        (item.link || "").toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, activeFilter, activeTag, searchQuery]);

  async function handleSaveContent(payload: ContentPayload, editingId?: string) {
    try {
      if (editingId) {
        const res = await api.put<{ content: ContentItem }>(
          `/content/${editingId}`,
          payload
        );
        setItems((prev) =>
          prev.map((item) => (item._id === editingId ? res.data.content : item))
        );
        showToast("Item updated");
      } else {
        const res = await api.post<{ content: ContentItem }>("/content", payload);
        setItems((prev) => [res.data.content, ...prev]);
        showToast("Saved to your brain");
      }
    } catch (err) {
      throw new Error(getErrorMessage(err, "Failed to save item"));
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.delete(`/content/${id}`);
      setItems((prev) => prev.filter((item) => item._id !== id));
      showToast("Item deleted");
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to delete item"), "error");
    }
  }

  async function handleTogglePin(id: string) {
    try {
      const res = await api.patch<{ content: ContentItem }>(`/content/${id}/pin`);
      setItems((prev) =>
        prev
          .map((item) => (item._id === id ? res.data.content : item))
          .sort((a, b) => {
            if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
            return (
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
          })
      );
      showToast(res.data.content.pinned ? "Pinned to top" : "Unpinned");
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to update pin"), "error");
    }
  }

  async function handleToggleShare(enable: boolean) {
    setShareLoading(true);
    try {
      const res = await api.post<ShareStatus>("/brain/share", { share: enable });
      setShareStatus({ shared: res.data.shared, hash: res.data.hash });
      showToast(enable ? "Public share link enabled" : "Public link disabled");
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to update share settings"), "error");
    } finally {
      setShareLoading(false);
    }
  }

  const headingLabel = activeTag
    ? `#${activeTag}`
    : activeFilter === "all"
    ? "All saved items"
    : activeFilter === "pinned"
    ? "Pinned items"
    : activeFilter === "youtube"
    ? "Videos"
    : activeFilter === "twitter"
    ? "Posts / X"
    : activeFilter === "article"
    ? "Articles"
    : activeFilter === "document"
    ? "Documents"
    : "Notes";

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar
        activeFilter={activeFilter}
        activeTag={activeTag}
        onSelectFilter={setActiveFilter}
        onSelectTag={setActiveTag}
        counts={counts}
        tags={tags}
        username={user?.username}
        onLogout={logout}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="lg:pl-64 min-h-screen flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 bg-canvas/90 backdrop-blur border-b border-zinc-200/70 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="relative flex-1">
              <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles, notes, or tags... ( / )"
                className="w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-8 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShareModalOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                shareStatus.shared
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100/70"
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">Share Brain</span>
            </button>

            <button
              onClick={() => {
                setEditingItem(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add item</span>
            </button>
          </div>
        </header>

        {/* Main workspace */}
        <main className="flex-1 px-4 sm:px-6 py-6 max-w-6xl w-full mx-auto">
          <div className="flex items-baseline justify-between mb-6">
            <div>
              <h1 className="text-xl font-semibold text-zinc-900">
                {headingLabel}
              </h1>
              <p className="text-xs text-zinc-500 mt-0.5">
                {filteredItems.length}{" "}
                {filteredItems.length === 1 ? "item" : "items"}
                {searchQuery ? ` matching "${searchQuery}"` : ""}
              </p>
            </div>
            {(activeTag || activeFilter !== "all" || searchQuery) && (
              <button
                onClick={() => {
                  setActiveTag(null);
                  setActiveFilter("all");
                  setSearchQuery("");
                }}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                Reset filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-44 rounded-xl bg-white border border-zinc-200/80 animate-pulse"
                />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/70 px-6 py-16 text-center">
              <p className="text-sm font-medium text-zinc-800">
                {items.length === 0
                  ? "Your brain is empty — let's save your first link or note."
                  : "No items match your current filter."}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {items.length === 0
                  ? "Save YouTube tutorials, X threads, technical articles, or quick notes."
                  : "Try clearing the search query or switching categories."}
              </p>
              {items.length === 0 && (
                <button
                  onClick={() => {
                    setEditingItem(null);
                    setModalOpen(true);
                  }}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Add your first item
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
              {filteredItems.map((item) => (
                <ContentCard
                  key={item._id}
                  item={item}
                  onEdit={(it) => {
                    setEditingItem(it);
                    setModalOpen(true);
                  }}
                  onDelete={handleDelete}
                  onTogglePin={handleTogglePin}
                  onTagClick={(tag) => setActiveTag(tag)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <ContentModal
        open={modalOpen}
        editingItem={editingItem}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleSaveContent}
      />

      <ShareModal
        open={shareModalOpen}
        shared={shareStatus.shared}
        hash={shareStatus.hash}
        itemCount={items.length}
        loading={shareLoading}
        onClose={() => setShareModalOpen(false)}
        onToggleShare={handleToggleShare}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
