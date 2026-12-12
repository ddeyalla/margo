# 03 Learning in the flow of work and life (round 3)

Date: 2026-12-01. Thread 3 of `round3-brief.md`.
Labels: V = read in the source. R = seen only in a secondary source (named). I = my inference.
Round 2 files 02 and 05 are not repeated here. I cite them as "round 2, file 02" or "round 2, file 05".

## 1. Learning while doing a real task: just-in-time help, performance support, skill decay

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Procedural skills decay with non-use. Effect grows 0.08 SD per month (accuracy) and 0.06 SD per month (speed, mixed). Half of the initial gain is lost after about 6.5 months (accuracy), 13 months (speed), 11 months (mixed) | 1,344 effect sizes, 457 reports | Procedural skills with motor parts; many populations | Meta-regression; moderators: task type, complexity, intermittent practice, instructions | V | Abstract, Psychological Bulletin 2025 meta-analysis. https://pubmed.ncbi.nlm.nih.gov/40455501/ |
| No meta-analysis found that tests job aids or just-in-time support against later retention or transfer | none | n/a | One search; absence of evidence | I (from a WebSearch summary, R) | WebSearch, 2026-12-01 |
| Training transfer meta-analyses: workplace support is a stronger predictor of transfer | 144 papers (one review) | Workplace training | Correlational | R (WebSearch summary; primary not opened) | https://doi.org/10.1007/s10869-014-9394-1 |

| Aviation, the oldest case of "automation does the task": 16 airline pilots in a Boeing 747-400 simulator. Instrument scanning and manual control skills were "mostly intact" even when rarely practised. The cognitive tasks of manual flight (track position without a map display, decide the next navigation step, recognise instrument failures) showed "more frequent and significant problems". Cognitive performance went with how often pilots had task-unrelated thoughts while automation flew | 16 pilots | Experienced airline pilots | Small; simulator | V | Abstract, Casner, Geven, Recker, Schooler, Human Factors 56(8) 2014. https://journals.sagepub.com/doi/10.1177/0018720814535628 |
| Regulators already prescribe "withdrawal practice": FAA SAFO 17007 says line policy should "permit and encourage" manual flight, at least periodically whole departure and arrival phases; FAA AC 120-123 (2022) repeats it and asks policy to cover regaining skill after absences; Transport Canada AC 600-006 asks operators to identify chances to practise manual flying | guidance | Airline pilots | Guidance, not outcome evidence | V | https://www.faa.gov/sites/faa.gov/files/2022-11/SAFO17007.pdf ; https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_120-123.pdf ; https://tc.canada.ca/en/aviation/reference-centre/advisory-circulars/advisory-circular-ac-no-600-006 |
| IATA survey: 5,650 pilot respondents; many face "very limited manual flying opportunities" because of regulation or airline policy; a significant number report degraded manual handling | 5,650 | Pilots worldwide | Self-report survey | V | IATA Aircraft Handling and Manual Flying Skills Report. https://www.faasafety.gov/files/events/SO/SO15/2025/SO15138466/AircraftHandlingAndManualFlyingSkillsReport-IATA.pdf |
| FDM data from 3 large airlines: manual flight is on average under 5 minutes of total flight time. Cited study: proficiency returned up to 75% in as little as five minutes of practice after a break | <5 min; 75% in 5 min | Airlines in the Pan-America region | Secondary safety advisory citing Puentes 2011 | R (ICAO RASG-PA Safety Advisory 10B) | https://www.icao.int/sites/default/files/RASGPA/Documents/06-RSA2024-10B-LOC-I_Manual-Flight_.pdf |
| Apprenticeship and OJT meta-analyses found are about employment and wages, not skill tests: e.g. OJT wage effect 2.6% per course after publication-bias correction; youth employment programmes g = 0.05. No effect size for cognitive apprenticeship found | as stated | Labour-market studies | Wrong outcome for this thread | R (WebSearch summary; primaries not opened) | Haelermans and Borghans 2012 https://cris.maastrichtuniversity.nl/en/publications/wage-effects-of-on-the-job-training-a-meta-analysis-3/ |

