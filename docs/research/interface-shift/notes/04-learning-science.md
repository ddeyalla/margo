# 04 Learning science: how expertise and durable understanding are built

Research agent 4 of 10. Date: 2026-12-01.

## Method and limits

- Labels: **verified** = I read the abstract or the paper text in this session. **reported** = from a search summary or secondary source, not checked against the primary text. **memory** = from prior knowledge, not checked in this session. **inference** = my reasoning.
- The shared web-search budget ran out part way through (limit 200 searches per turn across all agents). Sections 6 (motivation) and parts of 2 and 8 rest more on memory. Those claims carry no effect size unless one was found.
- For the caller's three-label scheme, read "memory" as "reported (not checked)" for citations and as "inference" for reasoning. No number labelled "memory" should be quoted as evidence.
- Ranking caution: PLM figures (1.1 to 2.2) are pre-post gains without a control group; do not compare them with between-group g values.
- "not found" means I did not find a number. It does not mean the number does not exist.
- Each finding ends with "Interface:" = one sentence on a capability that was impossible before LLMs and real-time multimodal AI.

---

## 1. Why human tutoring works

### 1.1 Students learn as much when tutors are forbidden to explain (Chi et al. 2001)
- Evidence: Study 2 suppressed tutor explanations and feedback; tutors only prompted. "Students learned just as effectively." Learning was attributed to deeper construction, more scaffolding episodes, and students reading more. Limit: reading ability capped what they learned. **verified** (abstract read from PDF).
- Effect size: not found (equivalence result). Population: 8th-grade students, human circulatory system, about 10 tutees per study (memory for N).
- The same paper's background: tutors also learn (tutors improved in 33 of 38 studies in Cohen, Kulik and Kulik 1982); tutor training does not predict tutoring effect. **verified** (paper text).
- Limit: small samples, one domain, novice tutors.
- Interface: a system that knows the content but deliberately withholds explanation and spends its intelligence choosing the next prompt, and reading what the learner says, so the learner does the constructing.
- Source: Chi, Siler, Jeong, Yamauchi, Hausmann (2001). Learning from human tutoring. Cognitive Science 25, 471-533. DOI 10.1016/S0364-0213(01)00044-1.

### 1.2 Watching a tutoring dialogue with a partner equals being tutored (Chi, Roy, Hausmann 2008)
- Evidence: pairs who collaboratively watched video of another student being tutored solved physics problems about as well as the tutees. Individual observers and solo study did worse. **reported** (search summaries; full stats not read).
- Effect size: not found. Population: university students, physics.
- Limit: needs a real dialogue with errors and repair in it; a clean lecture does not do this.
- Interface: generate on demand a tutoring dialogue between a simulated novice who makes this learner's likely errors and a tutor, and have the learner and an AI peer critique it together (vicarious, interactive mode).
- Source: Cognitive Science 32(2), 301-341. DOI 10.1080/03640210701863396.

### 1.3 ICAP: Interactive > Constructive > Active > Passive
- Evidence: Chi and Wylie (2014) classify engagement by overt behaviour and predict learning in that order; they review supporting studies. **reported** (abstract-level). Criticised: a 2023 commentary (PMC10652002) says both central assumptions conflict with empirical research; an experiment found boundary conditions (task complexity, learner preparedness). **reported**.
- Effect size: no pooled size; ICAP is a framework. Population: mostly school and university lab studies.
- Limit: coding by overt behaviour is crude; "constructive" output can be shallow.
- Interface: the system can now classify, in real time, whether the learner's last utterance or sketch was passive, active, constructive or interactive and change its move to push the mode up.
- Source: Educational Psychologist 49(4), 219-243. DOI 10.1080/00461520.2014.965823. PDF: https://csi.asu.edu/wp-content/uploads/2018/01/ChiWylie2014ICAP.pdf ; critique https://pmc.ncbi.nlm.nih.gov/articles/PMC10652002/

