# Wedge A Specification: Topic-First Learning, Verified Web Resources, and Simplified UX

- **Standard:** ASD-STE100 (short sentences, active voice, one instruction per sentence, one word per concept).
- **Evidence labels:** Every claim has a label: `measured` (from this repo or published studies), `inferred` (from system design or calculation), or `guess` (untested product assumption).
- **Status:** Approved 2026-12-11. Slice A1 in progress.

---

## 1. Goal and Core Vocabulary

### 1.1 Goal
Turn Margo from a local-book-first app into a **topic-first learning app** (`inferred`). A Learner names a topic, goal, depth, and time budget. Margo gathers up-to-date web Resources (plus matching local Books when available), validates them, cuts filler, and compiles a verified `.md` Course with instant hover support and commit-first checks.

### 1.2 Vocabulary (One Word for One Concept)
- **Learner:** The person who studies in Margo.
- **Book:** A local `.epub` or `.pdf` file in the optional `booksDir`.
- **Resource:** Any primary source (a Book, web article, official doc, paper, or video transcript).
- **Snapshot:** The clean, immutable local `.md` copy of a fetched web Resource stored in `DATA_DIR/resources/`.
- **Unit:** One compiled `.md` lesson inside a Course, built from verified primary excerpts and short bridge lines.
- **Course:** An ordered list of Units sized to a Learner's goal, depth, and duration.
- **Prediction Prompt:** One short problem at the start of a Unit that the Learner attempts before reading.
- **Glance:** A pre-generated hover card (`Option` + hover) that defines a dotted-underline term in `0.01 s`.
- **Citation Card:** A floating hover card (`Control` + hover) over `#cite-n` that previews the exact source quote; clicking opens the source.
- **Earned Card:** An FSRS review card created only from a missed check, a low-confidence right answer, a confident wrong answer, or a manual Learner action.

---

## 2. Simplifying Margo Around Learning (Customer-Backwards)

Current Margo puts file management ahead of learning on day one (`measured`, `app/page.tsx`, `lib/server/config.ts`). Simplify four surfaces so every screen serves one job (`inferred`):

| Surface | Today (`measured`) | Simplified Design (`inferred`) |
|---|---|---|
| **1. First Launch & Home (`/`)** | Blocks with `Choose your books folder` when `booksDir` is unset. Centers on Book shelves. | Opens straight to **`Today`** (continue active sitting) and **`Start learning`** (topic/URL box) above active **Courses**. Local Books and saved Resources sit in a quiet shelf below. `booksDir` is optional. |
| **2. Course Setup (`/plan`)** | Open-ended multi-turn chat (`app/plan/page.tsx`). Stores `level` and `weeklyHours` as unused display text (`lib/shared/courses.ts`). | Short **1-card structured intake** (Goal, Depth, Duration, Optional Sources) + optional 3-question Pre-Check. Chat stays only for editing the proposed outline. Depth and Duration actively control compilation and checks. |
| **3. Reading Workspace** | Built for `.epub` and `.pdf` only (`lib/shared/types.ts`). | One unified reader renders `.epub`, `.pdf`, and compiled `.md` Units/Snapshots with the same toolbar, `BookModal`, Glances, Citation Cards, Whiteboard, and Kokoro voice. |
| **4. Flashcards & SRS** | Separate Cards tab + FIFO `byDue` review queue (`lib/shared/queue.ts`). | **Earned Cards only** (zero bulk dumps). Due cards run automatically as a 60–90 second warm-up before the next Unit and on `Today`, sorted by retention value per minute. |

---

## 3. End-to-End Customer Journey and UX Specification

```mermaid
flowchart LR
  A["Home: Enter Topic or URLs"] --> B["Intake Card: Goal + Depth + Duration"]
  B --> C["Server Scrapes & Validates Sources First"]
  C --> D["Course Outline Preview (Verified Sources Only)"]
  D --> E["Unit 1 Compiles First (~20s) + Parallel Glances & Quiz"]
  E --> F["Unit Reader: Prediction Prompt -> Excerpts + Hover Cards"]
  F --> G["Veiled Unit Check -> Earned Cards Only on Gaps"]
```

