# 04 Settings and populations beyond the solo reader (round 3, thread 4)

- Date: 2026-12-01
- Labels: V = read in the source; R = seen only in a secondary source (named); I = my inference.
- Round 2 claims that are already V are cited as "round 2, file 05" and are not verified again.
- Order of topics: 1 low-resource settings; 2 K-12 schools; 3 universities and assessment; 4 workplace and professional training; 5 children and older adults; 6 synthesis.

## 1. Low-resource and global settings: phones, WhatsApp, cost per learner

Already in round 2 (file 05, V): Nigeria Copilot programme (0.31 SD total, 0.21 SD on the school's term exam, extra hours confounded). Not repeated here.

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Rori (Rising Academies): AI maths tutor on WhatsApp, basic phones, low bandwidth. Two 30-minute study-hall sessions a week, about 8 months (Feb to Aug 2023). 11 schools randomised (5 vs 6) | growth score treatment M = 5.13 (SD 7.03) vs control M = 2.12 (SD 6.30); difference 3.01, p < 0.001; effect size 0.36 | Grades 3 to 8, Ghana, Rising Academies' own schools; 637 at baseline, 477 at endline | 25% attrition, school-level randomisation but student-level analysis, ceiling on one test for all grades, developer staff are authors, preprint. arXiv landing abstract says 0.37 and about 1,000 students: versions disagree | V | arXiv v2 full text, section 4.1. https://arxiv.org/pdf/2402.09809 |
| Rori cost | "approximately $5 per student" marginal | same | A projection, not a measured cost (AI for Kind; Dang and Do call it "marginal only") | V (stated) | same; https://aiforkind.org/stories/rori-whatsapp-ai-math-tutor-ghana (R for "projection") |
| A 100-school outside trial of Rori in government schools started in September 2026 | 100 schools | Ghana | No results; details from Rising's own site | R | AI for Kind, 2 Nov 2026, same URL |
| Sierra Leone (LearnLM Team, Google DeepMind, preregistered AEARCTR-0016651): grades 7 and 8, classroom-randomised, Gemini Guided Learning (2.5 Pro, then 3.0 Pro) in 2 of 4 weekly maths periods for 8 weeks (Oct to Dec 2025); pairs share a device ("driver" and "navigator"); teacher designs and leads the lesson. Outside assessor (Oxford MeasurEd), IRT-scaled tests | N = 1,763 enrolled, 48 classrooms, 12 schools, balanced panel 1,423. ITT +0.258 SD (95% CI 0.027 to 0.488, p = 0.029); +0.380 SD for those who reached 12 hours; 69.0% reached 12 h; classes averaged about 15 h. Gemini messages: 76.4% scaffolding questions, 2.1% direct solutions; students sought direct answers in 5.0% of conversations. Effect rose 0.195 SD per SD of baseline maths (CI 0.074 to 0.315). Grade interaction: grade 7 effect -0.078, grade 8 +0.429 more (exploratory, deviates from the prereg plan) | Port Loko District, Sierra Leone, government-supported junior secondary | Developer-run. End-of-programme test only. Classroom randomisation: spillover risk. Transcripts cannot be linked to individual outcomes | V | https://storage.googleapis.com/deepmind-media/LearnLM/learnLM_sierraleone_may26.pdf (Design, Results, Tables C.10, C.14) |
| Rural China (Ma et al., CESifo WP 12837): AI adaptive maths software vs non-personalised practice software on the same schedule vs usual activities, 11 weeks, two 40-minute sessions a week, teacher supervises | AI vs either comparison: -0.04 SD; "rule out all but trivial gains". Recorded use: 262 min (AI) vs 183 min (non-personalised) over 11 weeks against 80 min a week scheduled | Grades 4 to 6, 315 classes, 105 schools, low-income counties of Sichuan; run in 2021 (pre-generative AI) | Not a conversational tutor. AI possibly worse for middle and top achievers (exploratory) | R (Dang and Do; primary not opened) | same |
| Pooled: eight comparisons of AI tutoring with human support or guardrails, four from poorer countries, tests without AI | 0.21 SD (95% CI 0.05 to 0.36); 0.16 SD (-0.04 to 0.37) without the two high-risk-of-bias trials; I2 = 76% | mixed | None measures learning one year later | V (as stated in Dang and Do; underlying review is their IZA DP 18984) | same, "How large, and how certain?" |
| World Bank WDR 2026 background review: 14 RCTs of adaptive and AI tools in ten economies, none low-income | mean 0.125 SD; "no evidence that generative tools outperform" earlier adaptive tools | mixed | | R (Dang and Do citing Burneo et al. 2026) | same |
| Stanford SCALE review: more than 800 papers by Oct 2025, only 20 with strong causal evidence; all but two from high-income countries | 20 of 800+ | K-12 | | R (Dang and Do citing Fesler et al. 2026) | same |
| Who gains: in two of three West African trials, higher baseline achievers gained more (Nigeria also better-off homes) | see Sierra Leone row | | I: AI tutoring can reproduce the private-tutoring pattern; the authors say the same | V (stated by Dang and Do) | same, "Testing who benefits" |
| Benchmark without AI: Mindspark (adaptive software plus teaching assistants, Delhi) | +0.37 SD maths in 4.5 months; similar gains across achievement range | after-school centres, India | pre-LLM | R (Dang and Do citing Muralidharan et al. AER 2019) | same |
| Benchmark without AI: phone-call tutoring (ConnectEd), Botswana: weekly SMS problems vs SMS plus 15 to 20 minute call; 3 h of instruction over 8 weeks | SMS+call +0.12 SD; cost $19 per child (SMS alone $5, not significant); 0.63 SD per $100 (0.89 for full engagers) | 4,500 families, primary age, Botswana, COVID closures | Remote assessment | V | Nat Hum Behav abstract and discussion. https://www.nature.com/articles/s41562-022-01381-z |
| ConnectEd replication, five countries (India, Kenya, Nepal, Philippines, Uganda), about 16,900 children grades 1 to 5, 2021 to 22 | calls +0.327 SD average; Philippines 0.45, Uganda 0.89; SMS alone mixed; about $11 to $12 per child; 3.4 to 3.6 high-quality years of schooling per $100; government teachers as effective as NGO tutors (Nepal, Philippines); 65% increase in share who can divide | out-of-school primary children | Emergency setting; short delay | V (VoxEU column and Nature research briefing, by the authors) | https://cepr.org/voxeu/columns/educating-children-emergencies-global-evidence-five-randomised-trials ; https://www.nature.com/articles/d41586-026-02700-4 |

Reading (I):
1. The interface that works in poorer settings is not a screen app. It is a phone channel people already use (WhatsApp, SMS, a voice call), in a scheduled slot, with an adult in the room or on the line.
2. The cost bar: a human phone call costs about $12 per child (V). On effect size, the phone call (0.33 SD) and Mindspark (0.37 SD) look similar to AI programmes (0.21 to 0.36 SD), but this is an inference across different control groups: ConnectEd controls were out of school during COVID closures, the AI trials' controls had usual schooling (I). The only trial with a same-schedule non-AI arm (rural China, 2021) tested pre-generative adaptive software, not a conversational tutor; it found no advantage over non-personalised practice (R).
3. Gains go to the students who are already ahead, unless the design starts each student at their level (Mindspark, ConnectEd both target level).
4. White space: no trial pairs a WhatsApp AI tutor with a human phone call against the call alone. No trial measures learning a year later.

## 2. K-12 schools: AI tutors at scale, national programmes, district tools

Already in round 2 (file 05, V): Bastani Turkey (-17% on exam with free GPT-4); Khanmigo two-year RCT in Tennessee (0.06 to 0.08 SD per school year, chats not the driver); NUMI proactive tutor (one-week delayed gain 0.031, p = 0.072); Eedi and LearnLM UK (in-platform gains, no Star Maths gain); Tutor CoPilot (+4 pp mastery, tutor-facing); Alpha School (no released data). Not repeated.

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Stanford SCALE review, Nov 2026 update: causal evidence base grew from 20 papers (March 2026) to 52; 42 student-facing, 12 educator-facing; only five new student-facing studies in US K-12 | 52 of 1,686 repository papers tested an intervention (EdWeek); 868 screened, 201 RCT or quasi-experimental, 32 new accepted (BMCC summary) | K-12 and some postsecondary | Synthesis, not meta-analysis; LLM used as first screening filter | V (52, 42, 12, five: SCALE page); R (868, 201, 1,686: BMCC, EdWeek) | https://scale.stanford.edu/ai/evidence-base-review/evidence-base-ai-k12-november-review |
| SCALE key finding: AI "more likely to support learning" when used to understand new material than to produce work; offloading can reduce learning; neither use consistently improves learning | qualitative | same | | V | same |
| SCALE: students report better experiences with AI even when learning does not improve; AI support can improve well-being and confidence | qualitative | same | | V | same |
| SCALE: education-specific AI tools do not always beat general chatbots; interactive formats, adaptive sequencing and use guidance "show promise"; when to give AI support: inconsistent results | qualitative | same | | V (PDF executive summary excerpt) | https://scale.stanford.edu/sites/default/files/The%20Evidence%20Base%20on%20AI%20in%20K-12%20November%202026%20Review.pdf |
| SCALE: "engaging in independent work before consulting AI can temper trust in it" | qualitative | same | Single finding, study not opened | V (exec summary) | same |
| SCALE: one new study: a teacher AI support tool reduced students' motivation and confidence; a broad teaching-support chatbot reduced achievement among students of lower-performing teachers, while targeted real-time tutor guidance (Tutor CoPilot) helped lower-rated tutors | qualitative | teachers | Studies not opened | V (as summarised by SCALE) | same |
| Teacher time: ChatGPT with a guide cut lesson-creation time 27% (weeks 1 to 5) and 31% (weeks 6 to 10); AI share of lessons fell 39% to 29%; no detectable quality difference | Roy et al. 2024 | teachers (UK, per NCTQ about 25 min a week) | | V (SCALE March PDF); R (25 min, NCTQ) | https://scale.stanford.edu/sites/default/files/The%20Evidence%20Base%20on%20AI%20in%20K-12%20Report.pdf ; https://www.nctq.org/research-insights/ai-can-help-students-and-teachers-but-does-it-improve-learning/ |
| ALEKS: study of 3.2 million interactions: students did worse on proctored problems that were easy to paste into a chatbot | 3.2 million | ALEKS users | Observational | R (BMCC OpenLab summary of SCALE) | https://openlab.bmcc.cuny.edu/groups/artificialintelligence/docs/what-52-studies-say-about-ai-and-learning-stanfords-november-2026-evidence-review |
| Estonia AI Leap (TI-Hüpe), 2025/26: 154 of 156 upper secondary schools, about 5,000 teachers, 20,000 students (grades 10 and 11). ITI, a ChatGPT-based tutor app built with OpenAI, gives questions not finished answers | 94% of teachers used AI; 63% redesigned teaching; more than 12,000 students used ITI; teachers report 1.8 h a week saved; professional learning communities in 67% of schools | Estonia | Self-report survey (about 1,000 teachers in each of 2 waves). No learning outcome yet | V | https://e-estonia.com/service/e-education-and-research/ai-leap ; https://tihupe.ee/wp-content/uploads/2026/08/AI-Leap-First-Year-short.pdf |
| Estonia: University of Tartu with Stanford and OpenAI studies impact in about 100 schools with more than 9,000 students; first results expected end of 2026. Student app not extended to grades 5 to 9 while its suitability for younger learners is assessed | 100 schools, 9,000+ students | Estonia | No results yet | V | https://eurydice.eacea.ec.europa.eu/news/estonia-ai-leap-expands-across-general-and-vocational-education |
| Estonia: students' most common recommendation (from 950 students in 18 discussions) was shared teacher-student agreements on when and how to use AI | 950 students, 15 recommendations | Estonia | | V | AI Leap first-year PDF, same |
| South Korea AI digital textbooks: introduced March 2025 (maths, English, CS; 146 designs from 21 providers); reclassified as optional "educational materials" by law in Aug 2025 | adoption 37% (first semester) to 19% (second); 2,095 schools | South Korea | Complaints: inaccuracies, privacy, screen time, workload. Development 12/3/3 months vs 18/9/6 for print | V (Rest of World) | https://restofworld.org/2025/south-korea-ai-textbook ; https://link.springer.com/chapter/10.1007/978-3-032-26816-7_7 |
| Korean state audit (Dec 2025): average use 8.1% in schools that chose the books; 60% of students never logged in (72.8% in high-school grade 1 English) | 8.1%, 60% | South Korea | Reported by Kyunghyang Shinmun via a case-study site; no learning evaluation | R (MarLuc case study) | https://marluc.co.uk/api/seam/cases/south-korea-ai-digital-textbooks/pdf |
| England: DfE and i.AI "AI Tutoring Tools Pioneers": 8 suppliers co-design with schools; tools could reach up to 450,000 disadvantaged pupils (free school meals) in Years 9 and 10; ends March 2027 | 8, 450,000 | England | Vendor page; no outcomes | V (vendor page of one Pioneer, Flint) | https://flintk12.com/uk/ai-tutoring-pioneers |
| UAE: AI-enabled national educator competency assessment, about 15,000 educators | 15,000 | UAE teachers | Assessment of teachers, not learning | V (OECD.AI entry) | http://oecd.ai/en/dashboards/policy-initiatives/ai-enabled-national-educators-competency-assessment |

Reading (I):
1. National programmes in 2025 to 2026 split into two kinds. Estonia trained teachers first, built a tutor that withholds answers, and attached an RCT. Korea pushed a product into classrooms fast, with no test, and use collapsed (8.1% average use, R). The difference is design of the rollout, not the AI.
2. The best-supported role for AI in K-12 is still behind the teacher (feedback drafts, tutor suggestions, planning time). Even there, two new studies show harm to students' motivation and to students of weaker teachers. So "AI for the teacher" is not safe by default.
3. Interface pattern that keeps coming back: AI on the main path (scheduled, teacher-framed), not an opt-in chat icon. Round 2 already showed opt-in use is low (Khanmigo 17% of mistake sessions).

## 3. Universities: AI in courses, assessment change, cheating, oral exams

Already in round 2 (file 05, V): Kestin Harvard physics tutor (0.63 SD, same-session test); UMD course tutor (-0.37 SD final grade, 15% used); Contractor and Reyes (0.21 SD at one week); Barcaui (45-day retention lower with ChatGPT); OpenAI study mode RCT. Not repeated.

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| HEPI 2026 survey (Savanta, Dec 2025): AI use "near universal" | 95% use AI in at least one way (66% in 2024 per The Decoder); 94% use it for assessed work; 12% put AI text directly into assessed work (8% in 2025, 3% in 2024); 65% say assessment changed significantly; only 36% feel encouraged by their institution and 38% are given tools | 1,054 full-time UK undergraduates | Self-report | V (HEPI page); R (66% 2024, from The Decoder) | https://www.hepi.ac.uk/reports/student-generative-ai-survey-2026 ; https://the-decoder.com/95-of-uk-students-now-use-ai-and-their-experiences-couldnt-be-more-divided |
| HEPI 2026: most common uses in assessed work | concepts explained 61%; summarise articles 49%; research ideas 40% | same | | R (The Decoder chart from HEPI report) | same |
| HEPI 2026: fear of being accused of cheating is the most common reason to use AI less | 42% | same | | R (Cherwell quoting HEPI) | https://cherwell.org/2026/11/01/ai-plagiarism-investigations-rise-46 |
| Science 2026 (Chirikov, Kizilcec et al.), SERU survey spring 2024: about one-third use GenAI regularly for assignments; at least 9% used it to cheat (indirect question method); daily users 26% vs monthly users 7%; CS 62% regular use vs arts 24% | 95,000+ students, 20 US public research universities | US undergraduates | 2023 to 24 data (early); self-report with list-experiment style estimate | R (Cornell and Berkeley press releases; paper not opened) | https://news.cornell.edu/stories/2026/05/widespread-ai-misuse-means-higher-ed-must-rethink-assessment ; https://news.berkeley.edu/2026/05/21/the-largest-study-of-ai-use-by-undergrads-is-in-revealing-disparities-in-access-and-in-cheating |
| UK proven AI cheating cases (Guardian FOI): almost 7,000 in 2023-24 | 5.1 per 1,000 students (1.6 the year before); traditional plagiarism fell from 19 to 15.2 per 1,000 | 131 of 155 UK universities replied | Proven cases only: an undercount, AI use hard to prove | V (Guardian lede); R (plagiarism numbers, NDTV) | https://www.theguardian.com/education/2025/jun/15/thousands-of-uk-university-students-caught-cheating-using-ai-artificial-intelligence-survey ; https://www.ndtv.com/world-news/ai-cheating-cases-in-uk-universities-triple-in-a-year-report-8675077 |
| UK survey of about 7,000 students (Gow, Illingworth): 70% use GenAI, 30% do not; 80% agree GenAI increased cheating; more than 10% use it for all or most assessments even when told not to | 7,000 | UK students | Initial findings, not yet published | V (Advance HE blog) | https://advance-he.ac.uk/news-and-views/it-temptation-get-it-do-work-student-experiences-genai-uk-universities |
| Audit of Group of Eight Arts and Humanities assessments, Australia, 2022 to 2026: 15,587 unit records, 53,915 items | 58.6% of 2026 items "highly or very highly exposed" to AI; invigilated exams, orals, vivas, live performance score 0.00 to 0.15; recorded presentations 0.85 | Australian universities | Computational rubric audit, not behaviour | V (results excerpt) | https://www.tandfonline.com/doi/full/10.1080/02602938.2026.2740764 |
| University of Sydney "two-lane" assessment: Lane 1 secure (in person: exams, vivas, interactive orals, practicals) at program level; Lane 2 open (AI scaffolded) at unit level. Green Paper 2026: secure assessment concentrated at progression points | 2024: about 1,900 exams, 220,000+ sittings; oral exam weight 10 to 60% | Sydney | Policy, not an outcome study | V | https://educational-innovation.sydney.edu.au/teaching@sydney/the-sydney-assessment-framework ; https://educational-innovation.sydney.edu.au/teaching@sydney/wp-content/uploads/2026/08/AI-in-Education-at-The-University-of-Sydney-Green-Paper.pdf |
| Systematic review of 72 empirical studies (2024 to 2026) on assessment and GenAI, 24 countries | three design responses: process orientation, authenticity, oral and dialogical approaches | Higher education | Mostly qualitative | V (abstract) | https://link.springer.com/article/10.1186/s41239-026-00627-4 |
| NYU Stern "Viva": voice AI conducts a personalised oral final exam; a council of three LLMs (Claude, Gemini, GPT-5) grades, deliberates, a chair model synthesises; high-disagreement cases go to a human | 36 (Fall 2025) + 37 (Spring 2026) students; mean 22 and 30 min; grading about $0.29 and $0.96 per exam; planning figure about $3.40 per 30-min exam above subscription; about 7x cheaper than two human graders at 1,000 students; human audit on about 3% | One undergraduate AI product-management course | Field report, not controlled. Agreement among AI graders = reliability, not validity against experts | V | https://arxiv.org/html/2603.18221v3 (also CACM, doi 10.1145/3831714) |
| Viva student experience | "tested my actual understanding" 70% then 66%; "more stressful than written" 83% then 63%; preference for AI oral 13% then 25%; written stays about 53 to 57% | same | Voluntary surveys (30 of 36, 32 of 37) | V | same, section 5 and appendix D |
| Viva authors propose the next step: a short pass/fail oral check on every written assignment, about $1 per 10 minutes | proposal | | Not tested | V | same, section 8 |
| Critique: oral exams test confidence as well as learning; a student can rehearse AI answers; anxious students freeze | qualitative | | Opinion (The Conversation, via UniSQ) | V | https://www.unisq.edu.au/news/2026/08/the-conversation-ai-cheating |

Reading (I):
1. The university shift is in assessment, not in teaching. Written work no longer certifies who did the thinking. The answer that is spreading is "talk to me about it": interactive orals, vivas, Q&A after a submission.
2. Voice AI makes the oral exam cheap (cents to a few dollars). This is a new interface for proof of learning. It is also a learning event: the student must produce an explanation under questioning (this is the generation effect and retrieval in one act).
3. The open question is validity and fairness (stress, accents, anxiety), not cost.
4. White space: the oral check is used to certify, rarely to teach. A daily short "explain it back" conversation as practice, with a delayed test, is not studied.

## 4. Workplace and professional training: medicine, law, customer support, trades, coaching

Already covered elsewhere (cite, do not repeat): Autor et al. patent lawyers, seniors +0.45 SD unassisted after 90 days, juniors split (round 2, file 05, V); Wiles et al. BCG consultants, "temporary exoskeleton" (round 2, file 05, V); surgical simulation AI coaching and GPT simulated patients (round 3, file 01); call-centre assistant and aviation automation (round 3, file 03).

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Meta-analysis of RCTs of AI in undergraduate health professions education (JMIR Med Educ 2026): clinical skills, 26 studies (n = 1,711) | LLM personalised learning aids: 9 studies, n = 609, SMD 0.49 (95% CI 0.00 to 0.97), I2 = 83%, very low certainty. Single LLM virtual-patient study SMD 2.53 (low certainty) | Health-profession students | Most studies single session under 3 h (36.4%); 5 studies 2 to 6 months | V (results excerpt) | https://mededu.jmir.org/2026/1/e88933 |
| npj Digital Medicine 2026: structured AI standardised patients (three-layer disclosure architecture). Phase 1: 350 consultations across five LLMs; learner skill explained more variance than model choice (eta2 0.31 vs 0.06). Phase 2 three-arm pilot RCT | n = 58; OSCE gains with AI-SP did not differ significantly from human-SP training; self-efficacy gain largest with AI-SP but not significant after correction | Medical students (China) | Pilot to estimate effect sizes, not an equivalence test | V (abstract) | https://www.nature.com/articles/s41746-026-03372-0 |
| npj 2026, Phase 1b: analysis of 155 live student consultations found systematic failures to elicit safety-critical information: automated curriculum diagnostics without an expert watching | 155 | same | | V (abstract) | same |
| Systematic review, AI-enhanced virtual patients for clinical reasoning: 16 studies, 1,136 participants | 10 of 16 favour AI; history taking and reasoning 7 of 8; by role: tutor/mentor 5 of 6, feedback generator 8 of 10, simulation only 1 of 5 | Health-care students and professionals | Vote count, MMAT quality, no pooled effect | V (abstract) | https://link.springer.com/article/10.1186/s12909-026-10242-6 |
| JMIR 2026 review of 15 GenAI virtual-patient studies: 13 of 15 did not report reliability or validity of instruments; 9 had no control group and no pre-post | 13/15, 9/15 | | | V (excerpt) | https://www.jmir.org/2026/1/e82756 |
| Anesthesiology pilot RCT: SPIKES difficult-news training; deliberate practice with ChatGPT vs a standardised patient plus live instructor | n = 25 (13 vs 12); both improved on a 16-item checklist; no difference reported | Residents and nurse anaesthetist students, one US paediatric hospital | Pilot, small | V (abstract) | https://pubmed.ncbi.nlm.nih.gov/42852079 |
| Customer support, Japan: LLM role-play with a virtual angry customer whose attitude follows rules co-designed with practitioners, plus a virtual coach; randomised vs a matched non-customer scenario; 4-week field study | n = 12 (6 vs 6). Immediate motivation g = 1.11 (CI -0.33 to 2.55); at 4 weeks responsiveness g = -0.26 and productivity g = -0.24; all CIs include zero | Call-centre operators | Feasibility. Authors: reaction measures aligned with content "cannot on their own evidence training effectiveness" | V (abstract) | https://www.frontiersin.org/journals/artificial-intelligence/articles/10.3389/frai.2026.1953650/abstract |
| AI-augmented training in a financial-services call centre (IZA DP 18224): AI tool gives performance feedback on agents' calls to guide training; staggered roll-out | call handling time -10%; larger for short-tenure agents (less hold time); communication style improved more for long-tenure; slight customer-satisfaction gain | 147 agents, 187,839 calls (84 treated, 63 control) | Quasi-experimental, one firm | V (abstract, Table 1) | https://docs.iza.org/dp18224.pdf |
| AI coaching, 2026 preregistered RCT: Claude-based career coach "Leon" vs matched written questionnaire vs no support; 2-week follow-up | N = 517. AI vs control d = 0.33 (p = .016); AI vs questionnaire not significant overall; perceived social accountability mediated the AI-over-questionnaire effect (indirect 0.15, CI 0.04 to 0.31) | Adults, career goals | Preprint; 2-week follow-up | V (abstract) | https://arxiv.org/abs/2603.17887 |
| A 2026 RCT (114 coachees, Human Resource Development International) found substantial effects only for human coaches, not automated AI coaches | 114 | coachees | Seen only in a search summary; methods not read | R (WebSearch summary) | not opened |
| Welding: WeldAR (CHI 2026), AR in-situ guidance vs video instruction, within-subjects, assisted trials plus unassisted transfer tests | 24 novices; authors report AR "enhances composite welding performance" | Novices in a workshop | Numbers not read; transfer test immediate | V (contributions text) | https://dl.acm.org/doi/abs/10.1145/3772318.3791913 |
| Masonry: LLM conversational guidance vs video demonstration for apprentices | exploratory | construction apprentices | LLMs weak at tacit knowledge and tool use in context | V (abstract) | https://journals.sagepub.com/doi/10.1177/14780771261454100 |
| VR for live-line electricians: 124 participants, 4 groups; VR first then traditional gave best retention | 124 | Electricians, energy sector | Group numbers not read | V (abstract and conclusion) | https://ieeexplore.ieee.org/document/10985747 |

Reading (I):
1. Professional training is where AI role-play is spreading fastest (simulated patients, angry customers, difficult conversations). The interface is a conversation with a character whose state reacts to what you say, then feedback from a coach.
2. The evidence is mostly pilots with immediate, self-report or content-aligned measures. The one honest 4-week field test (Japan call centre) found nothing at 4 weeks. The best controlled clinical result (npj 2026) is "as good as a human actor", n = 58.
3. Where AI helps, it is as a tutor or feedback giver, not as a bare simulator (simulation only 1 of 5 favourable, V from the review abstract's vote count). This matches round 2: a consequence alone is not enough; feedback after the attempt matters.
4. A useful new idea: AI simulations as a diagnostic for the curriculum (npj Phase 1b found what all students failed to ask). This turns many practice sessions into data for the teacher.
5. Coaching: the one strong AI result works through felt accountability, not content (Leon). This links to thread 5 (the human layer).

## 5. Children and older adults: what is different

### 5.1 Children

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Xu et al., Child Development (2022 issue): 2x2 RCT, dialogic vs non-dialogic reading, conversational agent vs human partner | 117 children analysed (122 recruited), ages 3 to 6. Agent "can replicate the benefits" of dialogic reading with a human: more narrative-relevant talk, less irrelevant talk, better story comprehension | US preschoolers | Lab session; immediate comprehension | V (abstract via WebFetch) | https://academic.oup.com/chidev/article/93/2/e149/8255019 |
| Xu et al., Computers and Education 2021: agent as supportive as an adult for comprehension; children with the adult gave longer, more lexically diverse, more relevant answers; children with the agent were more intelligible | qualitative | children | Comprehension equal; language production richer with the human | R (WebSearch summary) | https://researcher.draco.res.ibm.com/publications/same-benefits-different-communication-patterns-comparing-childrens-reading-with-a-conversational-agent-vs-a-human-partner |
| Preschoolers trust voice assistants and robots selectively, by past accuracy, but trust humans generally even after human errors | 180 Chinese preschoolers | 2025, J Applied Developmental Psychology | Abstract not opened | R (WebSearch summary) | https://pure.ecnu.edu.cn/en/publications/living-in-a-digital-ecology-childrens-selective-trust-in-technolo/ |
| Ages 4 to 8: with age, children prefer the voice assistant for facts and the human for personal information | n not read | US children | | R (WebSearch summary) | same search; not opened |
| Common Sense Media, July 2025: teens and AI companions | 72% of US teens 13 to 17 used an AI companion at least once; over half use them a few times a month or more; half distrust AI advice; about 1 in 3 users discussed serious matters with an AI instead of a person; about 1 in 3 felt uncomfortable with something it said or did. Recommends no one under 18 use AI companions | 1,060 teens (sample from WebSearch summary), US | Survey; includes general chatbots used as companions | V (press release); R (1,060) | https://about.commonsensemedia.org/press-room/press-releases/nearly-3-in-4-teens-have-used-ai-companions-new-national-survey-finds |
| Estonia withholds its student AI tutor app from grades 5 to 9 while suitability for younger learners is assessed | policy | Estonia | | V | https://eurydice.eacea.ec.europa.eu/news/estonia-ai-leap-expands-across-general-and-vocational-education |
| West African and rural China trials worked with children in grades 3 to 8 in school, with an adult present and school devices (section 1) | | | | V/R as in section 1 | section 1 |

### 5.2 Older adults

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Baycrest and York RCT: 16 weeks of Spanish on Duolingo, 30 min a day, vs BrainHQ brain training vs waitlist | 76 participants aged 65 to 75; language app matched brain training on working memory and executive function, less effect on processing speed; more enjoyment and better adherence than brain training | Healthy older adults, Canada | Small; 16 weeks; partly Duolingo-funded (funders had no role, per authors). PubMed page did not load | R (WebSearch summary of release and paper) | https://pubmed.ncbi.nlm.nih.gov/34694201/ ; https://www.eurekalert.org/news-releases/932612 |
| Litti: chatbot to teach AI literacy to adults 65+, CHI 2025 extended abstract | trend to improved AI literacy, not significant; did not raise trust or sense of safety | Older adults | Small, mixed methods | R (WebSearch summary) | https://arxiv.org/abs/2506.06225v1 |
| JMIR 2026: adults 60+ in China shown a chat interface with safety cues vs baseline | higher verification intention, better trust calibration | Older adults | Vignette survey, not learning | R (WebSearch summary) | https://www.jmir.org/2026/1/e94140 |
| tDCS plus training in older adults (round 2, file 07) | SMD 0.35 | | | V in round 2 | round 2, file 07 |
| No randomised trial found of older adults learning a skill (digital, language, craft) with a generative AI tutor | none | | Search absence, two queries | I | WebSearch |

Reading (I):
1. Children: the agent can match a human on comprehension in a short dialogic reading task, but the human draws richer language from the child. For young children the risk is not only wrong answers. It is a social partner that is always available (72% of teens used companions; a third took serious matters to them).
2. Children's trust in machines is calibrated by track record. This is a design handle: a tutor that shows when it was wrong can earn the right kind of trust.
3. Older adults: the evidence is almost empty. The only trial is a language app for cognition, not an AI tutor. Adherence and enjoyment were the strong signals.
4. White space: AI tutors designed for older adults (voice first, slow pace, learning for its own sake or for a new role) with any outcome trial.

## 6. Synthesis across settings (labels: I unless marked)

### 6.1 Table: setting | what works | measured how | the interface

| Setting | What works (best evidence) | Measured how | Interface |
|---|---|---|---|
| Low-resource schools | Scheduled AI practice with an adult in the room: Ghana Rori 0.36 SD (V), Sierra Leone 0.258 SD (V), Nigeria 0.31 SD (round 2 V). Pooled 0.21 SD (V). A $12 human phone call gave 0.33 SD against out-of-school controls (V) | Tests without AI, end of programme; nothing at one year | WhatsApp on a basic phone; shared school devices; pairs |
| K-12 at national scale | Teacher-first rollouts with a hint-first tutor and an attached RCT (Estonia, results due end of 2026, V). Fast product push failed (Korea: 8.1% use, R) | Adoption, teacher surveys; outcomes pending | Tutor inside school accounts; teacher sets the frame |
| K-12 classroom tools | AI behind the teacher (feedback drafts, tutor suggestions) has the best support, with new warnings on motivation (SCALE, V) | Mixed causal studies, 52 total | Teacher dashboard; suggestions in live tutoring |
| University | Assessment moves to secure, spoken, in-person proof (Sydney two-lane, V). Voice AI orals at about $3.40 per exam (V) | Policy; field report; reliability not validity | Voice conversation with an examiner agent |
| Workplace and professions | AI as tutor or feedback giver on a simulated patient or customer; "as good as a human actor" at best (npj, n = 58, V); 4-week field effect near zero (V) | OSCE checklists, self-report, call metrics | Spoken role-play with a reactive character, then a coach |
| Children | Agent equals human on short dialogic reading comprehension (V); human draws richer language (R) | Immediate comprehension | Voice partner during shared reading |
| Older adults | Almost no AI evidence; language app adherence and enjoyment (R) | Cognitive tests | Phone app |

### 6.2 Findings that cut across settings

1. **The unit that works is a programme, not a chatbot.** Every positive result in schools has a schedule, a place, an adult and a tutor that prompts before it tells. Dang and Do (V) say "judge programs, not chatbots". Pre-generative adaptive software showed no advantage over non-personalised practice on the same schedule (rural China 2021, R); no LLM trial has yet run a same-programme, no-AI arm.
2. **The comparison is not "no AI".** Cheap human channels cost little (phone tutoring about $12 per child, V). Their effects (0.33 SD, V; Mindspark 0.37 SD, R) look similar to AI programmes, but against different controls (out-of-school children for ConnectEd), so "AI has not clearly beaten them" is I.
3. **Gains go to students already ahead** unless the design starts each learner at their level (Sierra Leone +0.195 SD per SD of baseline, V).
4. **Assessment is the place where the interface has already changed.** Universities move proof of learning to speech under questioning. Voice AI makes this cheap. This is also the strongest learning act we know: produce an explanation from memory.
5. **Role-play is the new professional interface,** but its evidence is pilots, immediate measures and self-report. The honest 4-week test found nothing.
6. **The human stays in the loop in every success:** the teacher leading the lesson, the tutor approving drafts (round 2 Eedi), the human auditor of the AI oral exam, the coach whose accountability carries the effect (Leon).

### 6.3 Candidate shifts for learning, from this thread

- **From "submit a product" to "explain it out loud".** A short spoken check after every piece of work, at cents per minute, used first as practice and second as proof. Needs: validity against experts, fairness for anxious and non-native speakers, a delayed test.
- **From "chat with a tutor" to "the tutor arrives on the channel you already use, on a schedule, with a person nearby".** WhatsApp plus a human call; a tutor in the class period, not an icon.
- **From "simulation" to "simulation as a mirror for the teacher".** Thousands of practice conversations show the teacher what every learner fails to ask or do (npj Phase 1b).
- **From "personalisation of content" to "personalisation of accountability".** The AI coach worked through felt accountability (Leon, V); human phone calls worked where SMS did not (ConnectEd, V).

### 6.4 White space (nobody has tried it, from what I found)

- An AI tutor plus a short human call, against the call alone, in a low-resource setting.
- Any AI learning programme with a test one year later (Dang and Do: none, V).
- A daily spoken "explain it back" check used as practice, with a 14-day or later test.
- AI role-play training with a delayed transfer test on the real job (real patients, real customers).
- AI tutors designed for older adults, with any outcome trial.
- AI tutors for young children that hand the social part back to a parent (co-reading designs where the agent prompts the adult).

### 6.5 Three-view check

- Researcher: most settings have only immediate or end-of-programme tests, and developer-run trials (Rori, Sierra Leone, Eedi). The cleanest design lesson is the rural China arm (pre-generative software): compare against the same programme without AI. No LLM trial has done this yet.
- Teacher: in every setting the learner had to produce something (an answer to a hint, a spoken explanation, a role-play reply) before feedback. The settings that work keep a person who frames and closes the session.
- User: people use what arrives on their usual channel at a set time (WhatsApp, the class period, the exam). Opt-in tools die (Korea 60% never logged in, R; round 2 Khanmigo 17%).

## Tool log

| Tool | Failure | Time | Action |
|---|---|---|---|
| Exa search | HTTP 429, free MCP rate limit | first call of the session, 2026-12-01 | Switched to Parallel |
| Parallel web_search | free-tier rate limit | about the 10th Parallel call (children topic) | Switched to WebSearch and WebFetch |
| Exa search (retry) | HTTP 429 again | about 12 calls later | Stayed on WebSearch and WebFetch |
| WebFetch on PubMed 34694201 | page needs cookies, no abstract | once | Label kept as R |
| WebFetch Common Sense | 301 redirect | once | Fetched the redirect URL |

| Parallel web_fetch (retry) | worked | about 15 calls after the rate limit | Read the Sierra Leone report in full |

Approximate calls: Parallel 10 (1 failed); Exa 2 (both 429); WebSearch 6; WebFetch 5.

Label count (claim table rows): about 44 V, 17 R, 1 I; about 8 rows mix V and R. Many V items are read at abstract or executive-summary level, not full text.

## Still open

- Primary papers not opened: rural China (Ma et al., CESifo 12837), Dang and Do IZA DP 18984 (pooled review), WDR 2026 background review, Science 2026 SERU paper, HRDI 2026 human vs AI coaching RCT, Baycrest Duolingo paper.
- Khanmigo district roll-outs beyond the Tennessee trial: not searched this round.
- National programmes not checked: China, India (e.g., state AI tutors), UAE student-facing AI, Singapore, Brazil. England Pioneers programme: only a vendor page read.
- Law, aviation, sales: no new AI training outcome study found in this thread (law and aviation in round 2 file 05 and round 3 file 03).
- Older adults: no generative AI learning trial found (two searches only).
- Children under 8 with LLM tutors (not pre-LLM agents): not found.
- Validity of AI-graded oral exams against blinded expert graders: not found.
