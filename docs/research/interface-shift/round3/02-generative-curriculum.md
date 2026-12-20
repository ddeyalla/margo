# Round 3, thread 2: the machine builds the course

- Date: 2026-12-01. Standard: ASD-STE100.
- Labels: **V** = read in the source. **R** = seen only in a secondary source (named). **I** = my inference.
- Round 2 claims are cited as "round 2, file X" and are not searched again.
- Status: work in progress. A section is added after each topic.

## 0. What round 2 already has (not searched again)

- Learn Your Way: 60 students, immediate mean 9.2 against 8.2, 3 to 7 day recall 4.7 against 4.0, more time on task in the treatment arm (round 2, file 06, section 2; V there).
- Google learning interactives: one-pass generation met all pedagogical critiques 3.5% of the time, 69.3% after 10 critique rounds (round 2, file 06, section 2; V there).
- ChatGPT study mode, Gemini Guided Learning, Claude learning styles, LearnHarness, DeepTutor, Math Academy method page, Duolingo Video Call, Speak, Ello, Oboe, Synthesis (round 2, file 06, section 3).
- Khanmigo two-year cluster RCT (0.06 to 0.08 SD per school year; effect carried by skills practised, not by chats) (round 2, file 05, section 4).
- Alpha School: no released data (round 2, file 05, section 13).
- Eedi and LearnLM, Nigeria pilot, Tutor CoPilot (round 2, file 05, sections 6, 9, 10).

## 1. Products that generate a course, a path or lessons (2024 to 2026), new to round 3

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Duolingo launched 148 new language courses built with generative AI. CEO: the first 100 courses took "about 12 years"; the new batch took about a year. | 148 courses; about 12 years against about 1 year | All Duolingo users; mainly beginner content, with Stories and DuoRadio | No quality review process described. TechCrunch notes user complaints on social media that the AI content is inaccurate and lower quality. No learning outcome data. | V (TechCrunch), R (CEFR A1 to A2 level and the "shared content" base-course method: Neowin and a WebSearch summary of the Duolingo investor PDF; the investor page returned 403) | https://techcrunch.com/2025/04/30/duolingo-launches-148-courses-created-with-ai-after-sharing-plans-to-replace-contractors-with-ai |
| Coursera Course Builder: AI-assisted authoring; "auto-generate outlines, descriptions, and learning objectives"; mixes Coursera catalog modules with company material; AI-generated questions the author edits. | 88% of pilot authors who launched a course were satisfied; 95% of learner respondents satisfied | Business customers in a pilot | Satisfaction only. No pilot size, no learning outcome, no time-saved figure. | V | https://www.coursera.org/business/course-builder |
| Coursera Program Builder claims to turn learning objectives into "ready-to-launch programs in minutes". | "minutes" | enterprise | Marketing claim; page not read by me | R (WebSearch summary) | https://www.coursera.org/business/course-builder-v2 |
| Bersin (Feb 2026): "the slow 'blocking' process of building a course will be done by AI". Names Sana, Docebo, Cornerstone, Arist, Uplimit, 360Learning, Disprz, plus Colossyan, HeyGen and NotebookLM for content. He rejects "the end" of courseware: compliance, new-hire and leadership training still "require formal instruction". | no adoption numbers | Corporate L&D market | Analyst opinion, not data | V | http://joshbersin.com/2026/02/the-enterprise-learning-tech-market-quickly-transforms-around-ai/ |
| 360Learning, Docebo, Sana: course creation from uploaded documents, auto quizzes. | prices only | corporate | Review sites with affiliate links; vendor pages not read | R (WebSearch summary of docebo.com, unite.ai, disco.co) | https://www.docebo.com/learning-network/blog/ai-learning-platforms/ |
| Instructional Agents (2025): a multi-agent LLM system makes syllabi, LaTeX slides, lecture scripts and assessments for 5 university courses; four modes from Autonomous to Full Co-Pilot. Materials are "reviewed and refined by teaching faculty prior to use". | 5 courses | university courses | Abstract gives no numbers against human-made material | V (abstract) | https://arxiv.org/abs/2508.19611 |

