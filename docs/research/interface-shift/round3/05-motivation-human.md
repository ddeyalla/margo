# Round 3, thread 5: motivation and the human layer

- **Standard:** ASD-STE100
- **Date:** 2026-12-01
- **Labels:** V = I read it in the source. R = I saw it only in a secondary source (named). I = my inference.
- **Round 2 reuse (do not re-verify):** MOOC completion 3.13% and 46% for paid learners (round 2, file 04, section 6; file 10, T4). Holt "5 percent problem", 4.7% (file 04, s6). Patterson commitment device +40% completion; Baker scheduling nudge backfired; Kizilcec 2020 light-touch nudges (file 04, s6). Nickow 0.37 SD and 0.288 SD; Saga 0.16 to 0.37 SD; tutoring shrinks at scale (file 10, T5). Khanmigo RCT: "the binding constraint appears to be engagement" (file 10, T6). Deslauriers: active learning feels worse (file 04, s3). Buçinca forcing functions disliked (file 10, T13). Dashboards change participation, not achievement (file 10, T10).

## 1. Why people stop, and what streaks really do

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Education apps keep very few users to day 30 | about 2% at day 30 (Business of Apps); 2 to 3% (Passion.io summary); 8.02% (OneSignal 2024, different method) | all education apps | industry benchmarks; definitions differ (classic vs rolling retention) | R (WebSearch summary of the benchmark pages) | https://www.businessofapps.com/?p=98187 ; https://passion.io/blog/mobile-app-retention-benchmarks-for-creators-course-coaching-apps |
| Duolingo A/B test: a streak needs one lesson a day, not the full daily goal | Day-14 retention +3.3% (relative); daily active learners +1%; learners on a streak +10.5% in 20 days (+19% for new learners). Fewer learners reached their daily goal. | Duolingo users | vendor blog; relative changes; outcome is use, not learning | V (blog text) | https://blog.duolingo.com/improving-the-streak |
| Before the change, a higher daily goal made a streak less likely | almost 40% of learners active two days in a row without a streak had the "intense" goal | Duolingo users | vendor data | V | same |
| Streak Wager (bet in-game currency on 7 more days) | Day-7 retention +14%; D1 and D14 also up | Duolingo users | vendor A/B, 2017 | V | https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals |
| Streak Freeze: up to two freezes at a time | daily active learners +0.38% (relative) | Duolingo users | vendor A/B | V | https://blog.duolingo.com/how-duolingo-streak-builds-habit |
| Learners who reach a 7-day streak | 2.4x more likely to use the app the next day | Duolingo users | correlational (selection); vendor | V | https://blog.duolingo.com/putting-in-work-the-habit-of-language-learning/ |
| Message "Reach a 7 day streak to start building a daily habit" brought more learners back; habit copy raised reminder opt-in | +5% opt-in; return effect size not given | Duolingo users | vendor A/B | V | same |
| Friend Streak (shared streak with up to 5 friends) | learners with at least one Friend Streak are 22% more likely to complete the daily lesson | Duolingo users | correlational, not a randomised result | V | https://blog.duolingo.com/product-lessons-friend-streak |
| Bandit-optimised reminders (KDD 2020) | DAU +0.5%; new-user D1 retention +2.2%; new-user D7 +2.0% | Duolingo, millions of reminders | outcome is use | V (paper text, Table 8) | https://research.duolingo.com/papers/yancey.kdd20.pdf |
| Streak incentives (pay rises for consecutive tasks, resets on a break) beat larger stable pay | 6 pre-registered studies, N = 4,493; d = 0.22 to 0.35 per study | US Mechanical Turk adults, short work tasks | minutes-long tasks; money, not learning | V (study tables) | Organizational Behavior and Human Decision Processes 2025; https://www.sciencedirect.com/science/article/pii/S0749597825000032 |
| The mechanism in that paper is goal commitment, and a streak *incentive* beats streak *messaging* alone | mediation indirect effect b = 1.02, 95% CI [0.45, 1.59]; Study 4 d = 0.25 over messaging | same | same | V | same, Studies 4 and 6 |
| Duolingo learners: frequency of use and curriculum progress predicted proficiency gains better than total minutes; minutes correlated with written, not oral, gains | N = 287, six months, user-controlled use | Spanish or French learners | correlational natural experiment | V (abstract) | Journal of Second Language Studies 2023; https://www.benjamins.com/catalog/jsls.00021.plo |

