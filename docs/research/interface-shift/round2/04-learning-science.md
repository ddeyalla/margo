# Round 2, thread 4: learning science

- **Standard:** ASD-STE100
- **Date:** 2026-12-01
- **Labels:** V = I read it in the source. R = I saw it only in a secondary source (named). I = my inference.
- **LLM line:** each section ends with one sentence on the interface capability that was not possible before LLMs (label I).

## 1. Why human tutoring works

| Claim | Number | Population | Limit | Label | Place in source and URL |
|---|---|---|---|---|---|
| Chi et al. 2001, Study 1: naturalistic tutoring. 11 untrained tutors (nursing and biology students), 11 eighth-graders, human circulatory system, 1.5 to 2 h. Post-test one week later. | Pretest 0.13, post-test 0.46 proportion correct, t(10)=5.63 | 8th-graders, US | n=11; correlational analysis of protocols | V | Section 2.1.1, 2.1.3, 2.2; PDF https://education.asu.edu/sites/g/files/litvpz656/files/lcl/image3_2.pdf ; DOI 10.1207/s15516709cog2504_1 |
| In Study 1, tutor explanations correlated only with shallow learning. The only variable that correlated with deep learning was the student's reflective comments. | Deep: R² change 0.261 for student reflection; shallow: tutor explanations R² change 0.115 | same | step-wise regression on n=11; small sample | V | Table 2, section 2.2.4b, same PDF |
| Chi et al. 2001, Study 2: the same 11 tutors came back one week later. Each tutored a new 8th-grader. Tutors were told to suppress explanations and feedback and to use content-free prompts. | Tutor explanations and feedback fell (feedback 94 to 44); scaffolding rose from 31 to 100 statements | 8th-graders | not randomised: Study 1 and Study 2 are sequential, different students, same tutors (tutors had practice) | V | Sections 3.1.1, 3.1.2, 3.2, Fig. 7 |
| Result: no significant difference in post-test between tutored and prompted students (controlling pretest and reading). Prompted students scored higher on the transfer (Category 4, health) questions. | Category 1-4 proportions: tutored 64/45/35/31, prompted 65/46/33/41 | 8th-graders | no read-alone control in this study; the authors point to Chi 1994 (prompted vs. read twice: 0.37 sigma) | V | Table 4, section 4.1 |
| When tutors gave the answer explicitly, tutored students recalled 75% of it (127/169 points). Prompted students constructed 44% (75/169) of the same answers alone; they made up the gap on other questions. | 75% vs 44% | 9 of the 11 pairs | post-hoc recoding | V | Section 4.1 |
| ICAP (Chi and Wylie 2014): engagement modes Interactive > Constructive > Active > Passive predict learning. Mode is coded from overt behaviour. | (framework, no single number) | — | — | V (title, journal, the four modes) | Educational Psychologist 49(4), 219-243; https://chilab.asu.edu/sites/default/files/lcl/chiwylie2014icap_2.pdf |
| Critique of ICAP: overt behaviour is not a reliable index of covert cognitive processing; the order I>C>A>P does not hold for all learners and phases. Cites Menekse et al. 2013 Study 1 (I vs C negligible difference) and Ziegler et al. 2018 (direct instruction beat constructive self-learning in algebra). | — | — | a comment paper, not new data | V (the critique paper) / R (the cited studies, via Thurn et al.) | Thurn et al. 2023, npj Science of Learning 8:49; https://pmc.ncbi.nlm.nih.gov/articles/PMC10652002/ |
| VanLehn 2011 interaction plateau: human tutoring vs no tutoring d=0.79; step-based ITS d=0.76; answer-based d=0.31. | d=0.79 / 0.76 / 0.31 | many studies, mostly STEM | the 0.79 rests partly on two d=1.95 studies; without them about 0.50 | V (0.79, 0.76 in abstract) / R (0.31, 0.40 substep, 0.50 without outliers: teachingdb.com summary) | Abstract, https://www.tandfonline.com/doi/full/10.1080/00461520.2011.611369 ; https://teachingdb.com/source/vanlehn-2011-human-vs-its |
| Kulik and Fletcher 2016: 50 controlled evaluations of ITS (from 550 candidate reports). Median ES 0.66. | 0.66 overall; 0.73 on local tests; 0.13 on standardized tests; 0.28 when the control got ITS-derived materials | school, college, military | effect depends on test alignment; novelty for teachers | V | Abstract and Discussion, https://www.researchgate.net/publication/277636218 ; DOI 10.3102/0034654315581420 |
| AutoTutor (Nye, Graesser, Hu 2014 review): average learning gain about 0.8 sigma vs reading static text for equal time. Single-feature removal studies rarely gave significant differences (25 to 40 per condition). | ~0.8 sigma (range 0 to 2.1 in Olney et al.); AutoTutor 1.1/2.0 ~0.5 sigma: shallow 0.15, deep 0.28, cloze 0.64 | college students, physics, computer literacy | control is reading text; the only reliable differences are against weaker content | V | Nye et al. 2014, IJAIED, DOI 10.1007/s40593-014-0029-5 (review text); Graesser 2016 says 0.3 to 0.8: https://files.eric.ed.gov/fulltext/ED586836.pdf |
| AutoTutor vs experienced human tutors in computer-mediated dialogue on Newtonian physics: learning gains "virtually equivalent". | — | college | — | R (Graesser 2016, citing VanLehn et al. 2007) | https://files.eric.ed.gov/fulltext/ED586836.pdf |
| Lepper's INSPIRE: expert tutors are Intelligent, Nurturant, Socratic, Progressive, Indirect, Reflective, Encouraging. They use a cognitive model and a motivational model at the same time. Based on observation of tutors of elementary maths. | no effect size found | elementary-school maths tutoring | descriptive, observational; the "expert" label is from outcomes of a small sample | V (Lepper and Woolverton 2002 text; UBC guide) | https://pdf.stafforini.com/lepper-2002-wisdom-practice-lessons.pdf ; https://www.eoas.ubc.ca/research/cwsei/resources/INSPIRE-Guidelines.pdf |

