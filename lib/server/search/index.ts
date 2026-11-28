import { readdir, readFile, rm, stat } from "node:fs/promises";
import path from "node:path";
import {
  chunkRanges,
  groupHits,
  makeSource,
  searchSources,
  type DocPart,
  type SearchDoc,
  type SearchResults,
  type SearchSource,
} from "@/lib/shared/search";
import type {
  Anchor,
  BookFormat,
  BookId,
  BookState,
  LibraryBook,
} from "@/lib/shared/types";
import { getConfig } from "../config";
import { BOOK_ID_PATTERN, type IndexEntry } from "../library-index";
import { recentLibrary } from "../library";
import {
  readBookState,
  savedFiles,
  serialized,
  writeFileAtomic,
} from "../store";
import { epubBlocks, pdfBlocks, type TextBlock } from "./book-text";

/**
 * A book's text, split for search, in DATA_DIR/search/<book id>.json. It is derived from the book file and
 * never edited: it is rebuilt whenever the file's size or modified time differs from the fingerprint it was
 * built from, or the format below changes, so deleting it costs a rebuild and nothing else.
 */
interface StoredText {
  version: typeof VERSION;
  fingerprint: Fingerprint;
  chapters: string[];
  /** Each block's anchor, text and chapter (an index into `chapters`, or -1). */
  blocks: { a: Anchor; t: string; c: number }[];
  /** Inclusive block ranges. */
  chunks: [number, number][];
}

/* Bump when the extraction or chunking changes, so every book is read again. 2: soft hyphens removed, text after a nested block is its own block. */
const VERSION = 2;
/* A file of this older version is still read for search until its book is rebuilt. Its blocks and chunks have the same shape. */
const LEGACY_VERSION = 1;

interface Fingerprint {
  size: number;
  mtimeMs: number;
}

const fingerprintOf = (entry: IndexEntry): Fingerprint => ({
  size: entry.size,
  mtimeMs: entry.mtimeMs,
});
const versionKey = ({ size, mtimeMs }: Fingerprint) =>
  `${VERSION}:${size}:${mtimeMs}`;

const searchDir = (dataDir: string) =>
  path.join(/*turbopackIgnore: true*/ dataDir, "search");
export const searchFile = (dataDir: string, id: BookId) =>
  path.join(searchDir(dataDir), `${id}.json`);

/** Reads a book's blocks and groups them into chunks, ready to store. */
export const extractText = async (
  absPath: string,
  format: BookFormat,
  fingerprint: Fingerprint,
): Promise<StoredText> => {
  const data = new Uint8Array(await readFile(absPath));
  const blocks: TextBlock[] =
    format === "pdf" ? await pdfBlocks(data) : epubBlocks(data);
  const chapters: string[] = [];
  const chapterIndex = new Map<string, number>();
  const stored = blocks.map((block) => {
    let c = -1;
    if (block.chapter !== null) {
      c = chapterIndex.get(block.chapter) ?? chapters.length;
      if (c === chapters.length) {
        chapters.push(block.chapter);
        chapterIndex.set(block.chapter, c);
      }
    }
    return { a: block.anchor, t: block.text, c };
  });
  return {
    version: VERSION,
    fingerprint,
    chapters,
    blocks: stored,
    chunks: chunkRanges(blocks),
  };
};

const textSource = (id: BookId, stored: StoredText): SearchSource => {
  const parts: DocPart[] = stored.blocks.map((block) => ({
    text: block.t,
    anchor: block.a,
    chapter: stored.chapters[block.c] ?? null,
  }));
  return makeSource(
    id,
    stored.chunks.map(([from, to]) => ({
      kind: "text",
      parts: parts.slice(from, to + 1),
    })),
  );
};

/** What the reader saved for a book, each highlight, note and card set as one document. */
export const savedDocs = (state: BookState): SearchDoc[] => [
  ...state.highlights.map((h): SearchDoc => ({
    kind: "highlight",
    parts: [{ text: h.quote, anchor: h.anchor, chapter: h.chapterTitle }],
  })),
  ...state.notes.map((note): SearchDoc => {
    const at = { anchor: note.anchor, chapter: note.chapterTitle };
    return {
      kind: "note",
      parts: [
        { text: note.body, ...at },
        { text: note.quote, ...at },
        { text: note.tags.join(" "), ...at },
      ],
    };
  }),
  ...state.cardSets.map((set): SearchDoc => {
    const at = { anchor: set.anchor, chapter: set.chapterTitle };
    return {
      kind: "card",
      parts: [
        { text: set.fact, ...at },
        ...set.cues.map((cue) => ({
          text: `${cue.question} ${cue.answer}`,
          ...at,
        })),
        { text: set.quote, ...at },
      ],
    };
  }),
];

