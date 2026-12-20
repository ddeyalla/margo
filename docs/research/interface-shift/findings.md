# The next interface shift for learning: research findings

- **Standard:** ASD-STE100 (Simplified Technical English)
- **Status:** Round 2, 2026-12-01. This replaces the round 1 version of this file. It is a research record. It decides nothing.
- **Related:** `docs/plans/margo-rd-plan.md`
- **Brief:** `round2-brief.md` in this folder. It holds the owner's question and the method.
- **Notes with all sources:** `round2/` in this folder, one file for each thread. The round 1 notes are in `notes/`. Do not use the round 1 notes as a source.

## 1. Summary

1. The owner asked: what is the fundamental shift for learning, equivalent to the mouse, the touch screen and the prompt box?
2. The question is old. Alan Kay wrote in 2013 that the next qualitative advance in user interfaces is "a teacher for every learner". He named two obstacles. Neither is a mechanism: the computer as a servant, and the Learner's wish to do the work.
3. Each past shift made the task easier from the side of the system. Learning is the other side: the user builds a new mental structure (inferred from Hutchins, Hollan and Norman 1985). **The shift for learning is the first interface that closes the gap from the side of the user.**
4. The round 1 statement was "the human keeps the doing". This is too simple. The better statement: **the human keeps the model and the judgment. The machine runs the idea, shows the result, explains, and remembers.**
5. Round 2 tested the "commit and see" hypothesis. The result:
   - Commit first: **supported**, for concepts and for novices.
   - A consequence with no explanation: **wrong**. The correct form is consequence first, then the reason.
   - The commitment on the main path: **in dispute**. Optional help is not used. Forced help is abandoned.
   - One gesture: **not tested by anyone**. One study gives indirect support.
6. A richer input channel is not the shift. Camera, handwriting and pointing did not increase learning in the studies found.
7. The market moves an assistant from teacher to doer. Clicky made this move in three weeks.
8. No interface, product or work of fiction found solves motivation with a machine alone.
9. White space, found by three threads independently: a prediction that is locked before a real model runs, and a trainer for the judgment of cuts.

## 2. Method and limits

### 2.1 Method

- Ten research agents, in three batches (four, three, three).
- Three search services: Parallel, Exa and WebSearch. When one failed, the agent wrote the failure in a tool log, changed to a different tool, and continued.
- A number is in the notes only if the agent read it in the source.
- Each agent did its own research first. Then it checked the round 1 notes of its thread and listed the errors.

### 2.2 Labels

| Label | Meaning |
|---|---|
| **verified** | An agent read it in the source. |
| **reported** | An agent saw it only in a secondary source. |
| **inferred** | An argument from the evidence. |
| **guess** | An opinion with no evidence. |

### 2.3 Quality

| Thread | Rows verified | Rows reported |
|---|---|---|
| 1 Interface theory | about 100 | 2 |
| 2 Companions and Clicky | about 96 | 11 |
| 3 Science fiction | about 74 | 7 |
| 4 Learning science | about 53 | 6 |
| 5 AI and learning evidence | about 92 | 22 |
| 6 Frontier products | about 100 | 1 |
| 7 Sensing | 93 | 16 |
| 8 Simulation and the two books | 72 | 12 |
| 9 Learner models | about 50 | 2 |
| 10 The sceptic | 53 | 11 |

The counts are rows in the notes tables. They are approximate.

### 2.4 Limits

- **In thread 1, "verified" means "the author wrote this".** It is not a measured result. Do not add its count to the others.
- **In thread 3, "verified" means "the plot detail is on a page".**
- **A "not found" result is a result of a search.** It is not proof that a thing does not exist.
- **The free search limits are low.** Each agent reached the limit of Parallel or of Exa, changed tools, and continued. No agent wrote from memory.
- **Exa ran with no account in this session.** The owner's signed-in Exa connection works only in a new session.
- **The lead compared key numbers across threads.** The Shen and Tamkin scores and the Khanmigo numbers agree between threads. The lead did not read the papers.
- **Many items are still open.** See section 14.

## 3. The owner's question, and what theory says

### 3.1 The pattern of past shifts

| Shift | What the human stopped doing |
|---|---|
| Typed commands to mouse | Remembering the command |
| Keypad to touch screen | Using a control for the object |
| Search to prompt box | Changing a need into keywords |
| Prompt box to agents and Clicky | Doing the steps |

