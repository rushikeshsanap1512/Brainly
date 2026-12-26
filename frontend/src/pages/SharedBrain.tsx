import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Menu, Search, X } from "lucide-react";
import { api, getErrorMessage } from "../api/client";
import { Sidebar, type FilterKey } from "../components/Sidebar";
import { ContentCard } from "../components/ContentCard";
import { Logo } from "../components/Logo";
import type { ContentItem } from "../types";

export function SharedBrain() {
  const { shareLink } = useParams<{ shareLink: string }>();

  const [ownerUsername, setOwnerUsername] = useState("");
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (!shareLink) return;
    setLoading(true);
    setError("");

    api
      .get<{ username: string; content: ContentItem[] }>(`/brain/${shareLink}`)
      .then((res) => {
        setOwnerUsername(res.data.username);
        setItems(res.data.content || []);
      })
      .catch((err) => {
        setError(getErrorMessage(err, "This shared brain could not be found."));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [shareLink]);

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
      item.tags.forEach((t) => map.set(t, (map.get(t) || 0) + 1));
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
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
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, activeFilter, activeTag, searchQuery]);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm text-zinc-500">
          <span className="h-4 w-4 rounded-full border-2 border-zinc-300 border-t-zinc-800 animate-spin" />
          Loading shared brain...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center px-4 text-center">
        <Logo />
        <h1 className="mt-6 text-xl font-semibold text-zinc-900">
          Shared brain unavailable
        </h1>
        <p className="mt-2 text-sm text-zinc-500 max-w-sm">{error}</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Back to Brainly
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar
        activeFilter={activeFilter}
        activeTag={activeTag}
        onSelectFilter={setActiveFilter}
        onSelectTag={setActiveTag}
        counts={counts}
        tags={tags}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        readOnly
      />

      <div className="lg:pl-64 min-h-screen flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-canvas/90 backdrop-blur border-b border-zinc-200/70 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-zinc-200 bg-white text-zinc-600"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="relative flex-1">
              <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search this collection..."
                className="w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-8 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <Link
            to="/signup"
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-zinc-800 transition-colors shrink-0"
          >
            Build your own
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-6 max-w-6xl w-full mx-auto">
          <div className="mb-6">
            <span className="inline-block rounded-full bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 mb-2">
              Shared Collection
            </span>
            <h1 className="text-xl font-semibold text-zinc-900">
              @{ownerUsername}&apos;s Second Brain
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              {filteredItems.length}{" "}
              {filteredItems.length === 1 ? "item" : "items"} shared publicly
            </p>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/70 px-6 py-16 text-center text-sm text-zinc-500">
              No items found in this view.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
              {filteredItems.map((item) => (
                <ContentCard
                  key={item._id}
                  item={item}
                  onTagClick={(tag) => setActiveTag(tag)}
                  readOnly
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
