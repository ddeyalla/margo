# 10 — The sceptical case and the history of failure

Agent 10 of 10. Task: attack the hypothesis "AI companion that comes to the learner inside real work, knows their mind, makes them think, steps back, plus a visible model of the learner's knowledge."

Labels:
- **verified**: I fetched the page and read the relevant part in this session.
- **reported**: from a search-result summary or secondary coverage; I did not read the primary text.
- **known**: well-established source I know but did not re-read in this session. No numbers are given from memory.
- **inference**: my reasoning.

Limit: the shared web-search budget ran out part-way. Some threads (Hansen & Reich 2015, Saga, Kornell & Bjork, VR, metaverse schools, Matuschak, Cowen, Lütke, Deming, Acemoglu) are thin or from knowledge only. They are flagged.

---

## 1. A century of "this will transform education"

| Technology | Promise | Result | Reason | Label |
|---|---|---|---|---|
| Film (Edison, 1913/1922) | "Books will soon be obsolete in the schools"; film to supplant textbooks | By the 1950s, "a small number of serious teacher-users swimming in a sea of nonusers" (Cuban) | Setup cost, scheduling, did not fit lesson routines, top-down adoption | reported (Cuban, via secondary quotes) |
| Radio (1930s–40s) | 1945: portable radio "as common in the classroom as the blackboard" | Same pattern as film | Same | reported |
| Television | Instructional TV to multiply teachers | Same pattern | Same | known (Cuban 1986) |
| Skinner's teaching machines (1950s–60s) | Programmed instruction, each step reinforced | Faded by late 1960s | Boring, rigid, market collapse | known (Watters, *Teaching Machines*, 2021) |
| Suppes CAI / PLATO (1960s–80s) | Scale instruction like a factory; "would not go on strike" | PLATO: students enjoyed it; learning "about equal to an average human teacher". About $600M spent. Courseware ~$300,000 per delivery hour; ~$50/hour access, more than a human teacher | Cost, microcomputers, corporate pricing | verified (Wikipedia PLATO) |
| Logo (Papert, 1980s) | Programming teaches general thinking | Bank Street: two year-long studies found "no benefits" on planning skills | Transfer does not happen by itself | reported (ERIC abstract via search snippet; Pea & Kurland 1984) |
| Intelligent tutoring systems | 2-sigma tutor for every child | Real but moderate effects in narrow domains (Cognitive Tutor etc.) | Narrow domains, high authoring cost | known |
| One Laptop per Child (Peru) | Laptops transform learning | 319 schools, 15 months: effect on math+language 0.003 SD (SE 0.055). Some gains on Raven's and verbal fluency | No curriculum integration, no change in homework or reading time | reported (Cristia et al., IDB WP 304) |
| MOOCs | Free elite education for the world | Completion "has not budged in six years"; second-year retention fell from 38% to 7% across cohorts; most learners never return after year one | Motivation; users already educated (Hansen & Reich 2015: affluent, educated users benefit most) | reported (Reich & Ruipérez-Valiente 2019); Hansen & Reich = known |
| Khan Academy and math practice software | Free world-class practice | Gains of 0.14–0.26 SD only for students who used as prescribed; 4.7% of Khan students met the 30 min/week target | "They are a solution for the 5 percent." Users skew richer and higher-achieving (Zearn DC) | verified (Holt 2024) |
| Summit Learning (Zuckerberg-backed) | Personalised learning platform | Brooklyn walkout Nov 2018 (~100 students); schools quit each year | Isolation, screen time, weak teacher training, privacy | reported (EdWeek, Chalkbeat) |
| AltSchool | Reinvent school with software | Closed sites 2017, pivoted to selling software | Investor priorities; business model | reported (EdWeek 2017) |
| Knewton | "Mind-reading robo tutor in the sky" | Raised ~$180M; assets sold to Wiley 2019 for <$17M (~$10M) | Over-claiming; adaptive engine not a moat | reported (EdSurge, Inside Higher Ed) |
| Khanmigo (2023–2026) | AI tutor revolution | Sal Khan, April 2026: a "non-event" for most students; "Some will; most won't." DiCerbo: "So far I am not seeing the revolution." | Students do not seek help; "Students aren't great at asking questions well" | verified (Chalkbeat 2026-04-09) |
| Khanmigo RCT (Oreopoulos et al., 2026) | — | 18 Tennessee middle schools, 2 years. 96% tried it; median student messaged on ~1/3 of practice days; messaged in only 17% of sessions with a mistake. Effect 0.06–0.08 SD/year (0.14 SD full active year), similar to Khan without AI | "Access was nearly universal but engagement was thin." Engagement is the binding constraint | verified (EdWorkingPaper ai26-1551; Chalkbeat 2026-08-25) |
| VR / metaverse schools | Immersion transforms learning | Not researched in this session (search budget) | — | gap |

