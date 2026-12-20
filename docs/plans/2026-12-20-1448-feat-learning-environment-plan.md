---
title: Margo as a learning environment
date: 2026-12-20
type: feat
status: first release implemented
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-brainstorm
---

# Margo as a learning environment

## Goal capsule

Give a curious learner control over time, depth and representation. They can try something, stop at the exact point of confusion, talk it through and return to the same example. The environment comes first, the teacher works inside it and the book provides a quiet, durable explanation.

## Product contract

The [companion flow](learning-companion.md) made starting a lesson simple. The [research plan](margo-rd-plan.md) asks whether the learner can use the idea independently. Keep the easy start. Give the learner something concrete to change, then see whether they can explain what happened.

### The first fifteen minutes

1. **Explore.** Start from Home with “How do language models work?” Change a sentence, see token boundaries and IDs, then inspect how a small model chooses a continuation. Compare inputs. Distinguish the real encoding from the simplified predictor.
2. **Interrupt.** Stop playback on a transformation. Scrub, replay, change speed or advance one step at a time. Ask “Why this one?” Margo sees the same input, step and result. Ask for intuition, a mechanism, a counterexample or a chance to teach Margo.
3. **Read.** Consult the explanation at the current step. Open a term to play the corresponding demonstration. In an existing book, select a passage to explore it and return without moving the page. Preserve the author's words.
4. **Return.** Resume the example and conversation. Let the learner clear local work. Previous answers are evidence of what was said, never automatic proof of mastery.

### Interaction rules

- R1. Offer exploration alongside the current course path. Accept another topic or passage. Use a guided visual sequence when a working simulation is unavailable. Label generated material and distinguish it from a source or calculation.
- R2. Keep one focal point and stable controls. Nothing starts speaking, advancing or spending tutor usage merely because the learner opened a page. Interruptions pause the scene. Support keyboard, narrow windows and reduced motion.
- R3. Use fluid collaboration as the initial hypothesis. Offer a next move, let the learner ignore it and return control immediately. Allow direct questions, disagreement and learner explanations. Keep a visible route back from a tangent.
- R4. Keep the reader mounted during short explorations. Preserve context, drafts and position on dismissal. Reuse existing reading, narration, notes and review flows. No forced setup, assessment or new mastery score.
- R5. A failed or unavailable tutor leaves the experiment and reading usable. Show recovery actions. Keep inputs local until the learner requests AI help. Treat generated text as data. Never run generated code.
- R6. Preserve the learner's words separately from the tutor's interpretation. Make continuity inspectable and erasable. Avoid silent profiling or sharing work with other apps.

### Wider research programme

| Investigation | Observable test |
| --- | --- |
| Synchronized narration, pointing and shared drawing | Pause on a diagram, circle a part, ask by voice and resume the same frame. |
| Prerequisite journeys and adjustable depth | Follow attention to dot products to vectors and connect each return to the original question. |
| Synthetic peers and debate | Teach a peer with a mistaken belief. Explain a new counterexample unaided. |
| Perceptual judgment | Compare two authorized edits differing by one cut. Apply the distinction to unseen footage. |
| Longitudinal memory and transfer to work | With permission, revisit a prior explanation in a real project. Let the learner correct the inference and revoke access. |
| Other environments | Try optics, program execution and historical sources. Choose a representation suited to the domain and validate it against known examples. |

### Evaluation and boundaries

Start with the same subject in all three experiences. Observe time to first meaningful action, whether the learner can interrupt and resume without help, and which explanation resolves confusion. After a delay, ask the learner to predict and explain the effect of changing an unseen input without assistance. Compare with quiet reading on matched concepts. Record assisted and independent attempts separately. A successful interface test establishes usability only.

The first release targets the shared experience above. General simulations, automatic cross-app memory, live duplex speech and the other research investigations need independent validation before rollout. Keep existing books, courses and progress usable throughout. If the experiment fails, remove the new entry points without migrating anyone's library.

## Delivery chunks

1. **Model the experiment.** Encode literal text locally, inspect real IDs and compare next-token counts from a visible corpus. Check Unicode and unseen inputs.
2. **Build the environment.** Give Home a direct entry. Add playback, a shared reading view, local resume and reset. Keep course creation intact.
3. **Connect the teacher.** Use the selected provider, validate bounded step diagrams, ground follow-ups in a frozen frame, support interruption, retry and editable questions.
4. **Connect the book.** Reuse the selection toolbar and one reader modal. Save passage work separately and verify dismissal restores the page.
5. **Verify and publish.** Test calculations, validation, context and recovery. Exercise the real UI at desktop and narrow widths. Run repository checks and publish the branch.

### Later experiments in dependency order

6. Synchronize narration with a frame clock, then add voice interruption and pointing. Check pause and replay with voice disabled too.
7. Add nested prerequisites with a return path. Check that a two-level tangent returns to the initial question.
8. Evaluate peer and debate sessions on new problems. Separately compare matched clips when rights-cleared material is available.
9. Test editable long-term beliefs against independent attempts. Only then evaluate opt-in transfer to a work session.
10. Expand the instrument library one domain at a time after checking the underlying model against known results.

## First release verification

Open Home and choose **Explore how language models work or bring your own topic**. In the reader, select text and choose **More → Explore**. Use **Explore another topic with AI** to request a generated walkthrough. Clear that walkthrough before starting another topic. The local experiment and the walkthrough have separate histories.

- The local instrument uses cl100k_base and a six-sentence bigram corpus. Compare “The sky is” to “The sea is”, then change the last token to “looks”. This exposes what information the predictor discards.
- A generated walkthrough is a sequence of labeled diagrams with a deeper reading layer. It cannot execute arbitrary code. A passage supplies up to its first 2,000 characters. Only an explicit AI request sends material to the configured tutor.
- Browser storage keeps one local example and one walkthrough per context, including a draft and up to 30 exchanges. A question includes its frame and the last six exchanges. Clearing affects the active exploration. This state is separate from the learner ledger and library exports.
- Chrome checks used an isolated Markdown resource, a desktop window and a 360-pixel viewport. They covered playback, rendered bar widths, switching to reading, resuming a draft, generated diagrams, provider failure, cancellation, retry and reopening a passage. Tutor replies and the missing voice response were simulated. Real tutor quality, installed voice output and delayed learning remain unmeasured.
