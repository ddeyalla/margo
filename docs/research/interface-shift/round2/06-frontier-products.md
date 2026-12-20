# Round 2, thread 7.6: frontier products and prototypes

Date: 2026-12-01. Labels: V = read in source. R = reported by a secondary source. I = inferred.
Status: work in progress. Sections are added after each topic.

## 1. Matuschak (full position)

Sources read in full or in large part: "Exorcising us of the Primer" (July 2024), "How Might We Learn?" (talk, 2024-05-08), "What's worth learning if we have AGI?" (March 2024, official page read), "Apps and programming: two accidental tyrannies" (MIT HCI Seminar, 2026-03-03), "Towards impact through intimacy" (Dec 2022), his working notes on the mnemonic medium.

| Claim | Number | Population / context | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Position: learning should be subordinate to an authentic project ("just dive in"), plus guided support, scaffolding, practice and memory support where needed. He rejects both pure discovery and pure guided learning. | none | his own thesis | design talk, not a study | V | talk, section "Your ideal learning environment" https://andymatuschak.org/hmwl/ |
| HMWL demo is a story of one engineer ("Sam"). The AI sees several apps, proposes actions across apps, builds a personal path through a book, inserts questions, synthesises dynamic media, adds a home-screen practice widget, links to a community. It is a design story. I found no statement that it was built. | none | one invented user | not a working system | V (content), I (not built) | talk, "Demo" parts 1 to 6 https://andymatuschak.org/hmwl/ |
| On chat: "A chat interface is just not a great medium for long-form conceptual explanation." | none | quote | opinion | V | talk, Demo part 4 https://andymatuschak.org/hmwl/ |
| He wants the AI to be an ever-present "medium", like air for sound, not a chatbox or app sidebar. | none | essay | "My sense of that shape is still quite hazy" (his words) | V | Primer essay, "Constructing a new vision" https://andymatuschak.org/primer/ |
| Primer critique. Take from it: immersion and responsiveness. Wrong lessons: isolation, gamification, "discovery learning is all you need". | none | essay | essay, cites Kirschner et al. 2006 and Lee and Anderson 2013 | V | https://andymatuschak.org/primer/ |
| Why learn if AI can do the work: he names "taste" (repertoire of moves, a model of what each move does, ability to perceive results) as what stays valuable in contingent domains. Technical knowledge is still needed to bootstrap taste and for agency. Narrow execution knowledge (for example syntax) may lose value. | none | essay (Mar 2024) | argument, no data | V | official page, sections "Learning to steer", "What about technical expertise?", "Meaning in doing": https://andymatuschak.org/worth-learning-agi/ |
| 2026 talk is about coding agents and malleable software: app model and "programming as specialization" as two cages. He proposes a malleable reading environment for expert use. It is not a talk about AI tutors. | none | talk, 2026-03-03 | I read the abstract and the reading section only (large page, extract capped) | V | https://andymatuschak.org/tat/ |
| Quantum Country: median reader, about 1.5 hours of practice, could answer over 100 questions on chapter 1 after more than 2 months without practice. Chapter 1 takes most readers about 4 hours. | "over a hundred" questions; "about an hour and a half"; "more than two months" | Quantum Country readers, median; self-graded | self-grading: he doubts the honesty of some readers; "demonstrated retention" is a lower bound | V (his talk), V (limits in his notes) | talk, section "Interlude: Practice and memory"; notes https://notes.andymatuschak.org/z3W7SG6BkSYyZD4cCqN6znd |
| Held-out experiment: with no review, "most Quantum Country readers forget at least a third of the material after a month". | "at least a third" | covert held-out questions | his working note, informal | V | notes https://notes.andymatuschak.org/z3W7SG6BkSYyZD4cCqN6znd |
| Failed experiment 1: he tried several times, with university courses, to measure downstream understanding. He "failed to learn much". Few students engaged. He decided that he needs intimacy with a few serious readers, not statistical power. | none | course collaborations | his own account | V | "Towards impact through intimacy" https://andymatuschak.org/impact-through-intimacy/ |
| Failed experiment 2: shared and expert-written prompts work for vocabulary and simple facts but not for conceptual material. He can "parrot back" answers but his understanding is brittle. Users said the same. | none | his own use plus user interviews | anecdotal | V | same essay |
| Failed experiment 3: the mnemonic medium is "authoritarian": cannot skip, delete or edit prompts, reader cannot add their own. Readers respond with frustration, abandonment or dutiful passive study. | none | design analysis plus reader feedback | no counts | V | https://notes.andymatuschak.org/zR5H2t4iYJECveXmu1DnYvS and https://notes.andymatuschak.org/zNXS7UkMmGYTFRyJCeLnEoH |
| Failed experiment 4: non-technical mnemonic essays had much lower in-essay accuracy than Quantum Country. QC: 109 of 112 questions above 50 percent accuracy, 97 of 112 above 75 percent. His own "How to write good prompts" essay: 83 percent and 33 percent respectively. | 109/112; 97/112; 83%, 33% | readers of the essays | his own working note | V | https://notes.andymatuschak.org/z6o8Aojmr6o9RyBqocdVEWf |
| His own scheduler mistake: setting a forgotten prompt to "step back" instead of next-day review "was pretty clearly a mistake". | none | QC and Orbit data | note | V | https://notes.andymatuschak.org/zVdX3T4ZCsgeHa3nsd5sKZD |
| Summer 2022 prototype: half of testers did not know what spaced repetition was. A 5 to 10 minute pitch fixed engagement for those for whom the material was relevant. Onboarding is hard: "users will speed-run interface text". | "half" of test readers | small test group | no n given | V | https://notes.andymatuschak.org/zFcmVJAwG2YaEvJVxDM6Emc |
| LLM prompt generation: models write prompts about a given detail fairly well. Choosing what to write about is the hard part, because the model does not know what you care about or know. Highlights are the cheap pointer for that choice. GPT-4 "can often generate usable" prompts for declarative knowledge with guidance. | none | his tests | informal | V | https://notes.andymatuschak.org/zPZqDQquq8TAxRVqCQTkxkq and https://notes.andymatuschak.org/zBjh9jUahGSm7VpFtEjvKqT |
| "Situated idea" primitive: store a pointer to context, a highlighted range and an optional comment; the system makes activities from that over time. He calls flashcards static ("dead fish"). | none | proposal, "early work on machine-generated prompts" | design proposal | V | https://andymatuschak.org/situated-idea-memory-system |

Margo link (I): Matuschak says the highlight is the cheap gesture that states the reinforcement target, and that the model should not choose the target alone. Margo already has highlights. His stated open gap (variable, deeper, situated prompts) is the same as Margo's.