### 3.2 Facts from the texts (verified as the authors' claims)

| Source | Claim |
|---|---|
| Hutchins, Hollan and Norman 1985 | There are two ways to close the gap between intent and action. The system can come nearer to the user. Or the user can build new mental structures. |
| Kay 2013 | The next qualitative advance in user interfaces is "a teacher for every learner". The obstacles: the computer as a servant, and the Learner's wish "to ride a bike rather than drive a car". "Easy to use" can be a snare. |
| Kay 1989 | The graphical interface started as a learning theory: "Doing with Images makes Symbols". Tools are "amplifying mirrors" of the user. |
| Weiser 1991 | A technology disappears when a person has learned it well. |
| Maes 1997 | If an agent repairs her car, she will not learn about cars, and that is not a problem. |
| Papert 1980 | "The computer is being used to program the child." The test of a program is whether it can be fixed. Children who erased a failed program did not learn to debug. |
| Buxton | The mouse took 30 years, from 1965 to common use. An idea takes 20 to 30 years. |
| Victor | A person must not simulate the machine in the head. "A spreadsheet is not an explanation." |

### 3.3 What follows (inferred)

1. Each commercial shift closed the gap from the side of the system. Learning is the side of the user.
2. The commercial graphical interface kept "doing with images". It dropped "makes symbols".
3. The prompt box disappears without any learning by the user. A learned skill disappears because the user earned it.
4. A learning product is the one domain where the Maes bargain must be refused.
5. LLMs make old laboratory ideas cheap. Thus the shift is probably an old idea that became affordable, not a new device.

### 3.4 The strongest opposing theory

Victor's "create by reacting" shows the system's output first. The human adjusts second. This opposes "commit first".

A possible answer (inferred): Victor writes about a person who needs information for a decision. Knowledge that must stay in the head for 14 days is a different job. If this distinction is false, Victor is the strongest theory against the hypothesis.

## 4. The hypothesis after round 2

### 4.1 Verdict for each condition

| Condition | Verdict | Section |
|---|---|---|
| The Learner commits first | Supported, with three limits | 5 |
| The reply is a consequence, not an explanation | Wrong. Use consequence, then reason. | 6 |
| The commitment is on the main path | In dispute | 7 |
| The commitment costs one gesture | Not tested. Indirect support. | 8 |

### 4.2 The revised statement

> The Learner commits a prediction, with a confidence. The machine runs the idea on a real thing and shows the result. Then it gives the reason, compared with the Learner's own attempt. The Learner owns the target. The system selects the moment.

## 5. Commit first: the evidence

### 5.1 For

| Finding | Number | Label |
|---|---|---|
| Attempt before instruction, for concepts and transfer (Sinha and Kapur 2021, 53 studies) | g = 0.36. Larger (0.37 to 0.58) when the lesson uses the student's own solutions. | verified |
| Tutors who gave no explanations (Chi et al. 2001) | Transfer: 41% against 31%. 11 students in each study. Not randomised. | verified |
| A confident wrong answer is corrected more (hypercorrection) | Shown in several studies. Corrected errors: 0.86 at 6 minutes, 0.56 at 1 week (50 people). | verified |
| Surprise appears only when the person predicts before the feedback | From a 2021 review of pupil studies. Simple facts only. | verified, review |
| Try first, then an explanation from the AI (Kumar et al., 1,202 workers) | The best of six conditions. The test was minutes later. | verified |
| Retrieval scheduled by the system against AI study led by the Learner (Akgun and Toker 2026, 89 people, 7 weeks) | d = 0.92 | verified |
| Recall against concept mapping (Karpicke and Blunt 2011) | d = 1.50 and 1.07 | verified |

### 5.2 Limits

| Limit | Evidence | Label |
|---|---|---|
| Not for procedures | g = −0.03 for procedural knowledge (Sinha and Kapur 2021) | verified |
| It reverses with prior knowledge | Problem solving first won for low-knowledge students (367) and lost for higher-knowledge students (138). High help suits novices (d = 0.505). Low help suits experts. | verified |
| One study found no learning gain | Deciding first raised accuracy at once, not learning. An explanation with no recommendation gave the most learning (268 people, one task, one session). | verified |
| A confident error can return | A forgotten high-confidence error returned more often. Test it again early. | verified |
| A drawn prediction gave nothing in one informal test | 1,620 answers. Memory did not improve. Not peer reviewed. | verified |