I: The decay meta-analysis gives the "why" for learning in the flow of work. Aviation adds the "which": under automation, the hand skills survived and the thinking skills (where am I, what next, what failed) decayed, and engagement during supervision predicted the loss. This is the same split as the coding studies (debugging was the largest loss, round 2 file 05). A skill that the work does not use decays in months. A skill that the AI now does for the worker is, for the worker, a skill that is not used. So delegation to AI is a decay schedule, not only a missed lesson.

## 2. Learning beside an AI that can do the task (beyond round 2 file 05)

Round 2 file 05 already has: Shen and Tamkin (coding, -15.4%), Bastani, Wiles (consultants, "exoskeleton"), Autor (patent lawyers, seniors +0.45 SD at 90 days), Budzyn (colonoscopy), METR, Lee (CHI 2025), Gerlich, Kosmyna. Not repeated.

### 2.1 Customer support: the one field study with an "AI is switched off" test

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Staggered roll-out of a generative AI assistant in a call centre: resolutions per hour +15% on average (QJE version). Novice and low-skill workers gain most; top workers small speed gain, small quality loss | 5,172 agents (QJE); 5,179 in 2023 working paper (+14%, +34% for novices) | One firm's customer-support agents (firm and country not read in the excerpts) | Not randomised (staggered roll-out; a small RCT inside it). Numbers differ by version | V | QJE abstract https://academic.oup.com/qje/article/140/2/889/7990658 ; NBER w31161 abstract |
| During software outages (AI gives no suggestions), treated workers still beat their pre-AI baseline. Gain is larger after more exposure and for agents who followed the AI more closely | not a single number in the text I read; Appendix Table A.VIII (chat duration in outages) | same | Outages are natural experiments; measure is productivity, not a skill test | V | arXiv 2304.11771v2 intro; QJE appendix |
| Treated agents with 2 months of tenure perform as well as untreated agents with more than 6 months | 2 vs 6 months | same | | V | arXiv 2304.11771v2 intro |
| Agents followed AI suggestions 38% of the time | 38% | same | Said in an MIT Sloan article | R (MIT Sloan, 26 Jun 2023) | https://mitsloan.mit.edu/ideas-made-to-matter/workers-less-experience-gain-most-generative-ai |

I: This is the strongest counter-example to the "AI makes novices skip learning" story. What differs from the coding lab studies: (a) the AI suggests a sentence and the human must choose and send it (a decision each turn); (b) suggestions encode the best workers' moves (a worked example in the flow); (c) months of exposure, not one hour; (d) the measure is the job, not a quiz. The outage result is the field version of a "test without AI". The limit: the skill is short conversational text with a clear success signal.

### 2.2 Programming

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Meta-analysis, GenAI coding assistants vs unassisted: productivity g = 0.33 [0.09, 0.58]; learning (exam) g = 0.14 [-0.18, 0.47], not significant | 23 studies, 27 effect sizes, 2019 to 2025 | Lab, open source, enterprise, education | Productivity gains larger in lab than in open-source or enterprise settings. Preregistered (osf.io/5h2s3) | V | Abstract, arXiv 2605.04779. https://arxiv.org/abs/2605.04779 |
| "Agents That Teach": names "Knowledge Debt" (changes the agent made that the developer cannot understand). Proposes six design principles and SHIELD, a multi-agent system that uses the coding agent's own reasoning to surface "out-of-band" learning moments without breaking flow | no outcome numbers in the abstract | Developers | Position and system paper; no evaluation read | V | Abstract, arXiv 2607.06101. https://arxiv.org/abs/2607.06101 |
| Qualitative: 13 interns and junior developers; the main rule for using AI vs doing it by hand is "verification-conditioned use": whether they can check the result | 13 interviews | Junior developers | Qualitative | V (abstract) | arXiv 2607.24606 |
| CHI 2026 interviews: juniors and seniors call AI an "accessible fallback first mentor"; juniors balance efficiency against skill atrophy | n not read | Software engineers | Qualitative | V (excerpt) | https://dl.acm.org/doi/10.1145/3772318.3791642 |