### 1a. Quality of generated curriculum: first direct test found

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Smith, McGill et al. (ASEE 2025): Claude 3.5 Sonnet and GPT-4o generated integrated CS and language-arts activities from K-12 standards. Four humans rated each. | 160 activities per model | K-12 standards (CSTA, Common Core) | One prompt style; high-level activity descriptions only; no learner outcomes | V | Abstract and Tables 3 to 6, https://par.nsf.gov/servlets/purl/10643576 |
| Met language-arts standard: Claude 52%, GPT-4o 75%. Met CS standard: Claude 64%, GPT-4o 63%. Met both: GPT-4o 63% (100 of 160), Claude 42% (66 of 160). | as listed | same | same | V | Tables 3 and 4 and text |
| Quality: Claude 25% high, 52% middling, 23% low. GPT-4o 99% low, 0% high, because its "activities" restated the standards. | as listed | same | same | V | Table 6 and text |
| Authors: LLMs "are not (yet) able" to create appropriate activities from standards; output "generally not usable" by teachers without changes. | none | same | same | V | Abstract, Discussion |

I: The numbers that matter for "the machine builds the course" are poor. 37% (GPT-4o) and 58% (Claude) of generated activities missed at least one of the two target standards. Human raters were needed to see it. This agrees with round 2, file 06 (3.5% one-pass success for interactives).

## 2. Adaptive curricula before LLMs: what they proved

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| VanLehn 2011 review: against no tutoring, human tutoring d = 0.79; intelligent tutoring systems d = 0.76, "nearly as effective as human tutoring". The beliefs he tested were d = 0.3, 1.0 and 2.0 (answer-based systems, ITS, human tutors). | 0.79; 0.76 | Mostly STEM, mostly lab and class studies | Kulik and Fletcher note the 0.79 falls to 0.68 without one study (Anania) (R, WebSearch summary). Step-based g = 0.76 against answer-based g = 0.31 is R only. | V (abstract, ERIC via Parallel) | https://eric.ed.gov/?id=EJ946764 |
| Kulik and Fletcher 2016: 50 controlled evaluations; median effect raised test scores 0.66 SD, "from the 50th to the 75th percentile". The size "depended to a great extent" on locally developed against standardized tests. | 50; 0.66 SD | Mixed: school, college, military | Effects smaller on standardized tests (number not read) | V (abstract on opendeved library page) | https://docs.opendeved.net/lib/2N9LMVR5 (DOI 10.3102/0034654315581420) |
| K-12 US ITS meta-analysis (arXiv 2511.04997, 2025): 18 studies, 77 effect sizes, 11 ITS. Pooled g = 0.271. Lower effects in studies with rural schools. Moderators: worked examples, length, condition, outcome type, immediate measurement. | g = 0.271 | US K-12 | Abstract only | V (abstract) | https://arxiv.org/abs/2511.04997 |
| Cognitive Tutor Algebra I at scale (Pane et al. 2014, RAND): 54 high schools and 68 middle schools in five states. Year 1: no significant difference. Year 2: high schools significantly higher, about 0.2 SD (50th to 58th percentile). Middle schools year 2 not significant. | 0.2 SD in year 2 only | US schools, randomised | Summary page, not the paper table | V (IES award summary) | https://ies.ed.gov/use-work/awards/effectiveness-cognitive-tutor-algebra-one-implemented-scale |
| ALEKS (knowledge space theory) meta-analysis, Fang et al. 2019: 15 studies, 24 samples. ALEKS "as good, but not better than" classroom teaching. Larger effects when used for shorter periods. | 15; 24 | secondary and post-secondary | g not on the page | V (abstract) | https://digitalcommons.memphis.edu/facpubs/7254 |
| ALEKS meta-analysis, Sun et al. 2021: 33 studies, 9,238 students, 56 effect sizes. Overall g = 0.05; as a supplement to teaching g = 0.43. | g = 0.05; 0.43 | K-12 and higher education | The page gives CI [-0.01, 0.20] for 0.05, as read | V (abstract) | https://docs.opendeved.net/lib/VRV8U8L2 |
| Math Academy (own pages): knowledge graph of thousands of topics; adaptive diagnostic finds the "knowledge frontier"; quizzes tuned so a student scores about 80%; students pass lessons "93% of the time the first time" and 98% the second time; "4x" efficiency claim computed as about 6,000 XP (1 XP about 1 minute) against an estimated 24,000 minutes of a school AP Calculus BC year. | 93%; 98%; 6,000 against 24,000 | Their users; school program selects students by an aptitude test in grade 5 | Own data, no control group. The 4x is an arithmetic estimate, not a trial. Pasadena students are selected. | V (vendor claim) | https://mathacademy.com/faq ; https://mathacademy.com/how-our-ai-works ; https://www.mathacademy.us/faq |
| Math Academy co-founder blog: in the Pasadena program "most" who took AP Calculus BC in 8th grade passed and most who passed scored 5. | no counts | selected students | Own blog | V (claim) | https://www.justinmath.com/math-academy-success-stories/ |

