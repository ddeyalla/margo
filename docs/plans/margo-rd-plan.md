# Margo R&D plan

- **Standard:** ASD-STE100 (Simplified Technical English)
- **Status:** Draft 2, 2026-11-28. Draft 2 adds section 9, the research agenda. Section 9 proposes changes to section 5. Decide them before Phase 1 starts.
- **Research record:** `docs/research/interface-shift/findings.md` (round 2, 2026-12-01). It proposes changes P1 to P15 to this plan. None is decided.
- **Replaces:** the commercial roadmap direction. The spec `margo_r_d_specification_asd_ste100.md` stays the source for the vocabulary and the research rules (RULE-01 to RULE-07).

## 1. Goal

Margo is a research product. It tests how learning will change in the next ten years. It must make a Learner understand more and remember more than the current method does.

## 2. Thesis

1. Explanations are now cheap. An AI gives a good explanation of any concept in seconds.
2. Two things stay scarce:
   - The Learner's own mental model, made visible and testable.
   - The Learner's initiative to test that model.
3. Each feature must make the **Learner's** model visible. A feature that only shows the **agent's** model is a passive explanation. Section 2 of the spec shows that passive explanations reduce retention.

### 2.1 The test for each feature

Ask: "Does the Learner commit to an answer, a prediction, a sketch or a claim before the system shows its answer?"

- If yes, keep the feature.
- If no, change the feature, or label it as a spike and measure it.

## 3. What is new now (the frontier claim)

Most of the learning science is old: retrieval practice, spacing, contrasting cases and learning by teaching. These capabilities are new since about 2024:

| ID | Capability | Before | Now |
|---|---|---|---|
| F1 | A model of the Learner's mind from natural speech | The system knew only test answers. | The system listens to thoughts during reading and finds gaps without a test. |
| F2 | Unlimited new test items | A human wrote each transfer problem. | The agent writes a new problem for each Node, for each day. |
| F3 | Text that becomes an instrument at read time | The author coded each explorable. | The agent compiles a paragraph into an instrument when the Learner reads it. |
| F4 | Contrasting cases for perception | Film books describe images in words. | The system re-cuts real footage to change one variable. |
| F5 | A synthetic peer | Learning by teaching needed a human. | An agent plays a student with a wrong idea. |
| F6 | One memory across reading and work | Each app forgot the Learner. | One Learner Model follows the Learner into Claude Code. |

**The loop.** Margo closes this loop each day, for one person, at almost zero cost:

> Thought → visible model → challenge → commitment → reveal → delayed test → update

Before now, only a student with a full-time human tutor had this loop. Human tutoring gives about d = 0.8 against no tutoring (VanLehn 2011, measured in a review of studies). Do not use Bloom's "2 sigma" (1984) as the target. That figure also included mastery learning, and later studies did not replicate it. The frontier claim is true only if the experiment in section 5, with the changes in section 9, shows a gain.

**Not ready yet:**
- F3 generation is slow and sometimes wrong.
- F4 with generated video is not reliable. Video models cannot change one variable and keep all others the same. Re-cutting real footage works today.

## 4. Scope

### 4.1 Domains and benchmark Artifacts

| Domain | Knowledge type | Benchmark Artifact | Explorable form |
|---|---|---|---|
| LLMs | Mechanism | Sebastian Raschka, *Build a Large Language Model (From Scratch)* | A running model: tokenizer, attention, sampling temperature |
| Filmmaking | Perception and taste | Walter Murch, *In the Blink of an Eye* | Footage: move a cut, change the shot length, compare two edits |