### 2.3 Medicine

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| "Human-first" RCT: six arms (none; AI assistant; AI scaffolding that asks students to reflect and evaluate but gives no answers; scaffold then assistant; assistant then scaffold; both). AI-free baseline, two phases, then a final test with all AI withdrawn | 496 medical students randomised, 389 analysed; virtual standardised patients | Medical students | Preprint, under review; diagnostic accuracy after withdrawal is low in all arms | V | Abstract, Research Square rs-11417031 (19 Nov 2026). https://doi.org/10.21203/rs.3.rs-11417031/v1 |
| Scaffold-first vs assistant-first: during phase 75.2% vs 66.0% (OR 1.73 [1.12, 2.68]); after withdrawal 24.6% vs 14.4% (OR 2.19 [1.15, 4.14]) | as stated | same | | V | same |
| After withdrawal, only scaffold-first groups beat unsupported students (24.5 to 24.7% vs 9.0%) and frontier LLMs on the same tasks (vs 8.6%) | ORs 3.77 to 3.87 vs unsupported | same | | V | same |
| Radiology residents in RCT: AI platform 1 h + expert review 1 h beat 2 h mentored reading and 2 h AI alone: theory 91.8 vs 82.6 vs 86.2; practical 93.5 vs 81.9 vs 86.8 | 36 second-year residents, 3 groups | One centre (country not read) | Small; immediate test; 1-month follow-up was a survey only | V | Abstract, Academic Radiology 2026. https://www.sciencedirect.com/science/article/pii/S1076633226004381 |
| Radiology residents free to choose used AI in 70% of cases; AI raised inter-rater agreement 22%; residents "resilient" to AI errors above a threshold | 8 residents, 150 chest X-rays | One centre | Very small; no later test without AI | V | Abstract, Insights into Imaging 2025. https://link.springer.com/article/10.1186/s13244-024-01893-4 |
| Scoping review of deskilling: breast radiologists' false-positive recalls rose up to 12% with wrong AI prompts; over 30% reversed a correct diagnosis after a wrong AI suggestion under time pressure (pathology web task); UK cytology volume fell 80 to 85% after HPV primary screening, labs from 45 to 8 ("structural deskilling") | as stated | Physicians | Narrative review to Aug 2025. It calls Budzyn a "multicenter randomized trial"; round 2 file 05 read Budzyn as retrospective observational. The primary reading (round 2) stands | V (abstract) | ESMO Real World Data and Digital Oncology 2026. https://doi.org/10.1016/j.esmorw.2026.100693 |
| A radiology education review recommends: trainee gives a preliminary read before seeing the AI; intentionally flawed AI cases; graduated autonomy (AI help only after baseline competence) | recommendations | Radiology trainees | Recommendations, citing ref 27 | V | Academic Radiology systematic review 2026. https://www.academicradiology.org/article/S1076-6332(25)01036-0/fulltext |
| LLM-made board-prep materials (6,000 Anki cards etc.): retention of participants 58.5%, Net Promoter Score -40 | 41 residents, 24 completers | Korea | Pilot, self-selected users | V | BMC Medical Education 2026. https://link.springer.com/article/10.1186/s12909-026-09704-8 |

I: The medical RCT (Fan et al.) is the clearest 2026 evidence on the ORDER of help. Reasoning scaffold first, then the answer-giving assistant, beat the reverse order, both during use and after withdrawal. It is a delayed-withdrawal test, but the delay length is not in the abstract (not verified).

## 3. Designs that keep the human learning while the AI helps

