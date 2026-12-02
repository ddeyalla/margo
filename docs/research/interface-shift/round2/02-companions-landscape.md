# Thread 7.2: Clicky and the companion landscape (round 2)

Date: 2026-12-01. Status: complete (Dec 1, 2026).
Labels: V = read in source. R = reported by a secondary source. I = inferred.

## 1. Clicky / HeyClicky: history from the official changelog

Source for every row: https://www.heyclicky.com/changelog (fetched 2026-12-01, whole page read). Repo: https://github.com/farzaa/clicky (README).

| Claim | Date / number | Limit | Label | Place |
|---|---|---|---|---|
| v1.0 "Introducing HeyClicky": push a key, talk, it sees the screen, answers aloud. Framed as "an AI teacher". Team used it for days to learn DaVinci Resolve | Apr 6, 2026 | Changelog date; repo created 2026-04-07; first viral tweet 2026-04-07 | V | changelog entry "1.0"; README |
| README describes it as an AI teacher next to the cursor that sees, talks, points | README | Farza's own words | V | github.com/farzaa/clicky README |
| How it works (open-source v1): push-to-talk, AssemblyAI speech to text, screenshot plus transcript to Claude, ElevenLabs voice; Claude emits [POINT:x,y:label:screenN] tags that fly the cursor | Apr 2026 | Describes the open-source version, not the closed app | V | README "Architecture" |
| Open-sourced Apr 8; README update Apr 27: new work goes private, old code stays MIT | Apr 8 and Apr 27, 2026 | | V | X post status/2041691382008705321 (text read in search result); README |
| 1.0.10 (Apr 27): agents. "Simplest interface in the world to talk to AI and spawn agents" | Apr 27, 2026 | Product turns from teacher to agent launcher | V | changelog 1.0.10 |
| 1.0.12 (May 4): "HeyClicky can click" (computer use via Cua); notes wiki; types for you. Authors say "interesting, but early. Sometimes it breaks." | May 4, 2026 | | V | changelog 1.0.12 |
| 1.0.12: agents wait 5 seconds before start so the user can cancel a mis-spawn | May 4, 2026 | Sign that mis-spawns happened | V | 1.0.12 "A cancel window" |
| 1.0.15 (May 13): notch home; "a bit of a radical design... not married to it". 1.0.16-18 (May 14): cursor "undocked by default again (docked felt too radical)" | May 13-14, 2026 | | V | changelog |
| 1.0.21 (May 30): renamed Clicky to HeyClicky; first draw-on-screen guided walkthroughs (rings, annotations, narration) | May 30, 2026 | | V | changelog 1.0.21 |
| 1.0.25 (Jun 18): user draws on the screen (Ctrl+Option) to circle the thing asked about | Jun 18, 2026 | The user's drawing is context for a question, not an answer to be judged | V | changelog 1.0.25 |
| 1.0.26 (Jun 19): "One of the biggest things people use HeyClicky for is learning" (FL Studio, Cursor, Claude Code). Draws step by step, uses per-app skill files, it detects a click on the target and then moves to the next step ("like a real teacher") | Jun 19, 2026 | Authors' claim of use; no count. The step check is a click-follow, not a test of understanding | V | changelog 1.0.26 |
| 1.0.28 (Jun 23): "teaching skills for 89 apps" with browser-site matching; "Quieter learning" UI | Jun 23, 2026 | Per-app skill files are the only teaching content mechanism found | V | changelog 1.0.28 |
| 1.0.33 (Jul 6): four launches: spatial context (point, circle, scribble), skills library (about 100 community skills), **proactive agents** (two personalised agents each morning and afternoon, one-click approve), memory | Jul 6, 2026 | | V | changelog 1.0.33 |
| 1.0.39 (Jul 15): "We removed proactive activity tracking and all accessibility-data collection"; afternoon slot removed; morning suggestions not before 6am | Jul 15, 2026 | Partial rollback | V | changelog 1.0.39, tag "privacy" |
| **1.0.46 (Aug 1): proactive agents turned off.** Reason in their words: some users were uneasy; all local activity tracking removed (no app names, tab titles, accessibility data); old local database deletes itself. "We'll bring it back when it feels magical without feeling watched." | Aug 1, 2026 | The stated reason is privacy unease; no user count given | V | changelog 1.0.46 "removed" |
| 1.0.47 (Aug 13): whole-document understanding ("most-requested") | Aug 13, 2026 | | V | changelog |
| 1.0.49 (Sep 12): "Introducing Clickys". Stated reason: "after 1.2 million messages we noticed we barely used agents ourselves"; 20 weeks old. Persistent named agents, each with memory and files; **suggestions return in a new form** (built from connected apps and web research; the task waits for go-ahead; say "do it", skip, or Adjust); morning greeting waits during calls, screen share, Focus | Sep 12, 2026 | Built from connected apps, not from screen activity tracking | V | changelog 1.0.49 |
| 1.0.51 (Sep 18): suggestions in a one-card carousel; dismiss three days running and it rests five days; chime 30% quieter | Sep 18, 2026 | Evidence of fatigue handling | V | changelog 1.0.51 |
| 1.0.52 (Sep 24): suggestions build on last two days of app activity; if three mornings go unopened, suggestions pause 1 to 7 days | Sep 24, 2026 | | V | changelog 1.0.52 |
| 1.0.52: agent's floating cursor removed ("could draw over the app you were using or in the wrong place"; also blacked out screen shares) | Sep 24, 2026 | Failure of a visible second cursor | V | changelog 1.0.52 "computer use" |
| 1.0.48 (Aug 25): walkthrough budget raised from 5 to 15 steps; walkthroughs lost context after "continue" | Aug 25, 2026 | Shows long guided walkthroughs fail by losing state | V | changelog 1.0.48 |
| 1.0.53 (Oct 2) and 1.0.52: "No more repeats", "Walkthroughs keep their place" (could loop, send user back to visited pages) | Oct 2, 2026 | | V | changelog (lines 211-232 of text) |
| **1.1.1 (Oct 23): "Suggestions are taking a break: paused while we rethink how they show up."** Same release: draws in 2D and 3D, one brain, "drive" (takes the mouse with a yes), new notch, Windows launch, captions | Oct 23, 2026 | Second pause; reason given: rethink how they show up | V | changelog 1.1.1 "also new" |
| 1.1.1: explains "by drawing right on your screen"; 3D models you drag and click to ask about a part | Oct 23, 2026 | Click on a part is a question to the AI | V | changelog 1.1.1 |
| **1.1.7 (Nov 21): proactive suggestions back, "rebuilt from scratch"**: every morning, items under the notch; each shows plan, time and output on a yellow pad; "Do it", "Adjust", "Nah"; off in Settings; also drawings that scroll with the page; "next steps" pills after every answer (leave eight untapped and they pause one hour); dictation in 117 languages | Nov 21, 2026 | Suggestions are task offers (take work off your plate), not teaching prompts | V | changelog 1.1.7 |
| Scale: "80,000+ happy users" on home page; "after 1.2 million messages" (Sep 12) | 2026 | Marketing claim; no retention or learning data | V (as claim) | heyclicky.com; changelog 1.0.49 |
| Pricing: free, Pro $16/month yearly, Max $80/month yearly; student 50% off first month | Dec 2026 | | V | heyclicky.com |
| Home page thesis: "we just believe it's an interface problem... break out of uninspired chat interfaces" | | Not about learning | V | heyclicky.com |
| YC Spring 2026 batch. Launch post lists "content creators using it to learn complex programs After Effects and DaVinci Resolve" | | Anecdote | V | ycombinator.com/launches/QNN-... and /companies/heyclicky |