### 1.4 Interaction plateau (VanLehn 2011)
- Known to the team: human tutoring d about 0.79, step-based ITS d about 0.76, answer-based d about 0.31 vs no tutoring. Granularity of interaction beyond the step adds little. **memory** (team already has it).
- Interface: the gain is in step-level interaction on the learner's own work, which an LLM can now give on open work (code, an edit, a sketch) that had no step model before.

### 1.5 Expert tutors are motivational, indirect and Socratic (Lepper INSPIRE)
- Evidence: from observation of expert vs ordinary elementary-math tutors. Seven qualities: Intelligent, Nurturant, Socratic, Progressive, Indirect, Reflective, Encouraging. Experts give few direct answers, use hints and questions, give indirect feedback to reduce evaluative pressure, ask students to explain, and track affect as well as cognition. **reported** (UBC INSPIRE guidelines, secondary descriptions).
- Effect size: not found (descriptive, small N of expert tutors).
- Limit: children, mathematics, observational, no causal test.
- Interface: real-time voice and face channels let the system read hesitation, frustration and confidence, and choose an indirect, face-saving move ("Interesting, what made you choose that?") instead of "Wrong."
- Sources: Lepper and Woolverton (2002) The wisdom of practice, in Aronson (ed.) Improving Academic Achievement. https://www.eoas.ubc.ca/research/cwsei/resources/INSPIRE-Guidelines.pdf

### 1.6 AutoTutor and ITS meta-analyses
- AutoTutor: about 0.8 sigma over reading a textbook for equal time; a later Graesser-group paper cites a range of 0.3 (Nye et al. 2014) to 0.8. **reported**. Population: college students, computer literacy and physics. Limit: control is static text, a weak comparison.
- Kulik and Fletcher (2016): 50 controlled evaluations; median effect 0.66 SD. Locally made tests about 0.73; standardized tests about 0.13. **reported**. Limit: the effect largely disappears on standardized tests.
- Interface: AutoTutor's core move (expectation-and-misconception tailored dialogue) needed hand-authored expectations for each question; an LLM can now produce the expectation list and misconception list for any passage in the learner's own book.
- Sources: Nye, Graesser, Hu (2014) IJAIED 24(4), 427-469, DOI 10.1007/s40593-014-0029-5. Kulik and Fletcher (2016) RER 86(1), 42-78, DOI 10.3102/0034654315581420.

### 1.7 What expert tutors do minute by minute that a chat box does not (synthesis, **inference** from 1.1-1.6 plus memory of Graesser, Person, Magliano 1995)
1. They wait. They let the student talk most. A chat box answers at once and at length.
2. They ask the student to explain and to predict before they give feedback.
3. They give hints in a graded ladder (pump, hint, prompt, assertion), not the answer.
4. They read affect and protect face (indirect feedback).
5. They work on the student's own artifact (the worksheet), pointing at it. A chat box works on text it generated itself.
6. They choose the next problem. A chat box waits for the learner to choose.
7. Graesser, Person and Magliano (1995) found ordinary tutors rarely use sophisticated strategies and rarely diagnose misconceptions well; much of the effect comes from the student's active work in a dialogue frame. **memory**.

---

## 2. Cognitive apprenticeship, situated learning, assistance