**What this means for the interface (I):**

- The tutor's explanation is not the active ingredient. The Learner's construction under a prompt is. Chi 2001 Study 2 is the strongest direct support for "commit and see" in this thread, but n=11 per study and the design is not randomised.
- The plateau: after step-level feedback, finer interaction adds little. A new interface will not win by "more dialogue". It must win on what the Learner does at each step.
- Kulik and Fletcher: gains are large on tests aligned to the instruction and small on standardized tests. Margo's D14 transfer test must not be written from the same items as the practice.
- Precision on Chi 2001: Study 2 tested "prompt and scaffold, not explanation". It did not test "consequence, not explanation". The rise was in content-specific scaffolding (31 to 100). Construction was also less efficient per item: the told students kept 75% of told answers, the prompted students built 44% of the same answers. Chi supports construction by the Learner. It does not support a reply by consequence alone.
- **LLM line (I):** before LLMs, a prompt had to be content-free (Chi's list) or hand-authored (AutoTutor's expectations). An LLM can generate a content-specific scaffold for any sentence of any book at the moment of reading.
- **LLM line per finding (I):** Chi 2001: content-specific scaffold prompts for any sentence. ICAP: classify each Learner reply by mode and push it up. VanLehn: step-level feedback on open work with no step model. Kulik and Fletcher: generate unaligned transfer items so the test is not the practice. AutoTutor: generate the expectation and misconception lists that were hand-authored. INSPIRE: read hesitation in text or voice and choose an indirect move.
- **Hypothesis check:** supports "the human keeps the doing" (construction beats hearing). Neutral on "the reply is a consequence": the effective move in Chi was a scaffold prompt, not a consequence. ICAP critique opposes a strict rule that more overt activity is always better.

## 2. Guidance: apprenticeship, fading, expertise reversal, assistance dilemma, productive failure, discovery

| Claim | Number | Population | Limit | Label | Place in source and URL |
|---|---|---|---|---|---|
| Productive failure (Sinha and Kapur 2021): problem solving before instruction (PS-I) vs instruction first (I-PS). 53 studies, 166 comparisons. | g=0.36 [0.20, 0.51] for conceptual knowledge and transfer; g=-0.03 [-0.20, 0.15] for procedural knowledge; g 0.37 to 0.58 with high PF fidelity; bias-corrected estimate g=0.87 | grade 2 to undergraduate, mostly maths and science | younger learners (grades 2 to 5) and domain-general skills favoured I-PS; author is the inventor of PF; studies found from citations to PF papers | V | Abstract and Discussion; https://journals.sagepub.com/doi/full/10.3102/00346543211019105 |
| PF fidelity criteria that were significant: several solution ideas generated, group work, instruction that builds on the students' own solutions, social support in the instruction phase. Fidelity score predicted effect (beta 0.0065 per percent, p<.001). | 4 of 7 criteria significant | same | subgroup analysis | V | Results, "Productive Failure Fidelity", same URL |
| Discovery (Alfieri et al. 2011): unassisted discovery vs explicit instruction. 108 studies, 580 comparisons. | d=-0.38 [-0.44, -0.31] (comparisons) | children, adolescents, adults | high heterogeneity | V | Abstract, Table 2; https://psycnet.apa.org/doiLanding?doi=10.1037/a0021017 ; PDF http://lexiconic.net/pedagogy/edu-103-1-1.pdf |
| Enhanced discovery vs other instruction. 56 studies, 360 comparisons. | d=0.30 [0.23, 0.36] | same | unpublished studies and dissertations gave d=-0.54 (publication effect) | V | Abstract, Table 2, moderators section |
| Type of enhanced discovery matters: elicited explanation d=0.36; guided discovery (scaffold, worked example, feedback) d=0.50; **generation alone d=-0.15** (favours other instruction). Enhanced discovery vs worked examples: d=0.06, not significant. Unassisted discovery hurt adolescents (d=-0.53) more than adults (d=-0.26). | see left | — | — | V | PDF text, moderator paragraph before "Discussion" and age moderator, same PDF |
| Expertise reversal (Tetzlaff et al. 2025): 60 experiments, 176 effect sizes, 5,924 participants. | Low prior knowledge: high assistance better, d=0.505. High prior knowledge: low assistance better, d=-0.428. Not symmetrical. | mostly secondary and higher education | heterogeneity around 90% (R: Learning Curve summary); evidence weak for primary school, humanities and language | V (abstract) / R (CI and heterogeneity: thelearningcurve.net) | DOI 10.1016/j.learninstruc.2025.102142 ; https://thelearningcurve.net/library/expertise-reversal-effect/ |
| Assistance dilemma (Koedinger and Aleven 2007): how to balance giving and withholding information. Corbett and Anderson 1995 (Lisp tutor): immediate, flag, and on-demand feedback all beat no feedback; immediate was fastest (about 3x faster than no feedback); on-demand students did not ask for feedback in 90% of exercises until they had a preliminary solution. | 3x, 90% | college programming | old study; one domain | V (the review text) / R (Corbett and Anderson numbers via Koedinger and Aleven) | https://pact.cs.cmu.edu/pubs/Koedinger%20Aleven%2007.pdf |
| Fading worked examples alone helps near transfer but not reliably far transfer. Fading + self-explanation prompts gave medium to large effects on near and far transfer without more time. Study 1 n=78 psychology students, Study 2 n=40 high-school students, probability. | "medium to large" (no d in abstract) | students | small n | V | Atkinson, Renkl, Merrill 2003, J Educ Psych 95(4); abstracts at https://psycnet.apa.org/doiLanding?doi=10.1037%2F0022-0663.95.4.774 and fachportal-paedagogik.de |
| Computer-based scaffolding in STEM (Belland et al. 2017): 144 experiments, 333 outcomes. Fading did not change the effect; context-specific and generic scaffolds equal; only 16.5% of outcomes included fading. Largest effect for adult learners and at the principles level. | g=0.46 | primary to adult, ill-structured STEM problems | few fading studies, wide CIs | V | Abstract and Discussion; https://pmc.ncbi.nlm.nih.gov/articles/PMC5347356/ |
| Cognitive apprenticeship (Collins, Brown, Newman 1989: modelling, coaching, scaffolding, fading): no meta-analysis of the full model found. A wiki claim of d=0.62 (Guo 2018) is not verified. | not verified | — | — | searched WebSearch; none found | — |