### Reading of the history (I)
- The product moved from "teacher" (Apr) to "agent that does it for you" (Apr 27 onward). The step-check of a click (Jun 19) is the only teaching mechanic found in the changelog. No entry mentions a quiz, a prediction, a recall check or fading of help. Label I, from absence in a whole-page read; I did not search every sentence for "quiz" except by grep for teach, learn, tutor, guided, quiz, fade (hits above).
- Proactive features: launched Jul 6, narrowed Jul 15, turned off Aug 1 (privacy unease), returned in a new form Sep 12 (from connected apps, not screen tracking), paused Oct 23, returned Nov 21. So two removals and two returns in five months. Label V for the dates, I for the pattern.

## 2. Farza's own words: why "teacher"

| Claim | Quote or number | Limit | Label | Place |
|---|---|---|---|---|
| Launch tweet: calls it an AI teacher beside the cursor that sees, talks and points; says he used it to learn DaVinci Resolve and rates it "10/10" | Apr 7, 2026 (tweet text read inside Apr 8 quote) | One person, first use | V | https://x.com/FarzaTV/status/2041691382008705321 (quotes the Apr 7 post) |
| Origin: wanted an AI that could "teach me DaVinci basically while I'm actually using DaVinci"; one-hour YouTube videos did not work for him; thought it a bad idea; a friend made him post | Jun 10, 2026 interview, auto transcript | Auto transcript may contain errors | V | TBPN transcript https://www.tbpndigest.com/story/2026-06-10/hey-clicky-founder-farza-majeed-built-a-voice-controlled-ai-desktop-agent-in-8-weeks-now-using-claude-4-by-default/transcript |
| In the same interview he says it began as a teacher and is now a way to talk to the computer so it does the task | Jun 10, 2026 | Self-description of the drift from teacher to agent | V | same |
| Emergent use: people used it for "watching anime with clicky" and "learning like blender" | Jun 10, 2026 | Anecdote | V | same |
| Proactive idea in his words: he compares it to a new-grad intern who watches over your shoulder, sees patterns and offers to do the task ("can I do that for you?") | Jun 10, 2026 (before proactive agents shipped Jul 6) | Describes a task offer, not teaching | V | same |
| YC office hours (Y Combinator video): ~7,000 downloads after the demo video; "about 100 people of the 7,000 kept on using it every day for 5 days straight" | Spring 2026 | Said by Farza in a YC video; counts are his, not audited | V (as stated) | https://www.youtube.com/watch?v=v12aSIZIXUs (Exa highlight of the transcript) |
| Open-source tweet: "build the future of education and the future of AI interfaces" | Apr 8, 2026 | | V | X status/2041691382008705321 |
| Product thesis later: "it's an interface problem"; no teaching claim on home page | 2026 | | V | https://www.heyclicky.com/ |

