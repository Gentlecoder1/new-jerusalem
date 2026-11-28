import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Search,
  X,
} from "lucide-react";
import {
  BIBLE_TRANSLATIONS,
  DEFAULT_BIBLE_TRANSLATION,
  findBibleReference,
  loadBibleBooks,
  loadBibleChapter,
  loadBibleChapters,
  type BibleTranslationId,
  type BibleVerse,
} from "./bible-data";

type SavedVerse = {
  key: string;
  translation: BibleTranslationId;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
};

const SAVED_VERSES_KEY = "nj-bible-bookmarks";

function isBibleTranslation(value: unknown): value is BibleTranslationId {
  return BIBLE_TRANSLATIONS.some((translation) => translation.id === value);
}

function isSavedVerse(value: unknown): value is SavedVerse {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item["key"] === "string" &&
    isBibleTranslation(item["translation"]) &&
    typeof item["bookId"] === "string" &&
    typeof item["bookName"] === "string" &&
    typeof item["chapter"] === "number" &&
    typeof item["verse"] === "number" &&
    typeof item["text"] === "string"
  );
}

export function BibleReader() {
  const [translation, setTranslation] = useState<BibleTranslationId>(DEFAULT_BIBLE_TRANSLATION);
  const [books, setBooks] = useState<{ id: string; name: string }[]>([]);
  const [bookId, setBookId] = useState("GEN");
  const [chapter, setChapter] = useState(1);
  const [chapters, setChapters] = useState<number[]>([]);
  const [verses, setVerses] = useState<BibleVerse[]>([]);
  const [savedVerses, setSavedVerses] = useState<SavedVerse[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [reference, setReference] = useState("");
  const [highlightedVerses, setHighlightedVerses] = useState<number[]>([]);
  const [searchError, setSearchError] = useState("");
  const [searching, setSearching] = useState(false);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingChapters, setLoadingChapters] = useState(true);
  const [loadingVerses, setLoadingVerses] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const book = useMemo(() => books.find((item) => item.id === bookId), [books, bookId]);
  const translationName = BIBLE_TRANSLATIONS.find((item) => item.id === translation)?.name ?? "Bible";

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(SAVED_VERSES_KEY) ?? "[]") as unknown;
      if (Array.isArray(saved)) setSavedVerses(saved.filter(isSavedVerse));
    } catch {
      setSavedVerses([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingBooks(true);
    setError("");
    loadBibleBooks()
      .then((result) => {
        if (active) setBooks(result);
      })
      .catch(() => {
        if (active) setError("The book list could not load. Check your connection and try again.");
      })
      .finally(() => {
        if (active) setLoadingBooks(false);
      });
    return () => {
      active = false;
    };
  }, [retryCount]);

  useEffect(() => {
    let active = true;
    setLoadingChapters(true);
    setError("");
    loadBibleChapters(translation, bookId)
      .then((result) => {
        if (!active) return;
        setChapters(result);
        if (!result.includes(chapter)) setChapter(1);
      })
      .catch(() => {
        if (active) setError("Chapters could not load. Check your connection and try again.");
      })
      .finally(() => {
        if (active) setLoadingChapters(false);
      });
    return () => {
      active = false;
    };
  }, [translation, bookId, retryCount]);

  useEffect(() => {
    let active = true;
    setLoadingVerses(true);
    setError("");
    loadBibleChapter(translation, bookId, chapter)
      .then((result) => {
        if (active) setVerses(result);
      })
      .catch(() => {
        if (active) setError("This chapter could not load. Check your connection and try again.");
      })
      .finally(() => {
        if (active) setLoadingVerses(false);
      });
    return () => {
      active = false;
    };
  }, [translation, bookId, chapter, retryCount]);

  useEffect(() => {
    const firstHighlightedVerse = highlightedVerses[0];
    if (loadingVerses || firstHighlightedVerse === undefined) return;
    window.requestAnimationFrame(() => {
      document
        .getElementById(`bible-verse-${bookId}-${chapter}-${firstHighlightedVerse}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }, [bookId, chapter, highlightedVerses, loadingVerses, verses]);

  function persistSavedVerses(next: SavedVerse[]) {
    setSavedVerses(next);
    window.localStorage.setItem(SAVED_VERSES_KEY, JSON.stringify(next));
  }

  function toggleSaved(verse: BibleVerse) {
    const key = `${translation}:${verse.book_id}:${verse.chapter}:${verse.verse}`;
    if (savedVerses.some((item) => item.key === key)) {
      persistSavedVerses(savedVerses.filter((item) => item.key !== key));
      return;
    }
    const item: SavedVerse = {
      key,
      translation,
      bookId: verse.book_id,
      bookName: verse.book,
      chapter: verse.chapter,
      verse: verse.verse,
      text: verse.text,
    };
    persistSavedVerses([item, ...savedVerses]);
  }

  async function searchReference(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reference.trim()) return;
    setSearching(true);
    setSearchError("");
    try {
      const matches = await findBibleReference(reference, translation);
      const firstMatch = matches[0];
      if (!firstMatch) {
        setSearchError("No passage found. Try a reference such as John 3:16.");
        return;
      }
      setBookId(firstMatch.book_id);
      setChapter(firstMatch.chapter);
      setHighlightedVerses(matches.map((item) => item.verse));
      setShowSaved(false);
    } catch {
      setSearchError("That reference could not be found. Try a reference such as John 3:16.");
    } finally {
      setSearching(false);
    }
  }

  function selectBook(nextBookId: string) {
    setBookId(nextBookId);
    setChapter(1);
    setHighlightedVerses([]);
  }

  function selectChapter(nextChapter: number) {
    setChapter(nextChapter);
    setHighlightedVerses([]);
  }

  function openSavedVerse(item: SavedVerse) {
    setTranslation(item.translation);
    setBookId(item.bookId);
    setChapter(item.chapter);
    setHighlightedVerses([item.verse]);
    setShowSaved(false);
  }

  const currentChapterIndex = chapters.indexOf(chapter);

  return (
    <div className="pb-8">
      <div className="flex items-start justify-between gap-4 px-6 pt-10">
        <div>
          <p className="eyebrow text-gold">Scripture</p>
          <h2 className="mt-1 text-3xl text-ink">The Holy Bible</h2>
          <p className="mt-1 text-sm text-muted-foreground">{books.length || 66} books · {translationName}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowSaved((value) => !value)}
          aria-label={showSaved ? "Close saved verses" : `Saved verses, ${savedVerses.length}`}
          className={`mt-1 grid h-11 min-w-11 place-items-center rounded-full px-3 transition ${showSaved ? "bg-ink text-cream" : "bg-secondary text-ink"}`}
        >
          <span className="flex items-center gap-1.5">
            <Bookmark className="h-4 w-4" />
            <span className="text-xs">{savedVerses.length}</span>
          </span>
        </button>
      </div>

      <form onSubmit={searchReference} className="mx-6 mt-6">
        <label htmlFor="bible-reference" className="sr-only">Find a Bible passage</label>
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-1 shadow-sm">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            id="bible-reference"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            placeholder="Find a passage · John 3:16"
            className="min-w-0 flex-1 bg-transparent py-3 text-sm text-ink outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            disabled={searching || !reference.trim()}
            aria-label="Search Bible reference"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-cream disabled:opacity-50"
          >
            {searching ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        </div>
        {searchError && <p role="status" className="mt-2 text-xs text-destructive">{searchError}</p>}
      </form>

      {error && (
        <div role="status" className="mx-6 mt-4 flex items-center justify-between gap-3 rounded-xl bg-secondary px-4 py-3 text-sm text-ink">
          <span>{error}</span>
          <button type="button" onClick={() => setRetryCount((count) => count + 1)} className="shrink-0 font-medium text-gold">Retry</button>
        </div>
      )}

      {showSaved ? (
        <section className="mx-6 mt-7" aria-label="Saved verses">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <p className="eyebrow text-muted-foreground">Your collection</p>
              <h3 className="mt-1 font-display text-2xl text-ink">Saved verses</h3>
            </div>
            <button type="button" onClick={() => setShowSaved(false)} aria-label="Close saved verses" className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-ink">
              <X className="h-4 w-4" />
            </button>
          </div>
          {savedVerses.length === 0 ? (
            <div className="py-10 text-center">
              <BookOpen className="mx-auto h-7 w-7 text-gold" />
              <p className="mt-3 font-display text-xl text-ink">Keep a verse close</p>
              <p className="mt-1 text-sm text-muted-foreground">Tap the bookmark beside any verse to save it here.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {savedVerses.map((item) => (
                <div key={item.key} className="flex items-start gap-3 py-4">
                  <button type="button" onClick={() => openSavedVerse(item)} className="min-w-0 flex-1 text-left">
                    <span className="eyebrow text-gold">{item.bookName} {item.chapter}:{item.verse} · {item.translation.toUpperCase()}</span>
                    <span className="mt-1 block font-display text-lg leading-snug text-ink">{item.text}</span>
                  </button>
                  <button type="button" onClick={() => persistSavedVerses(savedVerses.filter((saved) => saved.key !== item.key))} aria-label={`Remove ${item.bookName} ${item.chapter}:${item.verse}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-ink">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="mx-6 mt-5 space-y-3">
            <label className="block">
              <span className="mb-1.5 block eyebrow text-muted-foreground">Translation</span>
              <select
                aria-label="Bible translation"
                value={translation}
                onChange={(event) => {
                  if (isBibleTranslation(event.target.value)) setTranslation(event.target.value);
                  setHighlightedVerses([]);
                }}
                className="w-full rounded-xl border border-border bg-card px-3 py-3 text-sm text-ink outline-none focus:border-gold"
              >
                {BIBLE_TRANSLATIONS.map((item) => (
                  <option key={item.id} value={item.id}>{item.abbreviation} — {item.name}</option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-[minmax(0,1fr)_6.25rem] gap-3">
              <label className="min-w-0">
                <span className="mb-1.5 block eyebrow text-muted-foreground">Book</span>
                <select
                  aria-label="Bible book"
                  value={bookId}
                  disabled={loadingBooks || books.length === 0}
                  onChange={(event) => selectBook(event.target.value)}
                  className="w-full min-w-0 rounded-xl border border-border bg-card px-3 py-3 text-sm text-ink outline-none focus:border-gold"
                >
                  <optgroup label="Old Testament">
                    {books.slice(0, 39).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </optgroup>
                  <optgroup label="New Testament">
                    {books.slice(39).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </optgroup>
                </select>
              </label>
              <label>
                <span className="mb-1.5 block eyebrow text-muted-foreground">Chapter</span>
                <select
                  aria-label="Bible chapter"
                  value={chapter}
                  disabled={loadingChapters || chapters.length === 0}
                  onChange={(event) => selectChapter(Number(event.target.value))}
                  className="w-full rounded-xl border border-border bg-card px-3 py-3 text-sm text-ink outline-none focus:border-gold"
                >
                  {chapters.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
            </div>
          </div>

          <div className="mx-6 mt-6 border-y border-border py-4">
            <p className="eyebrow text-muted-foreground">Now reading · {translation.toUpperCase()}</p>
            <h3 className="mt-1 font-display text-3xl text-ink">{book?.name ?? "Genesis"} {chapter}</h3>
          </div>

          <div className="mx-6 mt-3">
            {loadingVerses ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
                <LoaderCircle className="h-4 w-4 animate-spin" /> Opening scripture
              </div>
            ) : verses.length > 0 ? (
              <div className="divide-y divide-border/70">
                {verses.map((verse) => {
                  const key = `${translation}:${verse.book_id}:${verse.chapter}:${verse.verse}`;
                  const isSaved = savedVerses.some((item) => item.key === key);
                  const isHighlighted = highlightedVerses.includes(verse.verse);
                  return (
                    <div
                      key={key}
                      id={`bible-verse-${verse.book_id}-${verse.chapter}-${verse.verse}`}
                      className={`-mx-2 flex scroll-mt-24 items-start gap-2 rounded-md px-2 py-3 transition-colors ${isHighlighted ? "bg-secondary" : ""}`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSaved(verse)}
                        aria-label={isSaved ? `Remove bookmark from verse ${verse.verse}` : `Save verse ${verse.verse}`}
                        className={`mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full ${isSaved ? "bg-gold/15 text-gold" : "text-muted-foreground hover:bg-secondary hover:text-ink"}`}
                      >
                        <Bookmark className="h-4 w-4" fill={isSaved ? "currentColor" : "none"} />
                      </button>
                      <p className="min-w-0 flex-1 font-display text-xl leading-relaxed text-ink">
                        <sup className="mr-1.5 font-sans text-xs font-medium text-gold">{verse.verse}</sup>
                        {verse.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : !error ? (
              <p className="py-10 text-center text-sm text-muted-foreground">No verses are available for this chapter.</p>
            ) : null}
          </div>

          <div className="mx-6 mt-5 flex items-center justify-between border-t border-border pt-4">
            <button
              type="button"
              disabled={currentChapterIndex <= 0 || loadingChapters}
              onClick={() => selectChapter(chapters[currentChapterIndex - 1] ?? chapter)}
              className="inline-flex items-center gap-1 rounded-full bg-secondary px-4 py-2.5 text-xs text-ink disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <span className="text-xs text-muted-foreground">{chapter} of {chapters.length || "—"}</span>
            <button
              type="button"
              disabled={currentChapterIndex < 0 || currentChapterIndex >= chapters.length - 1 || loadingChapters}
              onClick={() => selectChapter(chapters[currentChapterIndex + 1] ?? chapter)}
              className="inline-flex items-center gap-1 rounded-full bg-ink px-4 py-2.5 text-xs text-cream disabled:opacity-40"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </>
      )}

      <p className="mx-6 mt-8 text-center text-[11px] leading-relaxed text-muted-foreground">Public-domain scripture · Bible API</p>
    </div>
  );
}