**What this means (I):**

- Streaks are a lever on *showing up*, not on learning. Every Duolingo number above measures use (retention, DAU, lessons). None measures what was learned. The vendor says it: lowering the barrier to a daily habit matters more "than how much you learn each day, at least early on".
- The design lesson that transfers: make the daily unit of commitment tiny (one lesson), protect it with slack (freezes), and add a person (Friend Streak). Separating "showed up" from "did a lot" raised retention even though fewer people met the bigger goal.
- The risk: a streak can be kept with the least valuable action. The streak should count an act that teaches (a retrieval, a prediction, a short practice), not a tap.
- Base rate for any self-directed learning tool: near 2 to 3% at day 30 (R) and 3% MOOC completion (round 2). Persistence, not effect size per hour, is the main constraint.

## 2. What keeps people learning for months

### 2.1 People: coaches, cohorts, peers

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| One-on-one coaching by older students vs online goal exercise vs two-way text/email messaging vs control. Coaching: course grades +0.3 SD, GPA +0.35 SD (+0.35 grade points from 2.38); 8 pp fewer grades below 60%. Online exercise and texts: no effect on any academic outcome. | >4,000 randomised (WWC: 4,387) | first-year economics, University of Toronto, 2015-16 | **coaching arm only 24 students** (authors' own caution); one campus; WWC: meets standards without reservations | V (JHR PDF conclusion; J-PAL page; WWC page) | Oreopoulos and Petronijevic 2018, J Human Resources 53(2); https://oreopoulos.faculty.economics.utoronto.ca/wp-content/uploads/2020/05/oreopoulos-and-petronijevic-student-coaching-jhr-2018.pdf ; https://www.povertyactionlab.org/evaluation/student-coaching-how-far-can-technology-go |
| Authors' reading of why coaching worked: coaches **initiated** contact, remembered earlier issues, asked about them later, built trust. Coaches averaged about 7 hours a week for no more than 5 students each. | ~7 h/week, ≤5 students | same | the 7 h figure is from a secondary commentary | V (mechanism, JHR conclusion) / R (7 h, ≤5 students: Fordham Institute) | same; https://fordhaminstitute.org/national/commentary/scaling-college-mentoring-programs-technology |
| The five-year follow-up (Goal Setting, Mindset, Online Coaching, one-way texts, **two-way text coaching with a personal upper-year coach who initiated contact and followed up on earlier issues**, and face-to-face coaching for 24 + 66 students): none significantly improved grades, credits or persistence; effects larger than 0.07 SD ruled out. Coaching raised self-reported study time (two-way text +2.1 h/week; face-to-face larger) and mental health. More than 65% of two-way students texted back at least once; 87% wanted the programme offered again. Students study 5 to 8 h/week less than planned; coached students lowered grade expectations instead of working harder. | nearly 25,000 students (Table 4 n = 24,772), 3 campuses | University of Toronto first-years, 2015 to 2019 | face-to-face arm still small (90 in total); study time self-reported | V (NBER working paper PDF text and tables) | Oreopoulos and Petronijevic 2019, NBER w26059; https://www.nber.org/system/files/working_papers/w26059/w26059.pdf |
| InsideTrack professional coaching (phone, proactive), randomised by lottery across 8 universities | retention at 12 months 66.4% vs 61.4% (+5 pp, significant, n = 3,527); degree at 24 months 35.2% vs 31.2% (not significant, n = 1,346) | US college students, 2003-2008 | vendor-run coaching | V (WWC review page) | Bettinger and Baker 2014, EEPA 36(1); https://ies.ed.gov/ncee/wwc/Study/76 |
| Remote one-on-one peer mentoring during COVID: more motivation, better study behaviour, more exam registrations; **no average effect on credits**; positive for the most able students | RCT, pre-registered | German university students | — | V (abstract) | Hardt, Nagler, Rincke 2022, Labour Economics 78; https://www.sciencedirect.com/science/article/pii/S0927537122001075 |
| Systematic review of academic coaching: effective programmes span ≥12 hours over 4 weeks, preferably in person, best with professional coaches; every intervention with individual coaching was effective or partly effective | 25 studies of 643 screened | higher education, 2010 to 2023 | review of mixed-quality studies | V (abstract and results excerpt) | Innovations in Education and Teaching International 62(4), 2024; https://www.tandfonline.com/doi/full/10.1080/14703297.2024.2417173 |
| Peer coaching by phone or by text raised adherence to an online self-help programme vs no support | N = 230, 3-arm RCT, 10 weeks | US undergraduates, mental health self-help | not learning; adherence numbers not read | V (abstract, direction) | Behaviour Research and Therapy 2023; https://www.sciencedirect.com/science/article/pii/S0005796722001991 |
| Light-touch nudges at scale (plan-making, MCII, social accountability, value relevance) across 247 MOOCs: no improvement in completion for the targeted groups; plans raised week-1 activity only. Social accountability ("ask people to check in on you") kept a week-2 activity effect (β = 0.094 log events) but no completion effect (β = 0.89 pp, p = .115). Scaling cut effects by "an order-of-magnitude". ML-personalised assignment: 13.38% completion vs 12.81% none (not significant). | ~250,000 students (199,517 + 69,652), 247 courses | HarvardX, MITx, Stanford MOOCs | light-touch, one-time prompts | **V** (upgrades round 2's R) | Kizilcec et al. 2020, PNAS 117(26); https://www.pnas.org/doi/10.1073/pnas.1921417117 |
| Scheduled cohort courses vs open self-paced courses on one creator platform | completion 53.4% vs 41.9% (on-demand drip 42.9%); cohorts of 11 to 25: 65.2% vs ~51% for 1 to 10 and 100+; lesson-level discussion 50.9% vs 37.3%; graded assessments 59.1% vs 42.4%; learners active in week 1: 78.2% vs 17.2% | 1.3 million enrolments, ~27,000 paid courses | vendor data; observational; the vendor says "not causal" | V (vendor page) | Ruzuku 2026; https://www.ruzuku.com/learn/articles/cohort-vs-self-paced ; https://www.ruzuku.com/learn/articles/course-completion-rates |
| altMBA (4-week cohort course): 96% completion; HBS Online after a redesign around peer discussion: above 85% | 96%; >85% | paid, selected applicants | self-reported by the founders; no independent study | R (a16z/Maven essay; Ruzuku citing Hardman) | https://future.a16z.com/cohort-based-courses ; http://maven.com/resources/a16z-cohorts-are-king |

### 2.2 Purpose, identity, habit

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| One-time "self-transcendent purpose for learning" exercise raised STEM GPA months later; lower performers gained more | d = .11 (2.93 vs 3.04), t(337) = 3.20 | US high school students (Study 2) | small effect; one school sample | V (PMC full text) | Yeager et al. 2014, JPSP 107(4); https://pmc.ncbi.nlm.nih.gov/articles/PMC4643833 |
| Same paper: purpose doubled time spent on tedious review questions; self-oriented motives ("interesting career") did not reliably help | d = 0.56; 25 s vs 49 s per question | Study 3 students | short lab task | V | same |
| National Study of Learning Mindsets: two 25-minute online sessions. Lower-achieving students +0.10 grade points; >5 pp fewer D/F averages; +0.15 to 0.17 where peer norms supported challenge | >12,000 9th graders, 65 schools, nationally representative | US public high schools | effect depends on school culture | R (UT and ASU press releases; Nature paper not read) | Yeager et al. 2019, Nature; https://news.utexas.edu/2019/08/07/a-growth-mindset-intervention-can-change-students-grades-if-school-culture-is-supportive |
| A daily behaviour reaches 95% of its automaticity plateau in a median of 66 days (range 18 to 254). About half of motivated participants did not repeat it enough to form a habit. One missed day did not seriously harm the process. | n = 96 (39 with good model fit) | UK adults, health behaviours | not learning behaviours | V (paper text, Table 2) | Lally et al. 2010, EJSP 40(6); https://onlinelibrary.wiley.com/doi/full/10.1002/ejsp.674 |

**What this means (I):**

- The strongest single pattern in this thread: **a person who reaches out first, remembers, and follows up** moves outcomes (coaching +0.3 SD; InsideTrack +5 pp retention; tutoring 0.29 to 0.37 SD in round 2). **One-way messages and one-time prompts do not**, even when well designed and two-way in name (texts: zero; 247-MOOC nudges: zero on completion).
- **Caution on the coaching finding.** The +0.3 SD came from 24 coached students. In the five-year follow-up (~25,000 students), even proactive two-way text coaching by a personal coach, and face-to-face coaching for 90 students in total, did not move grades (effects >0.07 SD ruled out), though they raised study time and well-being and students loved them. So proactive, memory-bearing contact changes *effort and feeling* reliably; its effect on *grades* is fragile. InsideTrack (+5 pp retention, n = 3,527) and tutoring (round 2) remain the stronger evidence that people move outcomes. Tutoring changes the instruction, not only the motivation (Saga authors, round 2).
- Cohorts, scheduled start dates, discussion and graded checks go with higher completion (vendor data, not causal). Completion is set in week 1 (78% vs 17%).
- Purpose and identity exercises give small, real effects (d about 0.1) that depend on the surrounding culture. They are cheap. They are not a replacement for a schedule or a person.
- Habit takes about two months of near-daily repetition (Lally), which is far longer than any one-shot nudge lasts (week 1 to 2 in Kizilcec). A tool must carry the learner across those two months.

## 3. Can an AI supply the human layer? Companions, accountability, dependence

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| AI companion reduces loneliness right after use, on par with talking to a person and more than YouTube or journaling. Users underestimate the effect. "Feeling heard" explains most of it. | Study 5: loneliness 21.84 (AI) vs 30.71 (control) vs 33.65 (journaling), N = 2,228, pre-registered | US online adults | effect is momentary; over a week, relief "did not accumulate or persist" without use | V (paper text) | De Freitas et al. 2025, J Consumer Research 52(6); https://academic.oup.com/jcr/article/52/6/1126/8173802 ; https://www.hbs.edu/faculty/Pages/download.aspx?name=AI+Companions+Reduce+Loneliness+11.7.2025.pdf |
| 4-week RCT of ChatGPT use (text vs neutral voice vs engaging voice; personal vs non-personal vs open topics): **no significant effect of condition**. People who chose to use it more had worse loneliness, socialisation, emotional dependence and problematic use. Higher trust and "social attraction" to the bot went with more dependence. | n = 981, >300,000 messages | US adults | self-report; heavy use is self-selected, so "more use → worse" is not causal | V (arXiv abstract and results) | Fang et al. (MIT Media Lab and OpenAI) 2025, arXiv 2503.17473; https://arxiv.org/html/2503.17473 |
| 12-month panel: loneliness predicts later social chatbot use; social chatbot use predicts later emotional isolation (single item) | N = 2,149, 4 waves; chatbot use → isolation b = 0.051, p = .006; 26 to 30% used chatbots socially | adults in 4 Western countries | not pre-registered (authors: exploratory); effect weak in complete-case sample (p = .069) | V (paper text and Table 2) | Folk and Dunn 2026, Psychological Science; https://journals.sagepub.com/doi/10.1177/09567976261427747 |
| 21 days of companion chatbot use (≥10 min/day) vs word games: no significant change in social health; more anthropomorphism went with larger self-reported effects on human relationships | N = 183 | US adults | short; self-report | V (abstract) | Guingrich and Graziano 2025, AIES; https://ojs.aaai.org/index.php/AIES/article/view/36618 |
| Outside education: AI voice coach (smart speaker + wearable, proactive) vs autonomous text coach vs education materials | MyCoach +3,569 steps/day vs control (95% CI 1,483 to 5,655) and +2,161 vs text coach, over 4 weeks | 42 sedentary cancer survivors (14 per arm) | tiny, 4 weeks, pre-LLM | V (abstract and results excerpt) | npj Digital Medicine 2021; https://pmc.ncbi.nlm.nih.gov/articles/PMC8660785 |
| Relational LLM-style chatbot (social bonding strategies) vs plain chatbot: steps maintained vs fell on the last day | N = 36, 1 week | US inactive adults | pilot | V (abstract) | Oh et al. 2025, Digital Health; https://journals.sagepub.com/doi/10.1177/20552076251324445 |
| Large LLM-coaching RCT for physical activity (MyHeart Counts) is registered and recruiting from March 2026; no results | — | — | protocol only | V (protocol abstract) | https://www.sciencedirect.com/science/article/pii/S2666667726001595 |
| Proactive scripted chatbot (non-generative; 2 to 3 personalised texts a week, nudges on missing work, routes questions to a TA) in two large online courses | +4 pp chance of A or B (from 61%), randomisation-inference p = .009; final numeric grade +1.8 (not significant); women in Microeconomics +7 points, +11 pp A/B; more tutoring attendance (mediates ~18% of effect); 51% of treated students ever replied | Georgia State University undergraduates, N = 2,483 | pre-registered; TA spent <2 h/week; small effect | V (working paper text and Table 2) | Meyer, Page et al., EdWorkingPaper 22-564 (v. June 2026); https://edworkingpapers.com/sites/default/files/ai22_564_v3.pdf |
| LLM-generated learning-support messages in a distance course | +0.60 course-score points; +1.9 pp exam participation; only 29% of treated learners interacted; no effect on final exam score | large open and distance learning course | preview only; n not read | V (abstract) | AIED 2026 chapter; https://link.springer.com/chapter/10.1007/978-3-032-29770-9_62 |
| Course-integrated generative AI tutor (on/off by instructor) | final grade −0.37 SD (exact-match sample, −4.12 points); LMS participation −0.90 SD; first-generation students lost about twice as much (−0.50 SD); only 14.6% of treated students ever used it; 73.8% of queries asked for the direct answer, 7.6% asked for feedback on own work | 2,379 undergraduates, 30 instructors, US public university, fall 2025 | grades not common across courses; balance problems in full sample; effect may be broader AI use induced by the tool | V (IZA paper text, Tables 3 and 4) | IZA DP 18989, Oct 2026; https://docs.iza.org/dp18989.pdf |
| Lab RCT: AI tutor raised exam score; **unrestricted** access beat access gated behind 10 min of reading | +0.23 SD vs textbook only; unrestricted +0.21 SD over restricted; best for low prior knowledge and high self-regulation | 334 Berlin university students, one session | lab, incentivised exam, short | V (abstract) | Fischer et al., IZA DP 18338, Dec 2025; https://docs.iza.org/dp18338.pdf |
| Optional AI help is rarely used (round 2): Khanmigo median student messaged on about one third of practice days; 17% of error sessions | — | Tennessee middle school | — | V (round 2, file 10, T6) | NBER w35620 |

**What this means (I):**

- An AI can supply **momentary** warmth (feeling heard) as well as a short human chat. It does not yet supply what the human coaching studies point to: a relationship that persists, that the learner would feel bad to let down, and that pushes the learner out toward other people. The longitudinal and dose data lean the other way: heavier social use goes with more isolation (weak, not causal).
- Proactive outreach that is *scripted, course-specific and routes to humans* gave a small real gain (+4 pp A/B; more tutoring use). The gain came partly from sending students to human help.
- A passive AI tutor dropped into a course can **lower** engagement and grades, and hurts first-generation students most. Students mostly asked it for answers (74%). This is the AI version of the Matthew effect in round 2.
- The design choice that matters is not "AI or human". It is: who initiates, does it remember and follow up, does it make the learner produce, and does it route the learner toward people.

## 4. Hybrid models: AI plus a human

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Expert tutors supervised an LLM (LearnLM) that drafted every message; tutors approved, edited or rewrote each one | 74.4% of 3,617 drafts sent unchanged (76.4% with ≤2 characters changed); 0 harmful; 5 factual errors (0.1%) | UK secondary maths, 165 students aged 13 to 15, 17 expert tutors, 7 weeks | exploratory; one platform (Eedi); Google DeepMind authors | V (report text) | Google DeepMind and Eedi, Nov 2025; https://storage.googleapis.com/deepmind-media/LearnLM/learnLM_nov25.pdf |
| Outcomes per session: mistake fixed 65.4% (static hint), 91.2% (human tutor), 93.0% (supervised AI); transfer to the next topic 56.2%, 60.7%, 66.2% (AI vs human +5.5 pp, 93.6% posterior probability) | sessions n = 3,301 / 504 / 467 | same | within-student session randomisation; tutors learned from the AI (crossover) | V | same, Tables and Appendix F |
| Why tutors edited the AI: pacing (44.3% of edits, to stop exasperating students), clarity (33.6%), tone and persona (19.5%). 82.4% of tutors named "supporting multiple students at the same time" as the most useful feature. Cost about $0.005 per session. | see left | same | — | V | same, Appendices E and G |
| Mastery practice + AI tutor (2×2×2 RCT): AI students went slower and attempted fewer items, but were more accurate after mistakes. Authors: mastery and AI are complements ("mastery creates a reason to keep working after a mistake"). | >6,000 middle-school students, delayed test one week later | Hamilton County, Tennessee | effect sizes not read | V (abstract and discussion) | EdWorkingPaper 26-1552, Aug 2026; https://edworkingpapers.com/sites/default/files/ai26-1552.pdf |
| Tutor CoPilot (AI suggestions to human tutors): +4 pp mastery; largest for lower-rated tutors | — | US K-12 tutoring | — | V (round 2, file 05; round 3, file 04) | not repeated |
| Human tutoring at school, scheduled, ≥3 days a week works best; Saga (tutor plus computer time) 0.16 to 0.37 SD; effects shrink at scale | — | US K-12 | — | V (round 2, file 10, T5) | not repeated |

**What this means (I):**

- The best-measured hybrid so far: **the AI drafts, the human approves and sets pace and tone**. The human's edits were not about facts. They were about *when to stop pushing* and *how the student feels*. That is the human layer the AI lacks (Lepper's "nurturant" and "indirect", round 2 file 04).
- The split of work that the evidence supports (I): AI does content, diagnosis, item generation and first drafts at near-zero cost; the human does the relationship (initiates, remembers, holds the learner to a schedule), the pacing calls, and the decision when to stop. One human can then serve many more learners (82% of tutors named this).
- No study yet tests the reverse hybrid that matters for adults outside school: an AI that does the content and **a light human who holds accountability** (a weekly check-in, a peer). This is open.

## 5. Games, play and curiosity

| Claim | Number | Population | Limit | Label | Source and URL |
|---|---|---|---|---|---|
| Digital games vs non-game instruction | g = 0.33 [0.19, 0.48], k = 57; augmented vs standard game designs g = 0.34, k = 20 | K-16 students, studies 2000 to 2012 | effect varies with game mechanics and research quality ("the key role of design beyond medium") | V (abstract) | Clark, Tanner-Smith, Killingsworth 2016, RER 86(1); https://journals.sagepub.com/doi/full/10.3102/0034654315582065 |
| Same paper (secondary): competition plus collaboration, and single-player games without competition, beat games with mere competition | — | — | — | R (Sailer and Homner 2020 citing Clark et al.) | https://link.springer.com/article/10.1007/s10648-019-09498-w |
| Digital game-based learning in school, 2015 to 2020 studies | overall g = .54; cognitive g = .67; affective-motivational g = .32; metacognitive not significant; no publication bias found | grades 1 to 13 | vs "traditional instruction" | V (abstract) | Barz et al. 2024, RER; https://journals.sagepub.com/doi/10.3102/00346543231167795 |
| Gamification (game elements added to non-game learning) | cognitive g = .49 (k = 19); motivational g = .36 (k = 16); behavioural g = .25 (k = 9). Only the cognitive effect was stable in rigorous studies. Game fiction, and competition combined with collaboration, helped behavioural outcomes. | mixed | small k | V (abstract) | Sailer and Homner 2020, Educ Psychol Rev 32; https://link.springer.com/article/10.1007/s10648-019-09498-w |
| A gamified course (badges, leaderboard, coins) lowered motivation, satisfaction and final exam scores over a 16-week semester, through lower intrinsic motivation | n = 71, 2 sections | US undergraduates | small; not randomised at student level | R (WebSearch summary) | Hanus and Fox 2015, Computers & Education 80:152-161; https://dblp.org/rec/journals/ce/HanusF15 |
| Curiosity improves memory for the answer and for incidental material seen during the curious state, at immediate and one-day tests; linked to midbrain and nucleus accumbens activity | effect sizes not read | adults, fMRI, trivia | lab; trivia facts | V (summary and highlights) | Gruber, Gelman, Ranganath 2014, Neuron 84(2); https://pmc.ncbi.nlm.nih.gov/articles/PMC4252494 |
| Duolingo (section 1): streak incentives, friend streaks, leagues | see section 1 | — | outcomes are use | V | section 1 |

**What this means (I):**

- What transfers from games is **structure of challenge** (clear goals, rules, feedback, rising difficulty, a little mystery), not points and badges. Whole games give g about 0.33 to 0.54. Added game elements give smaller and less stable effects, and a points-badges-leaderboard layer can lower intrinsic motivation (R).
- Social play matters: collaboration plus competition beats competition alone in two meta-analyses (one V, one R).
- Curiosity is a memory state that a question can create before the answer comes (Gruber; and round 2 Brod on prediction surprise). An interface can create curiosity on purpose: ask, wait, then show. This links play to the "commit first" family without making it the frame.

## Synthesis (I)

1. **Persistence is the bottleneck, and people are the strongest lever measured.** Day-30 retention for learning apps is about 2 to 3% (R); MOOC completion 3% (round 2). What moves outcomes over months has a person in it: InsideTrack +5 pp retention, tutoring 0.29 to 0.37 SD (round 2), coaching +0.3 SD grades (n = 24, and not replicated on grades at larger scale, though it reliably raised study time and well-being).
2. **One-way prompts fade in one to two weeks.** Plans, texts, value exercises: zero on completion at scale (Kizilcec, ~250,000; Oreopoulos, ~25,000). Habit needs about 66 days (Lally).
3. **Streaks work on showing up, by making the daily unit tiny and adding slack and friends.** All evidence is on use, none on learning.
4. **AI gives momentary warmth, not the relationship.** Companions reduce loneliness for minutes; heavy use goes with more isolation over months (weak, not causal). A passive AI tutor in a course lowered engagement and grades, most for first-generation students. Optional AI help is rarely used.
5. **The best hybrid measured: AI drafts, human governs pace and tone.** 74% of AI drafts sent unchanged; transfer equal or better; one tutor serves several students. Human edits were about stopping, pacing and feelings.
6. **Games transfer through challenge structure and collaboration, not badges.**

**Candidate fundamental shifts (I, guess-level):**

- **The machine as the "institution".** Every effective dose in this thread was imposed by someone (school slot, coach, cohort start date). A self-directed learner has nobody. A shift would be an agent that owns the schedule the way a coach does: it initiates, remembers last week, notices absence, and renegotiates the plan. Proactive, memory-bearing outreach is the feature that separated coaching (worked) from texts (failed).
- **AI as the matchmaker and the glue for people, not the replacement.** Use AI to form and run tiny cohorts (11 to 25 did best in vendor data), friend streaks and peer review on demand for any subject, and route the learner to human help (the GSU chatbot's gain partly came through tutoring attendance).
- **Human time spent only where it is irreplaceable.** One human governs pace, tone and stakes for many learners while the AI does content and diagnosis (LearnLM pattern), at about $0.005 per AI session.

**White space (I, from what I searched and did not find):**

- No completed RCT of a *generative* AI agent that acts as a proactive, remembering coach for months (initiates, follows up on what was said last week) with **learning** outcomes. The GSU bot was scripted and non-generative; the IZA tutor was passive. Health has only small, short trials (n = 42 for 4 weeks; n = 36 for 1 week) and one large LLM-coaching RCT still recruiting. The human version of this (two-way text coaching) raised effort but not grades, so the bar is known.
- No study of AI-formed peer groups or AI-run cohorts with learning or persistence outcomes.
- No study of streaks or friend streaks tied to a *learning act* (retrieval, production) rather than any lesson, with a learning outcome.
- No test of "AI does content + a light human holds accountability" for adults outside institutions.

## Tool log

| Time (IST) | Tool | Event |
|---|---|---|
| 21:52 | Exa search | HTTP 429, free MCP rate limit (first call). Changed to Parallel. |
| 21:56 | Exa search | retried once after about 12 other calls: HTTP 429 again. Did not retry further. Changed to WebSearch. |
| — | Parallel web_search / web_fetch | 8 searches, 7 fetches; 0 failures. |
| — | WebSearch | 2 calls; 0 failures. |

## Label count

Counted from the claim tables in sections 1 to 5 (round 2 reuse rows that point to files are excluded). Rule: "V / R" rows count once for each. **V = 42, R = 6.**

## Still open

1. Hanus and Fox 2015 numbers: R only (WebSearch summary). Not read in the source.
2. Ruzuku, Duolingo and Mainstay figures are vendor data. No independent replication found.
3. Cohort-based course completion: no independent controlled study found (one vendor dataset; altMBA 96% is self-reported).
4. Effect sizes inside the EdWorkingPaper 26-1552 (mastery + AI) and the AIED 2026 LLM-message paper: not read.
5. Duolingo learning outcomes (not use): one correlational study (N = 287). Duolingo's own efficacy reports not read.
6. AI accountability for adults (non-student) with learning outcomes: none found.
7. Parasocial and dependence effects in learning tools specifically (not general chatbots): none found.
8. Study groups and peer instruction meta-analyses, stakes (deposit contracts such as stickK) for learning: not searched for lack of time.