I (inferred): Farza's own account is that learning was the first use case, not a thesis. He did not state a learning theory in any source I read. Cause of the move to agents: users did "emergent" things and agents had more pull; he says so in the Jun 10 interview and the changelog 1.0.49 says "we barely used agents ourselves" (a reason to build a home for agents).

## 3. Evidence on whether people learn from Clicky-like tools

I found no study of Clicky or HeyClicky itself. Label: not found. Related evidence:

| Claim | Number | Population / limit | Label | Place and URL |
|---|---|---|---|---|
| Screen-vision LLM (Google AI Studio) vs LLM with no screen vision, four 40 to 90 minute tasks | 44 students (22 per group); final scores higher with screen-vision in Analysis (p = 0.049) and Organization (p = 0.010); but pre-post gain in Organization favoured the non-screen group (p = 0.038); Software-use gain not significant, r = 0.15 | Quasi-experiment, convenience sample, one university, no delayed test, same-session tasks. Authors call claims "hypothesis-generating". Screen-vision session limited to 10 min | V | Springer Technology, Knowledge and Learning 2026, abstract, sections 2.1, 3.2, 3.3, 5.5. https://link.springer.com/article/10.1007/s10758-026-10006-7 |
| "Do it for me vs do it with me": GuidedCopilot (automates trivial steps, step-by-step visual guidance) vs AutoCopilot in Google Sheets and Figma | N = 20; 16/20 said GuidedCopilot improved learning the steps; 11/20 felt dependent on AutoCopilot; about half "transferred" to later tasks with GuidedCopilot (Figma) | Perception data plus observation, short, no delayed test | V | arXiv 2504.15549, abstract and section 6.3. https://arxiv.org/html/2504.15549 |
| Ten human teacher and novice pairs teaching Figma over Zoom with speech, drawn annotation, remote control | 10 pairs; all 10 passed Test 1, 9 of 10 passed Test 2 (independent transfer tasks); teachers: annotation and control "diminished the students' need to actively interact"; students felt "shock/anxiety" on sudden takeover | Observational, N=10, no control group, same-day test | V | CHI 2026, sections 4.1, 4.6.3, 5.2, abstract. https://doi.org/10.1145/3772318.3791200 |
| Same paper: design ideas "ghost cursor", "fading annotations", "calibrated agency": default to learner control, escalate help only on breakdown | none | Design argument | V | same, section 5.2.3 and 5.3 |
| Users' view of Clicky on Reddit: "you need to already know what you don't know"; "I just forget it's there" | one post, May 5, 2026 | One user | V | https://www.reddit.com/r/macapps/comments/1t45qs6/has_anyone_actually_figured_out_clicky |
| Praise: "the first tool... built around" learning by doing; the XDA writer describes it as a teacher guiding your hand | Apr 19, 2026 | Journalist opinion, no outcome measure | V | https://www.xda-developers.com/someone-built-tiny-ai-that-lives-next-to-your-cursor-the-most-useful-thing-ive-tried-this-year |
| Critique of competitor (TryUncle, a rival): Clicky has no Resolve-specific tuning | Jul 23, 2026 | Rival's marketing page; biased | R | https://tryuncle.com/learn/davinci-resolve/tryuncle-vs-clicky-vs-youtube-tutorials-for-learning-davinci-resolve |
| Privacy review: everything processed in the cloud; HeyClicky keeps the AI's analysis of each screenshot and the prompt; homepage claims 25,000+ users (Oct 2026) vs 80,000+ users on current homepage | Oct 16-31, 2026 | Review by a rival (Koi) | R | https://koiscribe.com/blog/heyclicky-review |
| Derivatives that add structure: Skilly (fork, "curated curricula" 8h Blender, 7h Resolve), Cadet (engineering software tutor, "shows the step; you make the click"), VAIL ("never controls your mouse"), TryUncle ($39/month, Resolve project watcher) | no outcome data | Vendor pages | V (as vendor claims) | Reddit r/macapps 1srzk5a; https://www.cadet.so/ai-tutor-for-engineering-students ; https://vail.ambreloai.com/ ; TryUncle page above |

I: the evidence says that guidance beats automation for perceived learning and that takeover costs agency. Nothing found shows retention at 7 or 14 days from a pointing companion. This is white space (label I from searches; see Still open).

## 4. The inverse: the user's own pointing, drawing or gesture is the input and the system answers