### 2a. What LLMs changed (I, from the rows above and section 1)

1. Before LLMs, the content was fixed and written by experts. Only the order and the pace adapted (knowledge graph, mastery, spacing). Now the content itself can be generated.
2. The cost of authoring fell. Duolingo: about 1 year for 148 courses against about 12 years for the first 100 (section 1, V).
3. The guarantee of correctness fell with it. Generated activities missed target standards 37% to 58% of the time (section 1a, V). Hand-built ITS content was checked once and reused by many students.
4. The best measured gains of the old systems came from structure: step-level feedback, prerequisite graphs, mastery and spacing. The rows show: Kulik and Fletcher's effect "depended to a great extent" on local against standardized tests (V); Cognitive Tutor at scale gave about 0.2 SD in year 2 only (V); ALEKS gave g = 0.05 as a replacement for teaching and 0.43 as a supplement (V); the pooled US K-12 ITS result is g = 0.27, outcome mix not stated (V). I: effects fall at scale and on standardized measures, and part of the gap against VanLehn (0.76, against no tutoring) and Kulik (0.66, against conventional teaching) comes from the different control conditions. The Khanmigo trial shows the same: the effect follows skills practised, not chats (round 2, file 05, section 4).
5. So "the machine builds the course" is two separate changes: generated content (new, cheap, unverified) and adaptive sequencing (old, measured, modest). Most 2025 products sell the first with the evidence of the second.

## 3. Does personalisation help? Which kind?

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Personalised problem sequencing with LLM signals, Taipei (Bastani et al., 2026): RCT in 10 high schools, 770 students, five-month Python course. All had the same material and the same GenAI chatbot; only the problem order was randomised (adaptive against a fixed expert sequence). Unassisted in-person final exam: +0.15 SD. Mediation: the gain came through more engagement with practice, not harder or more problems. | 770; 0.15 SD | Taiwan high-school students | One course; authors' own system | V (arXiv HTML and author PDF, abstract and conclusion) | https://arxiv.org/html/2608.16907 ; https://hamsabastani.github.io/llmRL_doe.pdf |
| Same paper, review of the field: a 2025 meta-analysis of 51 GenAI studies (Nov 2022 to Feb 2025) had only 13 of 44 learning-performance studies longer than 8 weeks; median arm size about 35 to 37; about 89% of comparisons had fewer than 100 students per arm. Doodle in Belize "reported no significant improvement". | 13 of 44; 35 to 37; 89% | GenAI-in-education literature | Second-hand description of the meta-analysis | R (Bastani et al. footnote 1 and related work) | https://hamsabastani.github.io/llmRL_doe.pdf |
| Walkington 2013 (pre-LLM, hand-written variants): 145 ninth-grade Algebra I students in Cognitive Tutor, randomised. Interest-personalised story problems (sports, music, movies) for one unit gave faster, more accurate solving; largest effect on writing symbolic equations and for struggling students. The gain persisted after the treatment was removed, on normal problems. | 145 | US 9th grade, one suburban school (96% white per ICLS paper) | One unit, one system | V (abstract, PsycNet and ERIC) | https://eric.ed.gov/?id=EJ1054444 |
| Walkington AERA 2012 version: expression-writing 10 points higher overall; 22 points higher for students identified as struggling. | 10%; 22% | same | conference paper | V | https://www.smu.edu/-/media/Site/Simmons/Research/RME/docs/CW/Walkington_Personalization-AERA_2012.pdf |
| GPT-4 context personalisation, German primary schools (Tasdelen and Bodemer, IJAIED 2025): 2 x 2 design, N = 114, 60 minutes. Personalised tasks: higher intrinsic motivation (eta-squared .37) and more correct post-test tasks (M 2.98 against 1.53). Personalised material: performance effect not significant (p = .053). 84% of standard-condition children preferred personalised tasks. | 114; 2.98 vs 1.53 | Grade 4 | One 60-minute session; task-type effect may reflect the post-test form | V | https://link.springer.com/article/10.1007/s40593-025-00491-9 |
| Generative vocabulary personalisation (CHI 2024): n = 272 online, random assignment. No difference in learning performance; motivation higher. | 272 | adult online participants | one session | V (abstract) | https://dl.acm.org/doi/10.1145/3613904.3642393 |
| PAGE (2025): LLM rewrites course material for a student's major and interests. Learner study: 40 university students, 20 per arm, one session of about 45 minutes; immediate test only. Expert blind ranking of five content sources: "Instructional Accuracy" PAGE 77.8 against human-written 55.5; without retrieval 53.7. | 40; 77.8 vs 55.5 | university students | Abstract says "semester-long" but Limitations say one session (WebFetch summary of the HTML). Scores are rank values, not error counts. | V (via WebFetch summary of full HTML; I did not see the figures myself) | https://arxiv.org/html/2509.15068v1 |
| Learning styles "meshing" (Pashler et al. 2008): very few studies used a method able to test it; several that did "flatly contradict" it; "no adequate evidence base" for use in practice. | none | review | | V (abstract, PubMed) | https://pubmed.ncbi.nlm.nih.gov/26162104/ |