interface Loaded {
  key: string;
  /** The index file's modified time when it was loaded, so a file deleted or replaced on disk is read again. */
  fileMtimeMs: number;
  source: SearchSource;
  /** True when the file is of an older version: it serves search, and the builder replaces it. */
  legacy: boolean;
}

interface Saved {
  mtimeMs: number;
  title: string | null;
  source: SearchSource;
}

/** One book the builder should have in the index, as the latest search saw it. */
interface Wanted {
  book: LibraryBook;
  absPath: string;
  fingerprint: Fingerprint;
}

/**
 * Per data folder: loaded indexes, saved data read for search, books that failed to read, and the builder.
 * On globalThis, because the dev server loads this module once per route.
 */
interface Library {
  texts: Map<BookId, Loaded>;
  /** The version key last looked for on disk and not found, so a stale file is not read again on every keystroke. */
  missing: Map<BookId, string>;
  failed: Map<BookId, string>;
  saved: Map<BookId, Saved>;
  wanted: Map<BookId, Wanted>;
  known: Set<BookId>;
  /** The known books the last orphan sweep ran for, so the sweep runs again only when the library changes. */
  swept: string | null;
  /** When each book's last build failed, so a failure that may be passing (a full disk) is tried again later. */
  failedAt: Map<BookId, number>;
  /** Reads of one book that are running now, so two callers share one extraction. */
  extracting: Map<BookId, { key: string; promise: Promise<Extracted> }>;
  /** The parsed text of the books read last, by modified time, so a call does not parse the whole file again. */
  parsed: Map<BookId, Parsed>;
  /** Books asked for by `bookText`, newest last. The builder reads these first. */
  asked: BookId[];
  run: Promise<void> | null;
}

interface Parsed {
  key: string;
  mtimeMs: number;
  size: number;
  text: BookText;
}

/** How long a book that failed to index waits before the builder tries it again. */
const FAILED_RETRY_MS = 5 * 60_000;
/** How many books' parsed text stay in memory for `bookText`. */
const TEXT_CACHE = 3;
/** The most bytes of search files whose parsed text stays in memory. The newest book always stays. */
const TEXT_CACHE_BYTES = 40_000_000;

const libraries = ((globalThis as { [key: symbol]: unknown })[
  Symbol.for("margo.search")
] ??= new Map()) as Map<string, Library>;

const libraryFor = (dataDir: string): Library => {
  let library = libraries.get(dataDir);
  if (!library) {
    library = {
      texts: new Map(),
      missing: new Map(),
      failed: new Map(),
      saved: new Map(),
      wanted: new Map(),
      known: new Set(),
      swept: null,
      failedAt: new Map(),
      extracting: new Map(),
      parsed: new Map(),
      asked: [],
      run: null,
    };
    libraries.set(dataDir, library);
  }
  return library;
};

const isStored = (value: unknown, key: string): value is StoredText => {
  const stored = value as StoredText | null;
  return (
    !!stored &&
    (stored.version === VERSION ||
      (stored.version as number) === LEGACY_VERSION) &&
    typeof stored.fingerprint === "object" &&
    stored.fingerprint !== null &&
    versionKey(stored.fingerprint) === key &&
    Array.isArray(stored.chapters) &&
    Array.isArray(stored.blocks) &&
    Array.isArray(stored.chunks)
  );
};