Key finding (I): in every product below the learner's mark is **context for a question or a check against a solution**. None found where the mark is a prediction committed before the system shows its answer, judged by a real run, with a stated measure of delayed retention, except the data-prediction research in the last rows (not a companion).

| Item | What the user's mark does | Evidence | Label | Place and URL |
|---|---|---|---|---|
| HeyClicky spatial context (Jul 6, 2026) | User circles or scribbles to tell the AI where to look; context for a question | none on learning | V | changelog 1.0.25, 1.0.33 |
| AmIWrite (CHI 2026): LLM tutor with co-speech handwriting on a shared canvas; student writes the answer, tutor marks errors and writes back | Learner's handwritten answer is the input; tutor annotates | Within-subjects N = 40 vs a text-based AI tutor. Learning gain: multiplication task 0.731 vs 0.626 (p = 0.464); rank task 0.698 vs 0.627 (p = 0.934); no significant difference. AmIWrite better on experience items and lower NASA-TLX workload. Same-session pre and post tests, no delay | V | CHI 2026 abstract and section 8. https://dl.acm.org/doi/10.1145/3772318.3790935 |
| Interactive Sketchpad (arXiv 2503.16434): student annotates or sketches on a whiteboard; the model answers with diagrams | Learner sketch as context | "Case studies" with university students; improved comprehension, accuracy, engagement (author claim; no sample size read) | V (as claim), numbers not verified | arXiv 2503.16434 intro. https://arxiv.org/html/2503.16434v2 |
| BoilerSketch (arXiv 2608.00844): student sketches a structure or partial solution, attaches to a question | Sketch as context | 45-minute expert evaluation with 21 instructional staff; two-thirds rated moderately helpful; no student learning outcome | V | abstract. https://arxiv.org/html/2608.00844v1 |
| Chalk (product): write the problem with pencil, tutor reads work and draws next step beside it; "guided, check, adaptive" modes; $5.99/month | Learner's ink read by the tutor | no outcome data found | V (vendor page) | https://try-chalk.com/ |
| HeyPapin (product): learner points at a box to ask, moves it, draws own arrow; board quiz | Point = ask | no outcome data | V (vendor page) | https://www.heypapin.com/ |
| Professor KIA, VibeProf, ChalkTalk (hackathon projects 2026): learner writes on a board and the AI sees it; ChalkTalk "raise your hand" | Ink as context | demos; no outcomes | V (project pages) | devpost.com/software/professor-kia; devpost.com/software/6-ht3uk2; dev.to ChalkTalk post |
| CogSketch / Sketch Worksheets (Northwestern, Forbus): student sketches are compared to a solution by analogy (Structure Mapping Engine); feedback on differences | Learner drawing is the answer and is checked | Heart-circulation worksheets: "significant gains on two out of three learning assessments" in a class experiment (review text); earlier 2010 pilot had no control group | V | Ainsworth, Topics in Cognitive Science (review); AAAI 2010. https://onlinelibrary.wiley.com/doi/10.1111/tops.12262 ; https://doi.org/10.1609/aaai.v24i2.18827 |
| IntuiSketch ITS (anatomy drawing, pen tablet, real-time or deferred feedback by constraint type) | Drawing is the answer | evaluated on recognition accuracy and feedback relevance, not learning | V | https://dl.acm.org/doi/10.1007/978-3-031-98281-1_21 |
| Draw2Learn (arXiv 2602.01494): AI makes drawing quests and gives 4-dimension feedback on the learner's drawing | Drawing is the answer | formative user feedback only | V | abstract. https://arxiv.org/html/2602.01494v1 |
| Penquiry (CHI-venue 2026): learner asks by pen directly on study material; "Referential Barrier" and "Expressive Barrier" | Pen mark = question | abstract only read | V | https://doi.org/10.1145/3830398.3830637 |
| Cognitive Engine (AIED 2026 workshop): webcam hand gestures (fist, open palm, thumbs) signal "understood / confused / frustrated"; AI adapts | Gesture = affect signal, not an answer | Mapping "has not yet been empirically validated"; no study yet | V | https://extendedhorizon.com/aied2026ws-ai-hci-ls/papers/chen-cognitive-engine.pdf |
| "Explaining the Gap" (Kim, Reinecke, Hullman, CHI 2017): learner draws a prediction of data on a chart, then sees the gap | **Learner's drawn prediction is the committed answer**; system shows data and feedback | N = 378 on Mechanical Turk, 42 per condition; recall test after a 3-minute distractor task; predicting and self-explaining beat control on recall. The blog summary gives "21% more" for sequenced techniques (R, not read in the paper text I extracted) | V (design, N, delay); R (21%) | CHI 2017 abstract, Participants, Procedure. https://idl.cs.washington.edu/files/2017-ExplainingTheGap-CHI.pdf ; blog https://medium.com/hci-design-at-uw/explaining-the-gap-visualizing-ones-predictions-improves-recall-and-comprehension-of-data-ec848d5861d9 |
| Nicky Case "Ten World Stats" web experiment: predict-first vs control, ten unrelated statistics | N = 1620 responses; **memory not improved** (null result); liking d = 0.55 and surprise d = 0.51 higher in predict-first | Page does not state delay or group sizes; author blames overload from ten unrelated topics; not peer reviewed | V | https://ncase.me/experiment-stats/results/ |
| Brod et al. 2022: explicit prediction boosts memory for expectancy-violating facts | Two experiments, e.g. n = 24 high-school students in one; U-shaped memory by unexpectedness | Small samples, number facts | V | Psychonomic Bulletin & Review abstract. https://link.springer.com/article/10.3758/s13423-022-02124-x |

