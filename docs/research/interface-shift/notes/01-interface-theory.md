# 01 — Theory and history of interface paradigm shifts

Research agent 1 of 10. Date: 2026-12-01. Research only. No build.

Labels:
- **verified**: I read the primary source (or the stated part of it).
- **reported**: secondary source (Wikipedia, a summary, a search snippet, a README of a port).
- **inference**: my own reasoning. No source.

Quote policy: my operating rules allow very few verbatim quotes. These notes use paraphrase with a locator. Where a short phrase is quoted, it is under 15 words.

Tool note: the web-search budget for the whole session ran out part-way through. After that I used direct fetches of known URLs and downloaded PDFs (`pdftotext`). Gaps are listed at the end.

---

## 1. The shifts, one by one

### 1.1 Batch -> interactive command (time-sharing, CLI)

- What changed for the human: you stopped submitting a whole job and waiting hours. You and the machine took turns, one command at a time, and you could reassess after each step. (verified: Nielsen 2023, NN/g)
- Article title and 2023 date are reported (not shown in my fetch). Nielsen dates batch at c. 1945 and command-based interaction at c. 1964. He says the command paradigm lasted 60+ years and includes GUIs. (verified: Nielsen)
- Enabling technology: time-sharing. Licklider (1960) already names time-sharing as a prerequisite for symbiosis: one large computer must divide its time among many users. (verified: Licklider 1960, §V)
- Why fundamental: the feedback loop dropped from hours to seconds. Error correction became part of thinking. (inference, consistent with Nielsen)
- Lab to mass: Licklider 1960 -> CTSS early 1960s -> commercial time-sharing late 1960s. Buxton's cited Lampson/CSTB report puts time-sharing among technologies that took ~20 years from inception to a billion-dollar industry. (verified: Buxton 2008 for the general claim; specific time-sharing dates are inference)
- Who lost: operators and keypunch staff; the batch "priesthood" at the machine room window. (inference)

### 1.2 CLI -> GUI / mouse / direct manipulation

- What changed: the objects of interest stay visible. You act on them with physical-style, rapid, incremental, reversible actions with immediate feedback, instead of recalling command syntax. (reported: Shneiderman 1982/1983 via Wikipedia, "Direct manipulation interface")
- Recognition replaced recall. The gulf of execution (goal -> action) and the gulf of evaluation (system state -> understanding) both got smaller. Hutchins, Hollan and Norman coined the gulfs in 1986, in a chapter about why direct manipulation works. (reported: NN/g article on the two gulfs; I did not read the 1986 chapter)
- Nielsen classes GUI as still "command-based": the user still specifies each step, only by pointing. (verified: Nielsen) -> Important: by Nielsen's count, GUI was not a new paradigm of control, only of modality and representation.
- Enabling technology: bitmapped displays, the mouse, cheap memory, object-oriented systems (Smalltalk). (verified: Kay 2007 lists bit-mapped screens, overlapping windows, icons, pointing, OOP, laser printing, Ethernet as PARC inventions motivated by the printing press)
- Lab to mass (verified: Buxton 2008, full text read): mouse first built c. 1965 (English and Engelbart); copied 1968 at NRC Canada; Xerox Alto c. 1973; PERQ-1 1980 (first commercial mouse, Buxton believes); Xerox Star 1981; Macintosh January 1984; ubiquitous only with Windows 95 (1995). Buxton: 30 years from first demonstration to mainstream, and this is typical. 20 years from lab to product is normal; 30 is not unusual.
- Who lost: command-line fluency as a status marker; vendors of terminal systems. Also, Kay argues, the *programmability* of the medium was lost for most users (see §2.3). (inference + Kay 2007)

### 1.3 Desktop -> web