### 3.1 What is shipped (product pages read)

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Claude Code has four built-in output styles. "Learning" adds `Insight` blocks and, at a "real design decision" (error handling, data structure, business logic), leaves a `TODO(human)` in the file and asks the user to write a few lines with context, task and guidance. "Explanatory" adds only the Insight blocks | 4 styles | Claude Code users | Docs describe behaviour; no outcome data | V | https://code.claude.com/docs/en/output-styles |
| Plugin versions: Learning Output Style asks for "5-10 lines" at decision points; Explanatory Output Style. The Learning plugin page says it "mimics the unshipped Learning output style", while the docs list Learning as built in. So plugin installs are only one route to the mode | Learning plugin 42,241 installs; Explanatory plugin 64,377 installs | Claude Code users | Installs from one legacy route; NOT a measure of how many people use learning mode. Uptake of the built-in style: unknown | V | https://claude.com/marketplace/plugins/learning-output-style ; https://claude.com/marketplace/plugins/explanatory-output-style |
| A secondary guide says Anthropic deprecated output styles on 31 Oct 2025 and reversed it four days later after users objected | dates | n/a | Secondary blog | R (thepromptshelf.dev, Aug 2026) | https://thepromptshelf.dev/blog/claude-code-output-styles-complete-guide-2026 |
| Anthropic's education lead: learning mode came from student talks about "brain rot" and copy-paste | quote | n/a | Journalist interview | V (Engadget, 14 Aug 2025) | https://www.engadget.com/ai/anthropic-brings-claudes-learning-mode-to-regular-users-and-devs-170018471.html |

I: Learning-mode uptake is unknown. Plugin installs (tens of thousands) are only a lower bound from one route. The design pattern is "the agent does the routine part and hands the human the decision part". No outcome study of it was found.

### 3.2 Experiments on interaction designs (2026)

| Design | Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|---|
| Metacognitive feedback on one's own offloading | Feedback that shows users what offloading costs them reduced answer offloading (OR 0.47) and improved the unaided test (OR 1.51). An effort-based reward had no effect | N = 704, 2x2 plus no-AI control, preregistered | Prolific adults; fraction arithmetic; assistant gave answers only on request | Same-session test; simple skill | V | Abstract, arXiv 2609.20143 (Maier, Schwabe, Schneider, Feuerriegel). https://arxiv.org/abs/2609.20143 |
| Written justification before accepting an AI suggestion | Students who had to justify each decision adopted flawed suggestions less: 41% vs 65% (-24 pp); sound suggestions 81% vs 86% (no reduction) | N = 129, randomised inside a course | University writing | Justifications often superficial; 15% still accepted all eight suggestions | V | Abstract and discussion, arXiv 2609.23936. https://arxiv.org/abs/2609.23936 |
| Separate decision per suggestion WITHOUT a reason | Did not reduce uncritical uptake; the reason, not the extra clicks, did the work | same | same | | V | Discussion, same paper |
| Metacognitive scaffolds (goal setting, task decomposition) in AI writing | Better writing quality; boost persists in short-lag transfer with scaffolds removed; better topic recall 3 days later. Scaffolded users rated AI LESS helpful and more demanding while doing better. 119 of 297 (40%) copied the task text as the prompt | 297 workers, 594 essays | Online workers | Compared with default AI chat, not with no AI | V | Abstract and section 5.3, arXiv 2610.30945. https://arxiv.org/abs/2610.30945 |
| Structured elicitation before generation (user states context, picks a direction, explains why) | Deliverable quality +32%; off-task deliverables 34% to 5%; immediate recall higher but not robust | randomised online experiment, n not read | Enterprise strategy task | Self-rating did not track real quality | V (abstract) | arXiv 2610.09593. https://arxiv.org/abs/2610.09593 |
| Six turn-level frictions in a chatbot | All six raised workload, duration and ownership; only some helped recall. "Think Multiplier" improved recall over ChatGPT; "User Echo" (user gives a position first) did not significantly. Access limits (Hold Reveal, Timer Lockout) made users ask for smaller answers and felt distracting | 24, within-subject | Short writing tasks | Small | V (abstract and discussion excerpt) | arXiv 2608.22427. https://arxiv.org/abs/2608.22427 |
| Placement of an "explain the diff" check in a coding workflow | 30-day concept retention: merge-time 68%, post-generation 64%, 24 h after merge 52%, pre-generation 45%, no prompt 41%. Merge-time cost a median 94 s per merge. 31% abandoned the post-generation check within three weeks | 94 engineers, 9 teams, 1,180 merges, 11 weeks, randomised within team | Teams that already paid for a coding agent | **Vendor report, not peer reviewed; the check is the authors' own product feature**; scoring method not published on the page | V for 68%, 41%, 94 s, 31% (page excerpt); R for 64%, 52%, 45% (read only through the WebFetch summariser) | aiworklab report AWL-2026-05. https://aiworklab.com/research-2 |
| "Flawed AI partner" (AlgoGPT: Socratic withholding, or code with deliberate flaws) | Engagement and self-reported metacognition up; 62.2% of users in a "struggling" cohort; authors warn of learned helplessness | 907 students deployed, 155 surveyed | Programming course (authors at NTU, I) | Engagement, not learning gains (authors say so) | V | DIS 2026 paper. https://www3.ntu.edu.sg/home/ofernando/Beyond_the_Perfect_Assistant_DIS2026.pdf |
| CoMeT fading tutor, deeper log analysis: what predicts safe fading is whether the learner's turn is AIMED at the decision under support, not how long or deep it is. Off-target content was followed by concession 65.0% of the time | 30.3%, 25.9%, 20.4%, 33.7% concession after four turn types | Same CoMeT study as round 2 file 05 | Process measure | V | Section 7.1, arXiv 2609.22993v1. https://arxiv.org/html/2609.22993v1 |

