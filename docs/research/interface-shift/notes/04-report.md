Full notes: /private/tmp/claude-501/-Users-divyanshudv-Documents-code-deyalla-rigg-learn--claude-worktrees-amazing-dirac-c397d1/d299aa31-e4f9-4dc9-8d48-041356155435/scratchpad/research/04-learning-science.md

Budget note: the shared web-search budget ran out part way through. Some threads rest on recall that I did not check: SDT, interest development, sleep, emotion and story, worked-example meta-analysis numbers, and Tutor CoPilot. Those have no numbers below.

Ranking rule: interface leverage × evidence strength. I gave extra weight to findings that test commit-before-show and serve both domains.

## 12 findings, ranked

1. **Construction beats explanation.** Tutors forbidden to explain or give feedback, only to prompt: students "learned just as effectively" (Chi 2001, verified; small N, 8th graders). Unassisted discovery d = −0.38; supported discovery d = +0.30 (Alfieri 2011, verified, 164 studies). *Capability:* withholding the answer while prompting on an open artifact (code, timeline, sketch) that has no hand-built step model.

2. **Unrestricted chat harms; a constrained tutor helps.** About 1,000 high-school students: GPT Base +48% in practice, −17% on the unaided exam; GPT Tutor equal to control (Bastani 2025, reported). A research-designed AI tutor beat in-class active learning, effect 0.63, likely underestimated (Kestin 2025, reported; Harvard, author-built). *Capability:* a pedagogical policy enforced on a general model.

3. **Productive failure.** Problem solving before instruction gives g = 0.36 [0.20, 0.51] (53 studies). The bias-adjusted estimate of 0.87 depends on the model. The effect reverses for young children and for domain-general skills (Sinha and Kapur 2021, reported). *Capability:* the learner's actual failed attempts become the contrasting cases in the lesson that follows.

4. **Perceptual learning modules.** Dermatology PALMs gave pre-post gains of 1.1–2.2 SD in under 30 minutes. The gains were reported to hold at one year (Rimoin 2015, reported). There was no control group, and Kellman has a commercial interest, so this is weaker than a between-group g. *Capability:* the system generates unlimited labelled short trials from the learner's own footage or model outputs. Before, this needed expert-curated case banks.

5. **Case comparison.** The effect is medium (d ≈ 0.50–0.60; sources disagree) and larger for perceptual content. A principle given *after* the comparison helps (Alfieri, Nokes-Malach, Schunn 2013, reported). *Capability:* the system generates matched pairs that differ in one variable, such as the same shot cut at two frames or the same prompt at two temperatures.

6. **Self-explanation.** g = 0.55 across 69 effect sizes. Prompts given before the material reach about 0.70 (Bisra 2018, reported). *Capability:* the system classifies a spoken explanation in real time as paraphrase or inference, and prompts only for the missing inference.

7. **The fluency illusion.** Over 80% of learners rated massed study as equal to or better than interleaved study. Only 15% actually did better with massing (Kornell and Bjork 2008, reported). Bastani's GPT Base users felt that they learned as much as the others. Interleaving gives g = 0.42 and works best for similar categories (Brunmair and Richter 2019, reported). *Capability:* the system collects confidence ratings on free-form answers, which an LLM can grade, and shows the learner predicted against measured delayed recall.

8. **Refutation of a specific misconception.** g = 0.41, 44 comparisons (Schroeder and Kucera 2022, reported). *Capability:* the system diagnoses the misconception from a free-form prediction and writes a refutation targeted at it.

9. **Gesture.** Gesture improves comprehension, d = 0.61 [0.50, 0.72], 83 samples. Producing gestures helps more than observing them (Dargue 2019, verified). This applies to language comprehension, not yet to mechanism learning. *Capability:* the camera reads the learner's gesture or sketch of a mechanism and responds to it. Drawing to learn is also positive but depends on guidance (Fiorella and Zhang 2018, reported, effect size not read).

10. **Dropout dominates.** 52% of MOOC registrants never opened the course (Reich 2019, reported). Only 4.7% of students reached the recommended dose in Khan Academy. The effects at that dose were only 0.14–0.26 SD (Holt 2024, reported). *Capability:* an agent starts contact with one small, specific task tied to the learner's live project. This is not a streak alert.

11. **Expert tutors are indirect and motivational.** INSPIRE (Lepper) is descriptive: Socratic questions, stepped hints, face-saving feedback, attention to affect (reported, no effect size). ITS effects: median 0.66 on local tests, about 0.13 on standardized tests (Kulik and Fletcher 2016, reported), so gains are narrow. *Capability:* reading hesitation and tone in live voice to choose a face-saving move.

12. **Far transfer is rare.** It is near null in the best-designed training studies (Sala and Gobet 2017, reported). Preparation for future learning measures learning from a new resource (Bransford and Schwartz 1999, reported, effect size not found). *Capability:* generating the same principle on a new surface or in the other domain; D14 can add a "learn from a new passage" item.

Lower value (all reported): deliberate practice explains 4% of variance in education (Macnamara 2014); sleep TMR g = 0.29, lab only (Hu 2020); method of loci g = 0.65, lists (Twomey 2021); production effect g ≈ 0.37 (Fawcett 2013). No controlled film-editing pedagogy studies found; studio-critique evidence is qualitative.

## 3 findings that contradict popular AI-tutor designs

1. **Explanation on demand.** Chat tutors answer at once and at length. Removing tutor explanations did not reduce learning (Chi 2001); answer access cut exam scores 17% (Bastani). The value is the learner's construction.
2. **Satisfaction as the success signal.** Thumbs-up and "I get it now" track fluency, not learning (Kornell and Bjork; Bastani's users felt they learned). Optimize delayed, unaided performance.
3. **Taste as conversation.** Perceptual expertise comes from many fast classification trials with feedback and contrasting cases (PALMs, perceptual case comparison, interleaving). Wine research suggests vocabulary helps only alongside discrimination (reported). A chat box about cuts does not train seeing.

## Sources (DOIs and URLs for all are in the notes file)
Chi 2001 (10.1016/S0364-0213(01)00044-1); Alfieri 2011 (10.1037/a0021017); Bastani 2025 (10.1073/pnas.2422633122); Kestin 2025 (PMC12179260); Sinha and Kapur 2021 (10.3102/00346543211019105); Rimoin 2015; Alfieri 2013 (10.1080/00461520.2013.775712); Bisra 2018 (10.1007/s10648-018-9434-x); Kornell and Bjork 2008; Brunmair and Richter 2019; Schroeder and Kucera 2022; Dargue 2019 (10.1037/bul0000202); Reich 2019 (10.1126/science.aav7958); Holt 2024; Kulik and Fletcher 2016; Sala and Gobet 2017; Bransford and Schwartz 1999; Macnamara 2014; Hu 2020; Twomey 2021; Fawcett 2013.