Verified fact for the hypothesis: the gain from a drawn prediction is conditional (it appears in a single-topic data task and fails in a ten-topic set). Label I.

## 5. Companions that teach with the screen: the closest relatives of Clicky

| Item | Primitive | Initiative | Evidence | Label | Place and URL |
|---|---|---|---|---|---|
| DuckyHelper (Mac voice tutor): press fn, talk; points, draws on the real screen; walks steps while "watching their clicks and typing"; cards with quizzes, hints, worked steps | Voice + screen pen | Learner asks | Its own white paper says it "has not been evaluated in a controlled study"; no learning outcomes | V | https://duckyhelper.com/research/papers/built-to-teach/ (abstract) |
| Cadet (engineering software tutor): "shows the step; you make the click"; checks work against the brief | Window share + point | Learner asks | none found | V (vendor) | https://www.cadet.so/ai-tutor-for-engineering-students |
| VAIL: "Never controls your mouse"; glowing circle | Point | Learner asks | none found | V (vendor) | https://vail.ambreloai.com/ |
| Copilot Vision with Highlights (Microsoft, May-Jun 2025): share one app window, say "show me how", it highlights where to click | Voice + highlight | Learner asks | none on learning | V | https://blogs.windows.com/windows-insider/2025/05/12/copilot-on-windows-windows-insiders-can-now-use-vision-with-2-apps-and-new-highlights-feature-with-1-app/ |
| Perplexity Comet: "Learn step by step" toggle, quizzes and flashcards from tabs (student offer) | Side panel chat | Learner asks | none | V (vendor) | https://www.perplexity.ai/grow/comet/students |
| Gemini Live API model gemini-3.8-live: "built-in proactive audio"; camera and screen share in Live | Voice + camera | Model can decide when to speak | docs only | V (docs) | https://aistudio.google.com/docs/models/gemini-3.8-live |
| ChatGPT Voice: "Live" is powered by GPT-Live-1.1; voice with live video on mobile; Advanced and Standard voice retire Dec 11, 2026 | Voice + camera | Learner asks | none on learning | V | https://help.openai.com/en/articles/20001274-chatgpt-voice ; https://help.openai.com/en/articles/20001638-retiring-advanced-and-standard-voice-in-chatgpt |
| ChatGPT Pulse (Sep 25, 2025, preview to Pro on mobile): overnight research from chats and connected apps; daily cards; "curate" and thumbs; each update lasts one day | Cards | **System initiates, once a day** | Launch post: you may see "tips for a project you already completed" | V | https://openai.com/index/introducing-chatgpt-pulse/ |
| Claude in Chrome: generally available Aug 26, 2026; can act autonomously, a safety classifier checks each action | Side panel + agent | Learner asks | none on learning | V | https://claude.com/resources/articles/claude-in-chrome-generally-available |
| Apple Siri AI (released Sep 14, 2026, beta in English): on-screen awareness, personal context, system app actions | Voice | Learner asks | none | V | https://www.apple.com/newsroom/2026/09/major-updates-for-apples-software-platforms-are-now-available/ |
| Microsoft Recall: security concerns still raised Apr 2026 | Passive capture | System records | none on learning | V (Verge headline and lead) | https://www.theverge.com/report/912101/microsoft-windows-recall-new-security-concerns-response |
| Screenpipe: local 24/7 screen and audio memory; REST API and MCP | Passive capture | System records | none | V (docs) | https://docs.screenpipe.com/home |
| Granola: on-device, no bot; raised $125M at $1.5B (Mar 25, 2026) | Notepad | User starts | none on learning | V (snippet) | https://techcrunch.com/2026/03/25/granola-raises-125m-hits-1-5b-valuation-as-it-expands-from-meeting-notetaker-to-enterprise-ai-app/ |
| Cluely (call overlay) and Highlight AI (cross-app helper) | Overlay | System shows answers | none | R (a blog, Jul 13, 2026) | https://www.usecarly.com/blog/cluely-vs-highlight-ai/ |
| PractiLoop (open-source Chrome extension): asks recall questions at lecture pauses; Goomi (phone): short challenge before a distracting app opens | Floating companion / gate | **System initiates a recall question** | none; early or hobby products | V (README, site) | https://github.com/gaju91/PractiLoop ; https://goomi.app/ |
| DeepTutor (arXiv 2604.26962): a "heartbeat" layer lets a partner decide if proactive action is pedagogically useful | Agent | System, scheduled | snippet only | V (snippet) | https://arxiv.org/abs/2604.26962 |

