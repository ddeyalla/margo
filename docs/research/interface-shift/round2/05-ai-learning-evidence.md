# 05 AI and learning evidence, 2023 to 2026 (round 2)

Date: 2026-12-01. Labels: V = read in source, R = reported by a secondary source, I = inferred. Notes are written by topic, and updated as work continues.

## 1. Bastani et al., PNAS 2025 (GPT-4 in high school math)

Source read: https://www.pnas.org/doi/10.1073/pnas.2422633122 (full text via Parallel fetch).

| Claim | Number | Population | Limit | Label | Place |
|---|---|---|---|---|---|
| Design: RCT by classroom, three arms (control with books/notes; GPT Base; GPT Tutor). Four 90-minute sessions. Each session: teacher review, assisted practice, then a closed-book exam | about 50 classes, "nearly 1,000" students, grades 9 to 11, Turkey, Fall 2023 | One large high school | Honors classes excluded. Exam is in the SAME session as practice (delay: minutes, not days). Each exam item matches a practice item | V | Experimental Design |
| Practice score gain with AI | GPT Base +0.137 (out of 1), GPT Tutor +0.361; control mean 0.284; = +48% and +127% | same | Tutor had the teacher's answer in its prompt | V | Table 1, Main Results |
| Exam score, AI removed | GPT Base -0.054 (SE 0.022) vs control mean 0.321 = -17%; GPT Tutor -0.004 (SE 0.013), not different from control | same | Tutor arm did NOT beat control on exam. Observations 2,848 student-sessions | V | Table 1 |
| Students did not notice | GPT Base students did not perceive they learned less | same | Self-report | V | Student Perception section |
| Mechanism: crutch | First interaction across all problems in session 1: 67% (Base) asked for the answer or repeated the question vs 37% (Tutor) | same | Descriptive | V | Student Engagement section |
| GPT Base wrong answers | tested on 57 practice problems, 10 queries each ("What is the answer?"); errors logical and arithmetic | n/a | Exact error rate not read from figure | V (method) | Mechanism section |
| Funding | Wharton AI and Analytics Initiative, Fishman-Davidson Center, Wharton Global Initiatives. School partner TED Ankara Koleji | n/a | Authors built the tutors. No commercial vendor listed | V | Acknowledgments |
| Gap reduction | AI reduced grade dispersion (HHI) in practice; no effect on exam | same | | V | Grade Dispersion |

I: the "guardrail" arm is a hint-first tutor. It did not beat control on the exam. So the best case in this study is "no harm", not "gain".

## 2. Shen and Tamkin, arXiv 2601.20245 (how AI impacts skill formation)

Sources read: https://arxiv.org/html/2601.20245 (v3, 23 Nov 2026, Parallel full-page excerpts), Anthropic summary https://www.anthropic.com/research/AI-assistance-coding-skills (search excerpt), edtechdev summary (secondary).

| Claim | Number | Population | Limit | Label | Place |
|---|---|---|---|---|---|
| Design: preregistered RCT; learn async Python library Trio in two tasks, AI chat assistant (GPT-4o per secondary source) vs none; then quiz with no AI | 52 completed (26 + 26); about 58.5 min total average | Crowd workers, over 1 yr Python, paid flat 150 USD | Quiz same hour as task (no delay). Control kept web search. Authors are at Anthropic (Fellows Program) | V | Sec 4.3, 5.2.1 |
| Quiz: 14 questions, 27 points: conceptual, code reading, debugging. No code-writing items | 27 points | same | Author-designed quiz | V | Sec 4.2 |
| Result | Mean difference 4.15 points; "15.4% or 2 grade points" in v3 (earlier version and Anthropic post say 17%); Cohen d = 0.738, p = 0.01 | same | Number differs across versions. Use 15.4% (v3) | V | Sec 5.2.2; abstract of earlier version says 17% |
| Speed | No significant speedup | same | 4 of 26 control did not finish task 2 in 35 min; all AI finished | V | Sec 5.2.2; Anthropic post p=0.391 (R from search excerpt) |
| Errors | Median errors: AI 1, control 3 | same | | V | Table 4 |
| Six patterns, mean quiz score and time: Generation-then-comprehension 86%, 24 min (n=2); Conceptual inquiry 65%, 22 min (n=7); Hybrid code-explanation 68%, 24 min (n=3); AI delegation 39%, 19.5 min (n=4); Progressive reliance 35%, 22 min (n=4); Iterative AI debugging 24%, 31 min (n=4) | as listed | Sub-groups of 2 to 7 people | Pattern n's sum to 24 (4+4+4+2+3+7) of 25 annotated AI participants; cluster means are unstable | V (scores from Fig 1; n from Sec 6) | Fig 1, Sec 6 |
| Paste vs retype | Pasting n=9 fastest; retyping n=9, mix n=4 | same | No notable quiz difference reported (R, omnipedia secondary) | V (n) / R | Sec 6.1 |
| Participant feedback | Control group felt more positive about the experience | same | | V | Sec 6.4 |

I: "Generation-then-comprehension" (AI writes, then the person asks about it) scored highest, n=2. This is a hint that the high-scoring part is the person's own effortful reading and questioning, not who wrote the first draft. Too small to rely on.

Tool note: Exa fetch returned only the first ~3,000 characters of both pages. Parallel fetch gave full text.

## 3. Kestin et al., Scientific Reports 2025 (Harvard physics AI tutor)

Source read: https://www.nature.com/articles/s41598-025-97652-6 (Parallel fetch, full text).

| Claim | Number | Population | Limit | Label | Place |
|---|---|---|---|---|---|
| Design: crossover RCT. Two consecutive weeks; each group gets one lesson as AI tutor at home and one as in-class active learning | N = 194 Harvard undergraduates, one physics course | Single course, first-time content | Test is right after the lesson (no delay). Tutor prompts contained step-by-step answers written by instructors | V | Introduction, Results |
| Post-test | Median post-score AI 4.5 (N=142 tests) vs active class 3.5 (N=174); pre-test median 2.75 (N=316). Rank-sum z = -5.6, p < 10^-8 | same | Ceiling effect in post-test | V | Learning gains: post-test scores |
| Effect size | Regression 0.63 SD; quantile estimate 0.73 to 1.3 SD | same | Authors say regression underestimates because of ceiling | V | Linear regression section |
| Time | Median 49 min with tutor vs about 60 min assumed in class; 70% under 60 min | same | In-class time is assumed, not measured | V | Time on task |
| Perception | 83% said tutor explanations were as good as or better than instructors | same | Self-report | V | Discussion |
| Authors' own limit | Works for "understanding, applying, analyzing" level, first exposure. Not tested for complex synthesis | same | | V | Context, limitations |
| Who built it | Authors are Harvard physics faculty and built the tutor (affiliations listed). Funding statement not read | n/a | Funding not verified | V (affiliation) | Author info |

Round 1 check later. I: design equals "teacher-built tutor with stored solutions", the same ingredient as the Bastani GPT Tutor.

## 4. Oreopoulos and Low 2026 (Khanmigo, two-year cluster RCT) and the proactive pop-up version

Sources read: NBER w35620 abstract and Table 9 (search excerpt of PDF), https://www.nber.org/papers/w35620 ; EdWorkingPaper 26-1551 abstract; Hechinger, Chalkbeat, Khan Academy blog (secondary). Proactive version: NBER w35621 / EdWorkingPaper 26-1552 abstract, plus the Oreopoulos slides https://pages.aueb.gr/conferences/Crete2026/slides/Oreopoulos.pdf (titled "Can a Proactive AI Tutor Improve Learning in Real Classroom Math Practice?").