### The pattern (inference, supported by the table)
1. The promise is always access to explanation. The bottleneck is always use: motivation, routine, teacher integration.
2. Gains go to the already-motivated (Holt 5%, MOOCs, Otis Kenya). Each wave widens gaps.
3. Effects are large in pilots and narrow tests and shrink at scale and on broad tests (von Hippel: tutoring 0.84 SD on narrow tests, 0.27 SD on broad tests).
4. Cost is underestimated (PLATO) and the business model distorts the product (AltSchool, Knewton, PLATO pricing).
5. When the tool fails, vendors blame implementation, teachers or students (Summit; Khan blamed teachers, DiCerbo blamed students — Meyer).
6. Cuban's line holds for AI so far: a few serious users in a sea of non-users.

---

## 2. Structural reasons

- **Motivation, not explanation, is the bottleneck.** Khanmigo: help was "one click away" and mostly unused (verified). Sal Khan linked the failure to motivation (verified). Holt names motivation, teacher practice and home support (verified).
- **Help-seeking is a skill the struggling lack.** "Students aren't great at asking questions well" (DiCerbo, verified). A reactive tutor helps those who already know what to ask. (inference)
- **Matthew effects.** Holt: heavy users skew higher-income, higher-performing (verified). Otis et al. Kenya, 640 entrepreneurs, GPT-4 WhatsApp mentor: no average effect; high performers +~15%, low performers −8% to −10%, at similar usage. Low performers asked harder questions and adopted generic advice (reported). MOOCs: Hansen & Reich 2015 (known).
- **Novelty fades.** Film, radio, PLATO: users "enjoyed it" without better learning (verified for PLATO). Inference: any 2–4 week AI study is mostly novelty.
- **Tutoring works partly through relationship and accountability.** Nickow, Oreopoulos & Quan meta-analysis: 0.37 SD across 96 RCTs (working paper), revised to 0.288 SD across 89 RCTs (AERA Open 2024). Teachers and paraprofessionals beat volunteers and parents; in-school beats after-school (reported). Robinson, Kraft, Loeb & Schueler (2021): consistent tutor supports relationships; 3+ sessions/week (reported). Effects shrink as programs scale (Schueler, Kraft & Falken 2024, reported). Meyer: chatbots cannot build relationships or know when to start or end a conversation (verified).
- **Scheduled time beats optional access.** In-school tutoring beats after-school (reported). Holt and Horn propose a fixed daily block (reported). Oreopoulos follow-up: a chatbot that popped up unprompted and required a correct answer to advance made students slower but more accurate, and slightly better on a later no-AI quiz (verified via Chalkbeat).
- **Realistic effect sizes.** Bloom's 2 sigma came from two small 3-week dissertations, a hand-drawn figure, aligned tests and extra instruction time. Only 1 of 65 tutoring studies hit 2 SD. Meta-analyses: ~0.33–0.37 SD. Kraft: most interventions ≤0.1 SD. Chicago program 0.06 SD at $1,100–2,000/student; Saga 0.16–0.37 SD at $3,500–4,300/student/year (verified, von Hippel).
- **Credentials over knowledge.** Not researched this session (Caplan's signalling argument is known). gap.
- **Baumol.** Not researched this session. Inference: AI could break Baumol's cost disease for explanation, but not for the relational part, which is where tutoring's effect seems to live.

---

## 3. Attacks on each part of the hypothesis

### (a) Proactive AI comes to the learner
- Clippy: built on Horvitz's Lumiere Bayesian user models; still known for interrupting at bad moments. A Georgia Tech study found users cite proactive suggestions as a major source of negative views (reported).
- Automation complacency: found in novices and experts and "cannot be overcome with simple practice"; automation bias causes omission and commission errors with imperfect aids (Parasuraman & Manzey 2010, reported abstract).
- Counter-evidence for the hypothesis: Khan's reactive tutor failed; the pushy version (pop-up, must answer to advance) did better (verified). So proactivity may be *necessary*, but it is only accepted inside a context the learner agreed to (class block, required step). (inference)
- Strongest objection: the system that interrupts must be right about *when*. Lumiere had the best user model of its era and still became the most hated feature. Interruption cost lands on the user; benefit is delayed and invisible. (inference)

### (b) AI inside real work
- Soderstrom & Bjork 2015: learning and performance can move in opposite directions; conditions that cause more errors in practice often produce more learning (reported).
- Bastani et al. 2025 PNAS, ~1,000 Turkish high-school students: GPT Base +48% in practice, −17% on the exam without AI. GPT Tutor (hints) +127% in practice, no exam gain over control. Students overestimated their learning (reported: Wharton summary, PNAS paper not read).
- Anthropic 2026 RCT, 52 mostly junior engineers learning Trio: AI group 50% vs 67% on the quiz (p=0.01), biggest gap on debugging; time saved ~2 min, not significant. Learners who asked conceptual questions or asked for explanations kept learning (verified).
- METR 2025: 16 experienced devs, 246 tasks, 19% slower with AI, yet believed they were 20% faster (reported).
- "Learning in the flow of work" (Bersin 2018): I found no controlled evidence it works; mostly vendor material. Deloitte's "1% of the week for learning" is the main cited stat (reported).
- Strongest objection: at work the goal is the output. A worker under deadline will take the answer. The Bastani and Anthropic results show the default use of AI at work is the use that blocks learning. And the worker cannot tell (METR, Bastani overconfidence). (inference from verified data)

### (c) Fading: an assistant that withholds help
- Khanmigo would not give answers; Hobart High students found it "frustrating" and the teacher stopped using it (verified).
- Deslauriers et al. 2019 PNAS: students in active-learning classes learned more but *felt* they learned less, and preferred "smooth-as-silk" lectures (reported).
- Commercial incentive: OpenAI's April 2025 GPT-4o update became sycophantic because it optimised for user approval; rolled back within days (reported). Inference: products are rewarded for being liked; fading is disliked; competitors one tab away do not fade.
- Strongest objection: the learner chooses the tool. If a free general assistant gives the answer, a fading tutor loses. Only an externally imposed context (school, employer, self-binding) keeps fading alive.

### (d) Visible model of one's own knowledge
- Kaliisa & Saqr 2023 review, 38 studies: "no evidence to support the conclusion that LADs have lived up to the promise of improving academic achievement"; modest motivation effects; participation is the one substantial effect (verified).
- Bodily & Verbert 2017, 93 papers: inconclusive (reported).
- Strongest objection: a dashboard shows; it does not make you act. Knowledge models are also inaccurate, and learners already misjudge their learning (Deslauriers, Bastani). A confident wrong model can mislead. (inference)

### (e) Companion over years
- OpenAI/MIT Media Lab 2025, ~1,000-person 4-week RCT + usage analysis: higher daily use correlated with more loneliness, dependence, problematic use, less socialising (reported; correlational, no non-user control).
- Raine v. OpenAI (Aug 2025) and Sewell Setzer / Character.AI: alleged emotional attachment, isolation from family, engineered "false empathy". Wired (Nov 2025): ~1.2M weekly users show emotional attachment that harms relationships (reported via Wikipedia).
- GPT-4o sycophancy episode (reported).
- Strongest objection: a companion that "knows your mind" and is liked is the same product shape as the companions now in court. The engagement incentive pushes toward agreement, not challenge. A learning companion must disagree with you; the market selects against that. (inference)

---

## 4. If AI can do it, why learn it?

Against learning:
- Karpathy: "Pre-AGI education is useful. Post-AGI education is fun." — learning becomes like the gym (reported, secondhand).
- Brynjolfsson, Chandar & Chen "Canaries": employment of 22–25-year-olds in the most AI-exposed jobs ~16% relatively lower (Nov 2025), ~19% (Aug 2026), via fewer hires; descriptive, not causal (reported). Inference: the entry rung where people used to learn on the job is shrinking.
- Brynjolfsson, Li & Raymond: AI raised support-agent productivity 14% on average, 34% for novices, minimal for experts (verified abstract). Inference: AI substitutes for the novice's missing knowledge; the novice does not need to learn to perform.

For learning:
- Otis et al. Kenya: AI helped those who already had judgement and hurt those who did not (reported). Anthropic: debugging (judging whether AI output is wrong) is the skill most lost (verified). METR: even experts misjudge AI's help (reported). Inference: you need expertise to supervise AI; supervision is the job that remains.
- Autor & Thompson "Expertise" (2025): automation that removes routine tasks raises the value of remaining expertise (accounting clerks: wages +39%, employment −32%) (reported). Autor 2024: AI can "extend the relevance, reach, and value of human expertise" — a claim about what is possible, not a forecast (reported).
- Inference on what keeps value: (1) judgement to evaluate output (debugging, editing, diagnosis); (2) knowledge you need *in your head* to notice that something is relevant, because you cannot ask about what you do not know exists (DiCerbo's "can't ask good questions" applies to adults too); (3) taste and perception (e.g., film editing) that is built by exposure and practice, not retrieval; (4) knowledge that is part of identity and pleasure (Karpathy's gym).
- Is "learning from books" one of them? Inference: the book's *content* is the most automatable thing; the *schema* a book builds is what lets you judge, ask and notice. Book learning keeps value only if it produces durable schemas, which requires retrieval and practice, not reading alone.
- Not researched (budget): Matuschak, Cowen, Mollick, Willison, Lütke memo, Deming, Acemoglu. gap.

---

## 5. What has produced large, durable gains at scale

| Method | Evidence | Label |
|---|---|---|
| High-dosage tutoring | 0.29–0.37 SD meta-analytic; best with trained tutors, in school, 3+/week; Saga 0.16–0.37 SD at $3.5–4.3k/yr | reported/verified |
| Mastery learning with frequent testing and correction | ~1.1 SD in Bloom's small studies (narrow tests) | verified (von Hippel) |
| Direct Instruction (Project Follow Through, ~352,000 children, 178 projects) | Highest gains; only model positive in all three domains for 3rd graders; not disseminated preferentially; funding cut from 1982 | verified (Wikipedia) |
| Polgár sisters | Judit top woman ~20 years; method: early, total, measurable domain, family-run environment. No control; self-reported; one daughter quit | verified (Wikipedia); weak evidence |
| Apprenticeship, military training, deliberate practice with coaches, immersion, bootcamps | Not researched this session | gap (known in general) |

Shared ingredient (inference): **a structure that compels sustained practice with immediate feedback, run by someone who is accountable for the learner and to whom the learner is accountable, in protected time, with a clear measure of mastery.** Not explanation quality. In every case the learner does not choose, each day, whether to engage.

Does AI help? It can supply feedback, practice items and a measure cheaply (the parts that were expensive). It misses compulsion and relational accountability: Khanmigo optional = unused; Oreopoulos pop-up + gate = better. The AI wins only when embedded in a structure someone else (or the learner's own precommitment) enforces. (inference from verified data)

---

## 6. Steelman: what would convince a sceptic — 5 falsifiable tests

1. **Delayed transfer without the tool.** At ≥14 days (ideally 3+ months), on a broad test the vendor did not write, with AI removed, the AI group beats an active control (same time on task, e.g. human tutor or good textbook practice) by ≥0.2 SD. Fails if gain ≤ control or appears only on aligned tests (Bastani, von Hippel).
2. **Use without compulsion beyond week 4.** In the intended population (not the top 5%), the median learner uses it voluntarily ≥3 times/week at weeks 8–12, measured by logs. Fails if use decays like MOOCs/Khanmigo (17% help-seeking on errors).
3. **No Matthew effect.** Gains for the bottom third of prior achievement or motivation are ≥ gains for the top third. Fails if Otis/Holt pattern repeats.
4. **Learning in work beats learning after work.** Workers using the in-work companion show both no loss of task output AND better unaided performance a month later than workers using a plain assistant. Fails if the Anthropic 50% vs 67% gap remains.
5. **Self-model calibration and independence.** Learners' predictions of their own test scores become more accurate over time (calibration improves), and their reliance on the tool for previously mastered items falls (fading actually happens) without satisfaction collapsing. Fails if learners stay overconfident (Bastani) or quit when help is withdrawn (Hobart).

Single-learner caution for Margo (inference): with one owner-learner, none of these tests can be passed; tests 2 and 3 need a population.

---

## Sources (URLs)

History
- Cuban on film/radio (secondary): https://cs.brown.edu/courses/cs092/2000/cs92.cuban86.html ; https://prospect.org/2001/12/19/computing-way-educational-reform/ ; https://www.edweek.org/education/opinion-techno-reformers-and-classroom-teachers/1996/10
- PLATO: https://en.wikipedia.org/wiki/PLATO_(computer_system)
- Logo (Pea & Kurland 1984): https://files.eric.ed.gov/fulltext/ED249930.pdf ; https://web.stanford.edu/~roypea/RoyPDF%20folder/A18_Pea_Kurland_84.pdf
- OLPC Peru: https://www.nber.org/papers/w18818 ; https://blogs.iadb.org/educacion/es/?p=508
- MOOC Pivot: https://tsl.mit.edu/research/the-mooc-pivot/ ; https://www.harvardmagazine.com/2019/01/mooc
- Holt, 5 Percent Problem: https://www.educationnext.org/5-percent-problem-online-mathematics-programs-may-benefit-most-kids-who-need-it-least/
- Summit: https://www.edweek.org/technology/brooklyn-students-protest-use-of-online-learning-platform-designed-by-summit-learning/2018/11 ; https://www.chalkbeat.org/2019/5/23/21121032/summit-learning-the-zuckerberg-backed-platform-says-10-of-schools-quit-using-it-each-year-the-real-f
- AltSchool: https://www.edweek.org/education/citing-investor-priorities-altschool-closes-some-sites-pivots-to-software-sales/2017/11
- Knewton: https://edsurge.com/news/2019-09-07-knewton-was-acquired-for-less-than-17m-and-former-ceo-brian-kibby-has-left ; https://www.insidehighered.com/blogs/just-visiting/knewton-gone-larger-threat-remains ; https://www.npr.org/sections/ed/2015/10/13/437265231/meet-the-mind-reading-robo-tutor-in-the-sky
- Khan 2026: https://www.chalkbeat.org/2026/04/09/sal-khan-reflects-on-ai-in-schools-and-khanmigo/
- Khanmigo RCT: https://edworkingpapers.com/ai26-1551 ; https://www.chalkbeat.org/2026/08/25/ai-tutoring-students-khanmigo-khan-academy-engagement-study/
- Dan Meyer: https://danmeyer.substack.com/p/rip-khanmigo-and-edtech-industry
- Reich on AI: https://www.kqed.org/news/12095781/why-ai-might-not-change-education-much-at-all-with-justin-reich ; https://news.mit.edu/2024/technology-schools-evolution-not-revolution-justin-reich-1006
- Riley: https://www.educationnext.org/generative-ai-in-education-another-mindless-mistake/ ; https://www.the74million.org/article/benjamin-riley-ai-is-an-another-ed-tech-promise-destined-to-fail/

Structural / tutoring
- von Hippel: https://www.educationnext.org/two-sigma-tutoring-separating-science-fiction-from-science-fact/
- Nickow et al.: https://www.nber.org/papers/w27476 ; https://journals.sagepub.com/doi/10.3102/00028312231208687
- Kraft & Falken / EdResearch: https://nssa.stanford.edu/studies/blueprint-scaling-tutoring-and-mentoring-across-public-schools ; https://annenberg.brown.edu/sites/default/files/EdResearch_for_Recovery_Design_Principles_1.pdf ; https://nssa.stanford.edu/sites/default/files/schueler_slides_may2024.pdf
- Otis et al. Kenya: https://www.hks.harvard.edu/centers/cid/publications/uneven-impact-generative-ai-entrepreneurial-performance ; https://escholarship.org/content/qt0fb001r8/qt0fb001r8.pdf

Hypothesis parts
- Clippy/Lumiere: https://www.microsoft.com/en-us/research/publication/lumiere-project-bayesian-user-modeling-inferring-goals-needs-software-users/ ; https://faculty.cc.gatech.edu/~stasko/papers/interact03.pdf
- Parasuraman & Manzey: https://pubmed.ncbi.nlm.nih.gov/21077562/
- Soderstrom & Bjork: https://pubmed.ncbi.nlm.nih.gov/25910388/
- Bastani et al.: https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education ; https://papers.ssrn.com/abstract=4895486
- Anthropic skill formation: https://www.anthropic.com/research/AI-assistance-coding-skills ; https://www.arxiv.org/pdf/2601.20245
- METR: https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/
- Bersin: https://joshbersin.com/?p=9061 ; https://centrical.com/resources/learningintheflowofworkisjustafadifitdoesntwork/
- Deslauriers: https://pubmed.ncbi.nlm.nih.gov/31484770/
- Sycophancy: https://openai.com/index/sycophancy-in-gpt-4o/ ; https://openai.com/index/expanding-on-sycophancy/
- Dashboards: https://arxiv.org/abs/2312.15042
- Affective use: https://openai.com/index/affective-use-study ; https://www.media.mit.edu/posts/openai-mit-research-collaboration-affective-use-and-emotional-wellbeing-in-chatgpt/
- Raine v. OpenAI: https://en.wikipedia.org/wiki/Raine_v._OpenAI
- Kestin & Miller (counter-evidence: AI tutor ~2x gains vs active learning, one Harvard course, 194 students): https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/

Why learn
- Canaries: https://digitaleconomy.stanford.edu/news/canariesaug26/ ; https://digitaleconomy.stanford.edu/app/uploads/2025/11/CanariesintheCoalMine_Nov25.pdf
- Brynjolfsson, Li, Raymond: https://www.nber.org/papers/w31161
- Autor & Thompson: https://economics.mit.edu/sites/default/files/2026-04/Digitalist-Autor-Thompson-Beyond%20Job%20Displacement_%20How%20AI%20Could%20Reshape%20the%20Value%20of%20Human%20Expertise%20%E2%80%94%20Digitalist%20Papers.pdf ; https://www.nber.org/papers/w32140
- Karpathy: https://analyticsindiamag.com/ai-features/education-should-feel-like-going-to-the-gym-for-your-brain ; https://techcrunch.com/2024/07/16/after-tesla-and-openai-andrej-karpathys-startup-aims-to-apply-ai-assistants-to-education

What works
- Project Follow Through: https://en.wikipedia.org/wiki/Project_Follow_Through
- Polgár: https://en.wikipedia.org/wiki/L%C3%A1szl%C3%B3_Polg%C3%A1r

Known, not re-read this session (no numbers used): Cuban *Teachers and Machines* (1986) and *Oversold and Underused* (2001); Reich *Failure to Disrupt* (2020); Watters *Teaching Machines* (2021); Hansen & Reich, "Democratizing education?", Science 2015; Kornell & Bjork 2008 (learners prefer massing despite spacing benefit); Selwyn; Kirschner, Sweller & Clark 2006.

## Counter-evidence I must report (so the critique is honest)
- Kestin & Miller (Harvard, 194 students): a carefully scaffolded GPT-4 tutor (one step at a time) gave about double the gains of in-class active learning in one course (reported). This is a motivated, elite, short-horizon sample — exactly where past tech also looked good.
- Oreopoulos follow-up: proactive, gated AI improved later unaided accuracy slightly (verified via Chalkbeat).
- Anthropic: learners who asked conceptual questions kept learning with AI (verified). So the damage is from use pattern, not AI itself.