Not covered: Dia browser, ChatGPT agent, Gemini Live screen-share teaching studies. Not searched.

### What research says about companions that teach software

| Claim | Number | Population / limit | Label | Place and URL |
|---|---|---|---|---|
| DIGITALCOACH: 72 human expert-novice computer-use coaching sessions, 22,752 turns, 28.1 hours, 5 apps. Models give more direct instructions and fewer explanations, error diagnoses and knowledge-check questions; model coaches make learners follow instructions passively | Interactive evaluation: 10 participants, 36 model sessions (Gemini-3-Flash). Pooled N = 30: Diagnosis coaching correlated with learning gain r = 0.69; Direct Instruction r = -0.48 | Small, exploratory correlations; EMNLP 2026 | V | abstract; section 7. https://aclanthology.org/2026.emnlp-main.770.pdf |
| Camera tutor on paper (arXiv 2610.26411): Text-Reactive vs Visual-Reactive vs Visual-Proactive | 117 adults (169 entered); calculus; 9-item pre and post tests of 12 minutes; mean 3.3 to 4.6; every condition improved; adjusted post-test showed **no detectable difference** between conditions; about a third of proactive learners wanted help more often | Same-session post-test; no delay | V | abstract; section 5.1.3. https://arxiv.org/abs/2610.26411 |
| Same paper cites Otmani et al.: proactive mentoring raised interaction, reactive gave more control; knowledge gains did not differ | not read at source | | R | arXiv 2610.26411 introduction |
| Preregistered LLM tutoring after errors: explanations vs scaffolded practice with Socratic tutor | 400 adults (abstract) | results not read | V (design); results not verified | https://arxiv.org/abs/2611.20061 |
| Proactive coding assistant (CHI 2025): proactive variants raised test cases passed by 12.1, 18 and 11.6 percent vs baseline; 90% and 80% preferred the Suggest and Suggest-and-Preview variants; 47% preferred Persistent Suggest ("distracting", "annoying") | 65 students | Python tasks, short, no delay | V | sections 6.1, 6.2. https://dl.acm.org/doi/full/10.1145/3706598.3714002 |
| Proactive AI in the IDE, 5-day field study: engagement 52% at "Commit Changes" (N = 155 interventions), 46% for ambiguous prompt (N = 35), 31% with 62% dismissed for "Declined AI Edit" (N = 39) | 15 developers, 229 interventions | Professionals, one tool | V | IUI 2026, section 5. https://dl.acm.org/doi/10.1145/3742413.3789148 |
| Survey: stronger proactivity raised perceived intrusiveness and boundary concern; transparency raised acceptance intention | 345 respondents | Vignettes, self-report | V | IEEE Access 2026 abstract. https://doi.org/10.1109/access.2026.3708364 |
| GUI grounding is error-prone: most wrong clicks hit other interface elements, not background | 10 models, 5 datasets | agent benchmark; the same error would mis-point a teacher | V | ConClick abstract. https://arxiv.org/abs/2610.13268 |
| Clone README: a local Ollama model locates targets to ~30-50 px vs "Claude's ~5px" | author statement | one README, not a paper | R | https://github.com/lefterisloukas/clicky-windows-parallel-and-memory |
| Issue in Clicky repo: pointing skipped when the model returns a slightly negative coordinate (Jul 31, 2026) | issue #128 | | V | https://github.com/farzaa/clicky/issues |

## 6. When must an AI interrupt?

| Claim | Number | Population / limit | Label | Place and URL |
|---|---|---|---|---|
| Horvitz 1999: act only when expected value beats inaction; model uncertainty about goals and the user's attention; allow cheap invocation and termination; limit the cost of poor guesses | principles | Lookout calendar system | V | CHI 99 abstract and "From beliefs to actions". https://dl.acm.org/doi/pdf/10.1145/302979.303030 |
| Clippy: half of 14 informants (seven) had an unqualified negative reaction; five used the word "annoying"; the proactive letter feature kept appearing after dismissal and did not learn | 14 informants | small qualitative thesis | V | Swartz thesis, sections 2.3.1 and 3.2. https://xenon.stanford.edu/~lswartz/paperclip/paperclip.pdf |
| Acceptance is highest at a workflow boundary (see section 5 IUI row) | 52% vs 31% | 15 developers | V | IUI 2026 |
| Clicky's own rest rules: dismiss the card three days and it rests five days; three unopened mornings give a 1 to 7 day break; the greeting waits during calls, screen share, Focus; next-step pills pause one hour after eight untapped | | product rules | V | changelog 1.0.49, 1.0.51, 1.0.52, 1.1.7 |
| Human teachers escalate from annotation to remote control only on breakdown; sudden takeover caused "shock/anxiety" | 10 pairs | observational | V | CHI 2026 "Show it, don't just say it", sections 4.6.3, 5.2 |