**What this means for the interface (I):**

- Attempt first works for concepts and transfer (g=0.36), not for procedures (g about 0). It works when the instruction that follows **builds on the Learner's own attempt**. This is a strong support for "commit first", with one condition: the reply must use what the Learner made.
- Unassisted discovery is worse than explicit instruction (d=-0.38). But unassisted discovery had **no feedback at all**; a consequence is a kind of feedback, so this result does not show what a bare consequence would do. Generation alone gave no benefit (d=-0.15, not significant per the Margulieux summary, R). Guided discovery (scaffold, worked example, feedback: 0.50) and elicited explanation (0.36) helped. Defensible reading: a commitment **with feedback** beats a commitment alone.
- Expertise reversal: help that a novice needs (d=0.505) is a cost for an expert (d=-0.428). A fixed rule "always predict first, always the same help" is wrong for one Learner who moves from novice (LLM internals, early) to stronger.
- Fading is theory-strong but evidence-weak (Belland: no difference).
- **LLM line (I):** an LLM can read the Learner's own failed attempt and write the instruction that "builds on student solutions" (the PF fidelity criterion that was significant). Before LLMs, a teacher in a classroom did this; software could not.
- **LLM line per finding (I):** PF: write the instruction from the Learner's own failed attempt. Alfieri: turn a bare attempt into guided discovery by giving feedback on any free-form attempt. Expertise reversal: estimate prior knowledge per concept from dialogue and set the level of help. Corbett and Anderson: give step feedback on open work (a cut, a code cell) that had no step model. Fading: fade per concept with no hand-built model. Belland: generate context-specific scaffolds for any text.
- **Hypothesis check:** supports "commit first" for conceptual and transfer goals. Supports "commit, then feedback" over "commit alone". Partly qualifies "the reply is a consequence, not an explanation": the best results come when the instruction after the attempt **uses** the attempt (PF fidelity). Whether a consequence also needs an explanation is mixed in this thread (see section 5 and Corbett and Anderson: yes/no feedback alone helped). Opposes a single fixed commitment rule for all levels (expertise reversal). Open for thread 10: knowledge-of-results vs elaborated feedback literature.

## 3. The fluency illusion and deliberate practice

| Claim | Number | Population | Limit | Label | Place in source and URL |
|---|---|---|---|---|---|
| Deslauriers et al. 2019: crossover RCT in two Harvard intro physics courses. Same handouts and same final solutions. Only difference: students try the problems in groups first, or watch a fluent lecturer solve them. | Active: test of learning +0.46 SD; feeling of learning -0.56 SD; p<0.001; n=149 (8 of 157 opted out) | Harvard undergraduates | 2 class meetings, test at end of the same class (no delay); the "active" class still had about 50% mini-lectures | V | Results, Table 3, Methods; https://www.pnas.org/doi/10.1073/pnas.1821936116 |
| Kornell and Bjork 2008: learn painting styles of 12 artists, 6 paintings each; massed vs interleaved. | Exp 1a: spaced 0.61 vs massed 0.35, d=0.99; Exp 1b: 0.59 vs 0.36, d=1.28. 78% did better with spacing; 78% said massing was as good or better. | undergraduates | test minutes after study; spacing and interleaving were confounded (the authors say this) | V | Results Exp 1, Discussion; https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/Kornell_Bjork_2008_PsychScience.pdf |
| Macnamara, Hambrick, Oswald 2014: deliberate practice and performance. 88 studies, more than 11,135 participants. | Variance explained: games 26%, music 21%, sports 18%, education 4%, professions <1% | mixed | correlational; self-reported practice | V (percentages in abstract) / R (88 studies, 11,135: Rice University press release) | Abstract https://www.psychologicalscience.org/journals/psychological-science/0956797614535810/ ; https://news2.rice.edu/2014/07/16/does-practice-really-make-perfect-2/ |

**What this means for the interface (I):**

- The Learner's own judgement of what works is wrong in a known direction. In two controlled studies, the better method felt worse (-0.56 SD; 78% wrong). So "will I use it tonight?" (the User view) and "does it work?" pull apart. The interface must show the Learner real results (the calibration view in the hypothesis), or it will be abandoned for the fluent option.
- Deliberate practice predicts little in education (4%). For an adult reader, the hours of practice are not the main lever. What they practise and how it is checked matter more (I).
- **LLM line (I):** an LLM can generate a new, never-seen test item at the moment of study, so the system can show the Learner the gap between feeling and score every day, not once per term.
- **LLM line per finding (I):** Deslauriers: show the Learner their own feeling-vs-score gap after each session. Kornell and Bjork: generate interleaved sets on demand. Macnamara: design the drill for the weakest sub-skill from the Learner's errors.
- **Hypothesis check:** supports "commitment on the main path, not an option": the Learner will pick the fluent option if it is optional. Supports the confidence-vs-results view. Warns that friction will feel bad even when it works.