I (synthesis of section 3):
1. The working ingredient across studies is "the human states a reason or a goal", not "more clicks" (justification study) and not "a reward" (Maier).
2. Timing matters. In the only placement study (vendor, weak), the check at the natural boundary (merge) won, and the check right after generation was dropped by a third of users.
3. Users rate the helpful friction as LESS helpful (scaffolds study; Bucinca in round 2 file 05). So opt-in learning modes are likely to be under-chosen (I). No vendor publishes an uptake rate.
4. Nearly every test is same-session or up to 3 days. The 30-day number comes from a vendor.

## 4. Screen-aware and camera companions used for teaching (extends round 2 file 02)

Round 2 file 02 covers Clicky/HeyClicky history, Copilot Vision Highlights, DuckyHelper, Cadet, VAIL, the camera tutor, DIGITALCOACH, GuidedCopilot, and the proactive-help evidence. Not repeated.

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Gemini's Mac app (launched April 2026) walked a journalist step by step through Photopea's menus; the writer frames it as teaching you to do it yourself while other desktop apps take control | none | One journalist | Only the lead paragraph was readable (WebFetch 403; Parallel gave an excerpt). Mechanism (screen share, pointing) not read | V (excerpt) | Fast Company, 17 Jun 2026. https://www.fastcompany.com/91559633/this-hidden-google-gemini-feature-can-make-you-a-better-computer-user |
| Gemini Live on Android: share camera or screen; Google says Gemini gives "real time feedback" on a new skill you are learning; examples are mostly shopping, troubleshooting, feedback on your own work | none | Product page | No learning data | V | https://www.android.com/articles/gemini-on-android ; https://blog.google/products-and-platforms/products/gemini/gemini-live-android-tips/ |
| Gemini Guided Learning (Aug 2025): asks questions, checks understanding, quizzes; "won't do it for you" | none | Product blog | Chat mode, not screen-aware | V | https://blog.google/products-and-platforms/products/education/guided-learning |
| Guided Learning in a teacher-led classroom RCT, Sierra Leone: +0.258 SD in math; 1,763 students, 12 schools, 8 weeks; Google says 1.2 to 1.7 years of typical progress | as stated | Junior secondary, Port Loko | Google-run; teachers designed lessons. Round 2 file 05 had this only as R (1,423 analysed, +0.26 SD) | V (Google DeepMind blog) | https://deepmind.google/blog/measuring-the-impact-of-learning-with-ai-in-sierra-leone-and-beyond |
| Eedi and Google: next trial is year-long, 15,000+ students, 26 UK schools, from Sep 2026 | as stated | UK | Announced, no results | V | Eedi press release, 29 Oct 2026. https://www.eedi.com/news/eedi-publishes-full-findings-from-its-most-recent-ai-tutor-trial |
| Google blog on the Eedi RCT: AI tutoring guided rather than gave answers in about 99% of sessions; students worked the math themselves in more than 85% of chats; about 14 problems per session with AI tutoring vs 19 with static hints | as stated | UK, ages 12 to 15 | Vendor blog; the volume loss is Google's own explanation for no gain on the STAR test | V | https://blog.google/products-and-platforms/products/education/impact-studies-uk-italy |