### 3.1 Step 1 — Home (`/`)
1. Show `Today` at the top when the Learner has an active Course or due Earned Cards (`lib/server/today.ts`).
2. Show one primary input box: *"What do you want to learn? Enter a topic or paste links."*
3. List active Courses below with Unit progress pips, Coverage, and Retention (`components/courses/HomeCourses.tsx`).
4. Show `Resources` (local Books if `booksDir` is set + saved Snapshots) in a collapsible lower section.

### 3.2 Step 2 — Short Structured Intake (`/plan`)
Pre-fill fields from what the Learner typed on Home so they only tap what is missing (`inferred`):

1. **Goal (1 line):** *"What do you want to understand, decide, or build?"*
2. **Depth (3 choices):**
   - `Beginner` — plain intuition, prerequisite Glances on, concrete examples first.
   - `Intermediate` — mechanisms, trade-offs, practitioner blogs, contrast questions.
   - `Advanced` — primary papers, specs, edge cases, flaw-finding, minimal hints.
   - *Optional link beside Depth:* **"Not sure? Take a 60-second 3-question check"** (uses pretesting to auto-set Depth per Unit; `measured` gain in Pan & Sana 2021).
3. **Duration (3 presets + sitting size):**
   - Total horizon: `Sprint (2–4 hrs)` · `Focused (1–2 weeks)` · `Deep Mastery (1+ month)`.
   - Daily sitting: `15 min` · `30 min` · `45 min`.
4. **Sources (optional):** Paste URLs or pick local Books, or leave blank so Margo discovers up-to-date sources automatically.
5. Clicking **Find sources & draft plan** searches, scrapes, and runs the cut-off validator *before* showing the Course outline. The Learner never sees dead or paywalled links (`inferred`).
6. The Learner reviews the Unit list (each Unit shows its verified Resources, `publishedAt` years, and estimated minutes), makes optional edits, and clicks **Start learning**.

### 3.3 Step 3 — Unit-1-First Parallel Build
1. Compile **Unit 1 first** so reading starts in ~15–25 seconds (`guess`). Compile Units 2..N in the background while the Learner reads Unit 1.
2. Run four jobs in parallel for each Unit:
   - Write the Pareto Unit `.md` (curated primary excerpts + short bridge lines).
   - Run `verifyItem` against local Snapshots on every cited claim and bridge sentence.
   - Pre-generate 15–30 jargon Glances into `data/glances/<unitId>.json`.
   - Pre-write and `verifyItem`-check 4–6 end-of-unit test questions.

### 3.4 Step 4 — Inside the Unit Reader (4 Core Interactions)

#### A. Prediction Prompt (Top of Unit)
- **What it is:** One concrete scenario question shown in a compact card at the top of the Unit *before* the Learner reads the answer.
  - *Example (Unit on KV Cache):* `"A transformer generates token 500. Without a cache, which vectors from tokens 1–499 get recomputed for nothing?"`
- **Why it exists:** Trying an answer first — even a wrong guess — creates a mental hook and raises delayed memory (`measured`, Pan & Sana 2021; passes §2.1).
- **UX rules:**
  - One short text/voice line (local Parakeet mic button included).
  - No grade and no penalty at this step.
  - Clicking **Commit guess** saves the guess and highlights where the Unit answers it.
  - Clicking **Just show me** skips the prompt in one tap (`roadmap.md`).
  - Limit to **one** Prediction Prompt per Unit so evening study never feels blocked (`guess`).