- What changed: the document moved off your machine. One click retrieves anything, anywhere. The link replaced the file system as the main navigation structure. (inference)
- Licklider's 1960 time study is the pre-history: he found ~85% of his "thinking" time went to getting into a position to think, mostly finding information and plotting. The web attacked the finding part. (verified: Licklider 1960, §III)
- Enabling tech: TCP/IP, cheap networking, HTML/HTTP, the browser. Lab to mass: Memex essay 1945, Engelbart NLS hypertext 1968, Web 1991, mass use late 1990s. (inference; dates from general knowledge, not re-fetched)
- Who lost: CD-ROM encyclopedias, print reference, local software distribution. (inference)

### 1.4 Keypad -> multitouch

- What changed: direct manipulation with the finger, no intermediate pointer; the screen *is* the device; computing went into the pocket and into every moment. (inference)
- Timeline (verified: Buxton, "Multi-Touch Systems that I Have Known and Loved"): single-touch for air traffic control 1965; PLATO IV touch 1972; Mehta multi-touch panel 1982 (Toronto); Boie capacitive multi-touch screen 1984 (Bell Labs); Lee, Buxton and Smith tablet 1985; Sensor Frame 1985; FingerWorks 2002; Jazz Mutant Lemur 2003; Jeff Han FTIR 2005; iPhone and Microsoft Surface 2007. -> ~25 years from first multi-touch to mass product.
- Buxton uses "multi-touch on the iPhone" as his headline example of a "wow" moment that sits on a long low-amplitude nose. (verified: Buxton 2008)
- Victor's counterpoint (2011, "A Brief Rant on the Future of Interaction Design"): touchscreens are "Pictures Under Glass"; they waste the tactile richness of hands; a transitional technology. (reported: search summaries; I did not fetch the essay text)
- Who lost: BlackBerry/Nokia keypads, stylus PDAs, the point-and-shoot camera, the dedicated MP3 player. (inference)

### 1.5 Search -> chat / prompt box

- What changed: you describe the outcome, not the steps. Nielsen calls this "intent-based outcome specification", the third paradigm, and says it reverses the locus of control: the computer, not the user, decides how. (verified: Nielsen 2023)
- Nielsen's listed drawbacks: articulation barrier (he estimates about half of people in rich countries cannot write prose well enough); errors are hard to spot because the method is hidden; iterative refinement is poorly supported; he expects hybrids of intent-based and graphical controls. (verified: Nielsen 2023)
- Licklider anticipated goal-directed language: humans think in goals, computers need courses of action; he wanted modules callable by name. (verified: Licklider 1960, summary)
- Enabling tech: transformers (2017), web-scale pretraining, RLHF, GPU clusters. Lab to mass: ELIZA (1966) as conversational demo; ChatGPT (Nov 2022). (inference; the ChatGPT user-growth figure from the UBS note could not be fetched: Reuters blocked)
- Who lost (in progress): the ten-blue-links search page, Q&A sites, some tutorial content; the user's need to know the steps. (inference)
- Note: this shift happened unusually fast after the enabling tech existed, but the conversational idea itself is ~60 years old, consistent with Buxton's long nose. (inference)

### 1.6 Chat -> agents, ambient agents, screen-aware companions, generative UI

- **Ambient agents** (verified: LangChain, Harrison Chase, 14 Jan 2025): agents listen to an event stream and act, instead of waiting for a chat message. Three human-in-the-loop patterns: *notify* (flag, take no action), *question* (ask for missing info), *review* (propose an action; human approves, edits or gives feedback). -> Initiative moves to the system.
- **Clicky** (verified: farzaa/clicky README): an AI "buddy" beside the cursor. Push-to-talk (Control+Option). On the hotkey it takes a screenshot (ScreenCaptureKit), sends it with transcribed speech (AssemblyAI) to Claude, speaks the reply (ElevenLabs), and the model can emit point tags that fly the cursor to on-screen elements across monitors. The README frames it as an AI teacher. README update dated 27 April 2026: the existing code stays open source, new work goes private (HeyClicky app). Clicky 2.0 adds background agents (reported: Product Hunt). Many ports exist (reported: GitHub).
  - Why it matters for learning (inference): Clicky *points* and the human still acts. That is a "show where, not do it" mode. The interface lives on top of the work, not in a separate window.