## 2. Google: Learn Your Way and learning interactives

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Learn Your Way (personalised textbook, includes a "QuizMe" feature) against a digital PDF: 60 students, random assignment, up to 40 min study (at least 20 min), immediate test and a 3 to 7 day recall test. Immediate: mean 9.2 against 8.2. Recall: mean 4.7 against 4.0. | 9.2 vs 8.2; 4.7 vs 4.0; 58 of 60 did the follow-up | US high-school students (Chicago area), age 15 to 18, one topic | 3 to 7 days, not 14. Built and run by Google. Control is a passive PDF, so the test is not "same time on task". Learn Your Way group used more time (mean 30:49 min against 22:05 min). | V | Frontiers in AI 2026, sections 4.4, 5.2, Table 1: https://www.frontiersin.org/journals/artificial-intelligence/articles/10.3389/frai.2026.1783117/full |
| Google blog reports "9% higher" immediate and "11% higher" retention (78% vs 67%). | 78% vs 67% | same 60 students | percentages differ in basis from the paper's raw means; I did not reconcile them | V (blog) | https://research.google/blog/learn-your-way-reimagining-textbooks-with-generative-ai/ |
| Learning interactives (arXiv 2609.20738, Google Research, 2026-09-17): Gemini generative UI makes simulations and mini-games with levelled goals, hints and demonstrated solutions. A single-prompt generation met all pedagogical critiques only 3.5% of the time. After 10 rounds of generate-and-critique, 69.3%. | 3.5%; 69.3% | generated simulations | internal critique loop | V | paper, section 2 (Figure 6 text) https://arxiv.org/pdf/2609.20738 |
| Evaluation of learning interactives: 12 US STEM teachers, usability rating all 7 or above, mean above 8.1. 40 requests rated by independent teachers: 86% acceptance. Biology interactives were weaker because biology content is memorisation, so the result is a "textbook sequence". Physics and chemistry were best. | 12 teachers; 40 requests; 86% | teachers, not students | No student learning outcome in the paper that I read. I did not find whether the learner must predict before the simulation runs; the paper mentions "hypothesis testing" and "levelled goals" only. Not verified. | V (numbers), not verified (prediction step) | paper, section 3.1 and 3.2 |
| The authors state that unconstrained student use of generative AI "can actually hinder learning" and name an "enhancement versus erosion" paradox. | none | intro | framing | V | paper, introduction |

Commit first? Learn Your Way: partly (QuizMe is a quiz inside the text; I did not read whether it asks before the text shows). Interactives: not verified.

## 3. Products (from their own pages)

Columns: primitive | learner commits first? | outcome evidence | label | URL. "Outcome evidence" is only what I read on the page. Vendor claims are marked.

| Product | Primitive (one line) | Commit first? | Outcome evidence read | Label | URL |
|---|---|---|---|---|---|
| ChatGPT study mode (OpenAI, 2025-07-29) | Chat with custom system instructions: Socratic questions, hints, self-reflection prompts, knowledge checks. Toggle on and off in a chat. | Partly: it asks questions, the learner can turn it off. OpenAI says it is "powered by custom system instructions" and shows "inconsistent behavior". | None in the launch post. | V | https://openai.com/index/chatgpt-study-mode |
| Gemini Guided Learning (Google, 2025-08-06) | Chat mode: step-by-step breakdown, probing questions, images, video, quizzes; study plan; check-ins after explanation. | Partly: it explains, then tests ("after explaining a concept, tested to check I got it"). | None in the posts I read. | V | https://blog.google/products-and-platforms/products/education/guided-learning and https://blog.google/products-and-platforms/products/gemini/guided-learning-google-gemini |
| Claude learning mode (Claude.ai style, 2025-08) and Claude Code "Learning" output style | Claude Code Learning style: Claude writes routine code, marks a spot `TODO(human)`, and asks the user to write a few lines with context, task and guidance. | Yes for the marked piece: the human writes it. Claude chooses what the piece is. | None. The docs say the style is only an instruction that Claude follows and nothing enforces it (reported by a third-party page; I read the docs page for the style text only). | V (docs text), R (limit text, headwork.decisionscalc.com) | https://code.claude.com/docs/en/output-styles ; https://headwork.decisionscalc.com/articles/chatgpt-study-mode-claude-learning-gemini-guided-learning/ |
| Note: Anthropic marketplace page calls the plugin "mimics the unshipped Learning output style" and lists 42,241 installs. Docs now list Learning as a built-in style. The two pages disagree on whether it is built in. Not resolved. | 42,241 installs | | | V (both pages) | https://claude.com/marketplace/plugins/learning-output-style |
| LearnHarness (open source desktop app, AGPL-3.0, 13.2k GitHub stars on the page) | Probe the learner's understanding, plan a lesson map (dependency tree), teach one step at a time with the loop "predict, teach, check". Screenshot caption lists "a prediction question, a confidence slider, an empty thinking field". Practice with adaptive problems and "smallest hint". Persistent graph of propositions the learner was taught; local files; editable system prompts. | Yes on the page: "you predict the next move, the agent explains it, then checks your understanding." Confidence slider is shown in the caption. | None on the page. | V | https://learnharness.ai/ |
| DeepTutor (HKUDS, open source, Apache-2.0; 64,278 stars) | Learning workspace: chat, quiz, research, reading beside documents with citations, "Mastery Path", partners that can call Claude Code, Codex. Memory in three levels (L1 traces, L2 facts, L3 synthesis), "visible and editable" with a Memory Graph. | Not stated. | None on the page. Paper: arXiv 2604.26962 (not read). | V (repo page), paper not read | http://github.com/HKUDS/DeepTutor |
| Math Academy | Expert system: knowledge graph (topic prerequisites), student model (knowledge profile from answers), adaptive diagnostic to find the "knowledge frontier", task selection, a spaced repetition scheme with "trickle down" credit to simpler topics ("Fractional Implicit Repetition"). | The student answers problems; I did not read whether prediction comes before worked examples. | None on this page (it is an explanation of their method). | V | https://www.mathacademy.com/how-our-ai-works |
| Duolingo Video Call (Max) | Spoken call with an AI character ("Lily"); she remembers facts from earlier calls through a facts list in her prompt; transcript after the call; no grammar correction during the call. | The learner speaks, yes, throughout. | Duolingo's own studies (Efficacy Research Lab): French and Spanish beginners "better at speaking useful conversation phrases"; Japanese speakers, intermediate English, one month, at least 2 calls a day, "improved more" on a standardised speaking test; English speakers, Spanish, higher confidence. No effect sizes, no sample sizes on the page. | V (claims), no numbers | https://blog.duolingo.com/video-call-research-report ; https://blog.duolingo.com/ai-and-video-call |
| Speak | Spoken lessons with real-time pronunciation and phrasing feedback, AI conversation. "Learn, Practice, Apply." | Yes (speaks from the first lesson, per the vendor). | None on the page. | V (vendor claim) | https://www.speak.com/ |
| Ello (ages 5 to 9; Ello 2.0 launched in US 2026-09-30) | Child reads aloud, patented child speech recognition follows word by word. "Waits and lets them try first", then coaches. Shows, does together, child tries alone ("I do, we do, you do"). Parent dashboard. | Yes for reading aloud. | Vendor claim: "88% of children read more after 4 weeks". No sample. A guide page lists "the evidence behind Ello" (not read). | V (vendor claim) | https://www.ello.com/ ; https://www.ello.com/guides/ello-app/what-is-ello |
| Oboe (Anchor founders, launch 2025-09-10) | Prompt creates a "course" in 9 formats (text, audio lecture, podcast-style, games, interactive tests). No back-and-forth chat. Multi-agent generation. Free: 5 courses a month. | Not stated. | None. | V (TechCrunch) | https://techcrunch.com/2025/09/10/after-selling-to-spotify-anchors-co-founders-are-back-with-oboe-an-ai-powered-app-for-learning/ |
| Synthesis Tutor (born at SpaceX school; ages 5 to 11) | AI math tutor with hands-on, multisensory lessons; Synthesis Teams: live strategy games with coaches. "Over 100,000 students have used Synthesis" (vendor). | Not stated. | None on the page. | V (vendor claim) | https://www.synthesis.com/about |