## 4. Perception and taste

| Claim | Number | Population | Limit | Label | Place in source and URL |
|---|---|---|---|---|---|
| PALM (perceptual and adaptive learning module) vs narrated video lecture, optic nerve findings. Double-masked RCT, single session. | n=83 completed. Immediate gain PALM vs lecture: accuracy d=0.98, fluency d=1.49. At 1 month: PALM vs lecture accuracy d=0.48 (p=0.053), fluency d=0.63 (p=0.049). | 2nd to 4th year medical students, UCSF | one site; Kellman lab co-authors; delayed difference only borderline | V | Results; https://kellmanlab.psych.ucla.edu/wp-content/uploads/sites/357/2025/09/ahmad_ashraf_kellman_krasne_ramanathan_2023.pdf ; journal abstract https://www.sciencedirect.com/science/article/pii/S0008418223000352 |
| PLM for visual estimation of ejection fraction on echocardiography, 96 cases. RCT. | n=26 vs 26. Immediate: median error 6.1 vs 9.0 (p<0.001). **6 months: 10.0 vs 10.0, no difference.** | novices without echo experience | short module; no later practice | V | Abstract; https://pubmed.ncbi.nlm.nih.gov/34319575 |
| TOE PALM pilot: 12 vs 12 first-year anaesthesia residents; 6-month delayed test stayed above pretest (accuracy d=2.7). | d=2.7 vs own pretest | residents | pilot; within-group comparison; control had no training | V | Abstract; https://www.sciencedirect.com/science/article/pii/S000709121730168X |
| Literature review of PLMs in medical education to 2017: only 5 studies qualified (3 before-after, 2 randomised). | 5 studies | medical trainees | small evidence base | V | Abstract; https://pubmed.ncbi.nlm.nih.gov/32654795 |
| Interleaving meta-analysis (Brunmair and Richter 2019): 59 studies, 238 effect sizes. | Overall g=0.42; paintings g=0.67; maths g=0.34; **words g=-0.39 (blocking better)**; expository text and tastes: non-significant | mostly lab | stronger when categories are similar to each other and items vary within a category | V | Abstract; https://pubmed.ncbi.nlm.nih.gov/31556629/ |
| Case comparison meta-analysis (Alfieri, Nokes-Malach, Schunn 2013): 57 experiments, 336 tests. | d=0.50 [0.44, 0.56] (tests); d=0.60 [0.47, 0.72] (experiments). Find similarities + principle given **after** the comparison: d=1.18. | lab and classroom | larger with perceptual content and with **immediate** testing (lag is a moderator: delayed tests show less) | V | Abstract and Results; https://lrdc.pitt.edu/sites/default/files/assets/Nokes/alfieri_et_al.%2C_2013.pdf |
| Edit blindness (Smith and Henderson 2008): viewers told to detect edits missed a quarter of cuts between two viewpoints of the same scene, and a third when the cut coincided with a sudden onset of motion. Continuity-rule cuts were missed more. | 1/4; 1/3 | adults watching feature-film excerpts | detection task, not editing skill | V | Abstract; https://www.mdpi.com/1995-8692/2/2/11 |
| Media professionals vs non-professionals: professionals inhibit blink rate more in all editing styles. | N=40 (20/20) | adults, Spain | cross-sectional: shows a difference, not that training causes it | V | Abstract; https://www.nature.com/articles/srep43267 |
| EEG: media professionals decrease blink rate after cuts and show lower medial/frontal activity at cuts. | N=36 (18/18) | adults | cross-sectional | V | Abstract; https://www.frontiersin.org/journals/systems-neuroscience/articles/10.3389/fnsys.2021.598383/full |
| An editing-AI paper did not use general viewers for a pairwise cut study, because the general population cannot perceive the fine details of good cuts. | 10 professional editors | — | a claim inside a CV paper | R (WebSearch summary of arXiv 2108.04294; not read in full) | https://arxiv.org/pdf/2108.04294 |
| **Controlled studies of how film editing skill is taught: none found.** Searched WebSearch ("empirical study teaching film editing ... training novice editors"), Exa (editors vs non-editors perception; editing judgement training). Found only practitioner articles and expertise comparisons. Studio critique: only small single-course studies (e.g. J Art Design Educ 2018, doi 10.1111/jade.12145), not read in full. | — | — | — | searched; none found | provideocoalition.com/teaching-creative-editing ; doi 10.1111/jade.12145 |

**What this means for the interface (I):**

- Perceptual training gives large immediate gains with short sessions. Retention is mixed: one RCT lost all of it at 6 months (echo), one kept a borderline edge at 1 month. A "perception trainer" without spaced return will likely give an illusion of gain at D14.
- Comparison works best when the Learner looks for what is common and the principle comes **after** the comparison (d=1.18). That is "commit, then see" in its strongest verified form in this thread.
- Interleaving helps for visual categories (paintings g=0.67), which is close to editing styles. It hurts for words.
- Case comparison effects are larger at immediate test. The D14 test is the right guard.
- For editing judgement, the expert difference is measurable (blink inhibition), but nobody has shown that a training app produces it. This is white space and also an unproven bet.
- **LLM line (I):** a vision-language model can label and pair new clips at scale, so a PLM no longer needs hundreds of hand-labelled expert cases (the ECG PALM used 505 expert-confirmed tracings). But who confirms the label for taste? Without an expert, the "right answer" in editing is not defined.
- **LLM line per finding (I):** PALM: generate and label new trials from real material. Echo RCT: schedule spaced return of perceptual trials. Interleaving: build sets with similar categories and varied items. Case comparison: generate matched pairs that differ in one variable and give the principle after. Blink studies: not an LLM capability; a camera blink measure is a thread 7 question. Edit pedagogy: none to build on.
- **Hypothesis check:** supports "many fast comparisons of pairs" for perception, with the principle shown after the Learner's choice. Opposes an assumption that the gain will last or transfer to cutting real footage: no evidence either way for editing; mixed evidence for medicine.

