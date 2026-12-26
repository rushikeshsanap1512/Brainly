import type { ContentType } from "../types";

export function extractYouTubeId(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return url.pathname.slice(1).split("/")[0] || null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname === "/watch") {
        return url.searchParams.get("v");
      }
      const shortsMatch = url.pathname.match(/^\/shorts\/([^/?]+)/);
      if (shortsMatch) return shortsMatch[1];

      const embedMatch = url.pathname.match(/^\/embed\/([^/?]+)/);
      if (embedMatch) return embedMatch[1];
    }
    return null;
  } catch {
    return null;
  }
}

export function extractDomain(rawUrl?: string): string {
  if (!rawUrl) return "";
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function extractTwitterHandle(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "x.com" || host === "twitter.com" || host === "mobile.twitter.com") {
      const firstSegment = url.pathname.split("/").filter(Boolean)[0];
      if (firstSegment && !["i", "home", "explore", "search"].includes(firstSegment)) {
        return `@${firstSegment}`;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function detectContentTypeFromUrl(rawUrl: string): ContentType | null {
  const lower = rawUrl.trim().toLowerCase();
  if (!lower) return null;
  if (lower.includes("youtube.com/") || lower.includes("youtu.be/")) {
    return "youtube";
  }
  if (lower.includes("twitter.com/") || lower.includes("x.com/")) {
    return "twitter";
  }
  if (
    lower.endsWith(".pdf") ||
    lower.includes("docs.google.com") ||
    lower.includes("notion.so") ||
    lower.includes("notion.site")
  ) {
    return "document";
  }
  return null;
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });
}