### 2.1 Cognitive apprenticeship (Collins, Brown, Newman 1989)
- Six methods: modeling, coaching, scaffolding (with fading), articulation, reflection, exploration. Core idea: make an expert's hidden thinking visible, then hand over control. **memory**.
- Effect size: not found as a framework; evidence comes from component studies (reciprocal teaching, Schoenfeld's maths heuristics).
- Limit: framework, not a tested intervention.
- Interface: an AI can "think aloud" an expert process on the learner's own material (an editor narrating why a cut is late by four frames, a researcher narrating why attention scores are scaled), then fade to coaching and finally to silent observation of the learner's work.

### 2.2 Situated learning and legitimate peripheral participation (Lave and Wenger 1991)
- Ethnographic: tailors, midwives, butchers, quartermasters, AA. Newcomers learn by doing real but peripheral, low-risk parts of real work and moving to the centre. **memory**. Effect size: not applicable (qualitative).
- Limit: describes communities, not individuals studying alone; a solo learner has no community.
- Interface: the system can create a "peripheral task" inside real work: let the learner make the assembly cut while the AI handles the fine cut, or implement one block of a real model while the rest runs, then widen the share.

### 2.3 Expertise reversal and worked-example fading
- Expertise reversal: instructional methods that help novices (worked examples, integrated guidance) become neutral or harmful as knowledge grows. **reported** (Kalyuga 2007 review). Effect size: not found as a pooled number.
- Worked-example fading (Renkl and Atkinson): backward fading of solution steps beats abrupt switch to problems. **memory**; no pooled size found.
- A later worked-example meta-analysis (Barbieri et al. 2023, g about 0.48) exists. **memory, not verified**: treat number as unconfirmed.
- Limit: most studies are well-structured domains (maths, physics, programming).
- Interface: a model that estimates the learner's state per concept from free-form answers can fade each worked example step by step, per concept, without a hand-built knowledge model.
- Source: Kalyuga (2007) Educational Psychology Review 19, 509-539, DOI 10.1007/s10648-007-9054-3.

### 2.4 The assistance dilemma (Koedinger and Aleven 2007)
- Both more and less assistance have costs: less assistance causes floundering and lost time; more assistance can reduce engagement and stop durable memory. No general rule; it depends on learner and task. **reported** (abstract-level).
- Effect size: not applicable (review).
- Interface: the decision "give or withhold" can now be made per turn with a rich read of the learner's words, time and confidence, and logged so the experiment can test the policy.
- Source: Educational Psychology Review 19, 239-264. DOI 10.1007/s10648-007-9049-0.

### 2.5 Discovery needs support (Alfieri et al. 2011)
- Unassisted discovery vs explicit instruction: d = -0.38, 95% CI [-0.44, -0.31], 580 comparisons. Enhanced discovery (feedback, worked examples, scaffolding, elicited explanations) vs other instruction: d = 0.30, 95% CI [0.23, 0.36], 360 comparisons. **verified** (abstract text extracted from PDF).
- Population: 164 studies, children to adults. Limit: heterogeneous outcome measures.
- Interface: an explorable or simulation with a live AI that elicits explanations and gives feedback inside the exploration turns unassisted discovery (harmful) into enhanced discovery (helpful).
- Source: J. Educational Psychology 103(1), 1-18. DOI 10.1037/a0021017.

---

## 3. Practice, failure, difficulty, calibration

### 3.1 Deliberate practice explains less than claimed (Macnamara, Hambrick, Oswald 2014)
- Deliberate practice explained about 26% of performance variance in games, 21% in music, 18% in sports, 4% in education, under 1% in professions; overall r about .35 (about 12%). 88 studies, 157 effect sizes, N > 11,000. **reported** (search summaries quoting the paper). Ericsson's side disputes the coding of "deliberate practice" (2019 reanalysis).
- Limit: much of the data is self-reported accumulated practice hours, which measures quantity, not quality.
- What survives (inference): feedback-rich, goal-targeted practice on the weakest sub-skill still matters; hours alone do not.
- Interface: an AI coach can design a deliberate-practice drill on the exact weak sub-skill (for example, "cut on the blink" trims) and give immediate expert-level feedback, which before needed a human master.
- Source: Psychological Science 25(8), 1608-1618. https://pubmed.ncbi.nlm.nih.gov/24986855/

### 3.2 Productive failure (Sinha and Kapur 2021)
- Problem solving before instruction (PS-I) vs instruction first (I-PS): g = 0.36, 95% CI [0.20, 0.51]; bias-adjusted estimate g = 0.87; with high fidelity to PF design, g = 0.37 to 0.58. 53 studies, 166 comparisons. Effect reversed for grades 2-5 and for domain-general skills. **reported** (multiple consistent summaries of the abstract).
- Gains are on conceptual knowledge and transfer, not procedural skill (memory, from Kapur's work).
- Limit: most studies in maths and science with school students; the 0.87 bias-adjusted value is model-dependent.
- Interface: the system can let the learner attempt a novel problem first, then use the learner's actual failed solutions as the contrasting cases in the consolidation lesson ("your method vs the canonical method"), which before needed a teacher collecting and sorting student work.
- Source: Review of Educational Research 91(5). DOI 10.3102/00346543211019105.

### 3.3 Desirable difficulties and the illusion of fluency
- Interleaving paintings: more than 80% of participants rated massing as equal or better than interleaving, but only 15% did better with massing. **reported** (Kornell and Bjork 2008, abstract-level).
- General principle (Bjork 1994): conditions that make learning feel easy (massing, rereading, immediate answers) often reduce retention and transfer. **memory**.
- Interface: the system can show the learner their own measured delayed-test data next to their predicted score, every week, so the learner sees the fluency illusion in their own numbers.
- Source: Psychological Science 19(6), 585-592. https://pubmed.ncbi.nlm.nih.gov/18578849/

### 3.4 Metacognitive calibration
- Learners judge learning by fluency; overconfidence causes early stopping of study (Dunlosky and Rawson 2012). **memory**; effect size not found in this session.
- Bastani et al. (below, section 9) found unrestricted-chatbot users felt they learned as much while scoring worse. **reported**.
- Interface: ask for a confidence rating with every commitment and score calibration over time (Brier score), which the system can now collect on free-form answers, not only multiple choice.

---

## 4. Perceptual learning and taste

### 4.1 Perceptual learning modules (Kellman)
- PALM for dermatology: effect sizes 1.1 to 2.2 (SE about 0.1), P < .0001, training time under 30 minutes on average; gains reported as kept at one year. **reported** (Rimoin et al. 2015).
- PALM for histopathology: large pre-to-delayed-test gains in 1st- and 2nd-year medical students; some decline at 6-7 weeks for 1st-years. Effect size not found. **reported** (Krasne et al. 2013).
- Method: many short classification trials across varied instances, immediate feedback, adaptive sequencing by accuracy and speed, interleaved categories. The target is fluent pickup of structure, not declarative rules.
- Limit: Kellman holds patents and runs a company in this area (conflict of interest); pre-post designs, mostly no active control.
- Interface: generate an unlimited, labeled stream of short perceptual trials from the learner's own material (two versions of the same cut, a frame earlier vs later; two attention patterns), which before needed an expert to build and label hundreds of cases.
- Sources: Krasne, Hillman, Kellman, Drake (2013) J Pathology Informatics, PMC3908489. Rimoin, Altieri, Craft, Krasne, Kellman (2015) JAAD, https://kellmanlab.psych.ucla.edu/files/rimoin_altieri_craft_krasne_kellman_2015.pdf

### 4.2 Expert perception is partly a global gist
- Radiologists tell normal from abnormal mammograms above chance after a half-second view but cannot localize the abnormality; the signal exists even in the breast without a lesion. Effect is small but robust. **reported** (Evans et al. 2016 PNAS 113(37), 10292-10297; review 2021).
- Interface: train and test a learner's "gist" for a cut or a scene with very brief exposures and forced choices, with the AI scoring speed and accuracy, which a book cannot do.
- Sources: https://eprints.whiterose.ac.uk/id/eprint/106948/ ; https://link.springer.com/article/10.1186/s41235-021-00339-5

### 4.3 Interleaving helps category and style learning
- Meta-analysis: g = 0.42 overall; larger when categories are similar between and varied within; maths g = 0.34; expository text and words not significant. 59 studies, 238 effect sizes. **reported** (Brunmair and Richter 2019).
- A secondary review reports g = 0.67 for artists' paintings; I could not confirm it is from Brunmair and Richter. **reported, uncertain source**.
- Interface: the system can build interleaved sets of near-miss cases (two editors' styles, two pacing choices) on demand from real footage.
- Source: Psychological Bulletin 145(11), 1029-1052. https://pubmed.ncbi.nlm.nih.gov/31556629/

### 4.4 Comparison of cases, larger for perceptual content
- Alfieri, Nokes-Malach, Schunn (2013): 57 experiments, 336 tests; medium overall effect favoring case comparison (sources disagree, d = 0.50 or 0.60); larger effects for perceptual content than procedural; giving the principle after comparison helped. **reported**.
- Interface: generate matched contrasting pairs that differ in one variable (same shot, cut at two points; same prompt, two temperature values) so the learner compares first and hears the principle second.
- Source: Educational Psychologist 48(2), 87-113. DOI 10.1080/00461520.2013.775712.

### 4.5 Taste and wine: talking helps, expertise is largely conceptual
- Describing a wine in writing helped later recognition for novices and regular drinkers (against verbal overshadowing). Expert-novice differences are clearer in conceptual knowledge and vocabulary than in raw sensory sensitivity. **reported** (Hughson and Boakes 2008; Spence review).
- Inference: taste training = perceptual discrimination + a shared vocabulary + reasons. Connoisseurship is articulated perception.
- Interface: the learner must say what they notice in a cut before the AI says what an expert noticed, then the AI matches their words against expert vocabulary and points at the frames.

### 4.6 Studio critique and the atelier
- Evidence is mostly qualitative, small, and architecture-heavy; few controlled comparisons of crit formats; one 2025 paper proposes a quantitative measure of learner-centred crit talk. **reported**.
- Limit: weak evidence base; the crit is a tradition more than a tested method.
- Interface: an always-available crit partner who critiques the learner's own edit, asks "what were you going for?" first, and argues for an alternative, a role that before needed a master editor in the room.

### 4.7 Film editing specifically
- Edit blindness: viewers missed about a quarter of cuts between viewpoints of the same scene, rising to a third when the cut coincided with sudden motion onset; continuity-rule cuts were missed more than rule-breaking cuts. **reported** (Smith and Henderson 2008, J Eye Movement Research 2(2), DOI 10.16910/jemr.2.2.6).
- Inference: the editor's perceptual skill is partly learning to see what the audience must not see. That is trainable by detection tasks with eye-tracking style feedback.
- No controlled training studies of film editing pedagogy found. **not found**.
- Interface: the system can show the learner where viewers' attention goes across a cut (predicted saliency or recorded gaze) and ask the learner to predict whether a cut will be noticed before revealing it.

---

## 5. Mental models and mechanism understanding

### 5.1 Self-explanation
- g = 0.55 (random effects), 69 effect sizes from 64 reports, about 6,000 participants; prompts given before the material ("predirected") about 0.70. **reported** (Bisra et al. 2018).
- Limit: quality of explanations varies; benefit depends on prior knowledge and prompt type.
- Interface: the system can read the learner's spoken self-explanation and tell, in real time, whether it is a paraphrase or an inference, and prompt only for the missing inference.
- Source: Educational Psychology Review 30, 703-725. DOI 10.1007/s10648-018-9434-x.

### 5.2 Refutation texts and conceptual change
- g = 0.41, 44 comparisons, n = 3,869 (Schroeder and Kucera 2022). A preregistered larger update (Danielson et al. 2024, 294 effect sizes) exists; I did not read its number. **reported**.
- Limit: mostly science misconceptions in students; short-term tests.
- Interface: the system can detect the learner's specific misconception from their own prediction and generate a refutation targeted to it ("You predicted X; many people do, because...; here is why Y").
- Sources: Educational Psychology Review, DOI 10.1007/s10648-021-09656-z; PMC8784251.

### 5.3 Analogy (Gentner)
- Comparing two analogs ("analogical encoding") produces schema abstraction and transfer more than studying one case (Gentner, Loewenstein, Thompson 2003). Effect size: see 4.4 (case comparison, d about 0.5). **memory** for the 2003 study.
- Interface: generate a second analog from the learner's other domain (attention as a cutting room choosing which shot to show) and ask the learner to map it, then mark where the analogy breaks.

### 5.4 Simulations and inquiry
- Unassisted discovery harms; supported discovery helps (2.5, verified). Guidance in inquiry is the key moderator (Lazonder and Harmsen 2016). **memory**, no number found here.
- PhET: design research suggests interactive simulations with implicit scaffolding support conceptual learning; effect size not found.
- Interface: a running model (a tiny transformer, an editing timeline) where the AI asks for a prediction before each run and compares the prediction to the outcome.

### 5.5 Gesture and embodiment
- Dargue, Sweller, Jones (2019): gesture improves comprehension, weighted mean d = 0.61, 95% CI [0.50, 0.72], 83 samples; producing gesture gives a larger effect than observing; I2 = 69%. **verified** (results text extracted from the PDF). "Benefit similar across ages" comes from a press summary: **reported**.
- Limit: comprehension of language and narratives; few studies on learning mechanisms.
- Interface: a camera-aware system can ask the learner to show with their hands how attention flows or how a cut pivots, and read and answer that gesture.
- Source: Psychological Bulletin 145(8), 765-784. DOI 10.1037/bul0000202.

### 5.6 Drawing to learn
- Fiorella and Zhang (2018) meta-analysis: drawing generally beats alternatives like summarizing, but results depend on drawing guidance; drawing is not always effective. Ainsworth and Scheiter (2021) review purposes. Effect size not read. **reported**.
- Interface: the system can read a hand sketch of a mechanism (a diagram of the residual stream) and comment on what is wrong in it, which before needed a teacher looking at paper.

### 5.7 Prediction as the test of a model (inference, plus Chi and Kapur evidence)
- A prediction commits the learner and exposes the mental model. It is the cleanest input for diagnosis.
- Interface: predict-observe-explain loops on any running artifact, graded by an AI that can compare a free-form prediction to the result.

---

## 6. Motivation and persistence

### 6.1 Dropout is the main failure mode
- MOOCs: 565 course runs, 5.63 million learners (HarvardX, MITx, to May 2018); 52% of registrants never entered the courseware; completion rates did not improve in six years. **reported** (Reich and Ruipérez-Valiente 2019, Science 363(6423), 130-131, DOI 10.1126/science.aav7958). The often-cited 3.13% figure: not confirmed in this session.
- The 5 percent problem: in a Khan Academy study, only 4.7% of students got the recommended 30 minutes per week; effects when used as recommended were about 0.14 to 0.26 SD across programs; the users who reach dosage skew higher income and higher performing. **reported** (Holt 2024; Horn commentary).
- Interface: an agent can notice a missed session and reach out with one small, specific, in-context task (not a streak alert), which before needed a human coach.
- Sources: https://www.educationnext.org/5-percent-problem-online-mathematics-programs-may-benefit-most-kids-who-need-it-least/ ; https://tsl.mit.edu/research/the-mooc-pivot/

### 6.2 Self-determination theory (autonomy, competence, relatedness)
- Autonomous motivation predicts persistence and well-being better than controlled motivation across many studies (Ryan and Deci). **memory**; pooled numbers not checked in this session (search budget exhausted).
- Interface: an AI can let the learner choose the question that drives the session (autonomy), keep tasks at the edge of competence, and supply a form of relatedness (a peer who remembers the learner's project).

### 6.3 Interest development (Hidi and Renninger 2006)
- Four phases: triggered situational interest, maintained situational interest, emerging individual interest, well-developed individual interest. Early phases need external support; later phases sustain themselves. **memory**.
- Interface: the system can connect each new concept to the learner's own live project or curiosity question, which keeps situational interest maintained until it becomes individual.

### 6.4 Goal gradient and flow
- Goal gradient: effort rises as a goal gets near (Kivetz, Urminsky, Zheng 2006, coffee-card study). Flow: challenge matched to skill (Csikszentmihalyi). **memory**; no numbers verified.
- Interface: short, visible, near goals derived from the learner's own aim ("finish the scene's rhythm pass"), not from a curriculum.

---

## 7. Transfer

### 7.1 Far transfer is rare
- Chess, music, working-memory training: effects shrink as design quality rises; best-designed studies show little or no far transfer (Sala and Gobet 2017); later review says overall far transfer is null with little true variability. **reported**.
- Barnett and Ceci (2002) taxonomy: transfer varies on content and context dimensions (domain, physical, temporal, functional, social, modality). **memory**.
- Source: Current Directions in Psychological Science, DOI 10.1177/0963721417712760.

### 7.2 Preparation for future learning (Bransford and Schwartz 1999; Schwartz and Martin 2004)
- Test transfer as the ability to learn from a new resource, not only to apply unaided. Inventing a method from contrasting cases before a lecture prepared students to learn more from the lecture and from a later resource. **reported**; effect size not found in this session.
- Interface: the D14 test can include a "learn from a new resource" item: give a new passage and measure how fast the learner learns from it.

### 7.3 What raises transfer (inference from 4.4, 5.3, 3.2, 7.2)
- Compare two or more varied cases; extract the principle in the learner's words; meet the principle in a different surface; explain why it applies. Interleave across surface forms.
- Interface: the AI can generate the "different surface" case on demand in the other domain or a new context.

---

## 8. Memory beyond spacing

### 8.1 Targeted memory reactivation (TMR)
- Overall sleep TMR: Hedges g = 0.29, 95% CI [0.21, 0.38]; slow-wave sleep g = 0.27; NREM2 and NREM3 effective; not effective in REM or wake. 91 experiments, 212 effect sizes, N = 2,004. **reported** (Hu et al. 2020, consistent across sources; abstract-level).
- Limit: lab stimuli (word pairs, locations, sequences), cues delivered during monitored sleep; small effects; home use unproven.
- Interface: a voice system could tag a session with a sound and replay it during detected deep sleep; this is a research gadget, not a product feature yet (inference).
- Source: Psychological Bulletin 146(3), 218-244. PMC7144680.

### 8.2 Sleep and consolidation
- Sleep after learning helps declarative and procedural consolidation (Diekelmann and Born 2010). **memory**; number not found here.
- Interface: schedule the hardest recall attempt the next morning, not the same evening.

### 8.3 Method of loci
- g = 0.65, 13 RCTs, mostly university students (Twomey and Kroneisen 2021, QJEP 74(8), 1317-1326); a 2025 review criticised its risk-of-bias assessment. **reported**.
- Wagner, Dresler et al. (2021): 6 weeks of loci training improved durable memory vs working-memory training and no training; neural coupling during consolidation. **reported**.
- Limit: lists and ordered items; little evidence for conceptual understanding.
- Interface: spatial "memory palaces" generated from the learner's own book or room in AR or VR; weak fit for mechanism understanding (inference).

### 8.4 Production effect
- Between-participants production effect (saying aloud vs silent reading) g about 0.37 (Fawcett 2013 meta-analysis); the within-participant effect is larger. **reported**.
- Limit: recognition of words; mostly a distinctiveness effect within mixed lists.
- Interface: voice-first answers are cheap now; the learner says answers aloud and the system transcribes and grades them.

### 8.5 Emotion and story
- Emotional arousal enhances consolidation (McGaugh) and narrative form improves recall over expository form (Mar et al. 2021 meta-analysis). **memory**; numbers not verified.
- Interface: the system can wrap a concept in a story built from the learner's own life or project.

---

## 9. Evidence from LLM tutors (directly on point)

### 9.1 Unrestricted chat harms learning (Bastani et al. 2024/2025)
- About 1,000 Turkish high-school students, four 90-minute sessions. Practice: GPT Base +48%, GPT Tutor +127% vs control. Unassisted exam: GPT Base -17% vs control; GPT Tutor not different from control. Most GPT Base users asked for the answer. GPT Base users believed they learned as much. **reported** (several consistent summaries).
- Source: PNAS 122(26), 2025, DOI 10.1073/pnas.2422633122; SSRN 4895486.

### 9.2 A well-designed AI tutor beat active learning (Kestin et al. 2025)
- Harvard physics RCT. Median post-test 4.5 (N = 142) vs 3.5 (N = 174) for in-class active learning; linear-regression effect size 0.63 (authors say underestimated due to ceiling); less time on task. The tutor was built on research-based principles (one step at a time, no answer giving, scaffolds). **reported**.
- Limit: Harvard students, one course, tutor built by the authors, novelty.
- Source: Scientific Reports, 2025. PMC12179260.

### 9.3 Not verified in this session (search budget ended)
- Tutor CoPilot (Wang, Ribeiro, Demszky et al. 2024): AI suggestions to human tutors; reported gain of a few percentage points in mastery, larger for weaker tutors. **memory**, numbers unconfirmed.
- "Metacognitive laziness" with ChatGPT in writing (Fan et al., BJET). **memory**, no numbers.

---

## Source list (URLs and DOIs)

- Chi et al. 2001: DOI 10.1016/S0364-0213(01)00044-1; https://education.asu.edu/sites/default/files/lcl/image3_2.pdf
- Chi, Roy, Hausmann 2008: DOI 10.1080/03640210701863396
- Chi and Wylie 2014: https://csi.asu.edu/wp-content/uploads/2018/01/ChiWylie2014ICAP.pdf ; critique https://pmc.ncbi.nlm.nih.gov/articles/PMC10652002/
- Lepper INSPIRE: https://www.eoas.ubc.ca/research/cwsei/resources/INSPIRE-Guidelines.pdf
- Nye, Graesser, Hu 2014: DOI 10.1007/s40593-014-0029-5
- Kulik and Fletcher 2016: DOI 10.3102/0034654315581420
- Kalyuga 2007: DOI 10.1007/s10648-007-9054-3
- Koedinger and Aleven 2007: DOI 10.1007/s10648-007-9049-0
- Alfieri et al. 2011: DOI 10.1037/a0021017
- Macnamara et al. 2014: https://pubmed.ncbi.nlm.nih.gov/24986855/
- Sinha and Kapur 2021: DOI 10.3102/00346543211019105
- Kornell and Bjork 2008: https://pubmed.ncbi.nlm.nih.gov/18578849/
- Krasne et al. 2013: https://pmc.ncbi.nlm.nih.gov/articles/PMC3908489
- Rimoin et al. 2015: https://kellmanlab.psych.ucla.edu/files/rimoin_altieri_craft_krasne_kellman_2015.pdf
- Evans et al. 2016: https://eprints.whiterose.ac.uk/id/eprint/106948/
- Brunmair and Richter 2019: https://pubmed.ncbi.nlm.nih.gov/31556629/
- Alfieri, Nokes-Malach, Schunn 2013: DOI 10.1080/00461520.2013.775712
- Hughson and Boakes / wine review: https://bps.org.uk/research-digest/practising-describing-wines-could-help-you-become-connoisseur
- Studio critique review: https://link.springer.com/article/10.1007/s44217-025-00824-9
- Smith and Henderson 2008: DOI 10.16910/jemr.2.2.6
- Bisra et al. 2018: DOI 10.1007/s10648-018-9434-x
- Schroeder and Kucera 2022: DOI 10.1007/s10648-021-09656-z
- Dargue, Sweller, Jones 2019: DOI 10.1037/bul0000202
- Fiorella and Zhang 2018: Educational Psychology Review 30(3), 1115-1137
- Ainsworth and Scheiter 2021: DOI 10.1177/0963721420979582
- Reich and Ruipérez-Valiente 2019: DOI 10.1126/science.aav7958
- Holt 2024: https://www.educationnext.org/5-percent-problem-online-mathematics-programs-may-benefit-most-kids-who-need-it-least/
- Sala and Gobet 2017: DOI 10.1177/0963721417712760
- Bransford and Schwartz 1999: https://aaalab.stanford.edu/papers/Rethinking_transfer_a_simple_proposal_with_multiple_implications.pdf
- Schwartz and Martin 2004: Cognition and Instruction 22(2), 129-184
- Hu et al. 2020: https://pmc.ncbi.nlm.nih.gov/articles/PMC7144680
- Twomey and Kroneisen 2021: QJEP 74(8), 1317-1326
- Wagner et al. 2021: https://pmc.ncbi.nlm.nih.gov/articles/PMC7929507
- Fawcett 2013 (via Forrin and MacLeod): https://uwaterloo.ca/memory-attention-cognition-lab/sites/default/files/uploads/files/forrin2014.pdf
- Bastani et al. 2025: DOI 10.1073/pnas.2422633122
- Kestin et al. 2025: https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/