Not yet read from own pages (open): NotebookLM, Khanmigo, Brilliant, Quizlet, Anki with LLMs, Readwise Reader, Scrimba, tldraw, Heptabase, Cursor and Copilot learn modes, Clicky teaching skills.

## 4. Status of white-space items (a) to (i), part 1

GitHub numbers are from the GitHub API on 2026-12-01 (V).

### (a) A tutor that watches work in a real professional tool, teaches by pointing, then fades

| Candidate | What I read | Commit first? | Outcome evidence | Spread | Label | URL |
|---|---|---|---|---|---|---|
| Hodeum ("Hodey"), Windows, local-first | Repo README: highlights the next control, waits for the learner to act, checks the result, corrects mistakes, "gives less help as the learner improves" (assistance ladder, demonstrate to independent). Teach mode: each step starts as a question with no highlight; hints, then demonstration. Task packs: Excel PivotTable and File Explorer Zip only. Reads the screen with Windows UI Automation. | Yes in Teach mode (question first, no highlight). | None. Devpost entry only. | 0 stars, created 2026-10-03, last push 2026-10-04. A one-person prototype. | V | https://github.com/AnshLaw/Hodeum ; https://devpost.com/software/hodeum |
| Lida (Windows desktop companion) | Vendor guide: Teach mode draws the idea on a board beside the work; Guide mode points at each control and waits until the user has clicked it, checks the screen before the next step. Vendor page, an SEO guide, not a study. No mention of fading in the excerpt. | Not stated. | None. | Unknown. | V (vendor claim) | https://trylida.com/guides/ai-screen-tutor-learn-excel-photoshop |
| Claude Code Learning style | The human writes a marked piece of code. No watching of a separate tool, no fading described in the docs excerpt. | Yes for the piece. | None. | In docs. | V | https://code.claude.com/docs/en/output-styles |
| ScaffoldUI (Liu and Sra, arXiv 2505.12101, Blender) | A scaffolded interface that shows only task-relevant tools, reveals more step by step ("progressively discloses tool complexity"). User studies: beginners N=32, experts N=8. Result: lower perceived task load, support for task performance, learning "augmented" (abstract wording). This is fading of the interface, not of a tutor. | No (it is a UI design). | Perceived measures in abstract; I did not read the learning measures. | Paper only. | V (abstract) | https://arxiv.org/abs/2505.12101 |
| TaskLens (Liu and Sra, 2025): LLM generates the scaffolded interface from a task description | Abstract only read. | | not read | | V (abstract) | https://doi.org/10.1145/3800645.3813081 |
| "Do It For Me vs Do It With Me" (CHI 2025, N=20) | GuidedCopilot (semi-automatic with step-by-step visual guidance) against AutoCopilot (full automation) in Sheets and Figma. Task completion Sheets: 88.5% (Guided) vs 35.0% (Auto). Figma: 55.0% vs 20.0%. 16 of 20 said Guided improved learning of the steps. 11 of 20 felt dependent on AutoCopilot. 11 of 20 completed Sheets tasks with Guided; 0 completed with Auto. Half transferred the knowledge to a later task. | Guided: the user does the steps. | Task completion in one session, no delayed test. | Paper. | V | CHI '25 article 880, abstract and sections 6.1 and 6.3 https://dl.acm.org/doi/10.1145/3706598.3713431 |

Status of (a): attempted only as hobby and prototype projects (Hodeum, Lida) and as research on scaffolded interfaces (ScaffoldUI). I found no product from a large company that teaches inside a professional tool and fades. Fading of help in Hodeum is claimed in its README. No outcome data exists. Attempted: yes, small. Reached: prototype. Not verified: whether Clicky has a fade (thread 2 covers Clicky).

### (b) A learner model that follows the person across apps

| Candidate | What I read | Built? | Label | URL |
|---|---|---|---|---|
| Tutor MCP (open source) | An MCP engine with a skill graph, BKT mastery estimates, FSRS review dates, misconceptions and session memory. "Your learning engine travels across AI clients": Claude Code, Claude Desktop, ChatGPT, Gemini CLI, Le Chat. Tools `prepare_pedagogical_turn` and `record_interaction`. "Decisions are inspectable; their quality depends on the evidence the AI records." | Yes. 113 stars, created 2026-03-30, active on 2026-11-30. | V | https://github.com/ArnaudGuiovanna/tutor-mcp |
| Stanford HAI Global Memory Workshop report (March 2026): a portable, user-governed memory layer across tools. | Policy and architecture vision, not learning-specific. | Proposal | V | https://digitaleconomy.stanford.edu/app/uploads/2026/06/GlobalMemoryWorkshop.pdf |
| Matuschak's "Sam" demo | AI that sees several apps and a learner context built from documents and browsing history. | Design story only. I found no build. | V | https://andymatuschak.org/hmwl/ |
| DeepTutor | "Partners" with own memory and chat channels; can consult Claude Code, Codex, Grok CLI. Memory L1 traces, L2 facts, L3 synthesis; "visible and editable". | Yes, 64,808 stars | V (README) | http://github.com/HKUDS/DeepTutor |

