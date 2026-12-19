# Faster learning with one lesson ahead

1. Measure source preparation, individual model calls, first readable section and publication in the isolated benchmark. Keep the selected tutor throughout, including GPT-6.3 Astra at medium reasoning by default.
2. Write a short first teaching section concurrently with a new topic's curriculum. Validate the section before showing it. Give it to the lesson planner and reviewer. Fall back to the normal planner for supplied sources, a slow or malformed opening, or a saved outline. Never replay a rejected opening.
3. Let the curriculum choose explanation, guided reasoning or project work by lesson. Carry a common project brief through applied courses. Keep the worked example, independent practice and final review in each format.
4. Prepare just the next lesson after publication and 25% reading progress. Use the existing compile stream, server locks and private checkpoints. Keep the current page in place. Promote the in-flight preview on Next, open a finished resource directly, and let explicit work take priority. Pause on leaving the course and allow manual retry after failure. Never chain background work.
5. Test ordering, fallbacks, corrections, handoff, navigation and usage bounds. Compare actual timings on isolated live prompts. Record any limitations.

## Behaviour and limitations

- The preview stream can send an opening before the outline. While the outline is still being designed, a second short call can extend the opening with a guided case. Both calls use the selected tutor. The outline cancels any unfinished extra work. A new topic can therefore use up to two extra calls. Supplied links and books keep the original source-first flow.
- The preview displays draft text. The chapter planner receives the opening as section one. The reviewer sees the whole chapter and can replace the opening. A resumed lesson uses its latest corrections, even if an earlier version remains in the outline checkpoint.
- After publication, reading progress is measured in the preview or the full reader. The next lesson uses the same generation and review checks. Next joins the existing stream or opens the saved chapter. No other lesson starts until the learner reads the next one. An explicit request takes precedence over background work.
- Background preparation remains tied to the current window. Navigating away from the lesson pauses automatic work. Choosing Next makes the request explicit so it can continue across in-app navigation. A closed app does not keep generating. The server keeps completed checkpoints.
- The teaching approach is selected from the topic and objectives. Guided lessons ask for predictions and explain the answer. The reader's existing tutor and optional tests remain available. There is no new tracking of answers or private reading history.

## Live measurements

Run `node scripts/evaluate-lessons.mjs --live product` or `node scripts/evaluate-lessons.mjs --live percentages` with Codex signed in. The benchmark uses a temporary library. Results below are individual observations of compiler events on GPT-6.3 Astra Medium. They exclude browser rendering and do not predict provider latency.

- The [earlier desktop test](2026-12-20-progressive-lessons.md) reached its first section at 136 seconds for “ai product management”. With the parallel opening it took 16 seconds, but that opening contained only 107 words. The reviewed chapter was saved at 308 seconds and passed all structural checks.
- After adding the guided continuation, the same topic produced 98 words at 14 seconds and 457 words by 37 seconds. The outline of 14 lessons arrived at 87 seconds. Section two arrived at 177 seconds. Someone reading at 230 words per minute could still run out of text before then. All six sections were available at 266 seconds. The third review at 405 seconds flagged a missing authorization step and a comparison requiring unavailable data. The chapter stayed private.
- For the beginner percentage question, the first 104 words and the one-lesson outline both arrived at 14 seconds. The outline cancelled the extra guided call. All four sections were readable by 81 seconds. The reviewed chapter was saved at 113 seconds and scored 100/100 on structural checks. The worked example correctly restores ₹5,200 to ₹8,000 using a gain of 7/13. The practice problem requires a 33⅓% increase after a 25% discount. The opening and the worked example repeat the formula.
- In a separate browser test against a temporary library, advancing the reading slider to the end started the next chapter in the background. Next opened the project lesson during planning. Pause switched the page to Resume. Automated tests cover the precise threshold, promotion without a duplicate fetch, cancellation, retry and the ready link.

## Corrections and verification

The 14-lesson course resumed in under one second with the five sections awaiting no changes. The retry took 185 seconds including two further review rounds. It saved lesson one with a 100/100 structural score. The final examples distinguish eligibility from payment approval, compare intake options against independent review and avoid assuming a merchant name establishes an expense category. Structural checks alone do not establish accuracy or learning outcomes.

The last full-section rewrite took 49.7 seconds for a missing fallback in the order lookup row. After adding localized edits, a separate live replay removed that fallback from the saved lesson and supplied the same feedback with a reconstructed plan. One Astra Medium call restored the missing account-scoped lookup, escalation and payment safeguards in 10.5 seconds. Everything outside that table row stayed identical. This measures one repair only. The full course run preceded the edit optimization.

Changes must match unique, ordered, non-overlapping spans of the previous section. The result goes through the existing Markdown, citation and definition checks and the complete chapter still needs review. Full rewrites remain available. Failed edit matches get the normal bounded format retry.

All 1,092 tests passed with three workers. The unrelated EPUB range test exceeded its timeout under higher parallelism and passed alone and with three workers. Production build, TypeScript, changed-file lint and whitespace checks passed. The standalone evaluation script used the existing in-process text extraction fallback when its worker could not load the TypeScript module.