#### B. Dotted-Underline Jargon Glances (`Option` + Hover)
- Pre-generated complex terms and domain keywords render with a **subtle dotted underline** (`1px dotted var(--line-strong)`).
- **Trigger:** Hold `Option` and hover over any dotted term (or use `⌘⇧G` Glance mode / right-click on any non-underlined word, matching `docs/plans/margo-rd-plan.md`).
- **Speed:** Served from `data/glances/<unitId>.json` in **0.01 s** with zero CLI worker wait (`measured`, `docs/plans/margo-rd-plan.md`).
- **Behavior by term kind** (`lib/server/glance.ts`):
  - `Kind: background` (prerequisite jargon): immediately shows the 1–2 sentence contextual meaning + 1 short concrete example.
  - `Kind: core` (a concept this Unit teaches): on `Intermediate`/`Advanced` (or randomized per R4), prompts *"Think of the meaning first — click or press Space to reveal"* so passive hover does not weaken recall.

#### C. Citation Interaction (`Control` + Hover to Peek, Click to Open)
- Every excerpt and factual claim carries a compact citation badge (e.g., `[2]`).
- **Modifier split (zero shortcut collision):**
  - `Option` + hover = Jargon **Glance** card.
  - `Control` + hover = **Citation Card** right over the badge.
- **What the Citation Card shows (`Control` + hover):**
  1. Source title, author/domain, and `publishedAt` date (plus `"Verified local snapshot"` mark).
  2. The **exact quoted passage** from the source that backs the sentence (3–6 lines in context).
  3. Footer hint: *"Click to open source · Open local snapshot"*.
- **What Click does:**
  - **Web article or YouTube video:** Opens the canonical external URL in the user's browser (at the exact video timestamp `#t=340s` for videos). If the user clicks *Open local snapshot* (or is offline), opens Margo's local `.md` Snapshot scrolled to that block anchor.
  - **Local PDF, EPUB, or `.md` Resource:** Opens that Resource directly in Margo at the exact page/CFI/block anchor.

#### D. Warm-Up, End-of-Unit Check, and Earned Cards
- **Unit 2+ Warm-Up:** If 1–4 Earned Cards are due, veiled `BookModal` opens for a 60-second review before Unit 2 starts (*Skip* stays 1 click away).
- **End-of-Unit Check:** Quiet footer bar opens veiled `BookModal` (`lightDismiss={false}` mid-test, `AGENTS.md`) with 4–6 pre-verified questions (1 written answer graded by `gradeAnswer` with 1-tap overrule + 0–100 confidence rail).
- **Earned Cards rule:** Create an FSRS card **only** when the Learner:
  1. Misses an item,
  2. Passes with low confidence (`< 60%`),
  3. Answers wrong with high confidence (`≥ 70%`, flagged `misconception`), or
  4. Explicitly clicks `Make cards` / `Keep`.
- **Coverage Strip:** Top of each Unit displays `Tested: 4/5 concepts · Held: 4 · Shaky: 1`.

---

## 4. Technical Architecture (Built Backwards from the UX)

### 4.1 Optional `booksDir` and Unified `Resource` Storage
- Change `getConfig()` (`lib/server/config.ts`) so `booksDir: string | null` is valid.
- Store fetched Snapshots and compiled Units under `DATA_DIR/resources/<resourceId>/`:
  - `source.md` — immutable cleaned Markdown Snapshot with YAML frontmatter (`id`, `kind`, `title`, `author`, `canonicalUrl`, `publishedAt`, `fetchedAt`, `sha256`, `wordCount`).
  - `assets/` — locally cached figures/diagrams so offline reading and dark-mode backing (`--prose-image`) work reliably.
- Extend `Anchor` (`lib/shared/types.ts`) with:
  - `{ kind: "md"; heading: string | null; block: number; start: number; end: number }`
  - `{ kind: "video"; startSec: number; endSec: number }`
- Mirror compiled Course Units to `NOTES_DIR/Courses/<Course>/<nn-Unit>.md` when an Obsidian folder is set, keeping Margo's generated-file callout header (`roadmap.md`).

