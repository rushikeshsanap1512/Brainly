export type ContentType = "youtube" | "twitter" | "article" | "document" | "note";

export interface User {
  id: string;
  username: string;
  createdAt?: string;
}

export interface ContentItem {
  _id: string;
  title: string;
  link?: string;
  notes?: string;
  type: ContentType;
  tags: string[];
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContentPayload {
  title: string;
  link?: string;
  notes?: string;
  type: ContentType;
  tags: string[];
  pinned?: boolean;
}

export interface ShareStatus {
  shared: boolean;
  hash: string | null;
}
