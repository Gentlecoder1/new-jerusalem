export const BIBLE_TRANSLATIONS = [
  { id: "kjv", abbreviation: "KJV", name: "King James Version" },
  { id: "web", abbreviation: "WEB", name: "World English Bible" },
  { id: "asv", abbreviation: "ASV", name: "American Standard Version (1901)" },
] as const;

export type BibleTranslationId = (typeof BIBLE_TRANSLATIONS)[number]["id"];

export const DEFAULT_BIBLE_TRANSLATION: BibleTranslationId = "kjv";

export type BibleBook = {
  id: string;
  name: string;
};

export type BibleVerse = {
  book_id: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
};

type BooksResponse = { books: BibleBook[] };
type ChaptersResponse = { chapters: { chapter: number }[] };
type ChapterResponse = { verses: BibleVerse[] };

const API_BASE = "https://bible-api.com";
const responseCache = new Map<string, unknown>();
const pendingRequests = new Map<string, Promise<unknown>>();

async function fetchJson<T>(url: string): Promise<T> {
  const cached = responseCache.get(url);
  if (cached !== undefined) return cached as T;

  const pending = pendingRequests.get(url);
  if (pending) return (await pending) as T;

  const request = fetch(url).then(async (response) => {
    if (!response.ok) {
      throw new Error(`Scripture service returned ${response.status}.`);
    }
    const data: unknown = await response.json();
    responseCache.set(url, data);
    return data;
  });
  pendingRequests.set(url, request);

  try {
    return (await request) as T;
  } finally {
    pendingRequests.delete(url);
  }
}

export async function loadBibleBooks(): Promise<BibleBook[]> {
  const response = await fetchJson<BooksResponse>(`${API_BASE}/data/kjv`);
  return response.books;
}

export async function loadBibleChapters(
  translation: BibleTranslationId,
  bookId: string,
): Promise<number[]> {
  const response = await fetchJson<ChaptersResponse>(
    `${API_BASE}/data/${translation}/${encodeURIComponent(bookId)}`,
  );
  return response.chapters.map(({ chapter }) => chapter);
}

export async function loadBibleChapter(
  translation: BibleTranslationId,
  bookId: string,
  chapter: number,
): Promise<BibleVerse[]> {
  const response = await fetchJson<ChapterResponse>(
    `${API_BASE}/data/${translation}/${encodeURIComponent(bookId)}/${chapter}`,
  );
  return response.verses;
}

export async function findBibleReference(
  reference: string,
  translation: BibleTranslationId,
): Promise<BibleVerse[]> {
  const normalizedReference = reference.trim().replace(/\s+/g, " ");
  if (!normalizedReference) return [];

  const url = new URL(`${API_BASE}/${encodeURIComponent(normalizedReference)}`);
  url.searchParams.set("translation", translation);
  const response = await fetchJson<ChapterResponse>(url.toString());
  return response.verses;
}