/** The book's index if it is in memory or on disk for this version of its file, else null. */
const readyText = async (
  library: Library,
  dataDir: string,
  id: BookId,
  fingerprint: Fingerprint,
): Promise<SearchSource | null> => {
  const key = versionKey(fingerprint);
  const file = searchFile(dataDir, id);
  const fileMtimeMs = await stat(file).then(
    (info) => info.mtimeMs,
    () => null,
  );
  const loaded = library.texts.get(id);
  if (loaded?.key === key && loaded.fileMtimeMs === fileMtimeMs)
    return loaded.source;
  library.texts.delete(id);
  if (
    fileMtimeMs === null ||
    library.missing.get(id) === `${key}@${fileMtimeMs}`
  )
    return null;
  let stored: unknown = null;
  try {
    stored = JSON.parse(await readFile(file, "utf8"));
  } catch {}
  if (!isStored(stored, key)) {
    library.missing.set(id, `${key}@${fileMtimeMs}`);
    return null;
  }
  const source = textSource(id, stored);
  library.texts.set(id, {
    key,
    fileMtimeMs,
    source,
    legacy: stored.version !== VERSION,
  });
  return source;
};

/**
 * Writes a book's index, unless the book file changed while it was read. A file read from an older snapshot must
 * not replace the index of a newer one. Returns the index file's modified time, or null when it was not written.
 */
const store = async (
  root: string,
  dataDir: string,
  id: BookId,
  stored: StoredText,
): Promise<number | null> => {
  const file = searchFile(dataDir, id);
  const key = versionKey(stored.fingerprint);
  return serialized(file, async () => {
    const current = await recentLibrary(root, dataDir).then(
      (scan) => scan.index[id] ?? null,
      () => undefined,
    );
    /* undefined: the library could not be read, so the write goes on. null: the book is gone. */
    if (
      current === null ||
      (current && versionKey(fingerprintOf(current)) !== key)
    )
      return null;
    await writeFileAtomic(file, JSON.stringify(stored));
    return (await stat(file)).mtimeMs;
  });
};

interface Extracted {
  stored: StoredText;
  /** False when the book file changed while it was read, so the index was not written. */
  written: boolean;
}

/**
 * Reads a book from its file and stores the index. Callers for the same book version share one read; a read of
 * an older version of the file does not block the newer one.
 */
const extractOnce = (
  library: Library,
  root: string,
  dataDir: string,
  id: BookId,
  book: LibraryBook,
  fingerprint: Fingerprint,
) => {
  const key = versionKey(fingerprint);
  const running = library.extracting.get(id);
  if (running?.key === key) return running.promise;
  const promise: Promise<Extracted> = (async () => {
    const stored = await extractText(
      path.resolve(/*turbopackIgnore: true*/ root, book.relPath),
      book.format,
      fingerprint,
    );
    const fileMtimeMs = await store(root, dataDir, id, stored);
    if (fileMtimeMs !== null) {
      library.texts.set(id, {
        key,
        fileMtimeMs,
        source: textSource(id, stored),
        legacy: false,
      });
      library.missing.delete(id);
    }
    return { stored, written: fileMtimeMs !== null };
  })().finally(() => {
    if (library.extracting.get(id)?.promise === promise)
      library.extracting.delete(id);
  });
  library.extracting.set(id, { key, promise });
  return promise;
};

const build = async (
  library: Library,
  root: string,
  dataDir: string,
  id: BookId,
  wanted: Wanted,
) => {
  try {
    const { written } = await extractOnce(
      library,
      root,
      dataDir,
      id,
      wanted.book,
      wanted.fingerprint,
    );
    if (written) {
      library.failed.delete(id);
      library.failedAt.delete(id);
    } else {
      /* The file changed while it was read. The next search wants the new version; this one waits. */
      library.failed.set(id, versionKey(wanted.fingerprint));
      library.failedAt.set(id, Date.now());
    }
  } catch (error) {
    library.failed.set(id, versionKey(wanted.fingerprint));
    library.failedAt.set(id, Date.now());
    console.warn(`Could not index ${wanted.book.relPath} for search:`, error);
  }
};

/** Deletes the index of every book the library no longer knows, missing books' included. */
const dropOrphans = async (library: Library, dataDir: string) => {
  const name = new RegExp(`^(${BOOK_ID_PATTERN})\\.json$`);
  const names = await readdir(searchDir(dataDir)).catch(() => [] as string[]);
  for (const entry of names) {
    const id = name.exec(entry)?.[1] as BookId | undefined;
    if (!id || library.known.has(id)) continue;
    const file = searchFile(dataDir, id);
    await serialized(file, () => rm(file, { force: true }));
    library.texts.delete(id);
    library.parsed.delete(id);
  }
};

