# Adaptive reading in Margo

## Outcome

Set a comfortable size once, then open a book, paper, scan or article with the tutor beside it. The source stays intact. The reader never generates replacement prose.

## 1. Appearance and page geometry

Use Aa in the existing header. Preview font, size (14–36 px), line height, paragraph spacing and column width. Keep the existing theme and navigation choices. Save defaults locally, allow a document to use its own appearance and let it return to defaults. Restyle EPUB in Foliate and Markdown in the existing article. For PDF Original offer fit width, fit page, zoom, horizontal scrolling and optional automatic margin trimming. Detect ink from rendered pixels and preserve all visible content with padding. Bound canvas memory.

## 2. PDF Reader

Prefer Reader. Keep one virtualized slot per source page, its page number, text offsets and annotation overlay. Group PDF.js lines into paragraphs in column order. Keep a reversible mapping to original offsets. Preserve selection, tutor quotes, highlights and the current page on view changes. Let page turns traverse long pages without skipping text. Preserve illustrations, formulas and tables through the rendered original, accessible at the page. Prefer original layout when reading order or reconstruction is unsafe. Never silently discard a source page.

## 3. Sources

Use Apple Vision locally for image-only pages, with bounded input, time and concurrency. Label recognized text. Keep the original when recognition fails. In Library, offer URL and Word imports using the existing validated Markdown resource pipeline. Import DOCX body text and headings with explicit limits on rich content. Do not modify source files. Apply the profile automatically when opening resources.

## Release checks

Exercise profile validation and persistence, PDF geometry, multi-column ordering, offset round trips, fallback and OCR, Word conversion and web imports. Run tests, lint changed code, build the Apple Silicon DMG, verify signing and launch. Replace the installed bundle in Applications with rollback available until verified. Remove generated staging copies, leave the DMG unmounted and preserve user data.

## Implementation and verification notes

- Aa uses device-local settings for dimensions, PDF geometry and per-book overrides. Global font and reading theme continue to use Margo settings. Defaults are 20 px, 1.65 line height, 0.85 em paragraph gap and 710 px column width.
- PDF.js supplies ordered text. Columns that already read consecutively flow into one column. The reader detects large gaps and vertical resets, with original-page fallback for complex or interleaved layouts. It does not reorder arbitrary PDF drawing commands. Original page previews preserve graphics, with automatic expansion for detected captions or mathematical symbols. Margin trimming is horizontal. View changes restore page and approximate vertical position.
- Apple Vision runs on demand in the Mac bundle. Cold startup exceeded 25 seconds in testing, so the helper has a 60-second deadline. Recognized text is cached in memory for the opened PDF. OCR is approximate and is not part of the persistent search index.
- Library imports produce Markdown snapshots. Word import reads body text and headings only. Web extraction is limited to sources supported by the existing importer.
- Checked the 18-page Social Simulacra paper against PDF.js. Concatenated paragraph text matched the source extraction across all 109,166 UTF-16 code units before display hyphen handling. This measures retention, not correctness of reading order. Exercised the Mac server with an image-only PDF, DOCX, EPUB and the original paper in a temporary library.