### 3a. What this says (I)

1. Personalisation of the **order of practice** has a large, long, real trial with an unassisted exam: +0.15 SD (Taipei). This is the old ITS idea, now with richer signals.
2. Personalisation of the **context or surface** (interests, major) reliably raises motivation. Learning gains are mixed: positive in Walkington (one unit, with transfer) and in one 60-minute German study; null in the CHI 2024 vocabulary study.
3. Personalisation by **preferred format** ("visual learner") has no adequate support (Pashler). Many "make me a course in my style" products sell this kind (I: not verified product by product).
4. No study I found tests a **whole generated course** against a fixed course with a delayed test. See section 5.

## 4. More products, read from their own pages (round 2 open list, and new ones)

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| NotebookLM (Sep 2025): flashcards and quizzes made from the user's own documents, "grounded entirely in your sources"; difficulty setting; "explain" button with citations; "Learning Guide" chat style with "probing, open-ended questions". | none | students and workers | No outcome data | V | https://blog.google/technology/google-labs/notebooklm-student-features/ |
| Gemini Notebook (Oct 2026): "Interactive Learning Overviews" walk the learner step by step through their own notes, weaving summaries, slides, quizzes and flashcards; 60-second Short Video Overviews; short-answer, multi-select and fill-in quiz formats; feedback on where to focus. | none | students | No outcome data. I did not check how Gemini Notebook relates to NotebookLM. | V | https://blog.google/innovation-and-ai/products/gemini-notebook/three-tips-study-gemini-notebook |
| Oboe (Dec 2025): $16M Series A led by Andreessen Horowitz. "Over two-thirds" of prompts are goal-oriented; Oboe works "backwards" from the goal to a path of chapters; quizzes and flashcards embedded at points; unlimited free course creation. | two-thirds; $16M | Oboe users | Vendor analytics | V | https://www.oboe.com/news |
| Oboe (May 2026) quotes a user: the upfront course "felt like a reading list vs. learning with a tutor"; Oboe says "a great lesson plan is necessary, but it isn't sufficient" and added interactive features. | none | one user quoted by vendor | Anecdote | V | https://oboe.com/blog/v4 |
| Keet (YC S24, Launch HN 11 Aug 2026): a topic becomes a roadmap of short lessons; each lesson has a short explainer video (rendered with code, Remotion and Manim) and games (multiple choice, swipe, order, connections). No publishing or audience layer: the course is for one person. Keet cautions that generated material can be inaccurate. | none | iOS beta users | Secondary news; I did not read Keet's own site | R (contentedge.com, kompozy.io, moneymakers.com) | https://www.contentedge.com/blog/keet-video-courses-on-anything |
| Gauth (ByteDance) "AI Course": student picks topic, level and interest; AI makes visual lessons with narration, video, quizzes and a tutor; app has over 100 million downloads. | 100M downloads | students | Forbes summary only | R (Forbes summary in search) | https://www.forbes.com/sites/ianshepherd/2026/08/31/gauth-uses-ai-to-let-every-student-create-a-personalized-course |
| Brilliant: hand-built Learning Paths (fixed topic order, skill checks, unit checks that mix earlier material). Tutor "Koji" checks what the learner knows and "builds a learning plan around your current level"; can highlight, sketch or annotate the interactive; Brilliant says Koji is "exceedingly unlikely to make a math mistake" because it is tied to coded interactives. | none | Brilliant users | Vendor claim on accuracy; no data | V | https://brilliant.org/help/features/what-are-learning-paths/ ; https://brilliant.org/help/features/how-does-koji-work |
| Khanmigo with Gemini (Aug 2026): generates interactive diagrams; if a student drags a vertex, it adjusts the lesson. Teachers "edit and review AI-generated practice questions before students see them". Khan sees "early signs" of better engagement and answers after a diagram. | none | US classrooms | No numbers | V (blog text; part is a Google AI summary on the page) | https://blog.google/products-and-platforms/products/education/khan-academy-back-to-school |
| Khanmigo Teacher Tools: more than 20 activities; lesson plans (4-Part, 5E, UDL templates), rubrics, exit tickets, question sets; free in Canvas for US educators. | 20+ | US teachers | Teacher quotes only | V | https://blog.khanacademy.org/ai-teaching-assistant-khanmigo-now-available-in-canvas-trusted-ai-to-streamline-prep-right-inside-your-lms/ |
| edX and Georgia Tech, "Foundations of Generative AI" (Oct 2025): professor wrote 10 modules; a HeyGen avatar of him presents; AI makes quizzes and visuals; GradyAI grades essays; Xpert answers questions. | 3 weeks; 10 modules | open course | No outcome data | V | https://press.edx.org/can-ai-teach-ai-georgia-tech-and-edx-are-testing-the-theory |
| edX Xpert Learning Assistant: OpenAI-based; uses course text; "Socratic method where applicable"; aims at "improved course completion rates". | none | edX learners | No completion number given | V | https://help.partners.edx.org/partner/s/article/Xpert-Learning-Assistant |
| 360Learning app (Aug 2026): "ask the AI Companion what to learn next and get a personalized course or path recommendation". | 500K+ downloads | corporate learners | Store page | V | https://play.google.com/store/apps/details?hl=en_US&id=com.m360.android |