Two different knowledge types make the comparison stronger. Filmmaking needs clips. **Open item:** decide the clip source (the Learner's own footage or public clips).

### 4.2 Learner

The design target is any Learner. The first test subject is one Learner (n = 1). Do not claim statistical power. Use the within-subject design in section 5.

## 5. Experiment design

### 5.1 Arms

- **Baseline arm:** the current method. Read, highlight, ask Claude in chat.
- **Margo arm:** the Margo features in section 6.

Split the chapters of each benchmark Artifact between the two arms. Alternate the chapters (A, B, A, B), so both arms get the same weeks, mood and sleep.

> **Proposed change (section 9, R1 and R2):** add a third arm, and assign the arms inside each chapter, not by chapter.

### 5.2 Test days

Use **day 14** as the decision point. Use day 2 and day 7 as early signals.

Reasons:
- Most forgetting happens in the first week. Day 14 is past the steep part of the forgetting curve, so it shows real retention.
- Day 30 doubles the time for each cycle. For a research product, cycle speed is important.
- Day 2 and day 7 show the trend early, so we can stop a failed feature sooner.
- Later, run day 30 on a sample of Nodes to confirm that the day-14 result holds.

### 5.3 What to measure

| Measure | Example (LLMs) | Example (film) |
|---|---|---|
| **Recall** (secondary) | "What does attention compute?" | "What is a cut on action?" |
| **Transfer** (primary) | "The model loses a name 2,000 tokens back. Why?" | "Here is a new scene. Why does this cut feel wrong?" |

- Generate the transfer items with the agent (F2). Check each item with `verify_item` before use.
- The Learner does not see the transfer items before the test day.
- Grade on a 3-tier scale (pass, partial, fail), per RULE-06. The Learner can overrule a grade.

### 5.4 Kill rule

Write the margin down before the first test. The proposed margin is **20 points** on day-14 transfer accuracy.

- If the Margo arm does not beat the baseline arm by the margin, in both domains, stop or change direction.
- Do not change the margin after the tests start.

## 6. Features

### 6.1 Natural voice (done in this draft)

- Read-aloud uses **Kokoro 82M** (v1.0), through sherpa-onnx, on the Learner's machine. The book text does not leave the machine.
- The model downloads once, when the Learner asks (about 350 MB).
- There are **3 voice presets** only: Heart (US), Michael (US), Emma (UK). Fewer options means a faster choice.
- Kokoro gives no word timings. The word highlight moves at the rate of the characters in each sentence. It is close, not exact.
- sherpa-onnx 2 reads words only through a lexicon (178,000 English words). It skips a word that is not in the lexicon, with no error. `lib/server/voice-text.cjs` changes these words before synthesis:
  - Numbers become words ("1995" becomes "nineteen ninety five").
  - Acronyms are spelled ("GPT" becomes "g p t").
  - New words are split into known words ("softmax" becomes "soft max"), or read as a known stem plus an ending ("tokenizer" becomes "tokenize er").
- **Measured (M-series Mac, 4 threads):** Kokoro makes speech at about 0.3 times real time (8.9 s of audio in 2.7 s). The next sentence is ready before the current sentence ends.
- **Next:** a cloud speech-to-speech voice, behind the same interface, for the Stubborn Junior debates (F5). Decide first whether the Learner's own speech can go to the cloud.

### 6.2 Hover glance (spike, done in this draft)

- **Triggers** (all three work, so we can see which one the Learner uses):
  1. Hold Option and rest the pointer on a word. The request starts when Option goes down.
  2. Glance mode: press ⌘⇧G. Then resting the pointer on a word for 400 ms is enough. Press ⌘⇧G or Esc to stop.
  3. Right click or two-finger click on a word.
- **Card:** the meaning of the word in its sentence, one example, and a flag that tells if the passage teaches this idea. The text streams into the card.
- **How it runs:**
  - If `ANTHROPIC_API_KEY` is set in `.env.local`, each glance is one streamed call to Claude Haiku 5.5 through the API, at low effort. This is the fast path.
  - If no key is set, one `claude` CLI process with Haiku stays running. Each glance is one more message to it. The process starts when the book opens and gets one short warm-up message. It restarts after 20 glances and stops after 10 minutes without use.
- **Cache:** each book saves its answers in `glances/<bookId>.json` in the data folder. A word glanced at again shows at once.
- **Log:** each glance goes to `glances.jsonl` in the data folder (term, core flag, cached, path `api` or `cli`, time to first text, total time).
  A glance that the reader lets go of before the answer is logged too, with `aborted: true`, `core: null` and no times. Leave these rows out when you compute time to first text.
- **Measured speed** (time to first text):

  | Version | First text | Full card |
  |---|---|---|
  | New CLI process for each glance | 4.3 s | - |
  | Warm CLI worker (Haiku), first glance after warm-up | 1.5 s | 2.0 s |
  | Warm CLI worker (Haiku), later glances | 2.1 to 2.9 s | 2.6 to 3.2 s |
  | **API, Haiku 5.5, low effort** (5 glances, in the app) | **0.51 to 0.67 s** | **1.0 to 1.1 s** |
  | Cached word | 0.01 s | 0.01 s |

- **Cost (API path):** about 210 input tokens and 100 to 130 output tokens for each glance. At $0.10 and $0.50 for each million tokens, that is about $0.0001 for each glance, or about 10,000 glances for $1.
- **Measure:** day-7 recall on Nodes the Learner glanced at, against Nodes the Learner did not glance at. Compare core terms and prerequisite terms separately.
- **Kill rule:** if day-7 recall on glanced core terms is lower than on non-glanced core terms, remove the glance from core terms. Keep it for prerequisite terms.

### 6.3 Thought stream (next)

1. The Learner holds a key and speaks a thought. Speech-to-text runs locally (Parakeet).
2. The system does not answer at once.
3. The agent sorts the thought: question, hypothesis, objection, connection or confusion.
4. The agent pins the thought to the passage and to the board. Use `park_question` for questions.
5. **Blocking** question ("I cannot follow the next paragraph"): give the smallest hint at once (RULE-02).
6. **Curiosity** question: park it.
7. At the end of the chapter, parked thoughts return as challenges: "You asked X. Predict one difference, then see."

### 6.4 Boards as the Learner's model (next)

- The Learner draws nodes and arrows.
- The agent does not draw the model. The agent attacks it: an arrow that the book contradicts, a missing node, a consequence to predict.
- Save a board snapshot each session. The change in the board over time is a second measure of understanding.

### 6.5 Explorables (next)

- Use a fixed set of 6 to 10 instruments (option B in the spec, section 7). The model selects the instrument and fills its data. This matches the AI SDK generative UI pattern: typed tools map to fixed components.
- Each instrument asks for a commitment first:
  - LLMs: "Sketch output diversity for temperature 0 to 2." Then run a small model and show both curves.
  - Film: "Mark the frame where you would cut." Then show the editor's cut and two other cuts.
- Do not generate unconstrained UI for each request. A Learner gets skilled with tools that stay the same.

### 6.6 Dual-Model Judge (later)

- Two models answer the same question. One model gets a hidden prompt to add one subtle flaw.
- The Learner finds the flawed argument.
- The planted flaw gives exact ground truth, so the score is reliable.

### 6.7 Stubborn Junior (later)

- The agent plays a junior who holds a confident misconception about a Node.
- The agent concedes only when the Learner's explanation removes the false premise.
- **Risk:** the agent concedes too easily, or argues pedantically (spec EXP-03).

### 6.8 In-flow checks through MCP (later)

- See spec section 5.3. Margo logs concepts the Learner gives to Claude Code. At a breakpoint, Margo asks one 15-second question.

## 7. Phases

| Phase | Work | Exit check |
|---|---|---|
| 0 | Voice (Kokoro, 3 presets). Hover spike. Rename to Margo. | Kokoro speaks a chapter. The glance card opens on Option + hover. |
| 1 | Preregister the design (section 9, R2). Generate the transfer item pool, then assign the arms. Thought stream. | The preregistration commit exists. Day-2 test runs for chapters 1 and 2 of each book. |
| 2 | Board attacks. 3 explorable instruments for each domain. | Day-7 signal for both arms. |
| 3 | Dual-Model Judge. Stubborn Junior with voice. | Day-14 decision against the kill rule. |
| 4 | In-flow MCP checks. Day-30 confirmation sample. | Write up the result, then decide the next direction. |

## 8. Open items

1. The clip source for the film domain.
2. The cloud voice rule for the Learner's own speech.
3. The final value of the kill margin (proposed: 20 points).
4. Memory coupling: does a broken explorable create an FSRS review Node? (spec section 7, item 3). Proposed: no, by default. Create a Node only when the Learner's prediction was wrong.
5. The spec `margo_r_d_specification_asd_ste100.md` is not in the repo. Add it, or copy RULE-01 to RULE-07, EXP-03 and its section 7 into this plan.
6. The goal of the result: "Margo works for this Learner", or "a claim about how learning changes". The second needs R1 and more Learners (R7).
7. The test load: about 600 graded items on day 14 (R3). If that is too many, narrow the claim to one domain.
8. The main outcome: day-14 transfer items, or transfer into real work in Claude Code (R6).

## 9. Research agenda

This section asks of each part of the design: "Will this result tell us something true?" Each claim has a label: **measured** (from a source or from our logs), **inferred** (from a calculation or an argument) or **guess**.

The plan asks a product question: "Does Margo beat reading plus chat?" The thesis (section 2) asks a larger question: "What changes in learning when explanations cost nothing?" R1 to R6 close the gap between the two questions.

### 9.1 R1. Add a third arm: the old science done well

- **Problem.** Retrieval practice and spacing are known to beat passive study (measured, in many older studies). Thus, if Margo beats only "read, highlight, ask Claude", the result is not new.
- **Change.** Use three arms:
  1. **Baseline:** read, highlight, ask Claude in chat.
  2. **Plain cards:** the same verified Cues from the item bank, with FSRS spacing. No glance, thought stream, boards, explorables, Judge or Junior.
  3. **Margo:** the features in section 6.
- **How to read the result.**

  | Result | Meaning |
  |---|---|
  | Margo > plain cards > baseline | The frontier capabilities (F1 to F6) add value. |
  | Margo = plain cards > baseline | The gain comes from the old science. The AI part adds nothing yet. |
  | Margo = plain cards = baseline | Neither method works for this Learner and these books. |

- **Kill rule change.** The kill margin applies to Margo against plain cards, not only to Margo against baseline.
- **Related evidence (measured, different population).** Bastani et al. (PNAS 2025) ran a randomized trial with about 1,000 high school maths students in Turkey. Plain GPT-4 chat increased practice scores by 48% but decreased scores on a later exam without AI by 17%. A GPT-4 tutor with guardrails increased practice scores by 127%, and exam scores were the same as the control group. Thus, chat help can be worse than no help, and guardrails alone did not give a gain.

### 9.2 R2. Assign the arms inside each chapter, and preregister

- **Problem.** The A, B, A, B chapter split mixes three things with the arm: chapter difficulty, carryover (later chapters build on earlier chapters) and topic (inferred).
- **Change.**
  1. Generate the transfer item pool for the whole book first, and check each item with `verify_item`.
  2. Then assign the arms at random, inside each chapter:
     - Item-level features (cards, glance, explorables): assign each Node to an arm.
     - Reading-wide features (thought stream, boards): assign blocks of sections to an arm.
  3. Save the assignment, the item pool, the margin and the analysis plan in one git commit before the first reading session. The commit timestamp is the preregistration.
- **Risk.** Learning a Margo Node can help a baseline Node next to it. This spillover makes the difference between arms smaller, so it works against Margo, not for it (inferred). Report it as a limit.
- **Analysis.** Use a randomization test: shuffle the arm labels many times under the same assignment rule, and compare the real difference with the shuffled differences. This test needs no claim of independence between days.

### 9.3 R3. Enough items for the 20-point margin

- **Calculation (inferred).** Accuracy near 50%, a two-sided test at α = 0.05 and 80% power need about 100 transfer items for each arm, in each domain, to find a 20-point difference. With 3 arms and 2 domains, that is about 600 graded items on day 14.
- With 40 items for each arm, the 95% confidence interval of the difference is about ±22 points. A 20-point gain can then be noise.
- Items from the same Node are not independent, so the real number is higher. The 3-tier grade (pass, partial, fail) gives a little more information than pass or fail, so the real number can be a little lower.
- **Effect on the plan.** This number sets how many chapters Phase 1 to Phase 3 must cover. Calculate it again when the first day-2 data shows the real accuracy.
- **Grading.**
  - The grader (an LLM) must not know the arm of an item.
  - Grade a random sample by hand. Measure the agreement between the grader and the owner (Cohen's kappa).
  - Log each overrule with its arm. The owner built the product, so an overrule can be biased.

### 9.4 R4. Micro-randomized trials for in-the-moment features

- **Problem.** The glance kill rule (section 6.2) has a selection bias. The Learner glances at words that the Learner does not know, so glanced words start weaker. A worse day-7 result for glanced words then tells us nothing (inferred).
- **Change.** Randomize at each decision point. Examples:
  - Glance: on a random half of glances, ask "Predict the meaning first", then show the card.
  - Thought stream: on a random part of curiosity questions, give a hint now. Park the others.
  - Boards: on a random part of sessions, the agent attacks the board. On the others, it does not.
- **Evidence (measured).** Klasnja et al. (2015) describe the micro-randomized trial: hundreds of randomizations inside one person. It is made for in-the-moment features and for n = 1. In their HeartSteps example (44 adults), the effect became smaller over the weeks, which is a novelty effect.
- **Data.** Each randomized event writes its condition to `glances.jsonl` or to the review log. Today `glances.jsonl` has 9 rows, all from tests (measured). There is no data to test the glance yet.

### 9.5 R5. Score the Learner Model as a forecast

- **Problem.** F1 says that Margo has a model of the Learner's mind. No measure in section 5 tests this claim.
- **Change.**
  1. Before each day-7 test, Margo writes a forecast for each Node: the probability that the Learner passes.
  2. Score the forecasts with the Brier score. Compare them with the FSRS forecast for the same Nodes.
  3. Before each answer, the Learner writes a confidence (0 to 100%). Score the Learner's calibration too.
- **Meaning.** If Margo cannot forecast forgetting better than FSRS, F1 is not true yet (inferred). The Learner's own calibration can be a more important skill in ten years than recall (guess).
- **Cost.** Low. The data is already in the ledger and the review log.

### 9.6 R6. Transfer into AI-assisted work

- **Question.** Does knowledge in the head make work with an AI better? No lab study can measure this, but F6 can (inferred).
- **Change.** After the Learner studies a Node, log the work in Claude Code on that topic (section 6.8). Possible measures:
  - Wrong instructions to the agent about the topic.
  - Time to diagnose a bug on the topic.
  - Questions to the agent that show a correct model.
- **Second question.** Which Nodes are worth keeping in the head, and which can stay with the AI? Margo can map this from the same data (guess).

### 9.7 Other changes

- **Time on task.** Log the minutes for each arm. Report the gain for each minute too. Margo can win only because the Learner spends more time with it.
- **Novelty and expectancy.** The owner built the product and is the only Learner. Use R2 (preregistration and items written before the assignment) and R3 (a blind grader). Run for at least 6 weeks, and compare the first and the last weeks.
- **R7. More Learners.** Later, repeat the design with 3 to 5 other Learners, who start at different times (a multiple-baseline design). One Learner cannot support a claim about learning in general.
- **Transfer taxonomy.** Label each transfer item as near or far, with the dimensions of Barnett and Ceci (2002): content, context and time. Report near and far transfer separately.
- **Film is perception.** Kellman's perceptual learning modules use many short classification trials with fast feedback. In ECG reading, the gains lasted at least 1 year (measured). Measure film taste as a discrimination task on pairs of cuts (d′), not as an essay.
- **Boards as a number.** Compare each board snapshot with an expert concept map of the chapter (edit distance). Then the change in the board is a measure, not only a picture.
- **Evidence on AI tutors.** Kestin et al. (Sci Rep 2025) found that a structured AI tutor more than doubled the gains of an active-learning physics class, with 194 Harvard students, in a median of 49 minutes (measured). The test came directly after the lesson, with a ceiling on the post-test. It did not measure retention or transfer. The day-14 transfer test in this plan measures what that study did not.

### 9.8 Three-view check

- **Researcher:** R1 to R3 decide whether a day-14 result means anything. Without them, a gain is mostly confounded.
- **Teacher:** R4 fits the rule "commit first". R6 turns real work into retrieval practice.
- **User:** R1 and R5 add little friction. About 600 graded items add a lot: about 15 minutes of tests on each test day (guess).

**Where the views disagree.** The researcher wants many items. The user wants fewer tests.

**Recommendation.** Decide R1 to R3 before Phase 1 starts, because they cannot be added after the first reading session. Add R4 to R6 in Phase 2. If the test load is too high, narrow the claim to one domain first (open item 7), and keep R1 to R3.

### 9.9 Sources

| Source | What it shows | Limit |
|---|---|---|
| Bastani et al., PNAS 2025 | Chat help without guardrails decreased later exam scores by 17%. | One country, maths, results in the same term only. |
| Kestin et al., Sci Rep 2025 | A structured AI tutor more than doubled the gains of an active-learning class. | Test directly after the lesson. No retention or transfer test. Ceiling effect. |
| VanLehn, Educ Psychol 2011 | Human tutoring d = 0.79. Step-based tutoring systems d = 0.76. | A review of older systems, before LLMs. |
| Klasnja et al., Health Psychol 2015 | The micro-randomized trial design for in-the-moment features. | Health behaviour, not learning. |
| Kellman et al. (perceptual learning modules) | Short classification trials build perception. ECG gains lasted at least 1 year. | Gains are specific to the domain. |
| Barnett and Ceci, Psychol Bull 2002 | A taxonomy of near and far transfer. | A framework, not an effect size. |