## 5. Mental models of mechanisms

| Claim | Number | Population | Limit | Label | Place in source and URL |
|---|---|---|---|---|---|
| Self-explanation prompts (Bisra et al. 2018): 69 effect sizes, 64 reports, 5,917 participants. The authors recommend computer-generated prompts as the next step. | g=0.55 [0.45, 0.65]; I²=65% | mixed | prompts were instructor-scripted | V | Abstract and Results; https://gwern.net/doc/psychology/spaced-repetition/2018-bisra.pdf ; DOI 10.1007/s10648-018-9434-x |
| Refutation text (Schroeder and Kucera 2022): 33 studies, 44 comparisons, n=3,869. | g=0.41 [0.30, 0.51]; no funnel asymmetry | mixed, science misconceptions | outcomes mostly short-delay factual tests | V | Abstract, RQ1; https://pmc.ncbi.nlm.nih.gov/articles/PMC8784251/ |
| Guidance in inquiry learning (Lazonder and Harmsen 2016): 72 studies. | Learning outcomes d=0.50 [0.37, 0.62]; performance success d=0.71; learning activities d=0.66. Learning outcomes by guidance type: **explanations d=0.61 (25 studies)**, prompts 0.55 (8), scaffolds 0.34 (19); type not a significant moderator | mostly science; children to adults | few studies per subtype | V | Abstract and Table (learning outcomes); https://pure.rug.nl/ws/portalfiles/portal/81069469/Meta_analysis_of_inquiry_based_learning_Effects_of_guidance.pdf |
| Drawing to learn (Fiorella and Zhang 2018): d=0.70 across 15 studies of drawing from science texts vs reading or non-generative tasks. Cromley et al. 2020: d=0.69 across 53 studies. | 0.70; 0.69 | students | — | R (Fiorella, Capobianco, Jaeger 2025, intro) | https://www.researchgate.net/publication/396245049 |
| Fiorella et al. 2025 (preregistered, n=197): explaining and drawing help comprehension most when they require **translation** between words and pictures (explain from a diagram, draw from text). | — | undergraduates, circulatory system | one topic | V (abstract) | same URL |
| Gesture and comprehension (Dargue, Sweller, Jones 2019): 83 samples. Moderate benefit; **producing** gestures gave larger effects than observing them. | effect size not verified (abstract gives no number) | mixed ages | — | V (direction) / number not verified | https://doi.org/10.1037/bul0000202 |
| Karpicke and Blunt 2011: retrieval practice (free recall) vs concept mapping, matched time; test 1 week later. | Exp 1: 0.67 vs 0.45, d=1.50 (n≈40); Exp 2: d=1.07 on short answer, d=1.01 when the final test was itself a concept map. Students' judgements of learning did not predict the benefit. | undergraduates, science texts | lab; one week | V | Results; https://learninglab.psych.purdue.edu/downloads/2011/2011_Karpicke_Blunt_Science.pdf |
| Predicting (Brod 2021 review; Brod et al. 2018): predict vs postdict (state the belief after the answer). Wrong predictions caused pupil dilation (surprise) and better memory of the correct answer; postdiction did not. Generating examples did not cause the dilation; only predicting did (Breitwieser and Brod 2021). | no pooled effect size | adults; geography facts, football results | **scoped to simple declarative facts**; few studies; same lab | V (review text) / R (the primary studies) | Psychon Bull Rev 28:1839-1847; https://rcastoragev2.blob.core.windows.net/64bfcffe1003bd2a2e180bb889d2de9b/PMC8642250.pdf |
| Hypercorrection: errors made with high confidence are corrected more often than low-confidence errors (Butterfield and Metcalfe 2001, retest after 5 minutes). Guesses (low confidence) give little surprise. | — | students, trivia | no no-prediction control | R (via Brod 2021) | same PDF |
| Guessing helps only when the correct answer comes shortly after the guess (Vaughn and Rawson 2012). | — | — | — | R (via Brod 2021) | same PDF |
| Predict-observe-explain in science classrooms: no meta-analysis found in this session. | — | — | — | searched (WebSearch); not found | — |

**What this means for the interface (I):**

- For mechanisms, the best-supported Learner moves are: self-explain (0.55), draw (about 0.70, R), retrieve freely (d 1.0 to 1.5 vs concept mapping), and meet a refutation of a known misconception (0.41).
- Prediction has a specific mechanism: **confident** wrong predictions create surprise, and surprise drives encoding. So the commitment must carry confidence. A low-effort guess (low confidence) loses most of the surprise. This is direct evidence for adding a confidence tap to the "one gesture" commitment, and a warning that a too-cheap gesture becomes a guess.
- The answer must come quickly after the commitment (Vaughn and Rawson, R). This supports "immediate consequence".
- In inquiry, all guidance types helped; explanations had d=0.61 and prompts 0.55, but guidance type was **not** a significant moderator. So this does not show that explanation beats a consequence.
- Translation across representations (text to sketch, diagram to words) is a design lever: the commitment should be in a different form from the source.
- **LLM line (I):** Bisra et al. asked for computer-generated self-explanation prompts. An LLM can now generate them per sentence and grade the free-text reply; it can also read a sketch and find the misconception, then write the refutation for that misconception.
- **LLM line per finding (I):** self-explanation: grade a free-text or spoken explanation and prompt for the missing inference. Refutation: write a refutation for the misconception that this Learner's prediction shows. Drawing: read a sketch and find the wrong part. Gesture: not yet practical without a camera model (thread 7). Karpicke and Blunt: grade free recall against the source text. Prediction: run the Learner's prediction and show the outcome at once, with a confidence tap.
- **Hypothesis check:** supports "commit, then see" (prediction, retrieval, drawing). Brod's evidence is for an outcome shown after a prediction, which is close to "consequence" (but only for simple facts). Adds a condition the hypothesis lacks: confidence. Neutral on whether the consequence also needs an explanation.