### 4a. Patterns across products (I)

1. Three kinds of "machine-built course" exist. (a) Generate from the learner's own sources (NotebookLM, Gemini Notebook, corporate document-to-course tools). (b) Generate from a bare prompt (Oboe, Keet, Gauth). (c) Hand-built, verified content with an AI that picks the path and tutors inside it (Brilliant, Math Academy, Khanmigo).
2. Type (c) makes the strongest correctness claims and is the only type with trial evidence (Khanmigo, ITS history). Type (b) has no outcome data I found.
3. Teachers stay as reviewers in classroom tools ("review before students see them"). Consumer prompt-to-course apps have no reviewer between the model and the learner.
4. Oboe's own user feedback names the core risk: a generated syllabus is a reading list. The value is in the back-and-forth and the check before moving on.

## 5. Evidence on generated courses: correct, coherent, finished, learned?

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Campus AI (2026): LLM extracts knowledge components (KCs) from the student's own uploads and makes exercises. 366,127 practice opportunities, 51,437 KCs, 7,161 students after filtering (1.8M raw). Median 7.22 practice opportunities to 80% mastery, against 6.54 for expert-designed content in earlier work. Learning rates were as regular as in expert systems. | 7.22 vs 6.54 | Self-selected mobile test-prep users | Within-platform mastery only; "long-term retention and transfer ... were not evaluated"; "significant dropout"; most KCs practised by one student; vendor authors | V | Abstract, sections 3 and 8, https://arxiv.org/html/2604.03246v1 |
| Same: four college instructors rated generated KCs: 88% clear, 77% relevant to the learning objective, 87% right difficulty. So 23% were rated "not important". An LLM-judge panel rejects about 36% of generated exercises in production. | 88%; 77%; 23%; 36% | 361 KCs rated | | V | section 3.1, 3.2 |
| MAIC (Tsinghua "Massive AI-empowered Course", LLM multi-agent class: AI teacher, AI TA, AI classmates): in the course "Towards AGI", 76 of 186 students dropped out (40.9%); 34 never finished chapter 0. Completion went with more and longer interactions; self-reported motivation and persistence did not predict it. | 40.9% | University students, China, one course | One course. The email-recall result is 8 recalled students, no control group. | V | Table 1 and section 5.2, https://arxiv.org/html/2508.17310v1 |
| AI-generated against human-made teaching videos (Netland et al., Computers and Education 2025): 447 participants, 1,788 video treatments. Learners preferred human videos (small, significant), but exam results were similar. | 447 | Online adult participants, management topics | Immediate test only | V (abstract) | https://www.sciencedirect.com/science/article/pii/S0360131524001787 |
| PAIGE (personalised AI-generated podcasts against generic AI podcasts against the textbook), three OpenStax chapters: test means Philosophy 7.30 personalised vs 5.85 generic vs 5.95 textbook; Psychology 5.70 vs 4.75 vs 4.80; Government 6.70 vs 6.10 vs 7.15 (textbook best). Subject x condition interaction significant. | as listed | US college-age participants (per cell about 20, inferred from df 171) | Immediate test | V (table in search excerpt of full HTML) | https://arxiv.org/html/2409.04645v2 |
| Duolingo course process (as described by Parker 2023, cited in a 2026 case study): experts write prompts and rules, an LLM generates exercises, a human "learning designer" checks fit to language and culture. | none | | Description, not data | R (arXiv 2603.18873) | https://arxiv.org/html/2603.18873 |
| Instructor-designed against AI-generated course structure, "Intelligent Systems" (Bulgakova et al., 2026, Ukraine): 100 bachelor students, random assignment to two parallel formats. Academic performance: no significant difference (p = 0.1558). Perceived cognitive load higher with the AI structure (M 3.5 against 2.6, p = 0.0044). AI version had more practical and interactive activities; instructor version felt "clearer and more predictable". Authors: AI structure as a complement, not a replacement. | 100; 3.5 vs 2.6 | Ukrainian university students | No delayed test mentioned; self-report load | V (repository abstract page via WebFetch summary) | https://lib.iitta.gov.ua/id/eprint/750232/ |
| Completion of prompt-made consumer courses (Oboe, Keet, Gauth): no data found. | none | | Searched Parallel: "completion rate AI-generated courses", "LLM generated course versus expert course randomized", "personalized AI-generated curriculum dropout" | not found | |
| A whole generated course against a fixed expert course, randomised, with a delayed (14 day or later) test: none found. | none | | same searches, plus section 3 | not found | |

