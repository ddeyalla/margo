# Round 3, thread 6: the 10 to 30 year view

- **Standard:** ASD-STE100
- **Date:** 2026-12-01
- **Read first:** round 2 files 01 (interface theory), 03 (science fiction), 10 (critics). I do not repeat their V claims. I cite them as "round 2, file X".
- **Labels:** V = read in the source. R = seen only in a secondary source (named). I = my inference.
- **Scope:** any learner, any subject, any setting.

## T1. What is worth learning when AI can do the task?

Round 2 already has (do not repeat): Bastani et al. 2025 (practice up, exam down); Shen and Tamkin 2026 (AI coding, lower mastery, -17 points on a quiz); ACCEPT colonoscopy deskilling; Brynjolfsson, Li, Raymond (novices gain most); Matusov "magic pill" study (people refuse the pill for "ontological" learning). See round 2, files 10 (T12) and 03 (section 4).

New evidence, 2025 to 2026:

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| A 2x2 RCT: causal-reasoning training vs ChatGPT access. ChatGPT raised expert-rated scores; causal training did not. Causal training raised mechanism reasoning, falsification logic and diversity of ideas; ChatGPT did not raise diversity. | N = 1,053 first-year undergraduates, 13 classes; ChatGPT +0.86 points on a 1-5 rubric (control 2.09); causal training: mechanisms about +0.55 SD, falsifiability about +0.85 SD, within-solution diversity about +0.5 SD | Bocconi University, Nov 2025, one business case | One task, one day; randomised by class; rubric rewards codified content that LLMs know well (the authors say so) | V | Asirvatham, Betti, Brown, Camuffo, Chatterji et al., OpenAI and Bocconi, Aug 2026, abstract, sections 1, 4, 5; https://cdn.openai.com/pdf/novices-and-llm-august-2026.pdf |
| The same authors: the assessment system "does not value" the effect of causal training; raters disagree more on those solutions. | qualitative | same | | V | same, section 5 |
| Professionals using the same agentic data tool: those who delegated more finished more of the task but more often produced invalid solutions. Experts gave up completion to decompose the task and check the agent. | n = 20 professionals, think-aloud; a real US hiring assessment | data science | small, qualitative | V | Ma, Khape, Pang, Koedinger, Wu, Suri, Iqbal 2026, arXiv 2610.14660, abstract and conclusion; https://arxiv.org/abs/2610.14660 |
| GenAI lifted novices to the level of professionals without GenAI on project-planning tasks; novices and professionals gained equally. | numbers not read | project management | | V (text excerpt, numbers not verified) | Hettrich et al. 2025, Creativity and Innovation Management; https://onlinelibrary.wiley.com/doi/10.1111/caim.70002 |
| Individuals with AI matched the performance of two-person teams without AI; AI removed the R&D vs commercial silo in ideas. | 776 (NBER) / 791 (journal) professionals | Procter & Gamble, product innovation | one company, one-day task | V (abstracts) | Dell'Acqua et al., NBER w33641 (2025); Organization Science 2026, doi 10.1287/orsc.2025.20702 |
| Position paper: AI is an "equalizer" on well-defined tasks with explicit criteria and an "amplifier" of expertise on ill-defined, tacit, high-stakes tasks. Three layers of human contribution: problem definition, quality judgment, iterative direction. | none (observations of one small team) | software team | opinion with literature, not a test | V (that the paper says it) | An 2026, arXiv 2512.10961v2, section 3; https://arxiv.org/html/2512.10961v2 |
| Employers expect 39% of workers' core skills to change or become outdated by 2030 (44% in 2023; 57% in 2020). Analytical thinking is the top core skill (7 of 10 companies). Curiosity and lifelong learning rise. Manual dexterity falls (24% of employers expect a decrease). | 39%; 7 of 10; 59 of 100 workers need training by 2030; 85% of employers plan upskilling | >1,000 employers, 14 M workers, 55 economies | employer survey; a forecast, not a measure | V | WEF Future of Jobs Report 2025, digest; https://www.weforum.org/publications/the-future-of-jobs-report-2025/digest/ |
| Young workers (22-25) in AI-exposed occupations: employment 19% below the trend of less-exposed peers by June 2026 (15% at July 2025). No gap for experienced workers. Mostly through less hiring. Declines concentrate where AI automates; where AI complements, employment is flat or up. | 19% | US, ADP payroll, millions of workers | descriptive, not causal; attenuates with education controls; some pre-trends (authors) | V | Brynjolfsson, Chandar, Chen, "Canaries in the Coal Mine?", revised 2026-08-12; https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence |
| Census administrative data: early-career (22-24) employment in the most AI-exposed quintile of industry-state cells fell 12% over 10 quarters after ChatGPT; hiring largely recovered by early 2025. | 12% | US QWI | some pre-COVID trend shifts | V (abstract) | Tucker 2026, CES-WP-26-27; https://census.gov/library/working-papers/2026/adrm/CES-WP-26-27.html |
| Counter-paper: the early-career decline is confounded with work-from-home exposure. | 243 M hires; 407 M postings; US, UK, CA, AU | | verdict "premature" | V (abstract) | Lambert and Schindler 2026, LSE CEP DP 2193; https://cep.lse.ac.uk/pubs/download/dp2193.pdf |
| Proposed mechanism: AI substitutes for codified (book) knowledge, the "expert" part of an entry-level job, and complements tacit knowledge from experience. Occupation experience premium correlates positively with AI exposure. | 205 occupations | US BLS | correlation | V | Davis, Dallas Fed, 2026-02-24; https://www.dallasfed.org/research/economics/2026/0224 |
| Karpathy: pre-AGI education is useful for climbing the economic ladder; post-AGI education becomes like the gym or entertainment; learning should feel like effort. | none | | sources differ on the exact words | R (Analytics India Magazine; a Substack) | https://analyticsindiamag.com/ai-features/education-should-feel-like-going-to-the-gym-for-your-brain |