## 6. Motivation of self-directed adults

| Claim | Number | Population | Limit | Label | Place in source and URL |
|---|---|---|---|---|---|
| MOOC completion (Reich and Ruipérez-Valiente 2019): 5.63 million learners, 12.67 million registrations, HarvardX/MITx 2012-2018. Completion did not improve in 6 years; most learners never return after year 1. | All learners 3.13% completed in 2017-18; verified (paid) learners 46%; 52% of registrants never start | edX learners, mostly affluent countries | completion is a poor measure for people who did not intend to finish | V (pattern, abstract) / R (3.13%, 46%: Inside Higher Ed; 52%: Open Praxis 2024) | https://www.science.org/doi/10.1126/science.aav7958 ; https://www.insidehighered.com/digital-learning/article/2019/01/16/study-offers-data-show-moocs-didnt-achieve-their-goals ; https://files.eric.ed.gov/fulltext/EJ1446933.pdf |
| Commitment device RCT in a Stanford statistics MOOC (Patterson 2018): students pre-commit to a limit on distracting time. | +24% time on course, +0.29 SD grade, 40% more likely to complete. Alert tool and distraction blocker: no effect. | MOOC volunteers (18% of registrants opted in, per Baker et al.) | self-selected volunteers; paid incentive to opt in | V (abstract) / R (18%: Baker et al. 2016) | https://www.sciencedirect.com/science/article/pii/S0167268118301768 |
| Scheduling nudge RCT (Baker, Evans, Dee 2016): asked to pre-commit to a time to watch the first video. | N=18,043. Treatment-on-treated: certificate -4.8 pp from 9.3% baseline (-52%); worst for late registrants and .edu addresses | MOOC learners | marginal significance (10% level) | V (Exa excerpt of the paper) | https://journals.sagepub.com/doi/full/10.1177/2332858416674007 |
| Kizilcec et al. 2020 PNAS: four light-touch interventions (incl. plan-making) in about 250,000 learners, 247 courses. Self-regulation prompts raised early engagement but not completion; ML targeting did no better than one intervention for all. | ~250,000; 247 courses | Harvard, MIT, Stanford MOOCs | light-touch only | R (MIT TSL, Cornell news, DSpace abstract via WebSearch) | https://pmc.ncbi.nlm.nih.gov/articles/PMC7334459 ; https://tsl.mit.edu/research/the-limits-of-scalable-interventions/ |
| Implementation intentions meta-analysis (2024): 642 independent tests. Effects larger with if-then format, high motivation, rehearsed plans. | .27 ≤ d ≤ .66 across outcome types | mixed, mostly lab and health | not specific to learning | V (abstract) | European Review of Social Psychology 36(1); https://www.tandfonline.com/doi/full/10.1080/10463283.2024.2334563 |
| Holt 2024, "The 5 percent problem": effects of online maths programs (Khan 0.26 SD, DreamBox 0.20, i-Ready 0.22, IXL 0.14) hold only for students who used them as recommended. For Khan Academy, that was 4.7% of students. | 4.7% | US K-12 | essay; the effect for compliers is correlational (motivated students use more) | V (essay text) | https://www.educationnext.org/5-percent-problem-online-mathematics-programs-may-benefit-most-kids-who-need-it-least/ |
| SDT in online courses (Hsu, Wang, Levesque-Bristol 2019): need satisfaction → self-regulated motivation → perceived transfer and course objectives. | >300 undergraduates, 7 courses | US online undergraduates | survey/SEM, self-report outcomes | V (abstract) | https://link.springer.com/article/10.1007/s10639-019-09863-w |
| Interest development, accountability partners for adults: not researched in this session. | — | — | — | open | — |

**What this means for the interface (I):**