- **Generative UI** (verified: Google Research blog, 18 Nov 2025): Gemini 3 Pro generates a complete custom interactive interface (page, tool, game, simulation) per prompt. In human evaluation (speed ignored), expert-made sites were preferred most, generative UI close behind, well ahead of top search result, plain text and markdown. Shipped as "dynamic view" / "visual layout" in Gemini app and in Search AI Mode. Generation can take a minute or more; occasional inaccuracies.
- **Malleable software** (verified: Ink & Switch, Litt, Horowitz, van Hardenberg, Matthews, June 2025): apps are like single-purpose kitchen gadgets; users should reshape tools in the moment; "tools, not apps"; shared data; a *gentle slope* from settings to scripting (MacLean et al.). AI code generation alone does not remove the barriers; it needs a malleable environment where generated tools persist and compose.
- **Matuschak, "Apps and programming: two accidental tyrannies"** (verified: andymatuschak.org/tat; the MIT HCI seminar framing and the 3 March 2026 date are reported, from a search snippet):
  - Tyranny 1, apps: mass-market, one-size-fits-all; plugins confined to panels and modals, so experts cannot reshape the primary surface (Premiere, Sibelius, Photoshop).
  - Tyranny 2, programming as a specialism: computing produced a priesthood, not a universal literacy; interface invention selects for programming skill over design imagination and domain insight.
  - Coding agents can loosen both, but only with composable architecture. Agents without composability make silo apps; composability without agents is too costly.
  - Model: CodeMirror's facet system — a minimal "physics" of text, state, selection; plugins declare decorations, keymaps, widgets, transaction filters; independent plugins combine.
  - **Interlude on reading** (directly relevant to Margo): reading software has barely evolved past digital paper. Readers miss key ideas, forget what interested them, cannot connect notes across texts. Research systems (Scim, CiteSee, Papeos, LiquidText, SpaceInk, Quantum Country) each live in a silo. He proposes a "physics of reading environments" that hosts many augmentations at once, and shows a prototype: colour-coded rhetorical roles, citation tinting, anchored margin notes that avoid overlap, section compression, a minimap reusing decoration data.
  - Risks he names: fragmented attention, constant waiting on agents, loss of flow and memory.
- Who loses (projected, inference): single-purpose apps; the app store as the unit of software; possibly the user's own procedural skill.

---

## 2. The thinkers

### 2.1 Licklider — "Man-Computer Symbiosis" (1960) (verified: PDF read)
- Aims: let computers help with *formulative* thinking (not only solve pre-formulated problems), and let humans and computers cooperate on decisions without fixed programs (Summary).
- Division of labour: humans set goals, form hypotheses, set criteria, evaluate; machines do the routinizable work that prepares the way for insight (Summary).
- Self time-study, 1957: ~85% of "thinking" time spent getting into a position to think; more time finding information than digesting it; hours plotting graphs whose meaning was then obvious at once (§III, "Need for computer participation in formulative thinking").
- Prerequisites: time-sharing, memory, goal-oriented language, display surfaces, speech (§V–VI).
- Predicts the partnership will think in ways no human brain has (Intro, p.4).
- **For learning (inference):** Licklider's split is exactly the split a learning tool needs. The machine takes the 85% (finding, plotting, setting up); the learner keeps the formulative part.

### 2.2 Engelbart — "Augmenting Human Intellect" (1962) (verified: first ~100k chars of dougengelbart.org text)
- Augmentation = raising a person's capability to approach a complex problem situation: faster comprehension, better solutions, solutions to problems that seemed insoluble.
- H-LAM/T: Human using Language, Artifacts, Methodology, in which he is Trained. The whole system is the unit of design, not the tool alone. -> Training (practice) is part of the system.
- Strategy: take the quickest gains first and use them to get the next (later named bootstrapping; the term itself was not in the part I read).
- The "tricycle vs bicycle" ease-of-use stance often attributed to Engelbart: **not found** in the part I read.