What this means (I):

1. The evidence now splits cleanly. On tasks with explicit criteria that the model knows, AI equalises: novices with AI look like experts (Bocconi, Hettrich, P&G). On tasks where the output must be judged, or is ill-defined, knowledge in the head decides whether the result is valid (Ma et al.; Shen and Tamkin in round 2). So "what is worth learning" has a precise answer for the next decade: **the knowledge you need to judge, decompose and direct**, plus the reasoning habits that AI does not supply (mechanism, falsification, diversity of ideas).
2. The Bocconi result is the clearest sign of a measurement problem: our rubrics reward what the model is good at. A trained skill that changes how people think did not show in the score. The 10-year risk is that schools and employers keep measuring the AI-equal part and stop teaching the rest.
3. The labour-market data suggest a possible threat to learning itself, not only to jobs: **the entry rung where tacit knowledge was learned may be thinning** (19% gap in ADP data). This is descriptive and contested: the Census paper says early-career hiring "largely recovered" by early 2025, and Lambert and Schindler say the decline is confounded with work from home. If AI takes the codified tasks that juniors used to learn on, the apprenticeship that built experts loses its first steps. This is a learning problem that no tutor app addresses: where does a person get the experience that AI cannot give?
4. Two motives for learning separate: instrumental (falling, because AI does the task) and intrinsic or identity (Matusov in round 2; Karpathy's "gym"). A 30-year design must serve the second without the first, as sport and music already do.

## T2. Credentials, schools, teachers and the course as a unit

Already verified in round 3 (do not repeat): assessment reform (Sydney two-lane, Group of Eight audit, oral exams, HEPI 2026), teacher time studies, Estonia AI Leap (file 04, sections 2 and 3); the course of one loses the shared page, peers and credential, and the MAIC 40.9% dropout (file 02).

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Firms that dropped degree requirements raised non-BA hiring into those roles by about 3.5 points, but this reached "not even 1 in 700 hires" in 2023. 37% of firms made real change, about 45% "in name only", about one fifth backslid. | 3.5 pp; 0.14% net; ~97,000 of 77 M yearly hires; 11,300 roles | large US firms, 2014 to 2023 | career-profile data, not admin data | V | Sigelman, Fuller, Martin 2024, Burning Glass Institute and HBS, executive summary; https://www.hbs.edu/ris/Publication%20Files/Skills-Based%20Hiring_80b90afa-f6b5-4de9-b7f8-5d8232ce20e2.pdf |
| Administrative data: employers cut degree-required postings by more than 10%. Non-college workers who moved to decredentialed jobs earned 12 log points (about $4,600 a year) more than matched workers, for at least 5 years. But non-college hiring rose only 1.2 points. | β = 0.124 (95% CI 0.042-0.206); +1.2 pp (0.5-2.0); 446,500 job starts | US, 2011 to 2021 | observational matching | V (abstract) | Lyttelton, Nelson, Wilmers 2026, Nature Human Behaviour, doi 10.1038/s41562-026-02610-5; https://www.nature.com/articles/s41562-026-02610-5 |
| Firms that dropped degree requirements raised the share of hires with non-degree credentials by only 2 points. Most firms do not swap the degree for another credential. | 2 pp; >1,000 employers | US | | V | Burning Glass Institute and OneTen 2026, "Credential Fluency"; https://www.burningglassinstitute.org/s/OneTen-Report-03022026.pdf |
| Global teacher gap: 44 million more teachers needed by 2030 (2024 report); updated to 50 million on top of 107 million now (Oct 2026). 58% of the need is replacement of leavers. Primary teacher attrition doubled 4.6% to 9% (2015 to 2022). | 44 M; 50 M; 107 M; 58% | world | projection, a forecast | V | UNESCO Global Report on Teachers 2024, key messages; UNESCO news 2026-10-05; https://www.unesco.org/en/articles/new-unesco-data-every-two-teachers-world-needs-one-more |
| US teachers: 60% used an AI tool in 2024-25; 32% weekly. Weekly users estimate 5.9 hours saved per week (about six weeks a year). Use is mostly preparation, worksheets, admin; one-to-one instruction only 14%. | n = 2,232, RAND American Teacher Panel | US public K-12 | self-estimated time; no learning outcome | V | Gallup and Walton Family Foundation, 2025-06-24, methods section; https://news.gallup.com/poll/691967/three-teachers-weekly-saving-six-weeks-year.aspx |

What this means (I):

1. **Credentials are sticky.** A decade of "skills-first" pronouncements moved real hiring by fractions of a point. A generated, personal course gives no signal that an employer reads (round 3, file 02). So for the next 10 years the degree probably stays as a filter, while its content loses value as a proof (written work no longer proves who thought; file 04). The gap between the two is the opening: a **proof of capability** that is cheap, trusted and portable. Nobody has it at scale. The evidence says a credential works only when an employer links it to a business-critical skill (OneTen report).
2. **The teacher is a scarce resource, not a replaceable one.** The world needs 50 million more teachers by 2030, and AI so far saves teacher time on preparation and admin, not on human contact. The likely 10-year role (I): the teacher designs and orchestrates (Chumlig in Rainbows End, round 2 file 03); the machine does practice, feedback and paperwork. In places with no teacher, the question is whether a phone tutor plus a less-trained adult can fill the role (file 04 has the phone-tutoring evidence).
3. **The course as a unit.** When a course costs one minute to generate, the course stops being the scarce thing. What stays scarce: a trusted standard of "done", a cohort, and a credential. I expect the unit to split into three parts sold separately: content (free, generated), practice with feedback (cheap, AI), and certification plus community (expensive, human). This is inference only.

## T3. Forecasts, scenarios and usage data from serious sources

Two kinds of row. **F** = a forecast or scenario (not evidence of what will happen). **D** = data on what people do now.

| Kind | Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|---|
| F | OECD four scenarios for schooling to 2040: (1) Schooling extended; (2) Education outsourced (learning markets); (3) Schools as learning hubs (open walls, community, museums, libraries; strong teacher professionalism); (4) Learn-as-you-go (school dismantled; AI, VR, IoT; "the teaching professional has vanished"; learners are "prosumers"; risk of high social fragmentation). OECD says scenarios are not predictions. | 4 scenarios, horizon ~20 years | OECD countries | written 2020, before generative AI | V | OECD 2020, *Back to the Future of Education*, ch. 4, infographic 4.1, box 4.5; https://www.oecd.org/content/dam/oecd/en/publications/reports/2020/09/back-to-the-future-of-education_4fa8c90a/178ef527-en.pdf |
| F | OECD names a tension: the physical school is where students "encounter others very different from themselves"; scenarios 2 and 4 risk losing it. | qualitative | | | V | same, ch. 5 |
| D/F | OECD Digital Education Outlook 2026: general-purpose GenAI raises task performance without learning gains; the advantage "disappears – and sometimes reverses" in exams without access. Educational GenAI tools with a pedagogical purpose show sustained gains. 37% of lower secondary teachers used AI for their job in 2024 (TALIS); 72% think AI can harm academic integrity. | 37%; 57%; 72% | TALIS 2024 teachers | synthesis of others' studies | V | OECD Digital Education Outlook 2026, key messages page; https://www.oecd.org/en/publications/oecd-digital-education-outlook-2026_062a7394-en.html |
| F | OECD Trends Shaping Education 2025 frames questions, not forecasts: AI reshapes the labour market; education must foster lifelong learning; digital divide. | none | | "the questions raised ... are suggestive" (OECD) | V | https://www.oecd.org/en/publications/trends-shaping-education-2025_ee6587fd-en.html |
| F | UNESCO International Commission on the Futures of Education: a "new social contract for education"; education as a "common good"; learning throughout life; built from a consultation of about one million people. Digital technology "cannot and should not replace" teachers (UNESCO Courier special edition). | ~1 M consulted | world | normative, not a forecast of technology | V | UNESCO 2021, *Reimagining our futures together*, doi 10.54675/ASRB4722; https://www.unesco.org/en/articles/reimagining-our-futures-together-new-social-contract-education |
| F | WEF: 39% of core skills change by 2030; 59 of 100 workers need training (see T1). | | employers | survey forecast | V | T1 |
| D | ChatGPT used by about 10% of the world's adult population by July 2025. 10.2% of all user messages are requests for tutoring or teaching; non-work use grew from 53% to over 70% of messages. | ~1.1 M sampled conversations, May 2024 to June 2025 | consumer plans | automated classifier; company authors | V | Chatterji, Cunningham, Deming et al. 2025, "How People Use ChatGPT", NBER w34255, abstract and section on use cases; https://www.nber.org/papers/w34255 |
| D | Anthropic: ~47% of student conversations were "Direct" (answers with minimal engagement); four patterns at 23-29% each. Claude's outputs in student chats were mostly Bloom "Create" (39.8%) and "Analyze" (30.2%). Computer science 36.8% of conversations vs 5.4% of US degrees (secondary sources report 38.6%, possibly a transposition). | 574,740 academic conversations, 18 days | higher-education email accounts | Bloom codes describe the AI's work, not the student's; sample may include staff | V (Anthropic page for 47%, four patterns, CS); R for the Bloom % (The Decoder; omnipedia summary) | Handa, Bent et al., Anthropic, 2025-04-08; https://www.anthropic.com/news/anthropic-education-report-how-university-students-use-claude |
| D | Educational and scientific tasks rose from 9% to 12% of Claude conversations from early to late 2025; "directive" (delegation) use is rising. | 9% to 12% | Claude users | secondary digest of Anthropic Economic Index | R (Taylor 2026 educator digest) | https://sjtylr.net/wp-content/uploads/2026/04/anthropic-research-techniques-educator-digest-if-you-useme-ai-sjtylr.pdf |
| D | World Bank RCT, Nigeria: six-week after-school ChatGPT-4 English tutoring with teacher guidance, +0.31 SD on the final test; effects also on the end-of-term curricular exam. | 0.31 SD (ITT); English 0.24, digital 0.14, AI 0.31 | first-year secondary, 9 public schools, Benin City | 52% of eligible students volunteered; six weeks | V (paper abstract) | World Bank 2025, "From Chalkboards to Chatbots"; https://documents1.worldbank.org/curated/en/099548105192529324/pdf/IDU-c09f40d8-9ff8-42dc-b315-591157499be7.pdf |

What this means (I):

1. **The informal tutoring system is already the largest in history.** At about 10% of world adults using one chatbot and about 10% of messages being tutoring or teaching, an unplanned, unsupervised tutoring system now runs beside every school. The OECD's own evidence says this general-purpose form raises performance and not learning. So the 10-year question is not "will AI tutor people" (it already does) but "which form wins": the answer machine or the designed tutor.
2. **Of the four OECD scenarios, 2026 is closest to a mix of 2 and 4 at the edges, with 1 in the centre.** Schools persist (scenario 1); learning markets and on-demand AI grow beside them (2, 4). Scenario 3 (schools as hubs) is the only one that keeps both the teacher and the "encounter with others". Nothing in the evidence I read says which will dominate. The forecasts are all normative or questions, not predictions.
3. The serious forecasters (OECD, UNESCO) agree on one point that the product market ignores: **the social function of school** (care, encounter, common good). A future learning interface that serves only the individual learner competes with scenario 4, which OECD flags for "high social fragmentation".

## T4. Science fiction of whole learning societies

Round 2 file 03 already catalogues 27 works, mostly one learner with one tutor or tool (Diamond Age, Rainbows End, Profession, The Fun They Had, Anathem and others). I add works where **a society's way of learning** is the subject. I list a work only where I read an analysis page. All four are utopias without AI tutors; that absence is itself a finding.

| Work | How the society learns | What fails or is warned | Label | Source and URL |
|---|---|---|---|---|
| Le Guin, *The Dispossessed* (1974), Anarres | Learning centres with no tuition, no prerequisites, no exams; study "at the rate of curiosity" (thesis reading); children taught to share from kindergarten. | Bedap: education "has become rigid, moralistic, authoritarian"; children "parrot Odo's words as if they were laws". The free system decays into conformity in one or two generations. | V (quotes of the novel in two analyses) | IJHSSI 2016 analysis, p. 81 quote; Humboldt State thesis 2023; https://ijhssi.org/papers/v5(11)/version-3/E05110302633.pdf ; https://digitalcommons.humboldt.edu/cgi/viewcontent.cgi?article=1718&context=etd |
| Piercy, *Woman on the Edge of Time* (1976), Mattapoisett | No separation of work and school: "We never leave school and go to work. We're always working, always studying." Children join adult work; everyone teaches; elders are the main educators; education of senses, feeling and body ("inknowing", "outknowing"), not only memory and intellect. A rite of passage alone in the wilderness, then three months without contact with parents, to break dependence. | Rejects "a head full of facts in boxes". The utopia is fragile: it must be fought for against a dystopian future. | V (novel quotes in Moylan and Rzepa analyses) | Moylan, *Demand the Impossible* (2014 ed.), OAPEN; Rzepa (AMU repository); https://library.oapen.org/bitstream/handle/20.500.12657/92546/9783035306101.pdf |
| Huxley, *Island* (1962), Pala | Theory is always applied; "all living is relationship" taught in fields and villages; scepticism trained (scarecrow puppets of gods: "all gods are homemade"); educational games for logic; self-control and attention trained as subjects. Will Farnaby: in his English school "we only got to know words". | — | V (quotes in analysis) | Rzeszów University repository, "The role of Buddhist philosophy in Huxley's Island", p. 179; https://repozytorium.ur.edu.pl/server/api/core/bitstreams/a839ba5a-a4e3-4d7b-9f29-8fb510a03120/content |
| Gilman, *Herland* (1915), via Moylan | Education is not formal schooling but "the process by which values permeate an entire social fabric". Moylan: most utopias "neglect the central role of education". | — | V (Moylan's text) | Moylan 2014, same OAPEN PDF |

What this means (I):

1. Round 2 found that fiction's learning machines are always one-to-one and usually warnings. The positive fiction of **learning societies has no machine at all**. Their common features: learning is fused with real work (Mattapoisett, Pala); the whole community teaches, including elders; the senses, body and attention are trained, not only memory; curiosity sets the pace (Anarres).
2. Their common failure (Anarres) is the one AI could make worse or better: a free system that hardens into parroting. A machine that answers every question in the approved words is the Anarres failure at scale.
3. No fiction I found shows a society where AI is the medium of a *shared* learning culture. That is white space in the imagination as well as in products: AI that connects learners to work, elders and each other (Mattapoisett with machines), rather than a private tutor in each room (The Fun They Had).

## T5. Interface trends that are new in 2026, and what each means for learning

Round 2 file 01 covers interface history and gives a model of 11 dimensions (D1 to D11). It splits them into "convenience" dimensions (D1 initiative, D2 locus of method, D3 bridge of execution from the system side, D5 representation, D6 location, D7 modality) and "becoming" dimensions (D3 from the user side, D4 who judges, D8 outsourcing or transformation, D9 author of the model, D10 what the user must become). I use that model here.

| Trend | Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|---|
| Generative UI | Model builds a custom interactive page per prompt. Raters preferred it over Markdown 82.8% of the time (LMArena prompts); Elo 1736 vs expert-made sites 1800 and Markdown 1438; comparable to experts in 50% of cases. Error rate fell from 60% (Gemini 2.0 Flash-Lite) to 0% (Gemini 2.5 Flash and later). Generation takes "a minute or two"; speed was excluded from ratings. Education is named as a key use. | 100 prompts (8 excluded), 2 raters each | human raters | preference, not learning or task success | V | Leviathan et al., "Generative UI: LLMs are Effective UI Generators", arXiv 2604.09577v1, section 3, Tables 1-3, limitations; https://arxiv.org/html/2604.09577v1 (an earlier PDF version reports Elo 1710.7 and 44%) |
| Agents (long tasks) | METR: the length of task (in human-expert hours) that frontier agents finish at 50% success doubles about every 3.61 months (95% CI 2.08-4.94). In March 2025 the best was about 1 hour. Naive extrapolation reaches 200 hours by July 2027. On judgment tasks without a quick check, models still trail human experts. | 3.61 months; 15 models; 36 new tasks | mostly software, ML, cyber | METR says measures are getting harder; only 9% of new human-time estimates from real baselines (R, tracker) | V | METR Q4 2026 capability update, 2026-11-20, summary and section 3.C.1; https://metr.org/blog/2026-11-20-q4-2026-capability-update |
| AI glasses | Meta sold more than 7 million smart glasses last year and held more than 80% of sales in H1 2026 (Omdia). Ray-Ban Display (display in one lens plus gesture wristband) from $799, 6 h battery; expanding to Europe. | >7 M; >80% | consumers | market analyst data via Statista | R (Statista citing Omdia) | https://www.statista.com/chart/36693/estimated-number-of-ai-glasses-sold-worldwide ; EssilorLuxottica press release 2026-09-24 |
| Brain-computer interfaces | Neuralink: FDA approval (2026-11-25) for the LINK Pivotal Study in ALS; "over 30 implanted participants" in feasibility studies; thousands of hours of use. | >30 participants | people with severe paralysis | medical device; company page | V | https://neuralink.com/updates/neuralink-receives-fda-approval-to-launch-link-pivotal-study/ |
| BCI | Paradromics: first participant (woman in her 60s with motor neuron disease) uses a fully implanted BCI for real-time speech and text; distinct signals for attempted and imagined speech. | n = 1 | patient | company release | V | https://paradromics.com/news/paradromics-achieves-real-time-speech-connexus-brain-computer-interface/ |
| BCI | Synchron paused trials of its second-generation device after it underperformed in early participants. | — | patients | news report | R (WIRED, 2026-11-12) | https://www.wired.com/story/synchron-pauses-trials-of-its-brain-implant-due-to-performance-issues/ |

What each means for learning (I), with the dimensions it moves:

| Trend | Dimensions moved | Meaning for learning |
|---|---|---|
| Generative UI | D5 (representation), D3 from system side | The authoring cost of an explorable or simulation falls to about one minute. This is the "long nose" event round 2 predicted (Victor and Kay's ideas become cheap). But it is still the system that authors (D9). A learning use must hand the authoring to the learner: the learner states the model and the machine builds the page from it. Preference is not learning: nobody has measured whether a generated explorable teaches more than text. |
| Agents with week-long horizons | D1, D2, D3 (all convenience) | In 2 to 5 years, a person will delegate most well-specified work of a week or more. What remains human is the part METR shows is still weak: judgment where no quick check exists. This matches T1 (amplifier zone). So the curriculum shifts toward specifying, decomposing, checking and judging. Caution (I): judgment may also be automated later; METR measures only a few judgment tasks (5 of 36, R: Frontier Now summary). |
| AI glasses | D6 (location), D7 (modality) | The companion moves from the screen to the eye, with a camera that sees what the learner sees. This makes learning in the flow of physical work possible (trades, labs, sport, cooking, a museum). It is a convenience move: round 2 found that new modalities alone did not raise learning. The value is where the learner already works with the hands. |
| Brain-computer interfaces | D7 (modality) for patients only | For the 10-year view, BCIs are a medical communication channel for a few dozen people. Nothing I read shows any path to "uploading" knowledge (round 2 type A fantasy). Within 30 years the most a learning designer can plan for is a faster input channel, not a faster way to build knowledge in the head. Label: I, from the absence of any such claim in the trial pages. |

Finding (I): **all four 2026 trends move convenience dimensions.** None moves a becoming dimension by itself. This is the same pattern round 2 found for every past shift. The design work for learning is to use the new convenience (cheap generated simulations, agents, glasses) to move D4, D8, D9 and D10.

## T6. Candidate fundamental shifts for learning

All shifts are **I** (my inference). Each names the V evidence it stands on. They are not organised around "commit first" (brief, section 3.4). The past interface shifts each changed *what the human does* (type a command, point, touch, state an outcome). Each candidate below changes what the learner does, and each moves a becoming dimension (round 2 file 01).

### S1. From learning to produce, to learning to judge and direct

- **The shift:** for any task inside the AI frontier, the learner's job changes from producing the work to specifying it, decomposing it, checking it and defending it. The core learning act becomes "judge this output, with a reason, before you see the verdict".
- **Stands on:** equaliser vs amplifier split (Bocconi RCT, P&G, Hettrich: AI equalises on codified tasks; Ma et al.: delegation gives invalid work unless the user can evaluate); METR: judgment is where models still trail experts; Shen and Tamkin (round 2): debugging is where knowledge in the head shows.
- **What must be true:** judging skill can be trained without first learning to produce (open: recognition is weaker than production, round 2 file 10, T9); the target domain has a ground truth or expert consensus for feedback.
- **Distance today:** near. Generated candidates with planted faults are cheap now. Missing: evidence that judge-training transfers, and assessments that score judgment (the Bocconi rubric could not see it).

### S2. Synthetic apprenticeship: experience on demand

- **The shift:** the entry rung where people got experience may be thinning (T1, contested). The replacement is a simulated workplace: AI customers, patients, clients, codebases and crews that give a novice hundreds of graded cases before the first real one, with a human mentor reviewing.
- **Stands on:** Canaries 19% gap for 22-25 year-olds in AI-exposed jobs, mostly through less hiring (descriptive); Dallas Fed: AI substitutes for codified knowledge, complements tacit experience; round 3 file 04 has AI role-play and simulated-patient studies; fiction: Ender's Game and Edge of Tomorrow loops (round 2 file 03), Mattapoisett's fusion of work and study (T4).
- **What must be true:** tacit knowledge can be built from simulated cases (perceptual learning evidence suggests partly, round 2 file 10, Kellman); an employer accepts simulated experience as proof.
- **Distance today:** medium. The simulations exist in medicine, sales and support. Missing: a credential that employers read, and evidence that simulated hours transfer to real performance.

### S3. Proof of capability replaces proof of attendance

- **The shift:** written work no longer proves who thought (file 04), and skills-first hiring failed to move real hiring (1 in 700). The unit of learning becomes the *demonstration*: a live, AI-run oral, a performance under questioning, or a record of judged work, not a course completed.
- **Stands on:** Burning Glass and HBS (3.5 pp, <1 in 700); Lyttelton et al. (decredentialed jobs pay +12 log points, but hiring rose only 1.2 pp); OneTen (credentials work only when linked to a business-critical skill); oral exams spreading (file 04); OECD Digital Education Outlook (performance with AI is not learning).
- **What must be true:** an AI-run assessment is trusted, fair and hard to game; employers adopt it; anxiety and confidence effects are controlled (file 04 critique).
- **Distance today:** medium for the technology (voice AI orals are cheap), far for trust and adoption. Credentials have changed slowly for a decade.

### S4. Learning without an economic motive: the gym, the instrument, the garden

- **The shift:** as AI takes instrumental tasks, the reason to learn moves from "earn a living" to "become someone" (identity, craft, citizenship, pleasure). The model of the learning system becomes sport and music: practice for its own sake, with coaches, clubs and performances.
- **Stands on:** Matusov (round 2 file 03): people refuse the "pill" for identity learning; Karpathy's "gym" remark (R); WEF: curiosity and lifelong learning rise; non-work use of ChatGPT grew to over 70% of messages (NBER w34255).
- **What must be true:** enough people want effortful learning without a pay-off; the design supplies the social layer that keeps sport and music going (round 2 file 10: what worked had people and a schedule in it).
- **Distance today:** the technology is not the barrier. The barrier is motivation without an institution (round 2 file 10, T14). Products exist for music and language; few for science, history or argument.

### S5. From a tutor in every room to a learning society the machine connects

- **The shift:** the fiction and the products both assume one learner and one machine (The Fun They Had, Klara, Diamond Age). The positive utopias have no machine and a whole community that teaches (Mattapoisett, Anarres, Pala). The shift is AI used as the connective tissue of shared learning: it finds the person who can teach you, pairs ages and skills (Chumlig in Rainbows End), runs the cohort, and keeps the shared page, while humans do the teaching relationship.
- **Stands on:** OECD scenario 3 (schools as learning hubs) and OECD's warning about fragmentation in scenario 4; UNESCO "common good"; 50 million teacher shortfall (UNESCO 2026); teacher-led AI works better than solo AI (Nigeria +0.31 SD with teachers; file 04 Sierra Leone); round 3 file 02: the course of one loses peers and the shared page.
- **What must be true:** matching and orchestration create real relationships, not parasocial ones; privacy and safety allow strangers to teach each other; someone pays for the human part.
- **Distance today:** far as a culture, near as a technology. Nobody has built it at scale; I found no fiction that imagines it either (T4).

### Three-view check (CLAUDE.md)

- Researcher: S1 and S3 have clean measures (transfer of judging skill; validity of an AI oral against a later real performance). S2 needs real-job outcomes. S4 and S5 are culture changes; Papert warns single-feature tests will under-show them (round 2 file 01).
- Teacher: S1 risks training recognition instead of production; pair judging with producing. S2 is the closest to how experts are really made (many cases, feedback, a mentor).
- User: S4 is the one a tired adult will choose tonight only if it feels like a hobby, not homework. S5 adds other people, which costs effort but is what keeps people going.

## Tool log

| Time (IST) | Tool | Event |
|---|---|---|
| 21:52 | Exa search | HTTP 429, free MCP rate limit. Changed to Parallel. |
| 21:56 | Exa search (retry after ~10 calls) | HTTP 429 again. Did not retry further. |
| all session | Parallel web_search, web_fetch | No failures. |
| all session | WebSearch | No failures. |

Call counts: Parallel web_search 10, web_fetch 3 (0 failures). Exa 2 (2 failures, both 429). WebSearch 2 (0 failures). WebFetch 0.

## Label count

Counted from the claim tables in T1 to T5 (a repeated row counts once; a row marked "V and R" counts once for each). **V = 32, R = 5.** All T6 shifts and all "What this means" items are I.

## Still open

- Generative explorables: no study found that measures learning (not preference) from a generated interactive page against text.
- Transfer of judge-training (S1) to production: not searched in this thread; round 2 file 10 has the recognition vs production concern.
- Evidence that simulated experience transfers to real job performance (S2): see round 3 file 04; I did not search new studies.
- AI-run oral exams: validity against later real performance not found.
- World Bank forecasts of AI in education (beyond the Nigeria RCT): not found in my searches.
- Anthropic Bloom percentages (39.8%, 30.2%): R, read only in secondary summaries.
- The Matuschak and Michael Nielsen 2024 to 2026 positions on "why learn" beyond what round 2 file 01 has: not searched again.
- Smart-glasses learning studies with outcomes: not searched (thread 3 covers ambient learning).
- Huxley's *Island* ending and Ada Palmer's *Terra Ignota* and other learning societies: not read.