| Claim | Number | Population | Limit | Label | Place |
|---|---|---|---|---|---|
| Khanmigo: two-year cluster RCT, coach not give answers, in daily remedial math block | 18 Tennessee middle schools; 1.3 national percentile ranks per term = 0.06 to 0.08 SD per school year; implied full year of active participation 0.14 SD | Below-grade-level students; grades randomised within school | Gain resembles Khan Academy practice without AI. Cannot isolate tutor alone (authors: assignment moved every input) | V (abstract) | NBER w35620 abstract |
| Use of the tutor | 96% tried it once; median student messaged it on about one third of practice days and in 17% of exercise sessions with a mistake. Most messages were bare answers or clicks on suggested prompts | same | | V | abstract |
| What carries the effect | Skills proficient per week: 0.015 SD (SE 0.002); chats per week about zero once skills are controlled (-0.001, SE 0.003) | Treated arm, 3,513 student-terms, 28 clusters | Descriptive, not causal (authors say so) | V | Table 9, section 5.1 |
| Message mix: bare answer 39.4%, suggested-prompt click 24.2%, low effort 12.6%; 14.5% had math question or reasoning | percentages | 2nd-year users | From a secondary summary (winssolutions) of the paper | R | winssolutions.org summary |
| Hechinger quote: when the tutor refused the answer and asked questions, students largely stopped using it | n/a | n/a | Journalist reading | R | Hechinger Report, 21 Sep 2026 |
| Funding/builder | Authors from Toronto and Charles River Associates. Khan Academy says it did not design or run the study | n/a | | V (Khan blog) / not verified funding | Khan Academy blog 24 Aug 2026 |
| Proactive tutor (NUMI): individual randomisation at login: AI vs no AI, mastery vs not, topic A vs B. About 50-min session in late March 2026; delayed test about one week later | more than 6,000 students (6,997 in analysis sample, 6,327 took the delayed test per ETIH, R); 20 schools | Grades 6 to 8, Hamilton County | Delayed test has 1 question per exercise (4 total): very noisy | V (abstract, slides) | w35621 |
| Chalkbeat: the chatbot "popped up without student prompting"; answers required to continue | n/a | n/a | Secondary description of design | R | Chalkbeat 25 Aug 2026 |
| After a mistake, AI raised next-attempt correct by 0.086 (SE 0.012) vs no-AI mean 0.317; cut attempts by 0.956; added 2.878 minutes | as stated | same | Mistake-event level | V | Oreopoulos slides, "Next attempt" table |
| Delayed test, practiced Exercise 1: no-AI 0.371, AI 0.402, difference 0.031 (SE 0.017, p = 0.072); unpracticed 0.339 vs 0.341 (p = 0.868) | as stated | same | Not significant at 0.05. Authors call it "noisy and not large" | V | slides, delayed-test table |
| Mastery gate alone: +28.7 percentage points on three-in-a-row, no delayed gain by itself | 28.7 pp | same | Mastery x AI coefficient 0.085 on practiced, "marginally significant" | V (abstract) / R (28.7 from ETIH and winssolutions) | w35621 abstract |
| Take-up when AI is forced into the flow | proactive version gets used; chat-icon version used in 17% of mistake sessions | different studies, different platforms | Not a within-study comparison. I: the two studies are not a clean test of "proactive beats opt-in" | I | compare w35620 and w35621 |

I: This is the closest evidence to "the system acts at the moment of error". It improves recovery after a mistake. It shows only a weak, imprecise delayed effect at one week.

## 5. University of Maryland RCT (GPT-4o study assistant) and the Edictai digest

Sources read: https://docs.iza.org/dp18989.pdf (abstract, search excerpt); EdWorkingPaper 26-1598 (UMD); UMD news page; Inside Higher Ed; OneEdTech critique.

| Claim | Number | Population | Limit | Label | Place |
|---|---|---|---|---|---|
| Course-integrated GPT-4o tutor, instructors randomised | 2,379 undergraduates, 30 instructors; final grade -0.37 SD and LMS participation -0.90 SD in same-course sections (0.27 to 0.37 SD range in text) | One large US public university, Fall 2025 | Only about 15% (13% in same-course sample) of offered students used it. Effect cannot be put on tool use. Most instructors kept direct-instruction mode | V (abstract) / R (15%, 13%, from UMD news and OneEdTech) | ai26-1598 abstract |
| Use pattern | about 74% of requests were information, explanations or solutions; about 11% practice; under 1% asked for feedback on own attempt | users | from a news summary of the paper | R | EdTech Innovation Hub, 2 Oct 2026 |
| Critique | Treatment effect on a 15% user base cannot be a tool effect; may reflect signalling, other AI use, instructor change | n/a | Authors suggest same | R | OneEdTech (Phil Hill), 7 Oct 2026 |

