# Margo as a personal learning companion

This decision supersedes the setup, reader and progress UI in the [December course proposal](wedge-a-resource-course-spec.md). The research question in the [R&D plan](margo-rd-plan.md) remains open.

## What the learner does

1. Enter a topic, question or link on Home, or open a book. A new topic opens the [progressive reading page](2026-12-20-progressive-lessons.md). Read complete draft sections in order as they arrive. Review can withdraw and replace sections before the full reader opens. A submitted topic can start teaching while the curriculum is being written. Supplied sources go through source selection first.
2. Resume a recent book or lesson in one click. Find books, courses and saved sources in the library. A course has one list of lessons. Generated lessons belong to their course.
3. Read, look up a term, inspect a citation or select text to ask, highlight or take a note. Additional actions live under More. Use the tutor to adjust the explanation.
4. Choose **Test my understanding** to answer before seeing the answer. The existing quiz writer checks new questions against the text. The first test may take time. The reader can close it and keep reading. Review cards remain available in the side panel.
5. Choose **Next lesson** to open a ready lesson, join the current draft or start it. A test score never blocks a generated lesson.

## Decisions

- Start with the existing intermediate, focused and 30-minute defaults. Remove setup forms, pre-checks and the alternate planner for new courses. Keep saved planning conversations accessible.
- Generate one lesson at a time per window. [Prepare one lesson ahead](2026-12-20-faster-learning.md) once the current lesson is saved and reading progress reaches 25%. This can consume tutor usage before the learner clicks Next. Use submitted links and matching library material when available. A topic alone can use the tutor. Do not describe a topic-only answer as independently verified. Report source failures and allow retry. Never save setup instructions as a lesson.
- Remove prediction gates, automatic warm-ups, coverage counts, streaks, weekly summaries, freshness cards and the knowledge dashboard link. Cancel the gamification backlog. Preserve review scheduling and reader approval for agent suggestions.
- Keep the existing storage format, reader anchors, positions, annotations, tests, review history and exports. Do not rewrite old lesson files or infer missing content when legacy lessons share an ID. Flag affected courses for review.

## Compatibility

- Home shows up to two recently read items, with one entry per course. On narrow screens the tutor opens below the reading pane.
- The internal `POST /api/courses/compile` accepts `{ goal }` for a new course or `{ courseId, index }` for a zero-based lesson in a saved outline. Both return `{ resourceId }`. The server no longer compiles a browser-supplied draft. Reload any tab that still has the old planner open.
- Requests with `Accept: application/x-ndjson` receive progress and a final result. Adding `preview: true` opts into opening, outline, heading, section and correction events plus the course ID on success. Explicit work continues on in-app navigation. Leaving the lesson pauses automatic work. The learner can manually resume a paused request.
- New lessons use the shared quiz writer. Old quizzes remain as saved and may predate independent checks. An absent quiz is expected until requested. Quality tests check lesson copy for leaked instructions and assess quiz content when it exists.

## Acceptance checks

Open Home with an empty library and a populated library. Check that a failed submission keeps the input. Check that a successful submission opens lesson one. Verify that a reader reaching 25% starts only the following lesson after publication. Open a later lesson twice and verify that it reuses one resource. Check immediate definitions, optional recall, return to the reading position, and direct access to existing books and courses.

## Research tradeoff

The learner chooses when to recall. This reduces interruptions and changes exposure to practice. Measure time to first reading and voluntary checks separately from delayed recall and transfer. A simpler interface alone establishes no learning gain.