const knownKey = (library: Library) => [...library.known].sort().join(",");

/** True when the library has changed since the last sweep for orphans. An empty library is never swept. */
const sweepDue = (library: Library) =>
  library.known.size > 0 && library.swept !== knownKey(library);

const pending = (library: Library): [BookId, Wanted][] =>
  [...library.wanted]
    .filter(([id, wanted]) => {
      const key = versionKey(wanted.fingerprint);
      const loaded = library.texts.get(id);
      if (loaded?.key === key && !loaded.legacy) return false;
      /* A book that failed is tried again after a while, not at once and not never. */
      return (
        library.failed.get(id) !== key ||
        Date.now() - (library.failedAt.get(id) ?? 0) >= FAILED_RETRY_MS
      );
    })
    /* The books the reader opened last come first. The sort keeps library order for the others. */
    .sort(
      ([a], [b]) => library.asked.lastIndexOf(b) - library.asked.lastIndexOf(a),
    );

/**
 * Builds every wanted book's index that is missing or stale, one book at a time, off the request path. One
 * run per data folder; calling it while one runs returns that run, which picks up books wanted since.
 */
const runBuilder = (
  library: Library,
  root: string,
  dataDir: string,
): Promise<void> => {
  if (library.run) return library.run;
  const run = (async () => {
    try {
      /* The check after the last await and the end of the run have no await between them, so a search that
         comes in later starts a new run, and one that came in earlier is seen here. */
      let sweptThisRun = false;
      for (;;) {
        for (let next = pending(library)[0]; next; next = pending(library)[0]) {
          const [id, wanted] = next;
          /* Another process may have written it since the last look. */
          const ready = await readyText(
            library,
            dataDir,
            id,
            wanted.fingerprint,
          );
          if (!ready || library.texts.get(id)?.legacy) {
            library.missing.delete(id);
            await build(library, root, dataDir, id, wanted);
            /* Let waiting requests run before the next book. */
            await new Promise<void>((resolve) => setImmediate(resolve));
          }
        }
        if (library.known.size > 0 && (!sweptThisRun || sweepDue(library))) {
          sweptThisRun = true;
          library.swept = knownKey(library);
          await dropOrphans(library, dataDir);
        }
        if (!pending(library).length && !sweepDue(library)) break;
      }
    } catch (error) {
      console.warn("Stopped indexing books for search:", error);
    } finally {
      library.run = null;
    }
  })();
  library.run = run;
  return run;
};

/** A book's highlights, notes and cards as a search source, read again only when its state file changed. */
const savedSource = async (
  library: Library,
  dataDir: string,
  id: BookId,
): Promise<Saved | null> => {
  const [stateFile] = savedFiles(id, dataDir);
  const mtimeMs = await stat(stateFile).then(
    (info) => info.mtimeMs,
    () => null,
  );
  if (mtimeMs === null) {
    library.saved.delete(id);
    return null;
  }
  const cached = library.saved.get(id);
  if (cached?.mtimeMs === mtimeMs) return cached;
  const state = await readBookState(id, dataDir).catch(() => null);
  if (!state) return null;
  const saved = {
    mtimeMs,
    title: state.meta?.title || null,
    source: makeSource(id, savedDocs(state)),
  };
  library.saved.set(id, saved);
  return saved;
};

/**
 * Searches every book's text, highlights, notes and cards. Books whose index is not built yet are queued for
 * the background builder and searched by what the reader saved for them until it is; `indexing` says how
 * far it has got. An empty query only starts the builder.
 */