### 5.3 What this means (inferred)

- Add a confidence to each commitment. Surprise depends on confidence.
- Turn commit-first off for an item that the Learner knows.
- A cheap test for "the Learner knows it": one fast "is this step correct?" question. It correlated up to 0.92 with a full test and took 2.5 to 4.9 times less time (verified, school mathematics).

## 6. Consequence, then the reason

"A consequence, not an explanation" is wrong. Five sources agree.

| Evidence | Number | Label |
|---|---|---|
| Feedback meta-analysis (Van der Kleij et al. 2015, 40 studies) | Right or wrong: 0.05. The correct answer: 0.32. An explanation: 0.49, most on higher-order outcomes. | verified |
| Feedback meta-analysis (Wisniewski et al. 2020) | High-information feedback: d = 0.99. Corrective: 0.46. | verified |
| Kumar et al. | Answer-only feedback gave less than 50% accuracy. | verified |
| Guessing the next token of a language model | People: 29%. GPT-3: 56%. More than 500 guesses did not help. | verified |
| Generation with no feedback | d = −0.15, not significant. Guided discovery: 0.50. | verified |

**The form that the evidence supports:**

1. The Learner commits.
2. The machine shows the real result.
3. The machine gives the reason, as a reveal and not as a chat.
4. The reason compares the Learner's attempt with the correct one.
5. In a comparison of cases, the principle comes after the Learner's choice (d = 1.18 against 0.50, verified).

## 7. Who owns the commitment

### 7.1 The conflict

| Side | Evidence | Label |
|---|---|---|
| Optional help is not used | Khanmigo: a message in 17% of the sessions with a mistake. One trial of 2,379 students: about 15% used the tool. 4.7% of Khan Academy students used it as prescribed. | verified |
| Learners select the easy option | Active classes: +0.46 SD on the test, −0.56 SD on the feeling of learning (149 students). | verified |
| Forced help is disliked | The most effective forcing designs got the worst ratings (199 people). | verified |
| Forced help is abandoned | Matuschak: prompts that the author owned and made compulsory led to frustration, abandonment or dutiful passive study. In one study, Learners often did not answer the prompts (131 adults). | verified |

### 7.2 Candidate answers

| Answer | Evidence | Label |
|---|---|---|
| **The Learner selects the target. The system writes the task.** | Matuschak's own correction. The highlight is the cheap pointer. | verified as his position |
| **The system selects the moment. The Learner does the work.** | Eye-Mind Reader: a weak gaze sensor selected when to prompt. The reader then explained and read again. Gain at 1 week: about 0.35 (facts) and 0.31 (inference), against the same prompts at other times. | verified |
| **Prompt at a natural break.** | Developers engaged with 52% of interventions at a commit point. With a clear intent, 62% dismissed them. | verified |
| **Help that the Learner can remove.** | Fiction: the "Training Wheels Protocol" in Spider-Man: Homecoming. | verified scene, inferred use |
| **A pledge that the Learner selects and that costs something.** | A costly, self-chosen pledge raised completion by 40%. A schedule pledge cut certificates by 52% (18,043 people). | verified |

### 7.3 The cheapest trigger

The behaviour log: a long delay before an answer, or a passage read twice. It starts a commitment prompt, not a hint. It needs no camera. No study found tests this trigger directly.

## 8. One gesture

- No study varies the cost of a commitment (three threads searched).
- Indirect support: with 372 people, all answer formats beat study alone after 1 week. Short answers beat multiple choice in only 1 of 4 experiments (verified).
- The condition: an easy commitment helps only when recall succeeds. A very light gesture on a hard item can give nothing (inferred).
- A risk: the Learner learns to recognise options that the system made (inferred).
- A confidence rating of one tap is not tested. The studies use scales of 1 to 7 or 0 to 100.
- Voice: local speech-to-text works on a Mac (about 2% to 5% word errors on standard tests, about 12% on other material, vendor sources). Voice increases engagement. No study shows a learning gain. Typed prompts beat spoken prompts in 2 of 3 problems (919 people).

This is open ground. A test of one gesture against a written answer is new research.

## 9. The channel is not the shift