### 5a. What this says (I)

1. Generated **practice items** with near-random sequencing reached 80% mastery in a similar number of opportunities to a figure from earlier expert-content work (Campus AI; not a matched comparison; the sequencer "does not meaningfully rely on student performance"). Generated **teaching media** (videos, podcasts) give similar immediate test scores to human-made media.
2. Generated **curriculum design** (choosing what matters, meeting standards) is the weak part: 23% of generated KCs rated not important; 37% to 58% of activities missed a standard (section 1a).
3. An AI-run course does not solve dropout. 41% left one LLM-agent course; completion followed interaction, not traits.
4. The one course-level randomised comparison found (Bulgakova et al., 100 students) shows equal performance and higher cognitive load for the AI structure, with no delayed test. The gap: no test of a prompt-made course against a fixed course on a delayed transfer test.

## 6. Who sets the goal, the order and the standard? What is lost? Critics

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| "Judging the Judges" (2026): GPT-4o, Claude and Gemini rated 12 validated K-12 science units on the 9-item EQuIP rubric (648 outputs). Two experts agreed with the LLM score 69.6% of the time, with the rationale 86.1%, with the suggestion 82.5%. By model, score agreement: Gemini 87.1%, GPT 84.3%, Claude 37.0%. The two human experts themselves agreed only moderately (kappa about 0.29 in physical science). | 69.6%; 86.1%; 37.0% to 87.1%; kappa 0.29 | Science-education experts | 12 units, 2 raters | V | Tables 4 and 5, section 5.1, https://arxiv.org/html/2602.13243v1 |
| Same authors: disagreement reflects "deeply held beliefs" about what counts as good instruction; they argue for systems that show several justifications, not one score. | none | | opinion from data | V | section 5.1 and 6 |
| RAND "Informing Progress" (2017), 32 schools with MAP tests (40 in the implementation study), schoolwide personalised learning: about 3 percentile points in mathematics (significant); reading similar trend, not significant. None of the schools looked "as radically different from traditional schools as theory might predict". | 3 percentile points | US K-12, mostly new secondary schools | Not randomised | V | https://www.rand.org/pubs/research_reports/RR2042.html |
| RAND brief: the earlier 2015 study (experienced, mostly elementary, early charter networks) found larger gains; the 2017 sample was newer and secondary; effects may grow after a year of experience. "The field lacks evidence on which practices are most effective." | none | | | V | https://www.rand.org/pubs/research_briefs/RB9994.html |
| School-level effects in RAND 2017 ranged from +0.35 to -0.44 in math and +0.63 to -0.51 in reading. Teachers reported tension between student choice and the need to meet standards, and found group tasks hard "because students were in different places". | +0.35 to -0.44 | same | Secondary summary of the report | R (NGLC blog summarising RAND RR2042, p. 35) | https://www.nextgenlearning.org/successes/personalized-learning-is-again-promising-a-snapshot-of-practice-student-achievement |
| RAND's Pane called the findings a "cautionary tale" about a trend whose popularity outpaces its evidence. | none | | press | V (EdWeek) | https://www.edweek.org/leadership/personalized-learning-a-cautionary-tale/2017/07 |
| Reich, *Failure to Disrupt*: MOOCs, autograders and intelligent tutors gave a "sobering report card"; learning technology does little against inequality. | none | | Book blurb only | V (publisher page) | https://www.hup.harvard.edu/books/9780674278684 |
| Doodle personalised learning platform in Belize: no significant improvement in math scores. | none | Belize | Reported inside Bastani et al.; primary not read | R | https://hamsabastani.github.io/llmRL_doe.pdf |
| Duolingo AI courses: some users say content is inaccurate and lower quality. | none | | Social media, as reported | V (that TechCrunch reports it) | section 1 |