I: proactive acceptance rests on a workflow boundary, a visible plan, cheap refusal and a rest rule. For learning, the known boundary is the end of a task or session. Label I.

## 7. Hardware

| Item | What happened | Label | Place and URL |
|---|---|---|---|
| Humane AI Pin | HP bought assets for about $116M; Humane had raised more than $230M; servers stopped; one report gives ~10,000 sales vs a 100,000 target | R (search summary of TechCrunch and others) | https://techcrunch.com/2025/02/18/humanes-ai-pin-is-dead-as-hp-buys-startups-assets-for-116m |
| Rabbit R1 | Reviewer: told a Cool Ranch Dorito it was a taco "with unwavering, absolute confidence" | V (snippet) | https://www.theverge.com/2024/5/2/24147159/rabbit-r1-review-ai-gadget |
| Friend pendant | WIRED review titled "I Hate My AI Friend"; $129 | V (title, snippet) | https://www.wired.com/story/i-hate-my-ai-friend/ |
| Meta Ray-Ban Display | Reviews praise the Neural Band, criticise thick frames and few apps; sold only after a retail demo; no sales data found | R (search summary) | Engadget, Gizmodo, UploadVR |
| Android XR | XREAL AURA wired glasses launched Oct 28, 2026; Gemini eyewear from Warby Parker and Gentle Monster announced for pre-order Nov 12, 2026 | V | https://blog.google/products-and-platforms/platforms/android/xreal-aura/ |
| Apple Vision Pro | MacRumors (Apr 29, 2026): Apple "all but given up" after the M5 refresh | R | https://www.macrumors.com/2026/04/29/apple-vision-pro-m5-flop/ |
| OpenAI device | Not announced; reports of delay to 2027, and not under the io brand | R | https://www.macrumors.com/2026/02/10/openais-jony-ive-designed-device-delayed-to-2027/ |
| AirPods translation | not searched | not verified | |

I: the failures listed failed on accuracy and reliability. I did not search for hardware successes (for example, glasses or earbuds that are used daily), so no conclusion on what worked. Label I.

## 8. Voice in late 2026

| Claim | Number | Label | Place and URL |
|---|---|---|---|
| OpenAI gpt-realtime-2.1: speech to speech, configurable reasoning, tools. Audio rows on the price table: 32.00 input and 64.00 output (unit not shown in the snippet) | 32.00 / 64.00 | V (numbers), unit not verified | https://developers.openai.com/api/docs/pricing |
| GPT-Live bills $0.05 per minute active and $0.02 per minute standby | 0.05 / 0.02 | V | same page |
| gemini-3.8-live: low-latency audio-to-audio, built-in proactive audio | | V | https://aistudio.google.com/docs/models/gemini-3.8-live |
| Local speech to text on Apple Silicon: Parakeet TDT 0.6B v3 (CoreML and MLX); Whisper large-v3-turbo (MLX) | | V (repo table) | https://github.com/WT-MM/silicon-asr |
| Local TTS: Kokoro 82M real-time factor about 0.1; MisoTTS 8B about 2.3 (slower than real time), 12 GB | RTF 0.1; 2.3 | R (one personal shootout page) | https://tts.swaroop.se/ |
| Clicky voice: open-source v1 used AssemblyAI + Claude + ElevenLabs; later "a little router" picks a fast or a frontier model; speech speed 0.5x to 1.5x | | V | README; changelog 1.0.45 |

## 9. What nobody has done for learning with a companion (white space)

Label I for every row. Basis: about 40 queries across Exa, Parallel and WebSearch, and the changelog read. I found no counter-example. This is absence of evidence, not proof.

1. A screen companion that makes the learner commit before it points (predict where to click, or what will happen) and then judges the prediction. Clicky, Copilot Vision, Cadet, VAIL and DuckyHelper point first. Cadet and VAIL leave the click to the learner but do not ask for a prediction.
2. A companion that fades pointing on a schedule tied to the learner's success. The CHI 2026 paper proposes "fading annotations" as an idea. I found no product.
3. A companion whose proactive turn is a retrieval question about what the learner just did in the real tool, at a boundary. PractiLoop (video) and Goomi (phone) ask recall questions, not inside professional tools.
4. Delayed retention (7 or 14 days) for any screen companion. Every study found is same-session.
5. A learner model across apps that the learner can correct. Clicky stores conversation memory; I found no study of correction.
6. Perception training (film editing) through a companion that compares cuts.

## 5b. Proactive daily systems: ChatGPT Pulse was retired

