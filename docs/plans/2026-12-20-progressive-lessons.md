# Progressive lesson reading

## Improvements in order

1. Start, Start lesson and Next lesson open a reading page immediately. Show the topic and the actual stage of work while the page is empty.
2. Reveal the course outline and the current objective when available. Let the learner see which lessons will be written later.
3. Start reading as soon as the first complete section is available. Append consecutive sections in their planned order. Include a first section in the planning call when possible to remove a wait for a separate writer.
4. Keep the current stage visible while scrolling. At the end of available text, show the next heading and an explicit waiting state. Automatically reveal new text in place.
5. Keep reading during review. Identify corrections, preserve the current section and provide a deliberate handoff to the reviewed reader. Pause, retry and return from the library without losing completed work.

## Implementation

- Extend the existing compile stream with opt-in outline, section plan, section and revision events. Send validated display fields only. Keep plain JSON and progress-only clients compatible. Reuse the existing checkpoint, pool and review logic. Revalidate the optional first section, fall back to the normal writer on invalid content and replay usable saved sections on retry.
- Keep a single active build per app window in the shared layout. Begin work only on an explicit click. Navigating within the window leaves it running. Show a return link on Home. A reload closes the stream. Let the learner explicitly resume from the saved request, with server checkpoints supplying completed sections. Keep topic text out of URLs.
- Use a dedicated reading page. Render draft Markdown with the reader's formatting. Buffer out-of-order sections until a contiguous prefix exists. Keep stable section nodes and preserve the visible block across corrections. Suppress a rejected draft while it is being replaced. Do not show invented completion percentages or time estimates.
- Offer the full reader at the current section after publication. No auto-navigation away from text the learner is reading. Existing ready lessons and source readings can open directly. Next lesson may be requested from the completed preview. Subsequent lessons stay on demand per [the learning companion](learning-companion.md).
- Keep draft text out of the library, notes, tests, highlights, search and exports. A failed review keeps recovery available. A failed or stopped job cannot publish a late client result over a later job.

## Verification

Exercise cancellation, interrupted streams, replay, optional opening validation, out-of-order completion, revisions, failure and final navigation. Use an isolated desktop library for a live prompt. Compare time to first readable text with time to the reviewed chapter. Check both wide and narrow windows, and the waiting state at the end. Run the suite, build, type checking and lint.

## Results

The isolated desktop run used GPT-6.3 Astra at medium reasoning with “ai product management”. The eleven-lesson outline appeared at 70 seconds and the opening at 136 seconds while four sections were still pending. The desktop test stopped after its Home link locator missed the arrow in the accessible label. On a new submission in the same temporary library the saved opening appeared in the first second. We verified return from Library, the waiting message at the bottom, and a 385-pixel viewport.

The resumed run reached review after 100 seconds. Review requested three corrections and then one more. The test chose Retry and the reader opened after 266 seconds of the resumed run. These timings come from separate runs. The implementation now gives one remaining section an additional automatic correction and recheck within the existing time limit. A regression test exercises that path and another checks the stop condition.

An Electron replay with the saved sample verified that block 19 in the preview opened at block 19 in the reader. Choosing Next lesson issued the request for lesson two and opened the waiting page, where Pause worked. That second lesson request was intercepted so it incurred no tutor work. The production build, type check, changed-file lint, whitespace check and all 1,076 tests across 107 files passed.