### 4.2 Hybrid Discovery and 4-Path Deterministic Scraper
- **Discovery:** The active Agent (`claude` / `codex`) or configured search endpoint (`monid` / API) finds candidate URLs split into **Foundations** (local Books + canonical papers/docs) and **Frontier** (recent 2025–2026 official docs, engineering blogs, changelogs, talks).
- **Deterministic Server Extraction (never convert full HTML via LLM):**
  1. **Raw `.md` / `llms.txt`:** Direct HTTP fetch for GitHub files, raw docs, and `llms.txt`.
  2. **arXiv / papers:** Fetch `arxiv.org/html/<id>` (or `ar5iv`) to preserve headings and TeX math; fall back to Margo's PDF extractor (`lib/server/search/book-text.ts`).
  3. **Static web HTML:** Server `fetch` → strip `nav`/`footer`/`aside`/cookie DOM nodes → Readability/Defuddle extraction → custom Turndown rules preserving `<pre><code class="language-*">`, GFM tables, and `<math>` TeX annotations as `$$...$$`.
  4. **JS-locked pages & YouTube:** Triggered only when Gate 2 detects truncation or a video URL; calls a structured extractor/transcript endpoint (`monid` or configured fallback).

### 4.3 Three-Gate Validation and Anti-Cut-Off Engine
1. **Gate 1 — Authority & Freshness:** Require valid metadata or domain authority; extract `publishedAt`/`modifiedAt`; label missing dates `unknown`.
2. **Gate 2 — Deterministic Anti-Cut-Off & AST Check (0 tokens):**
   - Reject paywall/login phrases (`"Subscribe to continue"`, `"Sign in to read"`), `< 200` extracted words on multi-KB pages, abrupt mid-sentence endings, or missing TOC headings.
   - Parse with Remark/CommonMark AST to verify balanced code fences, valid table rows, and intact math delimiters.
   - Chunk strictly on AST block boundaries (~300 terms, never splitting a code block or table, matching `roadmap.md`).
   - Failed URLs automatically retry once via Path 4 or swap to the next ranked candidate *before* presenting the Course plan.
3. **Gate 3 — Entailment & Stale-Knowledge Resolution:**
   - Every compiled Unit `.md` excerpt and bridge claim runs through `verifyItem` (`lib/server/check/verify.ts`) on Haiku 5.5 against `source.md`.
   - When a 2025–2026 Snapshot supersedes an older Book/article claim:
     - *Before study:* The compiler uses the 2026 method and inserts a verified 1-line `"Updated since <year>"` bridge note.
     - *Already `held` in `ledger.jsonl`:* Queues one 20-second `"What Changed?"` card on `Today` so the Learner updates their mental model and retires the stale card in one tap (`inferred` from Ecker et al. 2022).

### 4.4 Depth, Duration, and Value-Triaged Queue Wiring
- **Depth (`Beginner` | `Intermediate` | `Advanced`):** Passed directly into Unit compiler prompts, `TUTOR_SYSTEM`, Glance `core` behavior, Hint step count, and Unit check question types (fixing the dead `level` bug measured in `lib/shared/courses.ts`).
- **Duration (`Sprint` | `Focused` | `Deep Mastery` + `sittingMinutes`):** Enforces hard word-count budgets during compilation (230 wpm reading + check minutes) and scales review spacing to the horizon (`measured` Cepeda et al. 2008 ridgeline).
- **Queue triage:** Update `reviewQueue()` (`lib/shared/queue.ts`) to rank `misconception` items first, then active-Course near-threshold items (`R ∈ [0.70, 0.88]`), ahead of old non-Course backlog.

---

## 5. Delivery Slices and Gamification Roadmap Task

### 5.1 Wedge A Implementation Slices (In Order)
1. **Slice A1 — Simplified Home + `.md` Resource Reader + Hover Primitives:**
   - Make `booksDir` optional; promote `Today` + topic entry on Home.
   - Render `.md` Units/Snapshots in the main reader workspace with block anchors.
   - Ship dotted-underline pre-generated **Glances** (`Option` + hover) and **Citation Cards** (`Control` + hover to peek passage, click to open browser URL or local PDF/EPUB/`.md`).