| Finding | Evidence | Label |
|---|---|---|
| A proactive camera tutor | 117 adults, calculus. No difference between proactive, reactive and text. | verified |
| A handwriting tutor against a text tutor | 40 people. Better experience, same learning. | verified |
| How the tutor coaches | Coaching by diagnosis: r = 0.69 with learning gain. Direct instruction: r = −0.48. Small and exploratory. | verified |
| Takeover of the screen | Students showed shock or anxiety. Teachers escalated only on a breakdown (10 pairs). | verified |
| A gaze-aware assistant with glasses | 36 people. Recall +7.4 points. No transfer gain. | verified |
| Delayed tests of any screen companion | None found at 7 or 14 days. | search result |

Thus the pointer alone is not the shift. What the Learner must do with it, and what comes back, decide the result.

## 10. The market moves from teacher to doer

### 10.1 Clicky (verified, from its changelog)

| Date in 2026 | Event |
|---|---|
| 6 April | Version 1.0: "an AI teacher" |
| 4 May | It can click for the user |
| 19 June | It draws a step and detects the click. This is the only teaching mechanic in the changelog. |
| 6 July | Proactive agents released |
| 1 August | Switched off. Reason given: some users were uneasy about the tracking. |
| 12 September | Returned with no screen tracking |
| 23 October | Paused |
| 21 November | "Rebuilt from scratch" |

- Farza said in June that it started as an AI teacher and is now a way to tell the computer to do the task.
- The changelog has no quiz, no prediction, no recall check and no fading of help.
- ChatGPT Pulse, which also started turns by itself, was set for shutdown in June 2026.

### 10.2 The same pattern in other sources

- Kay 2013: the "Siri syndrome".
- Maes 1997: the delegation bargain.
- Fiction: JARVIS moves from the workshop to the field. In Her, the AI writes the man's book.
- Evidence: delegation patterns scored 24% to 39% on the skills quiz. "Generate, then understand" scored 86% (Shen and Tamkin, very small groups).

### 10.3 A design answer (inferred)

Refuse the bargain by domain. The companion does the task in all domains except the ones that the Learner declares. In a declared domain it only runs and mirrors the Learner's idea.

## 11. Motivation: the problem that no interface solves

| Finding | Evidence | Label |
|---|---|---|
| An interface can change how much a person practises, and not the learning | The computer advantage fell from d = 0.51 to 0.13 when one instructor made both arms (Clark 1983). | verified |
| Novelty fades | 0.56 SD at 4 weeks or less. About 0.2 after 8 weeks. | verified |
| What worked at scale has a fixed dose | Tutoring: 0.288 SD, largest at 3 or more days each week in school (Nickow et al.). | verified |
| People want the "learning pill" only for some learning | 57 of 58 would take it for some learning. 54 of 58 refuse it for some. They refuse it for learning that is part of who they are. | verified |
| The Primer needed a human and a need | Stephenson, 2025: copies in comfortable homes "fizzle". AI treats failure "as a malfunction". | verified |
| Fiction shows no machine that solves motivation alone | 32 or more works. The works that try are warnings. | inferred |

**The shared ingredient of what worked (inferred):** the Learner produces, then gets informative correction, in a dose that a different person fixes.

**For Margo:** the owner built the product and wants to use it. This hides the problem. For a product it is the main risk.

## 12. The two domains

### 12.1 LLM internals (Raschka)