### 6a. What a "course" becomes, and what is lost (I, built on the rows above)

A course used to bundle six things. Generation unbundles them. Each line says which part the machine now does and the evidence.

1. **Content** (explanations, examples, media): the machine does this cheaply and close to human quality for immediate tests (videos, podcasts, section 5). Correctness is not guaranteed without retrieval from a source or a human check (PAGE accuracy fell from 77.8 to 53.7 without retrieval, section 3).
2. **Practice and sequencing**: the machine does this well when it sits on a model of the domain (Taipei +0.15 SD; Campus AI curves; ITS history, sections 2, 3, 5).
3. **The goal and what matters** ("what is worth knowing"): weak. 23% of generated KCs not important; 37% to 58% of activities missed a standard (sections 1a, 5). Experts also disagree with each other on quality (agreement "only moderate"; kappa about 0.29 in physical science). The standard is a judgement, not a fact the model can look up.
4. **The shared syllabus**: lost by design. Keet has "no publishing, no export, no audience features" (R). In RAND's schools, teachers found group work hard because students were at different points. A course of one cannot be discussed with a classmate on the same page.
5. **Community and pacing by others**: lost. 41% dropped out of an AI-run course (MAIC); completion followed interaction, not traits. Prompt-made courses report no completion data.
6. **The credential**: not addressed by any generator I read. Coursera and edX keep the credential with the institution; generated consumer courses give none (I, from absence on the pages read).

Who sets the order and the standard now: in consumer prompt-to-course apps, the learner sets the goal and the model sets the order and the standard, with no reviewer. In classroom tools, the teacher reviews before students see the items (Khanmigo with Gemini, section 4). In corporate tools, the subject expert uploads the source and the platform builds the course (Bersin, section 1).

## 7. Synthesis for the lead (I unless marked)