I: Screen-aware teaching is now in mainstream assistants (Gemini Mac app, Gemini Live), but only as a use the vendor describes. I found no outcome study of any screen-aware companion with a test after the session. Round 2 file 02 reached the same result. The Eedi number (14 vs 19 problems) is a general warning for in-flow tutors: dialogue costs practice volume.

## 5. Ambient learning in daily life

### 5.1 Learning in waiting moments and device habits (pre-LLM evidence, still the best field data)

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| WaitChatter: vocabulary quizzes shown while the user waits for a chat reply; words drawn from the chat itself. Users learned 57 new words on average in two weeks (about 4 a day) while exchanging about 170 chats a day, with no extra study time | 20 people, 2-week field study | MIT, Google Chat plugin | Small; quiz at end of study | V | CHI 2015 abstract. http://up.csail.mit.edu/other-pubs/chi2015-waitlearning.pdf |
| Timing: users were most receptive just after sending a message (start of the wait) | | same | | V | same |
| Wait-learning vs ordinary reminders (thesis): recall quiz 28 (SD 20) vs 15 (SD 22) words, p < .01; recognition 34 vs 19, p < .005; flashcards submitted 415 vs 217 | as stated | thesis study, n not read here | Within-subject design not verified | V | Cai thesis, section 6.4. http://up.csail.mit.edu/other-pubs/cjcai-thesis.pdf |
| UnlockApp (a vocabulary task at each phone unlock) and NotificationApp both raised the number of answers over a standard app; users differed in preference; retention NOT measured | 3-week within-subject field study | LMU Munich, during COVID-19 | Exposure only | V | MuC 2021 / arXiv 2109.07944. https://arxiv.org/abs/2109.07944 |
| VocabEncounter: an NLP system writes target foreign words into the web pages the user is reading; user studies showed learning; one-week free-use study, interviews | numbers not read | Japan/US | Effect sizes not verified | V (abstract) | CHI 2022. https://dl.acm.org/doi/10.1145/3491102.3501839 |

### 5.2 Glasses, AR and in-situ labels

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| ARLang: bilingual labels on real objects outdoors. Users preferred it to flashcards | N = 44, between-subjects | Preliminary | Preference, learning result not stated in abstract | V | DIS 2023. https://dl.acm.org/doi/10.1145/3563657.3596090 |
| EARLL: AR glasses detect when the user grabs an object and show its foreign word; latency about 1 s for grab detection | demo | n/a | No study | V | UIST 2024 adjunct. https://jaewook-lee.com/files/papers/UIST2024_EARLL.pdf |
| MRLingo (Quest 3, object detection, quizzes): more usable than a desktop app (p = .0174) | small user study | n/a | Usability, not retention | V | ISMAR 2025 adjunct. https://visvar.github.io/assets/pdf/elshereif2025mrlingo.pdf |
| AiGet: proactive smart-glasses assistant uses gaze, context and profile to offer "hidden knowledge" during walking or shopping; multi-day real-world use; outcome is desirability and low disruption | n not read | University students and staff | No retention test; authors call for longer studies | V | arXiv 2501.16240v2 |
| AR vocabulary in class (Nearpod 360): post-test 22.83 vs 18.39 of 30 (d = 1.17); 1-month retention 90% vs 82% (d = 1.21) | 73 Saudi undergraduates | Quasi-experimental | Not random; classroom, not daily life | V (abstract) | Int. J. Adolescence and Youth 2026. https://www.tandfonline.com/doi/full/10.1080/02673843.2026.2659778 |
| AR vocabulary: post-test gain, but delayed post-test not different (15.81 vs 14.27, p = 0.282) | 95 EFL students | Saudi university | | V | Cogent Arts and Humanities 2023. https://www.tandfonline.com/doi/full/10.1080/23311983.2023.2223010 |