### 2.3 Alan Kay
- **"Personal Dynamic Media" (Kay and Goldberg, Computer, March 1977)** (verified: PDF read):
  - Past media are non-conversational and passive: marks on paper do not change in response to the reader; a formula on paper stays static and the reader must expand it (p.31).
  - The computer can simulate any descriptive model, so it can be all other media: a *metamedium*. It is *active*: it responds to queries and experiments, so the learner is in a two-way conversation. Kay notes this has only been available before through an individual teacher (p.31).
  - Dynabook: notebook-sized, owned by everyone. Children chosen as the user community; children really can write programs.
- **"The Real Computer Revolution Hasn't Happened Yet" (VPRI Memo M-2007-007a, 2007)** (verified: PDF read):
  - The press began as cheaper copying; ~150 years later it changed *how* ideas were argued (science, new politics). Literacy means fluency with ideas worth arguing about, not only reading and writing (p.1).
  - The computer's new form of argument is the *dynamic simulation*: it carries out the implications of a claim. If future literacy includes *writing* such simulations, not only consuming them, that would be the next 500-year invention after the press (p.2).
  - Diagnosis: commercial and educational interests froze personal computing at the level of imitating paper, recordings, film and TV (p.2–3). No commercial "intellectual amplifier" for children exists.
  - Children learn powerful ideas by constructing them (Papert). Close: the next revolutions in thought will be powered by "the real computer revolution" (p.25).
  - Same title used for OOPSLA 1997 keynote and OOPSLA 2004 (reported: CHM catalogue, OOPSLA site).
- **Not read:** "User Interface: A Personal View" (1989). The worrydream PDF download was a stub. So I do not use the "doing with images makes symbols" line.

### 2.4 Seymour Papert — *Mindstorms* (1980) (verified: full PDF text, worrydream refs)
- Core inversion (Foreword, ~p.5; ch.1): computer-aided instruction means the computer programs the child; in his vision the child programs the computer, and gains mastery plus contact with deep ideas.
- Teaching the computer how to think leads children to explore how they themselves think: the child as epistemologist (ch.1).
- Mathland: learn maths the way you learn French by living in France (Intro).
- Turtle as "object-to-think-with"; body syntonicity (the learner can play turtle with their own body); debugging as a powerful idea — study the bug rather than be criticized for it (ch.2–3).
- **The revolution has not happened (two passages):**
  - Ch.1: the computer revolution has scarcely begun but already breeds its own conservatism (BASIC as the QWERTY of computing; a conservative system neutralizes a revolutionary instrument).
  - pp.185–186: he rejects both "revolutionary" (technology alone will transform) and "reformist" (computers serve existing schools) views. His revolution is of *ideas, not technology*: new understanding of subject domains and of learning itself.
- papert.org essays ("Hard Fun", "A Critique of Technocentrism"): **could not fetch** (TLS certificate error).

### 2.5 Shneiderman — direct manipulation (1982, 1983) (reported: Wikipedia)
- Continuous representation of objects of interest; physical actions instead of complex syntax; rapid, incremental, reversible operations with immediately visible effect.

### 2.6 Don Norman — gulfs of execution and evaluation (reported: NN/g article)
- Execution: from goal to action. Evaluation: from system state to understanding (perceive + interpret).
- Coined by Hutchins, Hollan and Norman 1986 in *User Centered System Design* (Norman and Draper, eds.).
- Execution depends on correct evaluation.

### 2.7 Mark Weiser — ubiquitous and calm computing (reported: Wikipedia "Calm technology")
- Weiser and Brown, "Designing Calm Technology" (1995): technology that lives mainly in the periphery and moves to the centre of attention only when needed; informs without demanding focus.
- Weiser 1991 SciAm "The Computer for the 21st Century": **PDF download failed**; not read.

### 2.8 Bret Victor
- **Magic Ink (2006)** (verified: first ~100k of 179k chars): most software is *information software* (for learning and deciding), which should be designed mainly as graphic design. The key issue is context-sensitivity from environment, history and interaction; interaction is the weakest source and should be used sparingly; software should learn from history.
  - **Tension for learning (inference):** Magic Ink argues *against* interaction as a cost. For learning, the learner's interaction (retrieval, prediction) is the product, not a cost. Magic Ink is right about *navigation* interaction and wrong (for learning) about *commitment* interaction.