1. The machine-built course is two things. Generated content is new and cheap; adaptive sequencing is old and measured. The trial evidence (ITS, Khanmigo, Taipei) supports the second. Products mostly sell the first.
2. Adaptive systems shrink at scale and on standardized tests: Cognitive Tutor about 0.2 SD in year 2 only; ALEKS g = 0.05 as a replacement, 0.43 as a supplement (section 2, V). Part of the gap against the 0.66 to 0.79 reviews is a different control condition (I).
3. The weakest step for the machine is choosing what matters and meeting a standard (section 1a, 5, V). Experts also disagree on quality (section 6, V). So "who sets the standard" is the open design question, not "can the machine write a lesson".
4. Personalising the surface (interests) raises motivation reliably and learning sometimes. Personalising by format preference has no support. Personalising the order of practice has the best field result (section 3, V).
5. A course of one loses the shared page, peers and the credential. The best dropout signal in an AI-run course was how much the learner interacted (section 5, V).

### Candidate shifts (I)

1. **Verified core, generated surface.** Experts or a verified source fix what matters and the order; the machine generates the context, media and examples for each person. Basis: surface personalisation helps motivation (section 3); generated curriculum design is weak (1a, 5); personalised sequencing on a domain model has the best field result (Taipei).
2. **A contestable standard.** The definition of "done" is visible, with several justifications (models, experts), and the learner or a community can dispute it. Basis: "Judging the Judges" (section 6).
3. **A shared generated core.** Many learners use one generated base, so a course of one still has a shared page, peers and a pace. Basis: losses in 6a; MAIC dropout; Duolingo shared base course (R).

### White space (result of search, not proof of absence)

- A randomised test of a whole prompt-made course against a fixed course with a delayed (14 day or later) transfer test.
- Completion and retention data for any consumer prompt-to-course app.
- A generated course where the learner, a teacher or a community can see and contest the standard (what "done" means), with multiple model or expert justifications shown, as "Judging the Judges" recommends. Not found as a product.
- A generated course for one person that still has a shared page: many people on the same generated core, with personal surfaces (I: Duolingo's "shared content" base course is the closest, R).
- Generated courses for non-STEM kinds of skill (perception, motor, craft) with outcome data: none found in this thread.

## Tool log

| Tool | Failure | Time | Action |
|---|---|---|---|
| Parallel web_search | 429 free-tier rate limit, first call | start of session | Changed to Exa |
| Exa search | HTTP 429 free MCP rate limit, first call | start of session | Changed to WebSearch |
| WebFetch investors.duolingo.com | 403 | start | Used TechCrunch |
| WebFetch par.nsf.gov PDF | returned binary PDF | start | Extracted with pdftotext locally |
| WebFetch eric.ed.gov | ECONNRESET | about call 12 | Retried Parallel (worked again) and read ERIC through Parallel fetch |
| WebFetch tandfonline.com, journals.sagepub.com | 403 | about calls 12 to 15 | Used ERIC and opendeved library abstracts |
| WebFetch link.springer.com (two papers) | redirect to login | about call 15 | Used opendeved abstract; Parallel fetch worked for the open-access Springer paper |
| Exa search (retry 1) | HTTP 429 | after about 12 more calls | Continued with Parallel |
| Parallel web_fetch apps.dtic.mil | 403 | mid session | Used opendeved abstract for Kulik and Fletcher |
| Exa search (retry 2) | HTTP 429 | end of session | Used WebSearch. Exa returned no result in this whole session. |

Call counts (approximate): Parallel web_search 6 (1 failed), Parallel web_fetch 9 (1 failed URL); Exa 3 (3 failed); WebSearch 9; WebFetch 15 (6 failed or partial); local pdftotext 1.

## Still open

- Kulik and Fletcher: effect size on standardized tests (number not read).
- Fang et al. 2019: pooled g not read.
- VanLehn step-based 0.76 against answer-based 0.31: R only.
- Duolingo investor release (403): CEFR level and "shared content" method are R.
- Keet and Gauth: own pages not read.
- PAGE learner-study outcome figures: read only through a WebFetch summary.
- Coursera Program Builder "minutes" claim: page not read.
- Math Academy: no controlled study found; the Pasadena AP numbers have no counts.
- Corporate L&D: no outcome or completion data for AI-built training found.
- Children and older adults with generated courses: not searched in this thread (thread 4).

## Claim counts

- V rows: about 46. R rows or R parts: about 11. Not found: 2 (completion data; whole-course RCT with delayed test).