### 5.3 Step-by-step guidance during a physical task (the "GPS problem")

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Better AR signalling (head-mounted) raised first-attempt success and accuracy during guided practice, but gains did not persist without AR; no benefit on retention or transfer | n not read | Procedural folding task | | V (highlights) | Technology, Knowledge and Learning, Nov 2026. https://link.springer.com/article/10.1007/s10758-026-10059-8 |
| Same paper cites a VET meta-analysis: XR effects pre-post d = 1.79 (behavioural), 1.29 (cognitive), 1.31 (affective) while supported, "more ambivalent" at follow-up | as stated | Vocational training | Primary not opened | R (cited in the paper above, Bödding et al. 2025) | same |
| Counter-case: HoloLens 2 procedure training, errors 0.30 vs 1.90 (paper), and the reduction held a few days later without AR | as stated | Moghaddam et al. 2021 | Primary not opened | R (cited in the paper above) | same |
| AR, VR and video training for manual assembly: no difference on objective time or errors, short or long term | n not read | Ergonomics study | | V (abstract) | Applied Ergonomics 2023. https://www.sciencedirect.com/science/article/pii/S0003687023000595 |
| Habitual GPS use: more lifetime GPS goes with worse spatial memory when navigating without it; in 13 people retested after 3 years, more GPS use went with steeper decline in hippocampal-dependent spatial memory | 50 drivers; 13 longitudinal | Regular drivers (country not read) | Small longitudinal sample; correlational | V | Scientific Reports 2020. https://www.nature.com/articles/s41598-020-62877-0 |

### 5.4 Museums

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| LLM guide for AR artworks in a head-mounted device: positive usability; most questions were fact-based; visitors found it hard to know what to ask and felt uneasy speaking aloud in public | 22 visitors, field study | One museum (country not read; authors at Aalborg University, I) | No learning measure | V | Digital Applications in Archaeology and Cultural Heritage 2026. https://doi.org/10.1016/j.daach.2026.e00585 |
| Computer History Museum and Meta Project Aria: AI-guided tour on glasses with spatial-audio navigation; answers drawn only from curator-written knowledge; tested with a blind visitor | demo | Research demo, not public | No outcome data | V | CHM blog, 8 Oct 2026. https://computerhistory.org/blog/ai-guided-tour-project |
| Chatbot vs museum app, art museum: similar time (23 vs 25 min) and listening | 30 visitors (15 + 15) | | No learning measure | V | ACM IMX 2025. https://dl.acm.org/doi/abs/10.1145/3706370.3731650 |

I (synthesis of section 5):
1. Ambient learning has good evidence for EXPOSURE and weak evidence for RETENTION. The two field results with a learning count (WaitChatter 57 words, wait-learning vs reminders) are pre-LLM, small, and vocabulary only.
2. The key design variable is the moment, not the device: start of a wait, the unlock, the grab of an object, the merge in section 3. All are natural boundaries where attention is free.
3. In-situ guidance has the same pattern as AI help at work: it helps while it is on and often not after it is off (AR signalling, GPS). The exceptions (Moghaddam, R) are simple procedures.
4. LLM museum guides moved the problem: visitors do not know what to ask. A guide that asks the visitor first (predict, notice, compare) has not been tested in what I found.

## 6. Cross-cutting synthesis (I unless marked)

What decides whether a person learns while an AI helps them work (ordered by strength of evidence I read):
0. **Which skills decay.** Under cockpit automation, hand skills held and cognitive skills decayed (Casner 2014, 16 pilots, V).
1. **Order of help.** Reasoning scaffold before the answer-giving assistant beat the reverse order during use and after withdrawal (Fan et al., 496 students, V). Radiology "preliminary read before AI" is a recommendation only (V).
2. **A decision each turn, plus months of exposure.** Call-centre agents chose whether to send each AI suggestion; outage performance stayed above baseline (Brynjolfsson et al., V). Coding lab studies, one hour, delegation allowed: skill loss (round 2 file 05; meta-analysis g = 0.14 n.s., V).
3. **The human states a reason.** Written justification cut flawed-suggestion uptake 65% to 41% (V); extra clicks alone did not. Metacognitive feedback on offloading OR 1.51 on the unaided test (V).
4. **Placement at a boundary.** Merge-time check best at 30 days (vendor, weak); wait-learning best at start of a wait (V); proactive help accepted most at a workflow boundary (round 2 file 02).
5. **People rate the helpful friction worse.** Scaffolded writers rated the AI less helpful while doing better (V). Learning-mode uptake is not published by any vendor (open).
6. **Decay is the default.** Half of a procedural skill gain is lost in about 6.5 to 13 months of non-use (V). Delegated skills are non-used skills.