2. **Slice A2 — Deterministic 4-Path Scraper + AST Anti-Cut-Off Gate:**
   - Server extraction (`raw .md` / `arXiv HTML` / static HTML → Markdown AST / fallback) into `DATA_DIR/resources/<id>/source.md` + local `assets/` + BM25 indexing + MCP `import_resource` tool.
3. **Slice A3 — Structured Intake + Unit-1-First Pareto Compiler + Earned Cards:**
   - 1-card `/plan` intake (Goal, Depth + optional 60s Pre-Check, Duration, Sources).
   - Pre-validated source preview, Unit-1-first parallel build (Unit `.md` + `verifyItem` + parallel Glances + pre-written Unit quiz), top-of-unit Prediction Prompt, Coverage Strip, and Earned-Only card creation.
4. **Slice A4 — Duration Triage + `"What Changed?"` Freshness Loop:**
   - Value-per-minute review queue triage, Warm-Up modal before Unit 2+, and automatic stale-card refutation prompts when newer Snapshots supersede `held` Ledger items.

### 5.2 Roadmap Addition (Future Phase — Evidence-Aligned Gamification · `M`)
Add to `roadmap.md` after Wedge A (`inferred` design rule: **reward verified mental models, never passive scrolling or card volume**):
- **Unit Mastery Pips & Coverage Ring:** Visual completion tied strictly to verified checks (`held` vs. `shaky`), building on existing Course pips (`components/courses/HomeCourses.tsx`) and streak freezes/rest tokens (`roadmap.md`).
- **Calibration Score & "Sharp Eye" Milestones:** Quiet reward for well-calibrated confidence (high confidence when right, honest low confidence when guessing — zero penalty for honest gaps).
- **Misconception Buster & Boss Check:** Distinct completion mark when a Learner overturns a `confidently wrong` item on a delayed retest or spots the planted flaw in an end-of-course challenge.

---

## 6. Feature Test (§2.1) and Three-View Check

### 6.1 §2.1 Feature Test Audit
| Component | Learner commits before reveal? | Verdict |
|---|---|---|
| Top-of-Unit Prediction Prompt | Yes — types/speaks 1-line guess before reading (*Just show me* available). | **Pass** |
| Pre-generated `background` Glances (`Option` + hover) | No — instant prerequisite definition so jargon never blocks reading. | **Scoped exception** (matches `docs/plans/margo-rd-plan.md`) |
| Pre-generated `core` Glances (`Option` + hover) | Yes — prompts mental/1-line prediction before reveal (R4). | **Pass** |
| Citation Card (`Control` + hover / click) | Source provenance verification tool (input layer). | **Neutral / Enabler** |
| End-of-Unit Check & Earned Cards | Yes — veiled `BookModal` recall + confidence rail before answer/grade. | **Strong Pass** |

### 6.2 Three-View Check (`CLAUDE.md`)
- **Researcher:** Pre-validating Snapshots, logging `resourceKind`/`depth`/`horizon` in `ledger.jsonl`, and running `verifyItem` on every bridge claim keep data clean. Keep the preregistered Raschka/Murch benchmark experiment isolated on its own tag (`inferred`).
- **Teacher:** One Prediction Prompt per Unit primes encoding (`measured`, Pan & Sana 2021), primary excerpts beat AI summary prose (`measured`, Melumad & Yun 2025), and Earned Cards eliminate 3× card bloat while targeting true gaps (`inferred`).
- **User:** Zero setup wall without EPUBs, short 1-card Course intake, ~20-second start on Unit 1, `0.01 s` `Option`-hover jargon meanings, and `Control`-hover citation peeks make studying fast and calm at the end of the day (`inferred`).

**Where the views disagree:** The User wants instant Unit 1 startup; the Researcher and Teacher want strict `verifyItem` checks on every bridge claim before display.

**Recommendation:** Stream **Unit 1 first** with parallel Haiku `verifyItem` + Glance pre-fill (~15–25 s total) while Units 2..N verify in the background, giving both fast startup and 100% verified text.