export const searchLibrary = async (
  query: string,
  {
    root = getConfig().booksDir,
    dataDir = getConfig().dataDir,
  }: { root?: string; dataDir?: string } = {},
): Promise<SearchResults & { building: Promise<void> | null }> => {
  const scan = await recentLibrary(root, dataDir);
  const library = libraryFor(dataDir);
  library.known = new Set(Object.keys(scan.index) as BookId[]);
  library.wanted = new Map(
    scan.books.map((book) => [
      book.id,
      {
        book,
        absPath: path.resolve(/*turbopackIgnore: true*/ root, book.relPath),
        fingerprint: fingerprintOf(scan.index[book.id]),
      },
    ]),
  );

  const titles = new Map<BookId, string>();
  let ready = 0;
  let failed = 0;
  /* In library order, so equal scores always rank the same way. */
  const perBook = await Promise.all(
    scan.books.map(async (book) => {
      const { fingerprint } = library.wanted.get(book.id)!;
      const [text, saved] = await Promise.all([
        readyText(library, dataDir, book.id, fingerprint),
        savedSource(library, dataDir, book.id),
      ]);
      if (text) ready += 1;
      else if (library.failed.get(book.id) === versionKey(fingerprint))
        failed += 1;
      titles.set(book.id, saved?.title || book.fileTitle);
      return [text, saved?.source ?? null];
    }),
  );
  const sources = perBook
    .flat()
    .filter((source): source is SearchSource => source !== null);
  const building =
    pending(library).length || sweepDue(library)
      ? runBuilder(library, root, dataDir)
      : library.run;

  const formats = new Map(scan.books.map((book) => [book.id, book.format]));
  const hits = query.trim() ? searchSources(sources, query) : [];
  return {
    books: groupHits(hits, (id) => ({
      title: titles.get(id) ?? "",
      format: formats.get(id) ?? "epub",
    })),
    indexing: { ready, total: scan.books.length, failed },
    building,
  };
};

/** A book's text in reading order, each block with its chapter label from the table of contents. */
export interface BookText {
  chapters: string[];
  blocks: { anchor: Anchor; text: string; chapter: string | null }[];
}

const asBookText = (stored: StoredText): BookText => ({
  chapters: stored.chapters,
  blocks: stored.blocks.map((block) => ({
    anchor: block.a,
    text: block.t,
    chapter: stored.chapters[block.c] ?? null,
  })),
});

/**
 * A book's text, from its search file when that is current for the book file. With `extract`, a missing or stale
 * file is read from the book now and stored, which can take seconds; without, it answers null instead. The parsed
 * text of the last few books stays in memory, keyed by the file's modified time, and callers that ask for a book
 * while it is being read share that one read.
 */
export const bookText = async (
  id: BookId,
  {
    extract,
    root = getConfig().booksDir,
    dataDir = getConfig().dataDir,
  }: { extract: boolean; root?: string; dataDir?: string },
): Promise<BookText | null> => {
  const scan = await recentLibrary(root, dataDir);
  const book = scan.books.find((candidate) => candidate.id === id);
  const entry = scan.index[id];
  if (!book || !entry) return null;
  const library = libraryFor(dataDir);
  library.asked = [...library.asked.filter((asked) => asked !== id), id].slice(
    -8,
  );
  const fingerprint = fingerprintOf(entry);
  const key = versionKey(fingerprint);
  const file = searchFile(dataDir, id);
  const info = await stat(file).catch(() => null);
  const cached = library.parsed.get(id);
  if (
    info &&
    cached &&
    cached.key === key &&
    cached.mtimeMs === info.mtimeMs &&
    cached.size === info.size
  )
    return cached.text;
  library.parsed.delete(id);
  if (info) {
    let stored: unknown = null;
    try {
      stored = JSON.parse(await readFile(file, "utf8"));
    } catch {}
    if (isStored(stored, key)) {
      const text = asBookText(stored);
      remember(library, id, {
        key,
        mtimeMs: info.mtimeMs,
        size: info.size,
        text,
      });
      return text;
    }
  }
  if (!extract) return null;
  const { stored, written } = await extractOnce(
    library,
    root,
    dataDir,
    id,
    book,
    fingerprint,
  );
  /* The book changed while it was read, so this text is of an old file. It is not returned; the next call reads again. */
  if (!written) return null;
  return asBookText(stored);
};

const remember = (library: Library, id: BookId, value: Parsed) => {
  library.parsed.delete(id);
  library.parsed.set(id, value);
  for (const old of [...library.parsed.keys()].slice(
    0,
    Math.max(0, library.parsed.size - TEXT_CACHE),
  ))
    library.parsed.delete(old);
  let bytes = [...library.parsed.values()].reduce(
    (sum, item) => sum + item.size,
    0,
  );
  for (const old of [...library.parsed.keys()]) {
    if (bytes <= TEXT_CACHE_BYTES || library.parsed.size <= 1) break;
    bytes -= library.parsed.get(old)!.size;
    library.parsed.delete(old);
  }
};