| Claim | Number | Label | Place and URL |
|---|---|---|---|
| OpenAI announced on Jun 17, 2026 that Pulse would go away "in the next 14 days"; the replacement is scheduled tasks (daily briefing from interests, past chats, connected apps) | Pulse previewed Sep 25, 2025; sunset announced about 9 months later | V | The Verge, Jun 17, 2026: https://www.theverge.com/ai-artificial-intelligence/951840/openai-is-sunsetting-pulse-which-showed-you-custom-daily-digests-in-chatgpt ; ChatGPT LinkedIn post Jun 17, 2026 |
| No reason beyond "proactive updates move into scheduled tasks" found in the sources read | | V (absence) | same; justinmckelvey.com summary (R) |
| HeyClicky reached $1M ARR (self-reported) on Nov 12, 2026 | $1M ARR; prior reported $444K | R (founder post; ARR Club and MRR Ledger repeat it) | https://www.linkedin.com/posts/farza-majeed-76685612a_we-hit-1m-arr-on-heyclicky-and-i-just-activity-7527059346048929793-gMWe ; https://www.nitter.cf/heyclicky/status/2121023548731142460 |
| Repo farzaa/clicky: 8,091 stars, 1,617 forks, MIT, last push Oct 28, 2026 | | V (GitHub API, read Dec 1, 2026) | https://api.github.com/repos/farzaa/clicky |
| Trust page: "we don't keep your screenshots. we keep your conversations"; screen seen only when asked; a rival review says the AI's analysis of each screenshot is kept | | V (trust page); R (rival) | https://www.heyclicky.com/trust ; Koi review |

## Round 1 claims corrected

1. **Proactive history was incomplete.** Round 1 gave: launched Jul 6, removed Aug 1, "restored" Nov 21. The changelog shows two more events: suggestions returned in a new form on Sep 12 (1.0.49, from connected apps and web research, no screen-activity tracking), and were paused on Oct 23 (1.1.1: "paused while we rethink how they show up"). Nov 21 (1.1.7) says "rebuilt from scratch". So: launch, partial rollback (Jul 15), full off (Aug 1), return (Sep 12), pause (Oct 23), return (Nov 21). Round 1 said it could not read the earlier 1.0.x part; I read all of it.
2. **Pulse "sunset" was "unconfirmed" in round 1. It is confirmed**: announced Jun 17, 2026 (The Verge).
3. **ARR date.** Round 1 said "14 Nov 2026". The founder's posts are dated Nov 12 (X) and Nov 13 (LinkedIn); Nov 14 is the ARR Club article. Figure remains self-reported.
4. Round 1 "8.1k stars, 1.6k forks": correct (8,091 and 1,617 today). An older search snapshot showed 6,352 and 1,200 (the count grew).
5. Round 1 "1.0.46 removed proactive agents (1 Aug)", "1.0.28 89 apps (23 Jun)", "1.0.48 walkthroughs 15 steps (25 Aug)", "1.0.49 (12 Sep)", "1.1.1 (23 Oct)", "1.0.33 (6 Jul)", "1.0.26 (19 Jun)": all correct against the changelog.
6. Round 1 "no evidence of learning outcomes": still true for Clicky itself; but round 2 found related studies (section 3 and 5) and a Clicky-like product, DuckyHelper, that says outright it has no controlled study.
7. Round 1 row "TBPN: GPT-5.5-class + Codex Rust binary": not re-verified (the transcript is auto-generated and garbled; model names in the text I read include "Fable five"). Treat as not verified.
8. Round 1 "ChatGPT Pulse ... Pro mobile preview" is correct for Sep 25, 2025; but it is now a retired product.
9. Not re-checked from round 1 (still R): Limitless acquisition by Meta, Meta Ray-Ban Display price, OpenAI delay reasons, "OpenAI deprecated its browser", notification-fatigue.

## Tool log
- Parallel web_search: 4 calls (all worked, including the retry). Parallel web_fetch: 3 calls; 2 worked, **1 failed**: "You've hit the free-tier rate limit for Parallel MCP" (Dec 1, 2026, on the Kim 2017 PDF). Changed to curl + pdftotext and WebFetch. After about 40 more calls I retried Parallel web_search once: it recovered and returned the AmIWrite results (used above).
- Exa search: about 30 calls, all worked. Exa fetch: 4 calls, all worked (fetch text truncated for long pages, as warned).
- WebSearch: 5 calls, all worked; the tool returns model-written summaries, so rows from it are labelled R.
- WebFetch: 1 call (ncase.me results), worked, but the page gave only a summary; it did not state delay or group sizes.
- curl: changelog, Kim PDF, camera-tutor PDF, DIGITALCOACH PDF, GitHub API: all worked.
- Ran no more than ~45 searches or fetches in total.

## Still open
- Exact text of Farza's Apr 7 original tweet (I read it only as quoted inside the Apr 8 tweet).
- Any study with a delayed test (7 or 14 days) for a screen-pointing tutor. Not found.
- Whether HeyClicky has any learning telemetry (for example, how many users use walkthroughs). Not found. The changelog says learning is "one of the biggest things people use" it for, with no count.
- Interactive Sketchpad sample size.
- Outcome data for Chalk, HeyPapin, Cadet, VAIL, Skilly, TryUncle (vendor pages only).
- Dia, ChatGPT agent, AirPods translation, Gemini Live screen-share teaching studies: not searched.
- Sleep or wrist signals: out of scope for this thread.
