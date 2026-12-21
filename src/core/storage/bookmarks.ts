import type { DeepLinkPayload } from '../../data/deepLink';

export type BookmarkKind =
  | 'atlas-node'
  | 'scale'
  | 'style'
  | 'lick'
  | 'quick-ref'
  | 'topic'
  | 'lesson';

export interface BookmarkItem {
  id: string;
  kind: BookmarkKind;
  targetId: string;
  titleZh: string;
  subtitleEn: string;
  deepLink: DeepLinkPayload;
  createdAt: number;
}

const STORAGE_KEY = 'fretlab:v1:bookmarks';

export function makeBookmarkId(kind: BookmarkKind, targetId: string): string {
  return `${kind}:${targetId}`;
}

export function loadBookmarks(): BookmarkItem[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { schemaVersion?: number; items?: BookmarkItem[] };
    if (Array.isArray(parsed?.items)) {
      return parsed.items;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveBookmarks(items: readonly BookmarkItem[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ schemaVersion: 1, items }),
    );
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}