Edictai (https://edictai.org/articles/ai-tutoring-randomized-trials) lists ten randomised studies (R, secondary): Harvard physics; Rori in Ghana (effect size 0.36); Copilot after-school Nigeria (+0.31 SD, +0.21 SD on term exam); Tutor CoPilot (+4 pp mastery); Turkey GPT-4; Khanmigo; NUMI; UMD; CSU Northridge chatbot (no academic effect); ChatGPT hints for adult online learners (equal to human hints). Seven of ten are working papers. Numbers there are R until I read each source.

## 6. Google LearnLM and Eedi expanded RCT (UK, 2026)

Source read in full via local pdftotext: https://services.google.com/fh/files/misc/learnlm_oct26.pdf (Google LearnLM Team and Eedi tech report, "(c) 2026 Google"). Trial run with Gemini; ethics approval by Google DeepMind committee. Authors are the product team: this is developer-run (V: footer and ethics statement).

| Claim | Number | Population | Limit | Label | Place |
|---|---|---|---|---|---|
| Design: pre-registered RCT, 4 arms: standard Eedi remediation (videos, hints); expert human chat tutor; AI tutor with question context; AI tutor with personalised history. Triggered after a wrong diagnostic answer. 10 weeks, 30 to 50 min per week | N = 1,179 students, Years 8 to 10, 10 state schools, England | Remote tutor/AI chat; human tutors reviewed every Gemini draft | Tutors approved 94.7% of 94,385 drafts unchanged; errors under 3 in 1,000 | V | Abstract, section 2 |
| Mistake correction (next question) | Expert 57.7%, AI-question 56.9%, AI-personal 56.5%, standard 43.4% | same | Within-platform measure | V | Section 3.2 |
| Near transfer (next unit's first question) | standard 50.5%; expert 59.1%; AI-question 58.4%; AI-personal 58.3% | same | | V | Section 3.2 |
| Mid-trial 8-question quiz on 4 weeks of content | standard 59.6%; expert 61.8%; AI-question 62.1%; AI-personal 63.5%; credibility of advantage: 97.1% (AI-personal), 87.8% (AI-question), 81.3% (expert) | same | Small gains, wide intervals | V | Section 3.2 |
| Returning question after more than 7 days (exploratory) | standard 47.6%; expert 58.9%; AI-question 59.9%; AI-personal 59.0% | same | Exploratory, not preregistered. This is a delayed test of 7+ days, inside the platform | V | Section 3.2 |
| External standardised test (Renaissance Star Maths), baseline to endline | AI-question -0.01 SD [-0.15, +0.14]; AI-personal +0.02 SD [-0.12, +0.16]; expert tutor -0.09 SD [-0.25, +0.07], all vs standard remediation | same | No broad-test gain. Authors suggest slower coverage and boys' results. The "girls benefit" finding is exploratory | V | Section 3.3 |
| Boys vs girls on Star Maths under standard remediation | boys +0.31 SD ahead [+0.08, +0.54]; gap shrinks under tutoring | same | Exploratory | V | Section 3.3 |

I: In-platform and 7-day gains (a fraction of 8 to 12 points) did not show on a standard test after 10 weeks. This is a transfer failure at the scale of a curriculum. It also happened with expert human tutors, so it is not an AI-only effect.

## 7. Barcaui 2025 (ChatGPT and 45-day retention)

Source read (full text via pdftotext): https://www.csueastbay.edu/writing/files/docs/chat-gpt-as-cognitive-crutch.pdf ; DOI 10.1016/j.ssaho.2025.102287 (Social Sciences and Humanities Open). Single author, UFRJ, Brazil.

| Claim | Number | Population | Limit | Label | Place |
|---|---|---|---|---|---|
| Design: randomised 60 + 60; AI group used ChatGPT as study aid, control used non-AI methods; surprise test 45 days later | 120 randomised, convenience sample, business undergraduates, Oct 2024 to Jan 2025 | Brazil, one university | 85 of 120 took the retention test (70.8%): 43 AI, 42 control. Study habits not measured; time and AI prior experience self-reported | V | Methods, Table 2, Appendix |
| Retention score (10-point scale) | Control 6.85 (SD 1.7), AI 5.75 (SD 1.5); t(83) = -3.19, p = .002; Cohen d = 0.68, 95% CI [0.24, 1.12]; abstract gives 68.5% vs 57.5% | same | Wide CI. Complete-case analysis | V | Table 2, abstract |
| Time on task | Control 5.8 h (SD 1.2), AI 3.2 h (SD 1.0), p < .001 | same | Self-report per author notes | V | Table 4 |
| Prior AI experience | r = 0.18, p = .10, not related to retention | same | | V | Section 9 |
| Authors' mechanism | less cognitive effort (author's interpretation, not tested) | n/a | The paper says it did not measure study strategies | V | Discussion |

I: This is the study with the longest delay (45 days) among the AI trials I have read so far. It has a small, convenience sample and 29% attrition. It is a single-author paper.

## 8. Contractor and Reyes 2026 (IZA DP 18792; off-the-shelf AI, one-week test)

Source read: https://germanr.com/papers/md/cr_ai_learning.md (author's page, full text); https://www.iza.org/publications/dp/18792. Pre-registered (AEA RCT Registry cited).

| Claim | Number | Population | Limit | Label | Place |
|---|---|---|---|---|---|
| Design: proctored, in-person RCT. Session 1: 35 min to learn an unfamiliar technical topic, write an essay, take a test, with AI allowed or forbidden. Session 2 about one week later: unaided test and essay | 211 undergraduates | One lab setting | Short topic; students have a fixed time | V | Introduction |
| Use | about 70% of AI-allowed students used AI; 88% said it helped. Uses: explain concepts 56%, draft 29%, edit 23%, summarise 16% | AI arm | | V | Introduction |
| Immediate test | +7.2 pp over control mean 56.3% = 0.28 SD | same | | V | Introduction |
| One week later | +3.9 pp over control mean 50.0% = 0.21 SD. Week-2 essay quality +0.24 SD | same | Smaller effect than immediate; "a smaller gain persists" | V | Introduction |
| Use types from chat logs | augmentation 61%, mixed 27%, automation 9% of users. Automation users show no advantage one week later; augmentation and mixed users do | AI users | Observational split inside the AI arm | V | Introduction |
| Time shift | 5.3 pp less writing, 4.4 pp more reading/searching; enjoyment +11% | same | Self-reported time | V | Introduction |
| Belief check | Control group over-estimated AI effect; treated group close to the estimate | same | | V | Introduction |
| The paper also lists others: Franco, Irmert and Isaksson 2026 (572 Nottingham students, Esperanto, unrestricted ChatGPT vs browsing); Strömberg, Lei, Wu 2026; Kreijkes 2026; Autor et al. 2026 (patent lawyers); Cruces et al. 2026 | not read | | I have not opened these | R (named in this paper) | related-work section |

I: This directly opposes Bastani, Shen and Barcaui in sign. What differs: first-exposure reading task, 35 minutes, free choice, test at one week; most users asked for explanations. Barcaui at 45 days and Contractor at 7 days both have off-the-shelf ChatGPT; results disagree. I cannot say which is right. The disagreement is the finding.

### 8b. Benchmark list inside Contractor and Reyes (R: all numbers are from their literature appendix, https://germanr.com/papers/md/cr_ai_learning.md, "Literature estimates" section; I did not open the primaries unless noted later)

All tests are unassisted post-tests. Effect sizes are in SD, as the authors standardised them.

| Study (as cited) | Sample and design | Reported effect | Test timing | Label |
|---|---|---|---|---|
| Bassner et al. 2026, TU Munich | 452 intro programming students (275 analysed); scaffolded LLM tutor "Iris" vs unrestricted ChatGPT vs none; 90-min Java task | Iris -0.07, ChatGPT -0.01 (gains on the exercise itself, none on the knowledge test) | supervised test after task | R |
| Kazemitabaar et al. 2023 | 69 learners aged 10 to 17, Codex, ten sessions | training +1.67 SD; immediate unassisted -0.05; one-week retention +0.41 (marginal) | immediate and 1 week | R |
| Dai et al. 2025 | grade-10 physics, China; N=83 and N=266; five weeks of LLM feedback on homework | 0.03 to 0.21, all small and not significant | end-of-term exam | R |
| LearnLM Team 2026, Sierra Leone | 48 classrooms, grades 7 to 8, 1,423 analysed; Gemini Guided Learning in half of weekly lessons for 8 weeks | +0.26 SD on IRT-scaled endline math | endline | R (not opened; Google-run) |
| De Simone et al. 2025 (World Bank Nigeria) | 759 secondary students, English practice with AI chatbot | +0.24 SD unassisted post-test; +0.21 SD on school's third-term exam | end of programme | R (primary to open) |
| Fischer, Rau, Rilke 2025 | 334 Berlin students, GPT-4 tutor grounded in reading, microeconomics | unrestricted +0.34 SD; restricted (after 10 min of solo reading) +0.13 SD, not significant | same session exam | R |
| Franco, Irmert, Isaksson 2026 | 572 Nottingham students, Esperanto; browsing vs unrestricted ChatGPT vs guided ChatGPT | +0.04 and -0.12, neither differs from control; AI students tried fewer practice questions | proctored exam, after the lesson | R |
| Gan et al. 2024 | 125 medical students (110 analysed), orthopaedics, one week of ChatGPT-4 vs internet | +0.40 SD on 214-item exam | after one week of review | R |
| Kavadella et al. 2024 | 77 dental students, ChatGPT vs literature search | +0.52 SD on unannounced exam (70 sat) | soon after | R |
| Huang et al. 2025 | 187 dental students, one week videos plus ChatGPT-3.5 | +0.67 SD on VR skill assessment | after one week | R |
| Hou et al. 2026 | 95 undergraduates, construction engineering | guided prompting framework +0.86 SD; unguided +0.09 SD | post-test | R |
| Lehmann, Cornelius, Sting 2025 | German students, Python; N=107 and N=69 | +0.25 and +0.42, not significant individually | post-test | R |
| Bastani as converted by these authors | 839 students | base -0.19 SD, tutor -0.01 SD | exam after practice | R. Differs from the PNAS text's "nearly 1,000" and its own units; do not mix |

I: The pattern in this list (R) matches the primary studies I read in full. Where AI is a tutor with stored solutions or a prompt framework, gains appear. Where it is a free chatbot and the task is a skill to practise, gains vanish or reverse. Tests in nearly all studies come after minutes to one week. Only Barcaui reaches 45 days.

## 9. World Bank Nigeria (De Simone et al., Policy Research WP 11125, May 2025)

Source read (pdftotext): https://documents1.worldbank.org/curated/en/099548105192529324/pdf/IDU-c09f40d8-9ff8-42dc-b315-591157499be7.pdf . Built and run by World Bank staff with a local partner. Tool: free Microsoft Copilot (GPT-4), teachers present, students in pairs.

| Claim | Number | Population | Limit | Label | Place |
|---|---|---|---|---|---|
| Design: RCT among students who expressed interest; 12 sessions of 90 min over six weeks (June to July 2024); control had no after-school programme | assigned 657 treatment, 671 control; 422 and 337 took the final test (759 total) | First-year senior secondary, about 15 years old, Benin City, 9 schools | Attrition differs between arms (authors correct with inverse probability weights). Control got NO extra time; effect mixes extra hours with AI | V | Section 2, 3 |
| Effect | 0.31 SD on total test; English 0.24 SD (abstract says main outcome English 0.23); AI skills 0.31; digital 0.14; IRT composite 0.26 | same | Abstract and intro give 0.23 and 0.24 for English: small inconsistency in the paper | V | Abstract, intro |
| Broader exam | +0.21 SD (SE 0.067) on the third-term school English exam, which covered the whole year | same | Measured at end of term; delay not stated here | V | Intro, results |
| Cost claim | "1.5 to 2 years of business-as-usual schooling" | same | Cost-effectiveness depends on extra hours and the "years of schooling" conversion. Not verified by me | V (stated) | Abstract |
| Authors say extra time does not explain it alone | | | Argument, not a controlled test | V | Discussion, line near "additional time" |

## 10. Tutor CoPilot, Learn Your Way, OpenAI study mode

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Tutor CoPilot: tutor-facing LLM suggestions in live chat tutoring; randomised by TUTOR, not student | more than 700 tutors, more than 1,000 students; students of CoPilot tutors +4 pp more likely to master topics (p<.01); +9 pp for lower-rated tutors; about $20 per tutor per year; about 7 weeks (27 Mar to 17 May 2024) | Underserved students, FEV Tutor and a southern US district, grades K-12 maths | Outcome is in-platform topic mastery (exit ticket), not external test. The AI helps the HUMAN; the learner does not meet the AI | V (abstract and methods excerpt) | https://arxiv.org/abs/2410.03017 |
| Learn Your Way (Google): AI-transformed textbook with quizzes, slides, mind map, audio | 60 students (30 + 30), ages 15 to 18, Chicago area. Immediate recall /12: 9.2 vs 8.2 (68%) Z=1.89 p=0.029 one-sided; recall 3 to 7 days later /6 (n=29 each): 4.7 vs 4.0 (78% vs 67%), p=0.03, r=0.25. 58 of 60 returned | Single chapter (adolescent brain development), 90-min lab, 20 to 40 min study | One-sided tests, small n. Control PDF had no quizzes, so content and quizzing are confounded (authors say so). LYW group spent longer (30:49 vs 22:05) | V | Frontiers in AI 2026, https://www.frontiersin.org/journals/artificial-intelligence/articles/10.3389/frai.2026.1783117/full ; Google blog https://research.google/blog/learn-your-way-reimagining-textbooks-with-generative-ai/ |
| Funding | Google LLC funded the study, Google employees are co-authors and took part in study design, analysis and writing | | | V | Frontiers article, Funding and Competing interests |
| OpenAI study mode RCT | over 300 college students; 3 arms (control with ordinary resources and AI overviews off; study mode A; study mode B); neuroscience and microeconomics exams; timed 40-min nominal sessions; intention-to-treat. Neuroscience: positive but not distinguishable from traditional-resources group. Microeconomics: about 15% higher score than control (as reported by a page reader, number to check) | | Early results, engagement varied, durability not measured, onboarding issues cut study time; no paper | V (page, via fetch summariser) | https://openai.com/index/understanding-ai-and-learning-outcomes/ (4 Mar 2026) |
| OpenAI separate Estonia study with nearly 20,000 students aged 16 to 18 | no results | | ongoing | V | same page |

## 11. Studies where the person must decide or attempt before the AI answers

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Bucinca, Malaya, Gajos 2021 (CSCW): "Update" condition = make your own decision first, then see AI suggestion. "Wait" = 30 s delay. "On demand" = see AI only if you click. Compared with simple explanations and no AI | N = 199 MTurk workers (260 recruited), meal-ingredient task, about 15 min | Online workers, not learners, no learning test | Decision accuracy only. Forcing functions improved correct decisions when the AI was wrong, overall d = .37 (p=.003) and on carb-source detection d = .66 (p<.0001). Overreliance fell significantly only on carb detection (d = .36). Participants rated the forcing designs LEAST favourably and the effect was larger for high Need for Cognition | V | Table 2, abstract, section 4. https://zbucinca.github.io/assets/pdf/publications/bucinca2021trust.pdf |
| CoMeT (arXiv 2609.22993), principle "preserved metacognitive demand": learner must plan and decide before help; support rises on failure and fades on take-up. Model: Claude Haiku 4.5 | 131 adult learners (162 began), within subjects, 3 Python tasks, three tutors: CoMeT, unrestricted assistant, question-only tutor | Adults, social media recruitment, paid | Outcome is tutor behaviour and learner experience, not a learning test. "Learners often did not answer". CoMeT gave away the full answer in 1 session in 16, against 1 in 6 for the question-only tutor. Less frustrating than question-only tutor | V (abstract and methods excerpts) | https://arxiv.org/abs/2609.22993 |
| Camera tutor (arXiv 2610.26411): phone camera sees paper work. Text-Reactive vs Visual-Reactive vs Visual-Proactive (initiates help). GPT-5.6 Sol tutor | 117 adults, calculus; 40 Visual-Proactive, 37 Visual-Reactive, so 40 Text-Reactive (I: by subtraction). 35-min assisted activity then 12-min unaided post-test | Adults, online | Same-session test. Scores rose from 3.3 to 4.6 of 9 in all arms; no difference between arms after adjusting for pre-test. Largest adjusted gap two thirds of a point (Visual-Proactive over Visual-Reactive), interval includes zero. About a third of proactive recipients wanted help more often (abstract). Proactive tutor "withholds the final answer during attempts" | V | Section 5.1.3, abstract. https://arxiv.org/abs/2610.26411 |

I: Bucinca is the best older evidence that "commit first" improves decisions with an AI present. It also shows users rate it worse. CoMeT and the camera tutor are the first 2026 adult studies I found that build commit-first and proactive into a tutor. Neither has a delayed learning test.

## 12. Offloading and skill loss

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Kosmyna et al. 2025 (MIT Media Lab), "Your Brain on ChatGPT" | 54 participants in sessions 1 to 3 (LLM, search engine, brain-only; essay writing); 18 completed session 4 (swap). EEG: LLM group weakest connectivity; LLM users struggled to quote their own essays; lowest ownership | Preprint, not peer reviewed at time of abstract | Small n, 18 in the key crossover. EEG analysis criticised. Essay task, not learning test | V (abstract) | https://arxiv.org/abs/2506.08872 |
| Critics of Kosmyna | Stankovic et al. comment lists: limited sample size, reproducibility, EEG method issues, reporting inconsistencies, transparency | n/a | A comment preprint; a blog argues false positives from up to 1,000 repeated ANOVAs (the paper's own pages 77-78 as quoted) | V (comment abstract) / R (blog quote) | https://arxiv.org/abs/2601.00856 ; https://priorprobability.com/2025/06/27/the-p-hacking-of-the-chatgtp-wolves/ |
| Lee, Sarkar et al. CHI 2025 (Microsoft Research and CMU) | survey of 319 knowledge workers (333 recruited, 14 excluded) via Prolific, 936 examples. Higher confidence in GenAI goes with less critical thinking; higher self-confidence with more | weekly GenAI users | Self-report, cross-sectional. It measures perceived effort, not skill | V | https://dl.acm.org/doi/full/10.1145/3706598.3713778 |
| Colonoscopy deskilling (Budzyn et al., Lancet Gastroenterol Hepatol 2025) | ADR of non-AI colonoscopy fell from 28.4% (226/795) to 22.4% (145/648), -6.0 pp (95% CI -10.5 to -1.6; p=0.0089); odds ratio 0.69 for exposure | 4 Polish centres, 1,443 patients, 3 months before vs 3 months after AI introduced | Retrospective, observational, not randomised, effect on clinicians not learners. Funding: European Commission and JSPS | V | Summary, Findings. https://www.thelancet.com/journals/langas/article/PIIS2468-12532500133-5/abstract |
| METR RCT: early 2025 | AI tools made tasks take 19% longer, CI +2% to +39% | experienced open-source developers | Productivity, not learning | V | https://metr.org/blog/2026-02-24-uplift-update/ |
| METR 2026 update | New study from Aug 2025, 10 returning + 47 new developers, $50/h. Returning devs: speedup -18% (CI -38 to +9); new devs -4% (CI -15 to +9). METR says data are unreliable: developers refuse to work without AI, 30 to 50% skip tasks they do not want to do without AI | | Selection bias; METR is redesigning | V | same page, 24 Feb 2026 |
| Gerlich 2025 | not yet read | | | open | |

I: Kosmyna and Lee do not measure learning against a test. Colonoscopy is the only hard-outcome skill-loss evidence here, and it is observational.

## 13. Real use, Alpha School, meta-analyses

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Anthropic Education Report, Apr 2025: 1 million anonymised Claude.ai conversations from higher-education emails, 574,740 filtered as academic | Create/improve content 39.3%; technical explanations or solutions 33.5%; data analysis 11.0%. Four interaction patterns (direct problem solving, direct output creation, collaborative problem solving, collaborative output creation) each 23 to 29%. CS = 38.6% of conversations vs 5.4% of US degrees | University users of one product | Self-selected users; Anthropic is vendor and analyst | V | https://www.anthropic.com/research/anthropic-education-report-how-university-students-use-claude |
| OpenAI education report (Aug 2026) | "As many as 70 million" weekly conversations testing what people know; over 460 million weekly US homework/classwork messages in school year, above 180 million in summer | All ages | Vendor numbers, no outcomes, no study-mode share on the page | V (page) | https://openai.com/index/learning-never-stops/ |
| Study mode selection rate | I found no published figure. | | | open | |
| UMD (see 5): under 1% of tutor requests asked for feedback on own attempt; Khanmigo (see 4): 17% of mistake sessions had a message | | | different tools | V/R as in sections 4 and 5 | |
| Alpha School | Alpha says 2x learning in 2 hours, top 1 to 2% on MAP. Alpha has not released underlying data (Scientific American, 28 Aug 2026). ETS researcher says reports cannot support causal claims and may reflect who attends. Tuition is about $40,000 (Baeder blog, R). No independent trial found | n/a | Measure is NWEA MAP (a third-party test), but analysis is by the school | R | https://www.scientificamerican.com/article/alpha-schools-ai-teaching-model-is-expanding-does-it-work/ ; https://understandtutor.com/blog/alpha-school-review |
| Meta-analysis critique | Wang and Fan 2025 reported g = 0.867 for ChatGPT on learning performance (as quoted by critics). Ingebrigtsen and Lukic say funnel plot suggests about 0.5, duplicate and misclassified studies, one study with 19% of weight was retracted, some studies gave ChatGPT groups 80 h vs 20 h, effect sizes above 1 in about 36% of studies | | Critique is a preprint (OSF), not peer reviewed | V (critique text) / R (0.867) | https://doi.org/10.31234/osf.io/wgu56_v1 |
| 28-study review of AI intelligent tutoring in K-12 (nearly 5,000 students) | generally positive vs no tutoring, negligible vs non-AI tutoring with active learning | | Reported by Scientific American, review (npj Science of Learning 2025) not opened | R | Scientific American link above |

## 14. Voice, hints style, language apps, teachable agents, CS50

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Voice vs text tutor (Yang, Van Alstyne, Dellarocas, arXiv 2609.23958): preregistered field RCT; structured tutor vs holdout where consumer AI stayed available; within tutored arm, channel alternated weekly voice or text | 86 online-MBA students (Boston University, corporate finance). Tutored students gained 6.63 points more than matched peers (p=.007); relational-quality answers 8% to 49% vs 8% to 27%; instructor's final: +2.6 of 100. Modality: no learning difference; voice cost 2.8 times more, nearly doubled conversational interaction, students came to prefer it. Voice provider ElevenLabs (prereg) | Adult graduate professionals | One course; control had free consumer AI (not no-AI); test delay not read | V (abstract) | https://arxiv.org/abs/2609.23958 ; prereg https://doi.org/10.17605/osf.io/yr8c9 |
| Socratic vs targeted LLM hints (SIGCSE 2026 poster) | RCT, 178 CS1 students over two semesters. Socratic hints: more time, more attempts, more keystrokes, more repeat errors short-term; "no evidence" of long-term improvement | University CS1 | Two-page poster; effect sizes not in abstract | V (abstract) | https://dl.acm.org/doi/10.1145/3770761.3777327 |
| Pre-LLM anchor: code hints with explanation improved immediate performance but improved a later no-hint task ONLY when combined with self-explanation prompts (Marwan, Williams, Price 2019) | MTurk novices | Convenience sample | Pre-LLM | V (abstract) | https://dl.acm.org/doi/10.1145/3291279.3339420 |
| Duolingo AI features (Roleplay, Explain My Answer; Frontiers in Education 2025) | N = 385 French/Spanish learners, one month, two studies. Self-efficacy rose. Feature use did not predict self-efficacy | Duolingo users, volunteers | Self-report only, no language test. Affiliation of authors not read | V (abstract) | https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2025.1499497/full |
| CS50 Duck | Qualitative study with 20 students: students did not see the chatbot as the main source for learning debugging strategies | 20 students | Perceived learning only | V (abstract) | https://dl.acm.org/doi/fullHtml/10.1145/3632620.3671092 |
| Teachable agent on LLM (Math Nation, Florida) | Randomised teachers and students, Feb to May 2025; treatment students "teach" an AI novice; state exam beta = 1.971 (p=.043) in one model, 2.710 (p=.005) in another | School district math, grades not read | Effect in score points not in SD; I did not read the n | V (excerpt) | https://doi.org/10.1016/j.lindif.2026.103009 |

## 15. Try first, pretest and retrieval with an AI present (closest to the Margo rule)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Kumar, Rothschild, Goldstein, Hofman (preprint Nov 2023, AIED 2025): pre-registered; "Try First" vs "See Answer First", crossed with answer-only, stock GPT-4 explanation, customised GPT-4 explanation | 1,202 MTurk workers, SAT-style math, flat $3.30 | Online workers | Test after a 1-minute Snake game: delay of minutes. Test items were same type with new numbers. LLM explanations beat answer-only. Benefit largest for try-first. Also helped see-answer-first, "less pronounced". Slightly more than half correct without explanation vs over two-thirds with it. Students who saw explanations felt they learned more | V | Sections 3, 4.1, 5. http://jakehofman.com/pdfs/llms-for-math-education.pdf |
| Akgun and Toker 2025 (arXiv 2504.10249): AI-assisted pretesting | final test: no-pretest M 78.59 (SD 7.62) vs pretest M 91.85 (SD 9.52); t(58) = 5.979; d = 1.543 | 60 participants (df 58) | Large d from small sample; immediate. Task complexity moderates (title) | V (excerpt) | https://arxiv.org/abs/2504.10249 |
| Akgun and Toker 2026 (arXiv 2606.22328): seven-week retention. After adaptive AI pretest and instruction, random to adaptive spaced retrieval (G1), fixed spaced retrieval (G2), or learner-directed AI study (G3). Posttest at end of semester | N = 89 (G1 27, G2 28, G3 34). G1 vs G3 posttest d = 0.92 (p = .003); G2 vs G3 d = 0.57, p not read in full; G1 vs G2 no difference (p = .830). Practice effort: G1 0.85, G2 0.74, G3 0.49 (d = 1.33 and 0.83 vs G3) | One upper-division course | Small; unusual 7-week delay. Learner-directed AI study was the worst. Single research group | V | Results section. https://arxiv.org/abs/2606.22328 |

I: Akgun and Toker 2026 is the only AI-era study I found with a roughly 7-week delay AND an arm in which the learner works with the AI by choice. It supports a design where the system schedules retrieval, not where the learner chooses AI help. n is small.

## 16. AI practice tests, AI feedback on writing, medical education

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Tullis and Heshmati (conference poster): ChatGPT asks practice questions with feedback vs rereading; final test immediately or after 2 days | Delayed test: AI retrieval group more correct than rereading. Students believed rereading taught them more | undergraduates; n not read | Poster abstract only; MCQ test | V (abstract) | https://www.lillyconferences-tx.com/26-poster-gallery/using-genai-to-support-retrieval-practice-j.-tullis-%26-h.-heshmati |
| Zhou, Shanks et al. (OSF prereg, Nov 2025): Gemini 2.5 Pro MCQs after video, retrieval vs restudy after 24 h | design only read | | results not read | V (design) / open (results) | https://doi.org/10.17605/osf.io/4nze9 |
| Drexel SIGCSE 2026: LLM-generated MCQs | quizzes 89% vs 73%, p<.0001, r=0.586 (period comparison, not randomised as described) | one course | "Preliminary findings"; quasi-experimental | V (excerpt) | https://cci.drexel.edu/faculty/yan/publications/SIGCSE2026_Scaling_An.pdf |
| FeedbackWriter, CHI 2026 (AI suggests, TA edits and sends) | N = 354, 1,366 essays graded; revision quality d = 0.50 over human-only feedback; NO difference on later post-test | intro economics, one university | AI helped the revision, not the learning test | V | https://arxiv.org/html/2602.16820 |
| LLM feedback on writing, secondary EFL (Meyer et al. 2024) | 459 grade-10 students; revision d = .19, motivation d = .36 vs no feedback | | Revision of the same text, not later skill | V | https://www.sciencedirect.com/science/article/pii/S2666920X23000784 |
| ChatGPT vs expert feedback, clinical reasoning (Postgraduate Medical Journal 2025) | 129 first-year medical students (65 vs 64); 3 formative tests over 5 days; key-feature test immediately and 10 days later: immediate 78.5 vs 74.7 (p=.26), delayed 78.0 vs 76.0 (p=.57); expert feedback better for complicated cases (p<.001) | one medical school, UTI cases | 10-day delay; equal on average | V (abstract) | https://academic.oup.com/pmj/article/101/1195/458/7917102 |
| Scoping review of LLM feedback in undergraduate medical education | 42 studies; only 8 RCTs; 22 had no student data; 10 measured learning gains; none measured behaviour or patient outcomes | | Review of weak evidence | V (abstract) | https://link.springer.com/article/10.1007/s40670-025-02621-3 |
| Dental and orthopaedic RCTs (Kavadella, Gan, Huang) | +0.40 to +0.67 SD, see 8b | | R | R | |

## 17. Tests at 14 days or later, and adult professionals

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Yano et al. (Komazawa Univ., OSF preprint 2025): two RCTs; LLM allowed vs forbidden in a learning task; unaided task 14 days later | Exp 1 essay writing: 50 students; 14-day mean 6.50 (LLM) vs 6.23 (control), diff -0.27, CI -1.6 to 1.1, d = 0.053. Exp 2 reference creation: 65 students; 5.98 vs 7.54, d = -1.301 (large harm). Funded by the university; session-2 score paid no bonus | Japanese undergraduates | Small n, "awaits English editing", task-dependent; authors suggest strict-rule task produced offloading | V (abstract) | https://doi.org/10.31219/osf.io/w3fr9_v1 |
| Sport-skill RCT with GenAI feedback (Frontiers in Psychology 2026) | 240 undergraduates, 8-week basketball unit, written GenAI feedback vs oral instructor feedback; retention 14 days later without feedback was a co-primary endpoint | Results not read | Results not read | V (design) / open (results) | https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1965551/full |
| Wiles et al., Nature Human Behaviour Oct 2026: "temporary exoskeleton" | RCT with N = 487 management consultants solving data-science tasks outside their skill set with ChatGPT. Treated scored higher on three tasks. No evidence treated were better at technical questions afterwards without ChatGPT | Consultants (BCG authors in data statement) | "No evidence" is absence of effect, not proof | V (abstract) | https://www.nature.com/articles/s41562-026-02566-6 |
| Autor et al., NBER w35720 (Sept/Oct 2026): three-month pre-registered RCT; custom AI drafting assistant; "The study was conducted by Google" | 133 practising patent lawyers, 11 firms. With AI: +0.34 SD at 10 days, +0.38 SD at 90 days. After 90 days, unassisted redlining: +0.32 SD overall (p=.04); seniors +0.45 SD (p=.02); juniors no average gain, scores bifurcated (more poor, more good) | Experienced professionals | Task specific to patent law; vendor-run. Authors' reading: foundational expertise may be a prerequisite for durable skill from AI practice | V (abstract) | https://www.nber.org/papers/w35720 ; https://research.google/blog/does-better-work-always-mean-better-workers |
| Same paper lists other studies (R): He et al. 2026, novice radiologists trained with predictive AI later made more accurate independent diagnoses; Lira et al. 2025, job seekers practising cover letters with AI improved independent writing more; Bednar et al. 2026, law students exposed to AI outperformed later without it; Cruces et al. 2026, less-educated participants improved modestly on unassisted follow-up | | | not opened | R | NBER w35720 section 2.2 |
| Cruces et al. (NBER w34851): preregistered, 1,174 Argentinians aged 25 to 45, GPT-4.1 assistant embedded in a workplace task, then incentivised follow-up questions | Per the paper: follow-up performance is substantially higher only when intensive AI assistance is combined with high task engagement | Adults, low and high education | Numbers not read | V (excerpt, qualitative) | https://www.nber.org/system/files/working_papers/w34851/w34851.pdf |

I: Where the delayed test is 14+ days, the AI arm rarely wins. The best durable gain with an AI present is the one where someone with prior expertise engages with the output as an auditor (senior lawyers). This looks like "commit, then compare".

## 18. Meta-analyses and their criticism; Gerlich

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Audit of the first five ChatGPT-in-education meta-analyses (Gerjets, Kuhn, Bardach, Sailer, Meurers et al., PsyArXiv Oct 2026) | 87 unique primary studies; of 69 classifiable, 79.7% assessed performance only and 11.6% assessed learning only. Reconstructed pooled g = 0.83, 95% CI [0.68, 0.97], I2 = 94.06%, 95% prediction interval [-0.75, 2.41]; markedly smaller after small-study and selection checks; positive effects remain among stronger studies assessing learning, but the evidence base shrinks as quality criteria tighten | Education, all levels | Preprint | V (abstract) | https://osf.io/47ks6 |
| Dong 2026, Humanities and Social Sciences Communications meta-analysis | Egger test z = 8.53 and Begg z = 4.41: publication bias present | | Effect size not read | V (excerpt) | https://www.nature.com/articles/s41599-026-06903-y |
| Liu, Xie, Xu 2026 (higher education) | 33 studies, 3,394 participants; intellectual outcomes g = 1.096, CI 0.087 to 2.104; publication bias detected; sensitive to single studies | | CI very wide | V (abstract) | https://pmc.ncbi.nlm.nih.gov/articles/PMC13284697/ |
| Gerlich 2025 (Societies) | 666 valid UK participants, convenience and purposive, surveys and interviews; negative correlation between frequent AI use and critical-thinking scores, mediated by offloading; younger more dependent | | Cross-sectional correlation, self-selected, social-media recruitment | V (abstract) | https://www.mdpi.com/2075-4698/15/1/6 |

I: The honest summary of the meta-analytic literature: most effect sizes are on performance, not learning. The studies that test learning later, without AI, are a small minority and are mixed.

## 19. Synthesis from verified data only (labels: I)

Which designs show durable learning (test with no AI, delay noted):
1. Teacher- or instructor-built tutor that holds the stored solution and withholds the answer. Effects appear at once or within a week: Kestin (0.73 to 1.3 SD, same session), Nigeria (0.21 SD on a year-wide school exam), Bastani GPT Tutor (no harm only). None of these tests transfer after 14 days.
2. System-scheduled retrieval, not learner-chosen AI help: Akgun and Toker 2026 (7 weeks, d = 0.92 for adaptive retrieval over learner-directed AI study, N = 89). Tullis (2 days). Same shape as Margo's cards.
3. Use by augmentation (explanations after own attempt): Contractor and Reyes (0.21 SD at one week, smaller than 0.28 SD immediately). Shen and Tamkin: conceptual inquiry 65% and generation-then-comprehension 86% (n = 7 and 2).
4. Prior expertise plus AI as something to audit: Autor et al. (seniors +0.45 SD unassisted after 90 days; juniors no mean gain).

Which designs give an illusion:
1. Free chat during practice: Bastani Base -17% on exam, students did not notice. Bassner (R): no learning gain although the exercise went better. Kazemitabaar (R): +1.67 SD in training, -0.05 SD immediately after.
2. Delegation: Shen and Tamkin 24 to 39% quiz. Contractor automation users.
3. Short-run structure gains that do not reach external tests: Eedi: gains in-platform and at 7+ days inside platform, no gain on Star Maths after 10 weeks, for AI and human tutors alike. NUMI mastery gate: +28.7 pp on streaks, no delayed gain by itself.
4. Offered but unused: UMD (15% used), Khanmigo (17% of mistake sessions), Hechinger: students stopped using the tutor when it asked questions.
5. Self-report: Learn Your Way, Duolingo (self-efficacy), Kumar (felt they learned more with LLM explanations).

What nobody has tested (from what I found):
- A learner commits (predict, sketch, claim) before an AI answers, with a test at 14 days or later. Closest: Kumar (immediate), Bucinca (decisions), CoMeT (process only), Akgun (7 weeks, but retrieval scheduling, not commit-before-AI).
- Voice versus text with a long delay: Yang et al. found no modality effect, but I did not read the delay.
- A consequence engine (learner predicts, a real model runs). Nothing found in this thread.
- Adult self-directed learners over months with a real delay and no instructor.
- Proactive help whose acceptance is measured against a delayed test. The two proactive studies (NUMI, camera tutor) use same-day or one-week tests.
- Perception and taste domains (video editing). No AI-learning trial found; not searched in this thread.
- Learner-controlled choice between study mode and answer mode (rate not published).

Three-view check (short):
- Researcher: the strongest findings (Akgun, Bastani, Shen) have small samples or short delays. Plan a D14 transfer test, not recall only. The Eedi result is a warning: process gains did not reach a standard test.
- Teacher: commit-first is supported by Kumar and Bucinca, and by the senior-lawyer reading. The risk is novices: juniors bifurcated (Autor). Add fading by prior knowledge.
- User: forcing functions were rated worst (Bucinca). Students stop using tutors that ask questions (Hechinger). The commit step must cost one gesture, and the reply must feel like help.

## Round 1 claims corrected (round 1 notes: notes/05-ai-learning-evidence.md)

| Round 1 claim | What I found | Status |
|---|---|---|
| Shen and Tamkin: 15.4%, d=0.738, n=52, six patterns and n's, no delay | Matches the v3 text (23 Nov 2026). Earlier versions and Anthropic's post say 17%. Fig 1 pattern means match. "AI users spent up to 11 min composing queries" not found: I read "up to six minutes composing a single query" and "more than 30% of available time" (Section 6.1 and Introduction). | Mostly correct; 11 min not verified |
| Nigeria: composite 0.31 SD | 0.31 is the weighted total score; the IRT composite is 0.26; English is 0.24 in the intro and 0.23 in the abstract; 759 analysed (422 + 337) | Corrected |
| Nigeria: "0.031 SD per extra day" | not found by me | Not verified |
| Tutor CoPilot: 900 tutors, 1,800 students | Current arXiv abstract: more than 700 tutors and 1,000 students | Wrong or outdated |
| Eedi earlier exploratory (arXiv 2512.23633, 165 students; 66.2% vs 60.7%; 76.4% drafts approved with zero or minimal edit) | Verified in the arXiv PDF: N=165, Years 9 and 10, May to June 2025, 5 schools. LearnLM supervised by a human tutor 66.2% [61.1, 71.2] vs human tutor alone 60.7% [55.8, ...] on a novel problem in the next topic (+5.5 pp). Human tutor correction of the immediate mistake 91.2% vs static hint (63.8 to 66.9% CI) | Correct |
| Eedi expanded RCT numbers | all numbers I checked match (59.6/61.8/62.1/63.5; 47.6/58.9/59.9/59.0; Star Maths -0.01 SD [-0.15, +0.14]) | Correct. Add: expert tutor was -0.09 SD [-0.25, +0.07] on Star Maths |
| Learn Your Way "p=0.03 each, effect sizes not found" | r = 0.24 and 0.25; tests are one-sided; recall test was 3 to 7 days; funded by Google with Google employees as authors | Completed |
| OpenAI study mode: +15% microeconomics, neuroscience not distinguishable | Page says same (read through a fetch summariser) | Correct |
| Contractor and Reyes: +0.27 SD, 68% used AI, augmentation 49%, automation 32% | Oct 2026 version: +0.28 SD, +7.2 pp; 70% used; augmentation 61%, mixed 27%, automation 9%; 1 week +3.9 pp = 0.21 SD. The July 2026 IZA version may differ. | Differs by version; verify version before citing |
| Kosmyna: 18 per group; critic says 159 needed, groups of 2 to 4 | Abstract: 54 in sessions 1 to 3, 18 in session 4. I did not read the critic's power numbers | Partly unverified |
| Gerlich: r = +0.72 and -0.68, b = -0.42 | I read only the abstract and sampling; these numbers not verified | Not verified |
| Budzyn: 28.4% to 22.4% | Matches. Funding: European Commission and JSPS (R1 said "some Olympus ties": not verified) | Correct |
| METR: 16 devs 246 tasks; 2026: 57 devs, 800+ tasks, -4% | 19% slower and 2026 numbers match what I read (CI +2% to +39%; -4% CI -15% to +9%; 10 + 47 developers). 16/246 and 800 not read | Mostly correct |
| Anthropic report: 47% direct; Bloom's percentages; 18 days | I read: four patterns each 23 to 29%, 574,740 conversations, 39.3% create/improve content. 47%, Bloom numbers, 18 days not read | Not verified |
| Barcaui "pre-registered" | Paper uses the phrase "pre-registered hypotheses", but the ethics waiver is dated 22 Oct 2025, after the Oct 2024 to Jan 2025 study; no registry ID read | Doubtful |
| Alpha School claims (Fortune, ProPublica, Texas Tribune, NEPC) | I read only Scientific American (28 Aug 2026) and a review blog: no released data; ETS researcher says reports cannot support causal claims | Not verified |
| "Not searched" list (Duolingo, LiveHint, CS50, medical, meta-analyses, teachable agents, practice tests, writing feedback, adults, voice) | Now covered in sections 14 to 18. LiveHint not found (only a 2019 hints study) | Filled |

## Tool log

| Tool | Failure | Time | Action |
|---|---|---|---|
| Parallel web_search | "You've hit the free-tier rate limit for Parallel MCP" (first query for Eedi/Learn Your Way) | about the 10th Parallel/Exa call of the session, 2026-12-01 | Switched to Exa, later WebSearch/WebFetch. After about 12 other calls, Parallel worked again (searches for UMD, adults, writing/medical) |
| Exa fetch | Returns only about 3,000 characters per page, so it cannot read papers | throughout | Used Parallel web_fetch, WebFetch, or curl plus pdftotext (a Bash workaround, for PDFs only) |
| WebFetch on the Google PDF | "binary content, cannot read" | once | Saved PDF used with pdftotext |
| aiskillatlas.org PDF link | returned HTML, not PDF | once | Used the author's mirror (jakehofman.com) |

Approximate call counts: Parallel about 12 (1 failed); Exa about 22; WebSearch 3; WebFetch 5; curl/pdftotext reads of 7 PDFs or pages.

## Still open

- Study mode selection rate: no published number found.
- Strömberg 2026, Franco 2026, Bassner 2026, Fischer 2025, Dai 2025, Sierra Leone LearnLM trial: seen only as Contractor and Reyes citations. Primaries not opened.
- Yang et al. voice study: delay between study and test not read.
- Frontiers sport RCT results (14-day retention): not read.
- Zhou and Shanks (Gemini MCQs, 24 h): results not read.
- Gerlich and Kosmyna: only abstracts read.
- Henkel Rori (Ghana, 0.36 SD): not opened.
- OpenAI Estonia 20,000-student study: no results.
- No study found where Learners predict or sketch BEFORE an AI answers, with a delayed (14+ day) transfer test, in a self-directed adult.
- Did not search: Matuschak, Clicky teaching skills, learning in coding agents (Claude Code learning mode), film editing.
- Authors' funding for Kestin, Barcaui, Yano (university funds only) partly unread.


## Addendum after review

1. "The version that opened by itself" (brief 7.5). Three candidates. (a) NUMI in w35621: Chalkbeat (R) says the chatbot "popped up without student prompting"; I keep this one. It has a delayed test (one week). (b) Khanmigo redesign: a secondary summary (winssolutions, citing Chalkbeat April 2026; R) says Khan Academy changed the student experience in 2026 so the tutor activates automatically during practice. No outcome data found for it. (c) w35622 (Toronto home tutoring): "take-up rose from 45.3% to 82.5% after the invitation was reframed and enrolment simplified". This is HUMAN volunteer tutoring, not AI, so it is not evidence on AI tutors. It shows that the invitation design alone changed take-up by about 37 pp (R: winssolutions; effect 0.055 SD, CI -0.09 to 0.20, not different from zero). Source: https://www.winssolutions.org/khanmigo-ai-tutoring-two-year-trial and https://www.nber.org/papers/w35622 (not opened).
2. Eedi exploratory trial (2025) verified: https://arxiv.org/html/2512.23633 . N=165, Years 9 and 10, 5 UK schools, May to June 2025; LearnLM supervised by a tutor approved 76.4% of drafts with zero or minimal edits; novel-problem success 66.2% (CI 61.1 to 71.2) vs 60.7% (55.8 to ...) for human-only tutoring; same-day correction 91.2% human tutor vs about 65% static hint. Immediate and near-transfer only.
3. Mapping to the section 4 hypothesis (I):
- On the main path, not an option: SUPPORTED. Opt-in use is low (Khanmigo 17% of mistake sessions; UMD about 15% used; under 1% of UMD requests asked for feedback on own work). In-flow tutor (NUMI) improved recovery after a mistake. But the delayed gain is weak (p = 0.072).
- Consequence, not explanation: OPPOSED by the best verified try-first study. Kumar et al. (N=1,202): try-first plus an LLM explanation did best; answer-only (a bare consequence) left accuracy under 50%. Marwan 2019, Shen and Tamkin (conceptual inquiry, hybrid code-explanation, generation-then-comprehension), Contractor and Reyes (augmentation users) point the same way: commit first, then get an explanation. Bare feedback is not supported by any study I found in this thread.
- One gesture: UNTESTED. Bucinca: forcing functions rated worst. CoMeT: learners "often did not answer". No study varies the cost of the commitment.
- Moderator: prior knowledge. Autor et al.: seniors gained (+0.45 SD unassisted at 90 days); juniors' scores split into more poor and more good. A novice in LLM internals is a junior.
4. Ranking rule used in the report: by test delay and design quality, not by effect size. Kestin (0.73 to 1.3 SD) is a same-session test with a ceiling effect and instructor-written solutions, so it ranks low.
