import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  Globe,
  Pin,
  Search,
  Share2,
  StickyNote,
  Youtube,
} from "lucide-react";
import { Logo } from "../components/Logo";
import { useAuth } from "../context/AuthContext";

export function Landing() {
  const { token } = useAuth();

  return (
    <div className="min-h-screen bg-canvas text-zinc-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-canvas/90 backdrop-blur border-b border-zinc-200/70">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/">
            <Logo size="sm" />
          </Link>
          <div className="flex items-center gap-3">
            {token ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
              >
                Open Workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/signin"
                  className="px-3.5 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-5 pt-16 pb-14 sm:pt-24 sm:pb-20">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 mb-6">
              <Bookmark className="h-3.5 w-3.5 text-indigo-600" />
              Personal knowledge hub
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 leading-[1.12]">
              Keep every useful link, video, and note in one calm place.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-zinc-600 leading-relaxed">
              Brainly is your second brain for the web. Save YouTube lectures,
              X threads, technical docs, and quick notes — organize them with
              tags, find anything in milliseconds, and share your curated list
              with a single link.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={token ? "/dashboard" : "/signup"}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
              >
                {token ? "Go to your Brain" : "Create free account"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!token && (
                <Link
                  to="/signin"
                  className="inline-flex items-center rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
                >
                  Sign in
                </Link>
              )}
            </div>
          </div>

          {/* Realistic preview mockup */}
          <div className="mt-14 rounded-2xl border border-zinc-200 bg-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 bg-zinc-50/70">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
              </div>
              <div className="text-xs text-zinc-400 font-medium">
                brainly.app / dashboard
              </div>
              <div className="w-10" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 sm:p-6 bg-canvas/60">
              <div className="rounded-xl border border-zinc-200/80 bg-white p-4">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="inline-flex items-center gap-1 rounded-md bg-red-50 border border-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
                    <Youtube className="h-3 w-3" /> Video
                  </span>
                  <Pin className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                </div>
                <p className="text-sm font-semibold text-zinc-900">
                  PostgreSQL Indexing Explained Visually
                </p>
                <p className="mt-1.5 text-xs text-zinc-500 leading-relaxed">
                  Great breakdown of B-Tree vs GIN indexes and when composite
                  keys matter in production queries.
                </p>
                <div className="mt-3 flex gap-1.5">
                  <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600">
                    #databases
                  </span>
                  <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600">
                    #backend
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200/80 bg-white p-4">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    <Globe className="h-3 w-3" /> Article
                  </span>
                </div>
                <p className="text-sm font-semibold text-zinc-900">
                  System Design Primer — GitHub
                </p>
                <p className="mt-1.5 text-xs text-zinc-500 leading-relaxed">
                  Review load balancing, caching strategies, and rate limiting
                  chapters before technical interviews.
                </p>
                <div className="mt-3 flex gap-1.5">
                  <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600">
                    #system-design
                  </span>
                  <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600">
                    #interview
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200/80 bg-white p-4">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 border border-indigo-100 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                    <StickyNote className="h-3 w-3" /> Note
                  </span>
                </div>
                <p className="text-sm font-semibold text-zinc-900">
                  JWT Auth Checklist
                </p>
                <p className="mt-1.5 text-xs text-zinc-500 leading-relaxed">
                  Always hash passwords with bcrypt, validate inputs with Zod,
                  set token expiry, and wrap jwt.verify in try/catch.
                </p>
                <div className="mt-3 flex gap-1.5">
                  <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600">
                    #security
                  </span>
                  <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600">
                    #nodejs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-zinc-200/70 bg-white">
          <div className="max-w-5xl mx-auto px-5 py-16 grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div>
              <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-800 mb-3">
                <Bookmark className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-900">
                Save any format
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                Paste a YouTube video, X post, article, doc, or write a quick
                standalone note. URLs are detected automatically.
              </p>
            </div>

            <div>
              <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-800 mb-3">
                <Search className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-900">
                Instant search & tags
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                Filter by category, pin your most-used references to the top,
                and search across titles, notes, and tags in real time.
              </p>
            </div>

            <div>
              <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-800 mb-3">
                <Share2 className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-900">
                One-click public sharing
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                Generate a clean read-only URL for your collection whenever you
                want to share study resources — and revoke it anytime.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200/70 bg-canvas">
        <div className="max-w-5xl mx-auto px-5 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <span>Brainly — Personal Second Brain</span>
          <span>Built with React, TypeScript, Express & MongoDB</span>
        </div>
      </footer>
    </div>
  );
}