- **Learnable Programming (2012)** (verified): environment should let the learner read the vocabulary, follow the flow, see the state, create by reacting, create by abstracting; language should give identity/metaphor, decomposition, recomposition, readability. Calls *Mindstorms* the canonical work; praises Logo's turtle (learner walks a circle then teaches it). Programming is a way of thinking, not a rote skill.
- **Explorable Explanations (2011, 2024 postscript)** (verified): reading is passive; active readers question, consider alternatives, test claims. Proposes reactive documents (embedded live models; change assumptions and see consequences), explorable examples (woven into the argument, guided, not a sandbox), contextual information (look up without leaving). 2024 postscript: the term got diluted to "any article with interactive graphics"; he meant arguments resting on visible, editable models.
- **CDG Research Agenda v0.19 (March 2014)** (verified: PDF read):
  - Premise: new representations of thought (writing, numerals, notation, data graphics) expanded what humanity can think.
  - Opportunity: the dynamic medium exists; dynamic representations of thought do not; we use it to emulate paper (p.1). -> **This is Victor's explicit "has not happened yet" claim.**
  - "Dynamic Reading — this is not a printing press" section. Vision: multi-channel (words + notations + visuals); skimmable (gist in 5 s, enough to connect later in 60 s); *transformable* (many representations without the author making each); *explorable* (adjust premises, see consequences); *context-sensitive* (reflects the reader's prior understanding); *interrogable* (dialog with the material, clarifications and examples the author did not anticipate). Hypothesis: hours of understanding become seconds.
  - **Inference:** LLMs now deliver "interrogable", "transformable" and "context-sensitive" almost for free. "Explorable" (real models behind claims) is still rare. And Victor's hypothesis is framed as *speed of understanding*, which is not the same as durable learning.
  - New literacy requires casual, social authoring that is immediately understandable and modifiable by onlookers.
- **Humane Representation of Thought (UIST/SPLASH 2014)** (verified: Dynamicland page): a spatial dynamic medium; computational (simulation), responsive, connected; uses the whole body; "not VR". Says we do not yet know how to make working dynamic material in seconds; few people work on it; humane is never a default.
- **Seeing Spaces (2014, with David Hellman)** (reported: Dynamicland archive + secondary summaries): a maker space for *seeing* — seeing inside (sensor data, internal state), seeing across time (record, replay, scrub), seeing across possibilities (compare runs). Victor later called the talk a simplification (2015 email "Time and Possibility").
- **A Brief Rant (2011)** (reported): touchscreens = Pictures Under Glass; hands are underused; transitional technology.
- **Dynamicland** (verified: dynamicland.org): "a computer that is a place"; communal; physical; cannot be a product, must be education and community practice; a bootstrapping research lab.

### 2.9 Jef Raskin — *The Humane Interface* (2000) (reported: Wikipedia)
- Modelessness (quasimodes when needed); monotony (one way per task); universal undo; no warning dialogs (habituation defeats them); no standalone apps (commands available on any content); no file names; ZoomWorld zooming plane; Canon Cat. Aim: move low-level interaction into habit so attention stays on content.
- "Locus of attention" chapter: not covered by the source I read.

### 2.10 Bill Buxton — the long nose (BusinessWeek, 2 Jan 2008) (verified: full text)
- Mirror of the long tail: the bulk of innovation behind a "wow" moment is low-amplitude and happens long before it is known.
- Mouse: ~30 years first demo -> mainstream. Lampson's CSTB report: ~20 years from inception to billion-dollar industry is typical; 30 not unusual.
- Any technology with significant impact over the next 10 years is already at least 10 years old.
- Innovation is mostly refinement, not invention; shortening the nose by 10–20% is as valuable as the original idea.
- **Predictive use (inference):** look for 10–30-year-old lab ideas that LLMs suddenly make cheap: Dynabook/metamedium (1972–77), explorable explanations (2011), Seeing Spaces (2014), learning-by-teaching agents (Betty's Brain, ~2000s; not researched here), ITS/Socratic tutors (1970s+), spaced-repetition tools (Leitner 1970s, SuperMemo 1987; not researched here).

### 2.11 Jakob Nielsen — the third paradigm (NN/g, 2023) (verified)
- Batch (c.1945) -> command-based (c.1964, includes GUI) -> intent-based outcome specification (now).
- Locus of control reverses.
- Drawbacks listed in §1.5.

---

## 3. A model: the dimensions along which interfaces shift

Each shift moves one or more of these. (inference, built from the sources above)

| Dimension | Batch | CLI | GUI | Web | Touch | Chat | Agents / ambient |
|---|---|---|---|---|---|---|---|
| **Who translates intent into steps** | human, all at once | human, step by step | human, by pointing | human, by link-following | human, by finger | machine (Nielsen) | machine, unsupervised |
| **Who holds initiative** | human | human | human | human | human (+ push notifications) | human | machine (event stream) |
| **Loop latency** | hours | seconds | sub-second | seconds | sub-second | seconds–minutes | minutes–days |
| **Where the interface lives** | machine room | terminal | desk | browser, anywhere networked | pocket, always | text box | background; on top of other apps (Clicky) |
| **Modality** | cards | typed text | point + type | point + type | touch | typed / voice prose | voice + screen context + pointing |
| **What is represented** | job | commands | objects (direct manipulation) | documents + links | objects under glass | the answer | the outcome; a generated UI |
| **Gulf reduced** | — | evaluation (fast feedback) | execution + evaluation | finding (Licklider's 85%) | execution (no pointer) | execution (no steps) | execution *and* monitoring |
| **What the human must still know** | everything | syntax | what objects exist | where to look | gestures | how to describe | what to want, how to check |

Pattern (inference): **early shifts shrank both gulfs** (batch -> CLI cut evaluation latency from hours to seconds; GUI shrank execution and evaluation together). **Chat and agents shrink execution almost to zero but widen evaluation**: the method is hidden, so users cannot see or check how the answer was made (Nielsen's point). The translation of intent moved from human to machine.

The learning problem (inference, with links to learning science noted only as names here; other agents cover the evidence): for a learner, the *translation of intent into steps is the learning itself* (generation effect, retrieval practice). An interface that removes that translation removes the learning. So for learning, the useful next shift does not reduce effort. It *relocates* effort:
For learning: put the effort back into *execution* (the learner commits) and give the machine *evaluation* (the learner sees consequences).
1. The machine takes Licklider's 85% (finding, setting up, plotting, retrieving the passage).
2. The learner keeps the formulative part (predict, explain, sketch, commit).
3. The machine shrinks the **gulf of evaluation** instead: it makes the consequences of the learner's commitment visible (see the state, see across time, see across possibilities — Victor).
4. Papert's inversion is restored: the learner instructs/teaches the machine, rather than the machine programming the learner. Kay's version: literacy is *writing* simulations, not only reading them.

---

## 4. Candidate next shifts (and which matter for learning)

Each scored on: dimension changed; Margo's test (does the learner commit before the system shows?); works for both domains (LLM internals needs running models and inspectable state; film editing needs footage and contrasting cases).

1. **From answer engine to consequence engine** (represented: the outcome of *your* claim). The learner states a prediction; the system runs it (a real model's activations; a real cut) and shows the result. Commit-first: yes. Both domains: yes (run a tiny transformer; render the cut). Roots: Kay 2007 dynamic simulation as argument; Victor reactive documents. **Highest priority.**
2. **Seeing across possibilities as the default view** (represented: alternatives side by side). Two cuts of the same scene; two attention patterns for two prompts. Learner picks/predicts which and why before the reveal. Commit-first: yes. Both: yes, strongest for film (contrasting cases). Roots: Seeing Spaces.
3. **Learner instructs a literal executor (Papert inversion)**. The executor must be deterministic, like the turtle, so the bug shows: an LLM silently repairs a vague instruction and hides the misconception. LLM domain: the learner writes the step / attention computation and a real toy model or code runs it. Film: the learner writes an edit decision list and an ffmpeg render plays it. Alternative: an LLM held strictly to the role of a naive student. A debugging loop. Commit-first: yes by construction. Both: yes. Roots: Mindstorms; learning by teaching.
4. **Pointing, not doing — the screen-aware tutor that refuses to act** (where: on top of the work; initiative: shared). Like Clicky, but it points to where to look ("watch her eyes at 00:14", "look at layer 3") and asks; it never completes the task. Commit-first: possible if it asks before it tells. Both: yes. Risk: becomes a crutch if it tells first.
5. **Ambient initiative for spacing and retrieval** (initiative: machine; timing: days). The system, not the learner, starts the short recall turn at the right time and in the reading context. Commit-first: yes (retrieval). Both: yes. Danger: ambient *answers* (volunteering explanations) would kill generation.
6. **The interrogable, transformable book** (represented: the same idea in many forms on demand; Victor 2014 "Dynamic Reading"). LLMs now make this cheap. For learning, gate it: transformation only *after* a commitment, or as a contrast to the learner's own sketch. Commit-first: only if gated. Both: yes.
7. **Malleable reading environment** (who builds: the learner/agent; Matuschak's "physics of reading"). The learner (via an agent) adds an augmentation to their own reader in minutes. Matters for the research product's speed of invention more than for learning per se. Commit-first: neutral.
8. **Embodied / spatial dynamic medium** (where: the room; Dynamicland). Long nose; hardware not ready for one reader at home. Low priority now.

Ranking for learning (inference): 1, 3, 2 are the real shift ("the learner writes; the machine shows consequences"). 5 and 4 are delivery mechanisms. 6 is the obvious one everyone will build and is the most dangerous for learning without gating.

---

## 5. Where Kay, Papert and Victor said the revolution has not happened, and what it would be

- **Kay (2007, verified):** personal computing is frozen at imitating paper, recordings, film and TV. The real revolution = a new literacy in which people *write* dynamic simulations (arguments that carry out their own implications), as the press eventually produced science. Children constructing powerful ideas is the route. ~150-year analogy to the press.
- **Kay and Goldberg (1977, verified):** the metamedium is the first medium since the individual teacher that responds to the learner's queries and experiments.
- **Papert (1980, verified):** the computer revolution has scarcely begun and is already conservative (BASIC = QWERTY). His revolution is of *ideas*, not technology: rethinking subject domains and learning itself. Computer-aided instruction (the computer programs the child) is the wrong direction.
- **Victor (2014 agenda, verified):** the dynamic medium exists; dynamic representations of thought do not; we use the medium to emulate paper. The revolution would be new representations of thought (like writing, numerals, notation, graphics were), authored casually and socially, using the whole body. Dynamicland: it cannot be a product, only education and community practice.
- **Common thread (inference):** all three say the revolution is about the learner *authoring* live models (writing, programming, constructing), not consuming better-presented content. A chat box that explains is the opposite: it is computer-aided instruction with better prose.

---

## 6. Could not find / not read

- Web search budget for the session ran out mid-task. Remaining gaps:
- Kay 1989 "User Interface: A Personal View" (download stub). Not used.
- Weiser 1991 SciAm (download failed). Only calm technology via Wikipedia.
- papert.org essays ("Hard Fun", "A Critique of Technocentrism"): TLS error.
- Reuters / UBS ChatGPT growth figure: fetch blocked. No adoption numbers for chat used.
- Hutchins, Hollan and Norman 1986 original chapter: not read (NN/g summary only).
- Shneiderman 1983 original: not read (Wikipedia only).
- Victor "A Brief Rant" and "Seeing Spaces" full text/talk: not read (summaries only).
- Engelbart 1962 and Magic Ink: only the first ~100k characters read.
- No 2025–2026 essay on "post-chat interfaces" beyond Matuschak, Ink & Switch, Google Generative UI and LangChain ambient agents. I did not find (search budget gone) other named essays.

---

## 7. Sources

- Nielsen, J. (2023). AI: First New UI Paradigm in 60 Years. NN/g. https://www.nngroup.com/articles/ai-paradigm/ (verified)
- Licklider, J.C.R. (1960). Man-Computer Symbiosis. https://worrydream.com/refs/Licklider_1960_-_Man-Computer_Symbiosis.pdf ; also https://groups.csail.mit.edu/medg/people/psz/Licklider.html (verified)
- Engelbart, D. (1962). Augmenting Human Intellect. https://www.dougengelbart.org/content/view/138 (verified, partial)
- Kay, A. and Goldberg, A. (1977). Personal Dynamic Media. https://worrydream.com/refs/Kay_1977_-_Personal_Dynamic_Media.pdf (verified)
- Kay, A. (2007). The Real Computer Revolution Hasn't Happened Yet. VPRI M-2007-007a. https://worrydream.com/refs/ (file Kay_2007_-_The_Real_Computer_Revolution_Hasn’t_Happened_Yet.pdf) (verified)
- Kay OOPSLA 1997 talk record: https://www.computerhistory.org/collections/catalog/102706480 (reported)
- Papert, S. (1980). Mindstorms. https://worrydream.com/refs/Papert_1980_-_Mindstorms,_1st_ed.pdf (verified)
- Victor, B. (2006). Magic Ink. https://worrydream.com/MagicInk/ (verified, partial)
- Victor, B. (2011). Explorable Explanations. https://worrydream.com/ExplorableExplanations/ (verified)
- Victor, B. (2012). Learnable Programming. https://worrydream.com/LearnableProgramming/ (verified)
- Victor, B. (2014). CDG Research Agenda v0.19. https://dynamicland.org/2014/CDG_Research_Agenda.pdf (verified)
- Victor, B. (2014). The Humane Representation of Thought. https://dynamicland.org/2014/The_Humane_Representation_of_Thought/ (verified)
- Victor, B. and Hellman, D. (2014). Seeing Spaces. https://dynamicland.org/archive/2014/Seeing_Spaces ; https://worrydream.com/SeeingSpaces/ (reported)
- Victor, B. (2011). A Brief Rant on the Future of Interaction Design. https://worrydream.com/ABriefRantOnTheFutureOfInteractionDesign/ (reported)
- Dynamicland. https://dynamicland.org/ (verified)
- Buxton, B. (2008). The Long Nose of Innovation. BusinessWeek. https://perso.lisn.upsaclay.fr/mbl/FundHCI/papers/Buxton-BusinessWeek09.pdf (verified)
- Buxton, B. Multi-Touch Systems that I Have Known and Loved. https://www.billbuxton.com/multitouchOverview.html (verified)
- NN/g. The Two UX Gulfs: Evaluation and Execution. https://www.nngroup.com/articles/two-ux-gulfs-evaluation-execution/ (reported for Norman)
- Wikipedia. Direct manipulation interface. https://en.wikipedia.org/wiki/Direct_manipulation_interface (reported)
- Wikipedia. Calm technology. https://en.wikipedia.org/wiki/Calm_technology (reported)
- Wikipedia. The Humane Interface. https://en.wikipedia.org/wiki/The_Humane_Interface (reported)
- Matuschak, A. (2026). Apps and programming: two accidental tyrannies. https://andymatuschak.org/tat/ (verified)
- Litt, G., Horowitz, J., van Hardenberg, P., Matthews, T. (2025). Malleable software. Ink & Switch. https://www.inkandswitch.com/essay/malleable-software/ (verified)
- Google Research (2025). Generative UI. https://research.google/blog/generative-ui-a-rich-custom-visual-interactive-user-experience-for-any-prompt/ (verified)
- Chase, H. (2025). Introducing ambient agents. LangChain. https://www.langchain.com/blog/introducing-ambient-agents (verified)
- Farza / Clicky README. https://github.com/farzaa/clicky (verified) ; Product Hunt https://www.producthunt.com/products/clicky-2-0 (reported)
