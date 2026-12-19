---
title: Teaching a topic in Margo - Plan
type: feat
date: 2026-12-19
product_contract_source: ce-plan-bootstrap
---

# Teaching a topic in Margo - Plan

## Problem frame

A learner can ask to master a subject and receive five disconnected summaries. A longer summary can still omit the reasoning or leave no way to apply it. A narrow question can also turn into a padded course. The goal is a useful explanation that lets the learner solve a new case and check their reasoning.

## Product contract

- R1. Home keeps its single topic, question or link input. Let the tutor infer the intended capability and level from that text. Scope the course to the subject. A narrow goal can end after one lesson. A broad goal can need more than five. Show each lesson's outcome and prerequisites on the course page.
- R2. For each requested lesson plan an ordered explanation, a concrete worked example, an error or counterexample, and a new problem with an explained solution. Use multiple separately written sections. Let objectives determine length. Sitting time guides pacing and source selection.
- R3. Review the assembled chapter against its objectives, correctness, clarity, transfer and source support. Repair specific sections and check again. An uncorrected failure must leave a retry path. Keep a readable source-only route when no tutor is available and identify it honestly.
- R4. Preserve the [learning companion decisions](learning-companion.md). Generate only requested lessons, keep tests optional, retain all saved text, anchors, Glances, notes and citations. Make progress visible during slow requests and reuse completed work on retry. Publish a stable lesson only after review.
- R5. Test with real, nonprivate prompts in an isolated library. Score visible results with evidence. Fix defects and repeat the affected checks.

## Assumptions and boundaries

Implement the three agreed priorities together. The runtime skills are modular teaching instructions shipped with the server. The teaching and review calls use the existing tutor. No new service, paid provider setup, personal history mining, autonomous web research, adaptive profiles, new diagram engine or mandatory quiz. Keep generated drafts private until validated to protect reader annotations. Longer courses cost more calls only as the reader opens lessons.

## Implementation units

1. **Curriculum and skills (R1, R2).** Extend optional unit metadata in `lib/shared/courses.ts`. Replace the fixed count outline in `lib/server/course-compiler.ts` with validated objectives, prerequisites, misconceptions and mastery criteria. Constrain unreasonable response sizes, duplicates and invented source IDs. Check a single question and a multi-stage skill.
2. **Teaching and review (R2, R3).** Use `lib/server/tutor/structured.ts` for a section plan, scoped writing requests and a separate review. Include a shared example and lesson context. Check required roles, objective coverage, citations and repetition. Limit simultaneous requests, retries and duration. Retry failed sections, then recheck the assembly. Test thin output, damaged JSON, review rejection and corrected output.
3. **Delivery and recovery (R3, R4).** Integrate with existing course storage, atomic files and per-lesson locks. Key temporary progress by the request and its inputs. Stop outstanding work on cancellation. Keep the existing JSON API and add opt-in progress for Home and Next lesson. Verify saved lessons reopen unchanged, concurrent requests reuse work, failed drafts stay out of the library and source-only material stays usable.
4. **Evaluation (R5).** Remove generated prose word quotas from the quality checks. Keep deterministic checks for structural failures separate from an evidence-based content review. Run the real compiler on short and broad prompts, record scores and shortcomings, and rerun affected cases. Exercise source extraction and old courses offline. Run the full suite, type check and lint affected files.

Units 1, 2 and the evaluation harness can proceed concurrently once contracts are agreed. Integrate them before the live benchmark. Existing saved courses require no migration. Rollback restores the prior compiler and leaves already published Markdown readable.

Save the validated outline against the goal, sources and model before assigning a new course ID. Revalidate saved work on retry. Keep chapter checkpoints separate from published resources, invalidate them when the lesson inputs change and clear completed work after publication. Stop scheduling sections and drain workers on failure before releasing the lesson lock. A failed tutor call or review leaves the chapter unpublished. The source reading path is available when the tutor is absent before drafting.

## Acceptance examples

- A learner asking why a percentage loss needs a larger percentage gain gets a calculation with different denominators, a plausible mistake and another case to solve.
- A learner asking to build reliable AI agents gets a progression with testable outcomes. Lesson one stands on its own. Later material stays pending.
- A failed reviewer cannot publish a draft. A retried request can reuse completed sections with matching inputs. Two windows opening a saved lesson resolve to one resource.
- Scores describe the reviewed artifacts. Delayed retention and transfer require testing with learners.