Status of (b): attempted in open source through MCP (the carrier). Margo has its own MCP server (from the project's own instructions). No product or study that follows a person across ordinary apps (browser, IDE, video editor) and teaches from it. Not verified: outcome evidence for any of these.

### (c) A model of the Learner's knowledge that the Learner can correct

| Candidate | What I read | Learner can correct? | Evidence | Label | URL |
|---|---|---|---|---|---|
| LOOM (Cui, Pu, Grossman, arXiv 2511.21037) | Learner memory graph built from daily LLM chats. Formative study n=10, about two days of use, no baseline; "no pre/post testing, spaced review, or delayed recall". Learners can mark modules "already known" but cannot manipulate or extend the structure. Authors plan mixed-initiative editing. Authors say the LLM updates can "overgeneralize what the learner knows after a single interaction". | Partly (mark as known). | None on learning | V | https://arxiv.org/html/2511.21037v1 (Limitations) |
| DeepTutor memory | Described as "visible and editable" with evidence links. I read the README line only; did not read how the edit works. | Claimed | None | V (claim) | http://github.com/HKUDS/DeepTutor |
| LearnHarness graph | Learning records are plain local files that the user can inspect; system prompts editable. The graph "stores the ideas and their connections, not ratings of your ability". The README shows no in-app way to correct the model. | Files only | None | V | https://learnharness.ai/ ; https://github.com/amosblomqvist/learnharness (14,192 stars, created 2026-10-16) |
| Tutor MCP | "Inspect why an activity was recommended"; separates estimated knowledge, retained learning, demonstrated skills. | Inspect, correct not stated | None | V | https://github.com/ArnaudGuiovanna/tutor-mcp |
| Open learner model research (Bull, Kay) | Thread 9 owns this. Not read here. | | | | |

Status of (c): attempted as prototypes; the learner can inspect and mark "known" at most. Nobody shows a learner-correctable model with a result. I found no controlled study on LLM-era correctable models.

### (d) Text that changes because of the reader's errors

| Candidate | What I read | Label | URL |
|---|---|---|---|
| Learn Your Way (Google) | Personalises by chosen grade level and interests (V, Frontiers 4.4). I did not find a statement that the text changes because of the reader's wrong answers. Not verified. | V (inputs), not verified (error-driven) | https://www.frontiersin.org/journals/artificial-intelligence/articles/10.3389/frai.2026.1783117/full |
| rsml/tutor (open source, 5 stars, 2026-03-07) | "Quiz results and feedback shape how future chapters are written": the next chapter adapts, not the current text. | V (README) | https://github.com/rsml/tutor |
| Matuschak situated-idea proposal | Prompts that vary and deepen over time. Proposal. | V | https://andymatuschak.org/situated-idea-memory-system |
| Ello 2.0 | The plan and the next lesson follow what the child "mastered yesterday". Not text rewriting of the same passage. | V (vendor) | https://www.ello.com/how-it-works |

Status of (d): attempted at the level of "next chapter", by one-person projects. Nobody has shown text that is rewritten at the point where the reader erred, with outcomes. Not verified for large products.

## 5. Status of white-space items, part 2

### (e) Real video cut again to teach perception; an app that trains editing judgement by comparison of cuts

I searched Exa, WebSearch and Parallel-style queries. I found no app and no controlled study that trains film-editing judgement by pair comparison of cuts. What exists:

| Item | What I read | Number | Label | URL |
|---|---|---|---|---|
| Huang et al., "Learning Where To Cut From Edited Videos" (ICCV workshop 2021). A web interface shows two 2-second clips and asks which is the better start or end. This is a research instrument for labels, not a trainer. | human agreement with the ground truth: 76% (start), 90% (end) | not stated here (n not read) | V | https://openaccess.thecvf.com/content/ICCV2021W/CVEU/papers/Huang_Learning_Where_To_Cut_From_Edited_Videos_ICCVW_2021_paper.pdf |
| Pardo et al., "Learning to Cut by Watching Movies" (ICCV 2021): model learns which pair of snippets suits a cut. | dataset: 7,494 scenes, 177,987 shots (train) | machine learning, not a trainer | V | https://doi.org/10.1109/iccv48922.2021.00678 |
| Smith and Henderson 2008, "edit blindness": 7 viewers pressed a button at every edit in 5-minute film excerpts with an eye tracker. 15.8% of all edits were missed. Within-scene and match-action cuts were missed more (25.1% and 32.4%) than between-scene (9.4%) and gaze-match (10.9%). | 15.8%; 25.1%; 32.4%; n=7 | adults, 7 films | tiny sample; shows the phenomenon, not training | V | Table 2 text: https://www.mdpi.com/1995-8692/2/2/11 |
| Tastebud "Video with Claude" course: a module on pace and hooks with a lesson "Claude as critic, and where its taste stops". Vendor syllabus only. | none | a course, not a perception trainer | V (syllabus text) | https://www.aitastebud.com/library/learn/video |
| invideo FAQ: an AI review pass of a rough cut returns notes on pacing and timing. Vendor claim, one anecdote. | none | | V (vendor) | https://invideo.io/faq/what-tools-or-workflows-would-you-recommend-for-doing-an/ |

WebSearch for such an app returned mainly terminology quizzes and the machine-learning papers above. Status of (e): not attempted as far as I could find (a null result of three search services, not proof). White space.
Caution (I): Pair comparison needs ground truth. Huang et al. found human agreement of 76% to 90%, which sets a ceiling on how "right" an edit answer can be.

### (f) Learning in coding agents

| Item | What I read | Commit first? | Evidence | Label | URL |
|---|---|---|---|---|---|
| Claude Code Learning style | Claude writes the routine code. At a real design decision it leaves `TODO(human)` and a request ("Context, Your Task, Guidance"). Plus "Insight" blocks. | Yes for the marked piece. Claude picks what the piece is. | none | V | https://code.claude.com/docs/en/output-styles |
| GitHub docs "Setting up Copilot for learning to code" | The learner turns off inline suggestions in `.vscode/settings.json` and adds a `copilot-instructions.md` that tells Copilot Chat to act as a tutor and give no code. This is DIY, not a product mode. | The learner writes the code. | none | V | https://docs.github.com/en/get-started/learning-to-code/setting-up-copilot-for-learning-to-code |
| Google Colab Learn Mode (2026-04-08) | Gemini in Colab gives step-by-step guidance instead of writing code; set by Custom Instructions. | Not stated | none | V | https://blog.google/innovation-and-ai/technology/developers-tools/colab-updates |
| Cursor learn mode | I did not find a page. Not verified. | | | | |
| Shen and Tamkin (Anthropic), "How AI Impacts Skill Formation", arXiv 2601.20245 v3 (2026-11-23). 52 mostly junior engineers, Python, new library (Trio). Quiz: AI group 50% vs hand-coding 67%, Cohen's d 0.738, p = 0.01. Task time 23 vs 25 minutes, not significant. Modes with a high quiz score: "generation-then-comprehension" 86%, "hybrid code-explanation" 68%, "conceptual inquiry" 65%. Low: "AI delegation" 39%, "progressive AI reliance" 35%, "iterative AI debugging" 24%. | 50% vs 67%; d=0.738 | same-day quiz; one library; Anthropic authors; chart values for modes read from the blog's figure description | V | https://www.anthropic.com/research/AI-assistance-coding-skills ; https://arxiv.org/html/2601.20245 (thread 5 owns the full paper) |
| Teachable agents on LLMs: "Teach AI How to Code" (arXiv 2309.14534): formative study with 15 Python novices who taught binary search to a chatbot. | n=15 | formative only | V (abstract-level text) | https://arxiv.org/html/2309.14534 |

Status of (f): attempted by the three big coding-tool vendors with instruction-level modes; the commitment is a few lines of code at a point chosen by the model. No measured result for any learning mode. The only controlled data is the Shen and Tamkin trial on unguided AI use. I did not find a tool that makes the developer predict the agent's change before the agent runs.

### (g) The Learner's pointer, drawing or gesture as the answer

| Item | What I read | Label | URL |
|---|---|---|---|
| Interactive Sketchpad (Chen, Lee, Liang; arXiv 2503.16434) | Tutor combining language and interactive visuals; the LMM draws diagrams (code execution inside the reasoning). User studies on geometry, calculus, trigonometry reported improved comprehension, accuracy and engagement (abstract; n not read). The AI draws; the abstract does not say that the student's drawing is the answer. | V (abstract) | https://arxiv.org/abs/2503.16434 |
| Draw2Learn (Hang, arXiv 2602.01494, Feb 2026) | Learners draw; AI makes "drawing quests", gives optional visual scaffolds, monitors progress and gives multidimensional feedback. Formative feedback only, positive ratings. No outcome data. | V (abstract) | https://arxiv.org/abs/2602.01494 |
| Sketchtivity (NSF-hosted papers) | Sketch recognition gives immediate feedback on engineering sketches. Read only via a WebSearch summary. | R (WebSearch summary) | par.nsf.gov/servlets/purl/10572356 |
| tldraw "make real" | Draw a UI wireframe; GPT-4V makes a working website on the canvas; annotate and re-run. A creation tool, not a tutor. 10,000+ GitHub stars in two weeks (Nov 2023). | V | https://tldraw.dev/blog/make-real-the-story-so-far |
| Hodeum "Point & Ask" (Windows): press a key, drag a box or circle on the screen, then ask about it. The learner points; the AI answers. | V | https://github.com/AnshLaw/Hodeum |
| Matuschak malleable reading demo | Spoken quotes as pointers into the text ("quote, ..." ) for later grounding. Pointer to text, as memory aid. | V | https://andymatuschak.org/tat/ |

Status of (g): drawing as input to AI feedback exists in research prototypes without outcome data. Pointing is used to ask questions (Hodeum), not as the commit-before-reveal answer. I found no system where the learner sketches a prediction and the system then shows a real result next to it. White space for "sketch, then compare with reality".

### (h) A consequence engine: the Learner predicts, then a real model or simulation runs

| Item | What I read | Predict first, locked? | Evidence | Label | URL |
|---|---|---|---|---|---|
| Transformer Explainer (Georgia Tech, CHI 2026) | Live GPT-2 in the browser. Learner types input and sets temperature and sampling; sees next-token probabilities. User study with 90 participants: "significant advantages in improving understanding and engagement" (abstract; comparison and effect sizes not read). Over 490,000 users (abstract); Georgia Tech news says over 563,000. | No prediction step found in the abstract and section 6.3 (I; rest of paper not read). | Abstract only | V (abstract) | https://dl.acm.org/doi/10.1145/3772318.3791725 |
| AnimatedLLM (Charles University, TeachNLP 2026): step-by-step views of pre-computed traces of open LLMs. | No prediction step found in the excerpt read (I). Precomputed, not live. | none | V | https://aclanthology.org/2026.teachingnlp-1.1.pdf |
| Simulic guide (vendor) "Predict-Observe-Explain with simulations": the simulation stays locked until the student commits a prediction; up to three prediction questions per set. A teacher platform for classroom simulations. | Yes, locked | none on the page | V (vendor feature) | https://simulic.com/en/guides/predict-observe-explain-with-simulations |
| POE with computer simulations, quasi-experiment, 107 ninth graders, physics (waves); POE plus simulation group n=49 outperformed traditional POE group n=58. | | achievement test, effect size not read | V (abstract) | https://www.tandfonline.com/doi/abs/10.1080/02635143.2023.2296458 |
| POE in maths, 82 students, quasi-experiment. POE improved understanding. | | | V (abstract) | https://link.springer.com/article/10.1007/s11251-025-09733-8 |
| Thomas et al., 885 tutor learners, over 2,600 lesson completions: scenario lessons use a "modified predict-observe-explain" order (predict a response, then see research-based advice). LLM feedback supports learning "if learners choose to use it". | n=885 | Yes (predict first) | posttest in same lesson | V | https://arxiv.org/html/2506.17006v1 |
| Google learning interactives | Levelled goals and hypothesis testing; no explicit prediction lock found in the text I read. | Not verified | | V | https://arxiv.org/pdf/2609.20738 |

Status of (h): classroom POE with simulations is old and has controlled studies (two quasi-experiments read above, both short-term). Predict-then-run on a real language model: I did not find it in the LLM explainers I read (Transformer Explainer, AnimatedLLM). This is an absence in the parts I read, labelled I, not V. Not verified: that no other tool exists. This is the nearest white space for Margo's mechanism domain (Raschka).

### (a) addendum: HeyClicky (Clicky), read from its own pages

| Claim | Number | Limit | Label | URL |
|---|---|---|---|---|
| Changelog 1.0.26 (2026-06-19): HeyClicky "draws on your screen" and walks through steps; "detects when you click where it told you to, and moves you to the next step". It says one of the biggest uses is learning (FL Studio, Cursor, Claude Code). Skill files are injected by the program in use. | | vendor changelog | V | https://www.heyclicky.com/changelog |
| Changelog 1.0.28 (2026-06-23): "teaching skills for 89 apps", with browser-site matching. 1.0.27 notes DaVinci Resolve cursor lag fix. | 89 apps | vendor | V | same |
| Home page: "80,000+ happy users". Plans free, Pro $20/month, Max $100/month. | 80,000+ | marketing claim, not a study | V | https://www.heyclicky.com/ |
| Privacy claim: screen seen only on hotkey; screenshots not stored; text summaries kept. | | vendor | V | same |
| Open-source Clicky (MIT, created 2026-04-07): push-to-talk, transcript plus screenshot to Claude, reply read by TTS; Claude may add a `[POINT:x,y:label:screenN]` tag to fly the cursor to a UI element. Farza says new work stays private after 2026-04-27. | | README | V | https://github.com/farzaa/clicky |
| Press: XDA (2026-04-19) describes asking out loud and being pointed to the button. Lifehacker (2026-04-21) says it moves the cursor to the first step. | | reviews, not studies | V | https://www.xda-developers.com/someone-built-tiny-ai-that-lives-next-to-your-cursor-the-most-useful-thing-ive-tried-this-year |

Commit first? No. The user asks, the AI shows. I found no statement that HeyClicky fades its help or asks the learner first. Thread 2 owns the full Clicky story.

### (i) Commitment by one gesture or by voice before an AI answer

| Item | What I read | Number | Label | URL |
|---|---|---|---|---|
| Buçinca, Malaya, Gajos 2021 (CSCW) | Cognitive forcing functions (including "make a decision, then see AI advice") reduced overreliance on wrong AI advice compared with simple explanations. People rated the most effective designs least favourably. Benefit larger for high Need for Cognition. | N=199 | decision tasks, not learning; not a delayed test | V (abstract) | https://dl.acm.org/doi/10.1145/3449287 |
| Gajos and Mamykina 2022 (IUI), Experiment 2 (n=268, nutrition decisions, simulated AI always correct) | "Update" design (decide first, then see AI recommendation and explanation). Immediate benefit was higher (normalised change M=0.391 vs 0.110 minimal feedback, p<0.0001, r=0.31). Learning was NOT higher: Update M=0.121 vs minimal feedback M=0.157 (n.s., r=0.04). The "Explanation feedback" condition learned most (M=0.354; vs Update Z=4.59, p<0.0001, r=0.28). Experiment 1 (n=251): explanation feedback M=0.325 vs AI recommendation plus explanation M=0.206 and minimal feedback M=0.189. Experiment 3 (n=221, replication n=270): AI explanation without recommendation gave learning gains. Authors' reading: with a recommendation in view, people need not engage with the explanation. | n=268; M=0.121 vs 0.157; M=0.354 | one task domain, one session, simulated always-correct AI, online volunteers; I did not read what "Explanation feedback" shows beyond its name | V | https://dl.acm.org/doi/fullHtml/10.1145/3490099.3511138 (sections 3.5, 4.3, 6) |
| Frontiers in Psychology, 2026-09-28: preservice teachers recorded an independent judgment before a misleading AI recommendation: higher joint accuracy, less reproduction of the misleading advice. | | scenario experiment; the authors say not preregistered or powered for moderators; confidence still too high in both groups | V | https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1936522/full |
| arXiv 2409.08937 (content-grounded data generation): a "Formulate" step (write your own response first) was perceived as too effortful. Without it users relied more on the AI. In this task the forcing function did not reduce the harm of hallucinations. | | the paper reports effect against the earlier decision-task finding | V | https://arxiv.org/html/2409.08937 |
| CoMeT (arXiv 2609.22993, 2026-09-19): AI tutor raises support when the learner fails at a decision point and fades support when the learner takes it up. 131 adult learners, within subjects, 3 Python tasks against an unrestricted assistant and a question-only tutor. Learners "often did not answer". CoMeT gave the full answer in 1 session in 16, the question-only tutor in 1 in 6. CoMeT frustrated learners less than the question-only tutor. | 131; 1/16 vs 1/6 | single session; coding; no delayed test in the abstract | V (abstract) | https://arxiv.org/abs/2609.22993 |
| LearnHarness | "predict the next move", a confidence slider and a thinking field (typed). | | Not one gesture. Partly. | V | https://learnharness.ai/ |
| Thomas et al. (tutor training): learners predict a response in an open and a multiple-choice question before feedback. Same-lesson posttest. | n=885 | V | https://arxiv.org/html/2506.17006v1 |

Status of (i): the gesture-level commit (tap, voice, one confidence mark) before an AI answer is studied in decision-support research (Buçinca and later), not in learning with a delayed test. In learning products the commit is a typed answer (LearnHarness, Claude Code Learning) or a quiz tap after an explanation (Gemini Guided Learning). Nobody has published a test of one-gesture commits against typed commits on later recall. White space.

### Added evidence on the rest of the Matuschak record (round 1 checklist items verified)

| Claim | Number | Label | URL |
|---|---|---|---|
| Highlight prototype (Nov 2023): 14 people studied linear algebra, about an hour each. It used "smoke and mirrors": he curated highlights and prompts by hand and mapped each reader's highlights in real time. Of 9 readers who matched the target, 4 had real comprehension gaps and "suggested highlights" found them; the other 5 got only false positives. Several readers used the purple highlight as a "to-do for understanding". About a third of readers' emphasis requests could be honoured with the pre-made prompts. | 14; 9; 4; 5; one third | V | https://notes.andymatuschak.org/z9V2PxHVYB9p5DeCnQXcfJa |
| "Wizard-of-Oz learning assistant" (Feb 2023): he acted as a hidden human assistant for one learner. Talk-aloud review gave per-prompt reactions such as "I'm just parroting". "I certainly haven't yet produced anything approaching a transformative augmentation." | n=1 | V | https://andymatuschak.org/woz-learning/ |
| Machine-generated tasks (Nov 2024): LLM output is rarely good; he trained a classifier on "more than two thousand samples"; it works within one source text but "generalizes much less well" to new texts. | 2,000+ | V | https://andymatuschak.org/situated-idea-memory-system/ |

## 6. Researchers and labs (what I read)

| Lab or person | What I read | Learning relevance | Label | URL |
|---|---|---|---|---|
| Ink and Switch | Essay "Malleable software" (June 2025); active projects Patchwork and Ambsheets; newsletter list through Oct 2026 shows local-first, ink, version control, no learning project. Dynamicland is cited inside the essay as a physical composability example. | none direct | V | https://www.inkandswitch.com/essay/malleable-software ; https://www.inkandswitch.com/newsletter |
| Dynamicland / Victor | "Computational Public Space" (Nov 2024): screenless computing in shared space; "something that is learned and taught" by each community. No learning study. | indirect | V | https://dynamicland.org/2024/Computational_Public_Space |
| Michael Nielsen | Notebook index shows recent work (2026) on futures, creative identity, religion. Nothing on AI and learning products found. Quantum Country co-author. | | V (index only) | https://michaelnotebook.com/ |
| MIT Media Lab Fluid Interfaces | Group page: "systems for supporting motivation, attention, memory, learning". Project list names "Comparing Interaction Strategies for AI systems in a Learning Context using Brain Sensing" and "Same Feedback, Different Source: AI Feedback and Learner Behavior". A group member lists "When and How to Help: adapting AI assistance to moments of user struggle with multimodal AI glasses", in review at CHI '27. I read titles and abstracts only. | proactive help from glasses; a research lead for (a) and Thread 2 | V (titles) | https://www.media.mit.edu/groups/fluid-interfaces/projects ; https://www.yasithsam.com/ |
| Stanford (SCALE, NSSA): Tutor CoPilot RCT, 783 tutors, students 4 percentage points more likely to master topics (p<0.01), +9 for lower-rated tutors. Tutors use AI suggestions live; the AI helps the tutor, not the learner directly. | 783 tutors; +4 pp; +9 pp | tutor-facing; ran Mar to May 2024, 7 weeks | V | https://scale.stanford.edu/sites/default/files/ai24_1054_v2.pdf |
| CMU and Vanderbilt: camera-based proactive tutor for handwritten maths (arXiv 2610.26411): 117 adults, three arms, 2,140 tutor messages, dataset of 255,984 images. Proactivity improved error identification and directive hints; about a third of proactive-help learners wanted it more often. Learning outcome not in the abstract. | 117; 2,140; 255,984 | V (abstract) | https://arxiv.org/abs/2610.26411 |
| NTU Singapore: CoMeT (see (i)). | 131 | V | https://arxiv.org/abs/2609.22993 |
| Charles University: AnimatedLLM, TeachNLP 2026. Georgia Tech: Transformer Explainer, CHI 2026. | see (h) | V | |
| ACL 2026 industry: SCALA, a proactive LLM tutor that pre-generates likely student questions before lectures, deployed in a 1,500-student Python course. Usage: 2,608 queries against 21 email interactions in the earlier semester. Survey: perceived difficulty 2.44 to 1.74, sense of achievement 3.54 to 3.83. | 2,608 vs 21; survey, not a test | V | https://aclanthology.org/2026.acl-industry.107 |
| Learning@Scale 2025 VTutor: tutor sees many student screens, sends avatar prompts. A demo. | | V | https://arxiv.org/html/2505.07736v2 |
| Draw2Learn, Interactive Sketchpad, TaskLens, ScaffoldUI: see (a) and (g). | | | |

I did not search CHI and UIST 2025 to 2026 proceedings systematically. Open.

## 7. Other products (one line each; most not read from their own pages)

- Khanmigo: official blog and annual report describe a guided tutor; "early use has varied" per Khan Academy's own blog (via WebSearch summary; R). Not read in full.
- NotebookLM: launched flashcards, quizzes with "explain" and a Learning Guide chat style in Sept 2025 (R, WebSearch summary of Google pages); a Google Workspace one-pager lists 2026 daily caps (10 flashcards and 10 quizzes a day on the free education tier; R). Not read in full.
- Brilliant, Quizlet, Scrimba, Heptabase, Readwise Reader, Anki with LLMs, Cursor learn mode: not read.
- Tastebud "Video with Claude" and Colab Learn Mode: see (e) and (f).

## 8. Why each item did or did not spread (what the sources show)

| Item | Spread | Reason (V unless marked I) |
|---|---|---|
| Quantum Country mnemonic medium | Works for one primer; stuck for other texts | Matuschak: it asks readers to defer to the author, and prompts for non-technical text are forgotten more often (V). |
| Expert-written shared prompts | Did not spread for concepts | Parroting, brittle understanding (V, his essay). |
| Matuschak "Sam" demo | Not built | Design story; he says his sense of the shape is "still quite hazy" (V). |
| ChatGPT study mode, Gemini Guided Learning, Claude learning styles | Shipped to large user bases | They are system-prompt modes the user can turn off (OpenAI says so; Claude docs say nothing enforces the style) (V, R). Spread because they cost the vendor one prompt (I). |
| Claude Code Learning style / learning-output-style plugin | 42,241 installs of the plugin (V) | Cheap to install (I). No outcome data (V). |
| LearnHarness | 14,192 stars in about 6 weeks (V) | Open source, free, uses the user's own AI subscription (V). Round 1 reports users disliked "tested before taught" (R, unverified by me). |
| DeepTutor | 64,808 stars (V) | Wide feature set, open source (V). Reasons not stated. |
| Tutor MCP | 113 stars (V) | Niche; MCP carrier. |
| Hodeum | 0 stars (V) | One-person hackathon-style prototype (I). |
| HeyClicky | 80,000+ users claimed (V as a claim) | Viral demo; free tier; works in any app (V, XDA says the demo post reached almost three million views, R). |
| Duolingo Video Call | Inside a large app (Max) | Distribution through an existing product (I). |
| Ello | Vendor says 2000+ reviews on its page | Speech recognition for children is the hard part, which the company patented (V claim). |
| Transformer Explainer | Over 490,000 users in the abstract | Free, in the browser, runs a live GPT-2 (V). |
| Hand-made explorables, Distill-style | Thread 8 owns this | |
| Cognitive forcing functions | Studied, not shipped as products in what I read | Users rated the most effective designs worst (V, Buçinca). |
| Learning interactives | Research paper; student outcomes not shown | (V) |

## 9. What was attempted and failed (with the reason, V unless marked)

1. Mnemonic-medium course collaborations: "failed to learn much" because students did not care about deep understanding and sample sizes shrank (Matuschak, V).
2. Shared expert prompts for conceptual material: brittle parroting (V).
3. Non-technical mnemonic essays: low in-essay accuracy (V).
4. Author-owned prompts: "authoritarian"; readers abandon or study passively (V).
5. Machine-generated situated tasks: the classifier does not generalise to new texts (V).
6. Full automation of software work as a way to learn: AutoCopilot users completed 35.0% of Sheets tasks against 88.5% with GuidedCopilot; 11 of 20 felt dependent (V, CHI 2025).
7. Forcing the learner to write first: users rated the strongest forcing designs worst (Buçinca, V); a "Formulate" step was seen as too effortful and users leaned more on AI when it was removed (V); in CoMeT learners "often did not answer" (V).
8. Generated simulations in one pass: only 3.5% met all pedagogical critiques (V).
9. Biology topics in learning interactives: output was a "textbook sequence" (V).
10. Humane, Rabbit, Friend and other hardware: not researched here (Thread 2).

## 10. White space: not attempted, as far as three search services show

This is a result of search, not proof of absence. Each line gives the condition I used.

1. Predict-then-run on a real language model for learners (h, mechanism domain): Transformer Explainer and AnimatedLLM: I found no prediction lock in the abstract and the sections I read (I; not verified for the full papers). The generic POE-with-simulation pattern exists (Simulic lock, V; two controlled studies, V).
2. A trainer for editing judgement by comparison of cuts (e): none found; only research instruments (Huang et al.) and machine models.
3. Sketch or point as a committed prediction, then reality shown beside it (g): none found; sketch systems give feedback on drawings, not predictions.
4. One-gesture or voice commit against typed commit with a delayed test (i): none.
5. A tutor in a professional tool with measured fading (a): prototypes only (Hodeum, Lida claim); no study.
6. A learner model the learner corrects, with results (c): none.
7. Text rewritten at the point of the reader's error, in the same passage (d): none.
8. A learner model that crosses ordinary apps (b): MCP engines exist (Tutor MCP); no study.
9. Learning mode in a coding agent that makes the developer predict the agent's change before it runs (f): none found.
10. Any of the above with a 14-day or later transfer test in an adult self-directed learner: none found.

## 11. Round 1 claims checked (done last, as a checklist)

Verified as correct: Matuschak highlight prototype (14 people; 9 target readers; 4 with gaps; 5 false positives); situated-idea classifier on 2,000+ samples and weak generalisation; Wizard-of-Oz assistant; March 2026 MIT talk is about malleable reading and coding agents; "taste" argument; learning interactives 3.5% to 69.3%, 12 teachers, 86%; CoMeT numbers (131; 1 in 16 vs 1 in 6); handwritten-maths numbers (117; 2,140; 255,984); Shen and Tamkin 50% vs 67%, d=0.738, p=0.01 and the six pattern scores; Claude Code Learning style (`TODO(human)`); DeepTutor three-level memory.

Corrected or not confirmed:

| Round 1 claim | Finding |
|---|---|
| Learn Your Way: "3-day recall"; medians 9.5 vs 8.0 (p=.029); recall 5.0 vs 4.0 (p=.03) | Frontiers 2026 paper: immediate median 9.5 vs 8; means 9.2 vs 8.2; recall median 5 vs 4, means 4.7 vs 4.0; the follow-up window was 3 to 7 days; 58 of 60 finished it. I did not read the p-values. The paper states the Learn Your Way group also studied longer (30:49 vs 22:05 min mean). Round 1 omitted the time difference. |
| 2609.20738: "12 teachers/36 requests; 86% expert acceptance" | 12 teachers made 36 requests; 3 of 36 were judged too weak to show. The 86% acceptance belongs to a separate set of 40 requests rated by independent teachers. Round 1 merged two samples. |
| Learning interactives: "No predict-then-commit step described" | I agree for the text I read (goals, hints, "hypothesis testing"). I read about 15 KB of the paper (extract limit). Not verified for the whole paper. |
| LearnHarness: released 4 Nov 2026; 5,700+ stars | The GitHub repository was created 2026-10-16. Stars were 14,192 on 2026-12-01 (page says 13.2k). Round 1 used an article date. |
| LearnHarness: "learner predicts outcomes, rates confidence, writes reasoning" | Confirmed on the product page (prediction, confidence slider, thinking field). |
| LearnHarness: users complained of being tested before being taught | Not verified by me. |
| Oboe: launched 11 Sep 2025; $4M seed, $16M A | TechCrunch is dated 2025-09-10. Funding numbers not verified. |
| Exorcising us of the Primer: "assurance (scaffolding that fades), emotional engagement" | In the page excerpt I read, the "What I want to take" headings were Immersion and Responsiveness. I did not see "assurance" or "emotional engagement". Not verified. The essay also says AI tutors are not its subject; I did not check that. |
| Google "11-point" retention claim (cut off in notes) | Google blog says 78% vs 67% (11 points of percentage). Not reconciled with the paper's raw scores. |
| MIT Fluid Interfaces list (Future You, Memoro, ...) | Not re-checked. I found different titles (listed above). |
| NotebookLM March 2026 update (Got it / Missed it) | Not re-checked. |
| Ink and Switch, Dynamicland "nothing on learning" | Agree. |

## 12. Tool log

| Tool | Failure | Time | Action |
|---|---|---|---|
| Exa fetch of arxiv.org/pdf/2609.20738 | Returned about 3.5 KB only (partial text) | about 10 min in | Switched to Parallel fetch (full_content), which returned about 15 KB of excerpts (capped). |
| Exa fetch arxiv.org/abs/2503.16434, /2602.01494 | Returned metadata only, no abstract | mid session | Used Parallel fetch. |
| Exa search | "HTTP 429 free MCP rate limit" on the query about predict-then-run | mid session | Switched to Parallel. Exa worked again for later calls (2 more fetches). |
| Parallel web_search | "free-tier rate limit for Parallel MCP" on a query about Khanmigo, NotebookLM, Brilliant | late session | Switched to WebSearch for those two products. |
| Parallel web_fetch | Output capped at about 25,000 characters per page ("excerpts"). The tat and hmwl pages were truncated, so I read only part of the 2026 talk's reading demo. | | Noted as a limit. |

Call counts (approximate, counted from my session): Parallel web_search 9 (1 failed), Parallel web_fetch 7; Exa search 12 (1 failed), Exa fetch 8; WebSearch 7; WebFetch 0; direct GitHub API and raw README calls 7 (not search services).

## 13. Still open

- NotebookLM, Khanmigo, Brilliant, Quizlet, Readwise, Scrimba, Heptabase, Anki with LLMs, Cursor: not read from own pages.
- Transformer Explainer: the 90-participant study comparison and effect sizes are not read.
- Learn Your Way "QuizMe": does the learner answer before the text? Not read.
- Whether HeyClicky fades help or asks the learner first: not found (Thread 2).
- Whether Hodeum, Lida or others have any user data: none found.
- Systematic CHI, UIST and Learning@Scale 2025 to 2026 scan: not done.
- Matuschak's "How Might We Learn?" end of the talk (parts 6 onward) and the second half of the 2026 talk were not read (extract cap).
- Interactive Sketchpad user study size and Draw2Learn sample: not read.
- "Commit first" in Gemini Guided Learning and ChatGPT study mode: only the launch pages were read; the behaviour of the first turn was not tested.

## 14. Evidence for and against the section 4 hypothesis (from this thread)

Labels: V unless marked.

Supports "the human keeps the doing":
- GuidedCopilot (human does the steps) 88.5% of Sheets tasks vs AutoCopilot 35.0%; Figma 55.0% vs 20.0%; 11 of 20 felt dependent on AutoCopilot (CHI 2025, N=20).
- Shen and Tamkin: delegation patterns scored 24 to 39% on the quiz; generation-then-comprehension 86% (figure text on the Anthropic page; n per pattern small).
- Deciding first reduces overreliance on wrong AI advice (Buçinca 2021, N=199; Frontiers 2026 preservice teachers).

Opposes "commitment on the main path, not an option":
- Gajos and Mamykina 2022: deciding first gave higher immediate accuracy but no learning gain over minimal feedback (M=0.121 vs 0.157). Learning was highest when the person got an explanation and no recommendation (M=0.354). One domain, one session.
- Buçinca 2021: users rated the most effective forcing designs least favourably.
- "Formulate" step seen as too effortful; users relied more on AI when it was removed (arXiv 2409.08937).
- CoMeT: learners "often did not answer" the forcing question.
- Matuschak: an author-owned, compulsory medium led to frustration, abandonment or dutiful passive study; he wants reader control over what is reinforced.

New ideas the hypothesis does not contain:
1. The highlight as the learner's cheap pointer to what must be reinforced: the learner picks the target, the model writes the task (Matuschak notes).
2. "Suggested highlights" as a gap detector: 4 of 9 target readers had real comprehension gaps and the feature found them; for the other 5 it gave only false positives.
3. Escalate and fade at a decision point (CoMeT) as an alternative to a fixed forced commit: support rises when the learner stalls and falls when the learner takes it up.
4. A ceiling for perception trainers: human agreement on the better cut was 76% (start) and 90% (end) in Huang et al., so some "right answers" in editing are contested.
5. Hold the help ladder in a file the learner can read (Hodeum task packs hold labels, success signals, common mistakes, no coordinates).

## 15. Tool log addendum

- WebFetch on the Harvard PDF returned binary data (unreadable). WebFetch on the ACM page returned 403. The Parallel fetch read both.
- Absence claims ("no prediction lock", "none found") are labelled I: they hold for the sources I read only.