- The base rate for a self-directed adult with a free tool is very low persistence (3% MOOC completion; 4.7% use-as-recommended). The decisive variable is use, not effect per hour.
- Terminology: in this section "effort pledge" means a pledge about time or effort (Patterson, Baker). It is a different concept from the hypothesis's "commitment" (to an answer). These studies have no direct bearing on answer-first design.
- A strong, costly, self-chosen effort pledge worked (Patterson); a weak scheduling pledge backfired (Baker); light planning prompts faded (Kizilcec). The design of a pledge matters; a nudge is not free.
- Implementation intentions work best when the person is already motivated and the plan is if-then and rehearsed. A reader with a book open each evening fits this: "if I open the book, then I answer the queue first" (I).
- **LLM line (I):** an agent can hold the Learner to their own stated plan in conversation, the night before (Margo's Prep) and after (Follow-through), with content from that day's reading. Before LLMs, only a human partner could do this with context.
- **LLM line per finding (I):** MOOC base rate: an agent can start each session with one small task from yesterday's reading. Patterson: the agent can hold a self-chosen effort pledge. Baker: the agent can see who did not keep the plan and change it. Implementation intentions: write the if-then plan in the Learner's words and rehearse it. Holt: log use as the first outcome measure.
- **Hypothesis check:** neutral to the core claim. Adds a missing part: the hypothesis says nothing about why the Learner comes back on day 30. Whether answer-first friction lowers use is **not** tested by these studies; it is an open question for thread 10.

## 7. Transfer

| Claim | Number | Population | Limit | Label | Place in source and URL |
|---|---|---|---|---|---|
| Barnett and Ceci 2002: 9 dimensions of transfer (content and context). A single effect size for "far transfer" is misguided. | 9 dimensions | — | framework | V (abstract) | https://psycnet.apa.org/fulltext/2002-01514-006.html ; DOI 10.1037/0033-2909.128.4.612 |
| Sala and Gobet 2017: chess, music, working-memory training for children. Effects shrink with design quality. Music: 0.25 vs passive control, **0.03** vs active control. WM training: 0.18 vs passive, **0.05** vs active. Chess: one study with active control, 0.10. | see left | children, young adolescents | children only | V | Table 1 and text; https://journals.sagepub.com/doi/full/10.1177/0963721417712760 |
| Transfer of retrieval practice (Pan and Rickard 2018): 192 effect sizes, 122 experiments, N=10,382. | d=0.40 [0.31, 0.50] vs re-exposure | mostly lab adults | after bias correction, the intercept is near zero **unless** moderators are present: response congruency, elaborated retrieval practice, high initial test performance | V (abstract) | https://doi.org/10.1037/bul0000151 |
| Transfer is largest across test formats, to application and inference questions, to medical diagnosis problems; weakest to untested material and to problems with worked examples. | — | — | — | V (abstract) | same |
| Preparation for future learning (Schwartz and Martin 2004): 9th-grade statistics. Invention vs tell-and-practice: equal on a normal transfer test; invention better when the test **included a learning resource**. Replicated with classroom teachers. | effect sizes not in abstract | 9th graders | 2 studies, one school | V (abstract) | http://aaalab.stanford.edu/papers/CI2202pp129-184.pdf |

**What this means for the interface (I):**

- Far transfer from general training is near zero with a good control (0.03, 0.05). A "perception trainer" or "cognition trainer" for general skill will likely fail the D14 test unless the trained items share content with the target.
- Retrieval transfers (0.40) only with the right features: elaborated retrieval (explain, not only recall), varied formats, and high initial success. The interface should make retrieval elaborated and keep success high early.
- Schwartz and Martin give the measurement idea: a D14 test that **includes a resource to learn from** detects the value of commit-first designs that a plain test misses. This is a concrete change to Margo's D14 measure.
- **LLM line (I):** an LLM can generate a new transfer case per item (new surface, same structure) and a "learning resource inside the test", so a preparation-for-future-learning test becomes cheap to build for any chapter.
- **LLM line per finding (I):** Barnett and Ceci: tag each test item on the transfer dimensions. Sala and Gobet: none; it is a warning. Pan and Rickard: make retrieval elaborated by grading a free explanation. Schwartz and Martin: put a short new passage inside the D14 test.
- **Hypothesis check:** supports commit-first as preparation for later learning. Warns that its benefit may not show on a plain recall test; the measure must be designed for it.

## 8. Memory: sleep, production, loci

| Claim | Number | Population | Limit | Label | Place in source and URL |
|---|---|---|---|---|---|
| Targeted memory reactivation in sleep (Hu et al. 2020): 91 experiments, 212 effect sizes, N=2,004; mean n=22 per experiment, mean age 23. | Overall g=0.29 [0.21, 0.38]; NREM2 g=0.32; slow-wave sleep g=0.27; **no effect in REM or wake** | lab adults, 13 to 71 years | small samples; lab cues, not home devices | V | Abstract and Results; https://pmc.ncbi.nlm.nih.gov/articles/PMC7144680/ |
| Production effect between subjects (Fawcett 2013): 8 studies, 12 effect sizes. | g=0.37 [0.16, 0.57] on recognition | adults | only recognition tests; no recall; small base | V | Results; https://neurofog.ca/static/media/publications/2013_Fawcett_ActaPsychologica.pdf.pdf |
| Method of loci (Twomey and Kroneisen 2021): 13 RCTs, mostly university. | g=0.65 [0.45, 0.85] | university students | high risk of bias (randomisation not reported); lists of items, not concepts | V | Abstract; https://journals.sagepub.com/doi/abs/10.1177/1747021821993457 |

**What this means for the interface (I):**

- Saying an answer aloud helps memory between people (g=0.37), but the evidence is for recognition of words. Voice as the commitment channel is plausible; voice for concepts and transfer is not tested.
- TMR is real in the lab (g=0.29) but needs sleep-stage detection. Not a feature for now (I).
- Loci helps lists (g=0.65), not mechanisms or taste. Low fit for Margo's two domains (I).
- **LLM line (I):** voice models can now grade a spoken explanation, so the production effect and self-explanation can join in one act: explain aloud, get graded.
- **LLM line per finding (I):** TMR: none from LLMs; it needs sleep sensing. Production: grade a spoken answer. Loci: generate a palace from the Learner's own room or book (low fit).
- **Hypothesis check:** neutral. Supports voice as a cheap commitment channel.

## 9. Round 1 claims corrected

I did my own research first, then used `notes/04-learning-science.md` as a checklist.

| Round 1 claim | Status in round 2 |
|---|---|
| Chi 2001: "about 10 tutees per study" | **Wrong.** 11 tutors and 11 eighth-graders in Study 1; the same 11 tutors and 11 new students in Study 2 (sections 2.1.1, 3.1.1). |
| Chi 2001 Study 2: learned "just as effectively" | Confirmed (V). Added: not randomised, sequential, tutors had practice; Category 4 transfer 41% vs 31%. |
| Kornell and Bjork 2008: "more than 80% rated massing as equal or better, only 15% did better with massing" | **"More than 80%" is wrong**: the paper says 78% said massing was as good or better, and 78% did better with spacing (Exp 1a). "15% did better with massing": not found in the source (the other 22% includes ties). |
| Smith and Henderson 2008 edit blindness: a quarter of same-scene cuts missed, a third with sudden motion onset; continuity cuts missed more | Confirmed (V, abstract): https://www.mdpi.com/1995-8692/2/2/11 |
| Barbieri et al. 2023 worked examples g about 0.48; Chi, Roy, Hausmann 2008; Evans et al. 2016 gist; Danielson et al. 2024 refutation update; Wagner et al. 2021 loci training | **Not checked** in round 2. Do not assume they passed. |
| Sinha and Kapur 2021 numbers (labelled "reported") | Confirmed (V): g=0.36, 0.37 to 0.58, 0.87. Procedural g=-0.03 also confirmed. |
| Alfieri 2011 numbers | Confirmed (V). Added the subtype result round 1 missed: generation alone d=-0.15. |
| Alfieri 2013: "d = 0.50 or 0.60, sources disagree" | **Resolved.** 0.50 at the level of tests (abstract), 0.60 at the level of experiments (results). Both are in the paper. |
| Brunmair and Richter: paintings g=0.67 "uncertain source" | **Resolved.** It is in the Brunmair and Richter abstract (V). Words g=-0.39 added. |
| Brunmair and Richter: "expository text and words not significant" | **Partly wrong.** Words favoured blocking (g=-0.39), a reversal, not "not significant". |
| Kulik and Fletcher 0.66, 0.73, 0.13 (reported) | Confirmed (V). |
| AutoTutor 0.3 to 0.8 (reported) | Confirmed (V, Graesser 2016). |
| Bisra 2018 g=0.55, "about 6,000" | Confirmed (V): 5,917 participants. "Predirected prompts about 0.70": not verified. |
| Dargue 2019 "verified d=0.61 [0.50, 0.72]" | **Not verifiable in round 2**: the abstract has no number; PubMed and Exa gave no number. Keep as not verified. Direction (producing > observing) confirmed. |
| Lazonder and Harmsen 2016: "no number found" | Now V: learning outcomes d=0.50; explanations as guidance d=0.61. |
| Fiorella and Zhang 2018: "effect size not read" | Now R: d=0.70 (15 studies), via Fiorella et al. 2025. |
| Macnamara 2014 percentages | Confirmed (V). "Overall about 12%" and "157 effect sizes": not verified. |
| Reich 2019: 3.13% "not confirmed" | Now R (Inside Higher Ed). "565 course runs": not verified. |
| Holt 4.7% and 0.14 to 0.26 SD | Confirmed (V). |
| Rimoin 2015 dermatology PALM 1.1 to 2.2 | Confirmed (V, Kellman PDF excerpt). "Kept at one year": not verified. Round 1 missed the negative echo RCT (no gain at 6 months). |
| Hu 2020 TMR | Confirmed (V). |
| Twomey 2021 g=0.65 | Confirmed (V). "A 2025 review criticised it": not verified. |
| Fawcett 2013 g=0.37 | Confirmed (V). Limit: recognition only. |
| Sala and Gobet: "best designs show little or no far transfer" | Confirmed (V): music 0.03 and WM 0.05 vs active controls. |
| Schwartz and Martin 2004 | Confirmed (V, abstract). |
| Round 1 section 9 (Bastani, Kestin) | Belongs to thread 5. Not checked here. |
| Round 1 items from memory (Lave and Wenger, Hidi and Renninger, goal gradient, Gentner 2003, Diekelmann and Born, Mar 2021) | Not checked in round 2. Treat as unverified. |

## Tool log

Call counts (approximate): Parallel 8 (7 search, 1 fetch; 1 failure). Exa about 30 calls (0 failures). WebSearch 5 (0 failures). WebFetch 3 (2 failures). Two PDFs downloaded with curl and read with pdftotext (Alfieri 2011, Brod 2021).

| Time (IST) | Tool | Error |
|---|---|---|
| 20:32 | Parallel web_search | free-tier rate limit: "You've hit the free-tier rate limit for Parallel MCP" (first call) |
| 20:33 | WebFetch | Chi 2001 PDF: binary, not decoded by the fetch model. Fixed: pdftotext on the saved file. |
| ~20:45 | Parallel web_search | retried after ~10 calls: works again. |
| ~20:50 | WebFetch | pmc.ncbi.nlm.nih.gov PMC5347356: browser-check page, no content. Changed to Exa. |

| ~21:20 | Parallel web_fetch | PubMed page for Dargue 2019: worked, but the abstract has no number. Not a tool failure. |

## Still open

1. Dargue et al. 2019 pooled effect size (needs the full paper).
2. Controlled studies of film-editing pedagogy: none found. A deeper search of film-education journals and ACM/IEEE is still possible.
3. Predict-observe-explain: no meta-analysis found. Brod's prediction evidence is for simple facts only.
4. Kizilcec et al. 2020 per-intervention numbers (R only).
5. Interest development, accountability partners, SDT meta-analysis: not researched.
6. Cognitive apprenticeship as a whole: no meta-analysis found.
7. Expertise reversal confidence intervals and heterogeneity: R only.
8. Sleep, gesture and voice as sensing: thread 7 covers them.

## Summary for the lead

- Strongest support for "commit first": productive failure for concepts (g=0.36), case comparison with the principle given after (d=1.18), confident prediction creates surprise (Brod), retrieval beats concept mapping (d 1.0 to 1.5), Chi 2001.
- On "consequence, not explanation" the evidence is mixed. A commitment with feedback beats a commitment alone (generation alone d=-0.15, n.s.; guided discovery 0.50). Instruction after the attempt that uses the attempt adds value (PF fidelity; principle after comparison d=1.18). Outcome-only feedback also helped (Corbett and Anderson yes/no feedback; Brod predict-then-answer; PALM label feedback). Unassisted discovery (-0.38) had no feedback, so it does not test a bare consequence.
- Conditions the hypothesis lacks: confidence with the commitment; the reply uses the attempt; adapt help to level (expertise reversal 0.505 / -0.428); spaced return for perception (echo RCT lost its gain at 6 months); the D14 test should include a resource to learn from; persistence is the main risk (3%, 4.7%).