- The book has the data for "predict, then run" at four points (verified, with anchors in the owner's copy): temperature (5.3.1), the causal mask (3.5.1), top-k sampling (5.3.2), attention (3.3.1).
- The book states each result directly after the code. It does not ask for a commitment first.
- No tool found locks a prediction before a real small model runs. Transformer Explainer and the circuit tracer run real models, with no prediction step.
- Free generation of a simulation is not reliable: 3.5% usable from one prompt, 69.3% after ten rounds of repair (verified). Use fixed instruments with the book's numbers as the truth.

### 12.2 Film editing (Murch)

- **The Rule of Six, in order** (verified in the owner's copy): emotion, story, rhythm, eye-trace, planarity, spatial continuity. A higher item hides a fault in a lower item.
- The percentage weights that people quote are not in the text of the owner's copy.
- **Murch's blink claim is not supported.** The chance of a blink at an edit was 1.2% (7 viewers, 117 cuts, verified). Blinks align at moments of low attention.
- Viewers miss 15.8% of cuts (verified).
- **No trainer for the judgment of cuts was found.** One product has 150 editing challenges. Its design is not known.
- **The engine is a timeline.** To move a cut by a number of frames is a plain edit on real footage. The video models of 2026 change the content of a shot, not the timing of a cut.
- **A ceiling:** people identify a real cut against a random cut 73% to 90% of the time. No study compares two expert cuts a few frames apart. Start with large offsets and decrease them.
- **Perception gains can fade:** d = 0.98 at once and 0.48 at 1 month in one trial. No difference at 6 months in a second trial. Use spaced repeats.
- **No proof of transfer** from a perception trainer to real creative work. Brain training improves the trained task.
- No controlled study of how editing is taught was found.

### 12.3 Interaction ideas (from thread 8, all start with a commitment)

| LLMs | Film |
|---|---|
| Draw one row of attention. The real weights appear on top. | Tap the frame of the cut. The editor's frame and the offset appear. |
| Fill the 5 by 5 causal mask. The real matrix appears. | Select cut A or B, with a decreasing offset. The editor's choice and the criterion appear. |
| Sketch the bars at three temperatures. The real softmax runs. | Bet how many of 10 cuts you miss. A real detection test runs. |
| Name the top three next tokens. A local model ranks them. | Name the item of the Rule of Six that is broken. Murch's passage appears. |
| Guess the loss at step 0 and after one epoch. A small training run starts. | Select the next shot from four takes. The editor's choice appears. |
| Predict the effect of removing a head or the mask. The changed code runs. | Set how long to hold a reaction, and the feeling you intend. Three versions play blind. |
| Guess the token count of a text. The real tokenizer runs. | Order four shots, and write a first thought. Watch it again blind at D2. |
| Bet that a prompt fails. Twenty samples show the rate. | Predict your own blinks at cuts. A test against the 1.2% rate runs. |

## 13. Other findings

### 13.1 A model of the Learner

| Finding | Evidence | Label |
|---|---|---|
| Language models label well and forecast badly | On real dialogues, accuracy is about 65. General models score below a simple average (66.5%). Special models score 71.8% to 72.8%. | verified |
| Models invent problems | In 27% and 34% of correct explanations. | verified |
| A view with no action does nothing | A dashboard for 8,745 learners with no guidance gave no grade gain. | verified |
| A model that the Learner can dispute helps | Open learner models: benefit in one of two experiments, with shared control (302 students). | verified |
| A hidden memory upsets users | 20 interviews about ChatGPT memory: most had a negative surprise. They asked for visibility and control. | verified |
| Models flatter | 1,604 people: a flattering AI was trusted and preferred more, and made people more sure that they were right. | verified |

Design ideas (inferred): a surprise ledger, a belief diff ("you said X at 80%, the book says Y"), a shelf of confident errors with a date for the next test, a memory that the Learner can read and edit, and a tutor that shows the book's quote before it agrees.

### 13.2 Sensors

| Signal | Status |
|---|---|
| Behaviour log (delay, re-reads) | Usable now. No camera. No study of its effect on recall. |
| Webcam gaze | Group-level effects only. Detection of a drift of attention is weak. It can work as a timer (section 7.2). |
| Pupil and blinks from a webcam | Not possible with a normal webcam. |
| Emotion from the face | Weak. |
| EEG, stimulation, implants | Weak, or for patients only. Stimulation: g = 0.19. |
| Sleep cues | g = 0.29 in the laboratory. Mixed at home. No evidence at 14 days. |
| Privacy | 132 students ranked autonomy and privacy above learning gains. No study tests a sensor that the Learner selected. |

### 13.3 Evidence on AI and learning with a real delay

| Study | Delay | Result | Label |
|---|---|---|---|
| Retrieval against ChatGPT summaries (Barcaui) | 45 days | 6.85 against 5.75 of 10, d = 0.68. About 85 of 120 returned. | verified |
| 133 patent lawyers with AI (Autor et al.) | 90 days | Seniors: +0.45 SD with no AI help. Juniors: no gain. | verified |
| Khanmigo, 18 schools, 2 years | A term | 0.06 to 0.08 SD for each year. The same as practice with no AI. | verified |
| Google and Eedi, 1,179 students, 10 weeks | Standard test | No gain on the standard test. | verified |
| Shen and Tamkin, 52 engineers | None | 50% against 67% on the skills quiz, d = 0.738. | verified |

- An audit found that only 11.6% of the primary studies in meta-analyses measured learning alone. Do not trust a headline effect size from a meta-analysis of ChatGPT in education.
- The owner is a junior in both domains. The lawyer study and the prior-knowledge findings say that a junior needs more help, not less.

### 13.4 Science fiction

| Scene (verified on a page) | Use for design |
|---|---|
| Iron Man workshop: Stark logs his tests, finds the icing fault, proposes the fix. JARVIS renders, assembles and warns. | The human commits. The machine runs the idea. JARVIS does not teach in the films. |
| Iron Man 2: JARVIS fails. Stark finds the answer in a model that his father left. | The planted puzzle: prepare a discovery, do not explain it. |
| Spider-Man: Homecoming: the Training Wheels Protocol. | Help that the Learner can remove. |
| Outer Wilds: each loop resets all but the ship's log. | The lasting object is the Learner's own map. |
| Asimov, "Profession": knowledge by tape fails on a new instrument. | The transfer test as a story. |
| The Diamond Age: hints arrive as events in the story world. | Help that does not look like help. |

The record: form arrives before function. Gestures in the air failed on arm fatigue and cost.

## 14. Still open

- The cost of a commitment: no study.
- A confidence rating of one tap: no study.
- A delayed test in a perception domain with AI: none found.
- A delayed test of a screen companion: none found.
- Fine differences between two expert cuts: not measured.
- Speech-to-text on the terms of the two books: not tested.
- The behaviour log as a trigger: no study of its effect on recall.
- A sensor that the Learner selected: no acceptance study.
- Controlled studies of how editing is taught: none found.
- Sources not opened: several primary studies in thread 5, the full text of Transformer Explainer's study, Reich, Watters, Meyer, Riley.
- Each "not verified" line in the notes.

## 15. What nobody has attempted (from the search)

1. A prediction that is locked before a real language model runs.
2. A trainer for the judgment of cuts: mark a cut, then see the editor's cut.
3. A sketch or a pointed mark as a committed prediction, with the real result next to it.
4. A prediction before the change of a coding agent in a learning mode.
5. A tutor that teaches by pointing in a professional tool and decreases its help.
6. A model of the Learner that the Learner can correct, shared across apps.
7. A commitment by one gesture or by voice before an AI answer.
8. Any of these with a transfer test at 14 days in a self-directed adult.

Margo's experiment is on item 8. Items 1, 2, 3 and 7 are the directions in section 12 and section 8.

## 16. Framings for the brainstorm

The research gives four ways to state the shift. They can be combined.

| Framing | Statement | Main source | What must be true |
|---|---|---|---|
| **The instrument** | The Learner writes the model. The machine runs it exactly, with its faults, so the Learner can debug it. | Papert, Kay, the Iron Man workshop | The machine must not repair a wrong idea silently. This is cheap to test. |
| **The moment** | The system selects when. The Learner selects what, and does the work. | Eye-Mind Reader, the commit-point study | A log with no camera must be a good enough timer. Not tested. |
| **The representation** | To master the interface is to master the subject. | Victor, Nielsen 2016, Arrival | A better representation must reduce the need for effort. Kay disagrees. It can differ by domain. |
| **The relation** | A human and a real need hold the Learner in the practice. | Kay 2013, the Primer, the tutoring evidence | One human for a short time each week must be enough. Not tested. |

## 17. Proposed effects on the R&D plan

These are proposals. The owner decides.

| # | Proposal | Plan section | Reason |
|---|---|---|---|
| P1 | Change the feature test: commitment with a confidence, then the real result, then the reason. | 2.1 | Sections 5 and 6 |
| P2 | Add a per-item off switch for commit-first: one "is this step correct?" probe. | 6 | Section 5.3 |
| P3 | Build "predict, then run" on the four points of Raschka's book, with the book's numbers as the truth. | 6.5 | Section 12.1 |
| P4 | Build a cut trainer on real footage: mark a cut, see the editor's cut, decreasing offsets, the principle after the choice, spaced repeats. | 6.5, 9.7 | Section 12.2 |
| P5 | Remove "blink against cut" as a teaching tool. Keep it only as a test of Murch's claim on the Learner. | new | Section 12.2 |
| P6 | Make the Learner the owner of the target: a highlight becomes a commitment. | 6.3 | Section 7.2 |
| P7 | Use the behaviour log as the trigger for a commitment prompt. | 6.3, 9.4 | Section 7.3 |
| P8 | Log each skipped commitment and each use of "Just tell me". | 9.7 | Section 7.1 |
| P9 | Test confident errors again at D2. | 5.2 | Section 5.2 |
| P10 | The language model labels evidence. FSRS and the ledger forecast. | 9.5 | Section 13.1 |
| P11 | Add a standard, external measure next to Margo's own items. | 5.3 | Section 13.3 (Google and Eedi) |
| P12 | Make habit a primary outcome: 3 or more sessions each week in weeks 8 to 12. | 5.3 | Section 11 |
| P13 | Do not use an A-B-A-B design. Learning carries over. Keep items assigned at random with blind grading (R2). | 5.1, 9.2 | Thread 10 |
| P14 | Add an open item: who holds the Learner accountable. | 8 | Section 11 |
| P15 | In Claude Code, declare the study domains. In those domains the agent mirrors and asks for a prediction. | 6.8 | Section 10.3 |

## 18. Five tests that a sceptic accepts

| # | Test | One Learner can run it? |
|---|---|---|
| 1 | Three arms, items at random: commit-first in Margo, the same commitment and feedback in a plain box, and read then explanation. D14 transfer on items that a different person wrote, graded blind. | Yes |
| 2 | After each wrong prediction: the result alone, the result with the reason, or the reason alone. | Yes |
| 3 | A gesture against a written answer, with D14 free recall and transfer. | Yes |
| 4 | Real cuts rated blind, before and after the cut trainer, against a control with equal time. | Only before and after |
| 5 | Logs show 3 or more sessions each week in weeks 8 to 12. Weaker Learners gain as much as stronger ones. | Only the first part |

A warning from Papert (1987): a test of one feature suits only "small, slow, and superficial" change. Tests 1 to 3 measure parts. They do not measure a change in how the Learner works.

## 19. Round 1 errors that round 2 corrected

| Round 1 said | Round 2 found |
|---|---|
| JARVIS is a teacher. | JARVIS does not teach in the films. It runs Stark's ideas. |
| "A consequence, not an explanation." | Wrong. See section 6. |
| Murch's Rule of Six and the blink claim, from memory. | The rule is verified. The blink claim is not supported by the evidence. |
| A language model tracked knowledge at 76.71. | Those "students" were simulated. On real students it is about 65. |
| The production effect is 0.37 overall. | That number is for recognition only. There is no effect on recall between groups. |
| A webcam follows reading at the word level. | Group-level effects only. |
| Gesture: d = 0.61, "verified". | Not verified in round 2. |
| The fluency illusion: "more than 80%". | 78%. |
| Clicky's proactive history had three events. | It has six. See section 10.1. |
| Tutor CoPilot: 900 tutors, 1,800 students. | More than 700 tutors and 1,000 students. |
| Nigeria: composite 0.31. | 0.26. |
| One study was "pre-registered". | Doubtful. Its ethics waiver has a later date. |
| The "TARS dials" scene. | No source in either round. Removed. |
| The Eye-Mind Reader was missing. | It is the most relevant study on timing. |

## 20. Three-view check

- **Researcher.** The hypothesis is now narrower and more testable. Tests 1 to 3 in section 18 are new research: nobody has tested the cost of a commitment or the form of the reply after a commitment with a 14-day delay. P11 and P13 protect the result. The largest risk is that the builder is the only Learner.
- **Teacher.** The Learner must build the model: this has the strongest support. Two corrections to the plan: a junior needs the reason after the result, and commit-first must stop on known items. For film, the eye needs many trials with spaced repeats, not conversation.
- **User.** One gesture and a confidence tap, then a real result, is the delight. A forced prompt during focus is the failure. Prompt at a break. Let the Learner remove help. Start with no camera.

**Where the views disagree.** The researcher wants each commitment logged and each arm kept apart. The user wants to skip freely. The teacher wants the difficult path to be the usual path.

**Recommendation.** Keep the way out, and log each use of it. Its rate measures the motivation problem in section 11. Build the two domain instruments first (P3 and P4), because three threads found the white space there, and both give a real result on a real thing.