Candidate shifts for learning in the flow of work (I):
- **"Knowledge debt" ledger.** The agent keeps a record of what it did that the human could not do or explain, and settles the debt at boundaries (merge, end of shift) with one short commit-then-compare turn. Arguments: SHIELD names the debt (V), merge-time placement (vendor), decay rates (V).
- **Withdrawal drills.** Planned "AI-off" moments, like the call-centre outages, used as tests and as practice. Aviation regulators already ask for this (FAA SAFO 17007, AC 120-123, V). So the idea is not new in principle. I found no AI knowledge-work tool that schedules it (I).
- **Order by default.** Tools that open in scaffold mode and unlock the answer-giving mode after the human commits. The Fan RCT is the best evidence; no shipped product does this as a default (I, from section 3.1).
- **Expert moves as worked examples in the flow.** The call-centre AI spread top agents' moves; a tool that labels "this is how your best colleague does it" turns help into a worked example (I).

White space (I, from absence in my searches):
- A screen or camera companion with a delayed (7+ day) learning test.
- Ambient LLM learning (glasses, phone) with a retention test; all LLM-era ambient studies measure preference or usability.
- A museum or street guide that asks the learner to predict before it tells.
- A designed "AI outage" schedule to protect skills in AI knowledge work (aviation has the guidance, V; I found nothing for coding, writing or clinical AI).
- A learning-mode uptake rate from any vendor (no number published; round 2 file 05 found the same for study mode).

## Tool log

| Tool | Failure | Time (2026-12-01, session) | Action |
|---|---|---|---|
| Exa search | HTTP 429 free-tier rate limit | 2nd call of the session | Changed to WebSearch and Parallel |
| Exa search | HTTP 429 again (retry after about 10 calls) | middle of session | Stayed on Parallel and WebSearch |
| Exa search | HTTP 429 a third time (retry after about 8 more calls) | late in session | Used Parallel and WebSearch for aviation and apprenticeship |
| WebFetch | HTTP 403 on Fast Company | middle | Used Parallel web_fetch (excerpt only) |
| Parallel web_search / web_fetch | no failures | | |
| WebSearch | 3 calls, worked; returns a model-written summary, so its rows are R | | |

Approximate calls: Parallel 14 (search 10, fetch 6, no failures), Exa 3 (all 429), WebSearch 3, WebFetch 2 (1 failed with 403, 1 worked on a vendor page).

## Still open

- Fan et al. medical RCT: preprint. The delay before the withdrawal test and whether final cases have the same difficulty are not verified (abstract only; one more fetch gave the abstract again). Accuracy falls from about 75% to about 25% in all arms; cause not known.
- Brynjolfsson outage effect size: I read the direction, not a single number.
- Budzyn colonoscopy design: the ESMO review (secondary) says "randomized trial". Round 2 file 05 read the primary paper (V) as retrospective observational. The primary reading stands.
- aiworklab 30-day numbers: vendor report; scoring method not published on the page.
- Gemini Mac app teaching mechanism (pointing, highlights): article excerpt only.
- No retention data for AiGet, VocabEncounter (effect sizes), museum LLM guides, or any screen companion.
- Apprenticeship and OJT: only labour-market meta-analyses found (R). No skill-outcome meta-analysis of cognitive apprenticeship found. EPSS (electronic performance support) experimental literature not searched.
- Apple AirPods live translation and Meta Ray-Ban Display for language learning: no study found in one search.
- Exa was unavailable for the whole session; meaning-based search for older apprenticeship literature was not done.
