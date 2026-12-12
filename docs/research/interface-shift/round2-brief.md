# Research brief, round 2: the next interface shift for learning

- **Standard:** ASD-STE100 (Simplified Technical English)
- **Date:** 2026-12-01
- **Use:** each research agent reads this file first. Then it does one thread from section 7.
- **Output folder:** `docs/research/interface-shift/round2/`

## 1. What the owner asked

The owner's question, in the owner's terms:

1. Interfaces changed in fundamental steps:
   - Typed commands became the mouse.
   - The keypad phone became the touch screen.
   - The search page became the prompt box.
2. **What is the equivalent fundamental shift for learning?** What has nobody attempted? What will be the future of education and of learning in general?
3. The shift must help people to learn better, to retain what they learn, and to practise it.
4. Reference 1: **Clicky** (by Farza). A cursor companion that follows the user, sees the screen, and does things. It changes how a person interacts with a computer.
5. Reference 2: **science fiction**, for example the AI of Tony Stark in Iron Man. He talks to a proactive agent to get things done. Fiction shows the direction in which technology moves.
6. The frame is the **user experience** and the **learning experience**. It is not a list of study techniques.
7. **Research and think first. Do not build.** The result is input for a brainstorm.

The goal of the project: Margo is a research experiment that can become a real product. It must push the frontier of user interface, user experience and learning experience. It asks how AI will change these in the next decades, and what is possible to build today.

## 2. Context: Margo

- A reading and learning app for one adult, self-directed Learner.
- Two domains:
  - LLM internals, a mechanism domain. Book: Sebastian Raschka, *Build a Large Language Model (From Scratch)*.
  - Film editing, a perception and taste domain. Book: Walter Murch, *In the Blink of an Eye*.
- It has: a reader, highlights, spaced-repetition cards (FSRS), a tutor chat, a whiteboard, local text-to-speech, a hover glossary.
- Its rule: the Learner commits to an answer, a prediction, a sketch or a claim before the system shows its answer.
- Its main measure: transfer, 14 days after study.
- The team knows the basics. Do not spend time on them: retrieval practice, spacing, the generation effect, contrasting cases, learning by teaching, pretesting, VanLehn 2011, and that Bloom's "2 sigma" did not replicate.

## 3. Why there is a round 2

Round 1 failed on quality.

- Ten agents ran at the same time on one search tool. The tool reached its limit.
- The agents then wrote from memory. Most numbers were not checked against a source.
- Round 1 notes are in `docs/research/interface-shift/notes/`. Do not trust them.

## 4. The working hypothesis from round 1 (to test, not to defend)

> Each past interface shift gave the machine more of the doing. For a Learner, the doing is the learning. Thus the learning shift is the inverse: the human keeps the doing, and the machine takes all other work (the setup, the run of the Learner's idea, the consequence, the memory). The interface is "commit and see", not "ask and receive".

Three conditions: the commitment costs one gesture. The reply is a consequence, not an explanation. The commitment is on the main path, not an option.

Candidate features: the Learner's pointer or sketch as the answer ("inverse Clicky"). A consequence engine that runs the Learner's prediction on a real small model or a real video timeline. A perception trainer with many fast comparisons of pairs. Cheap, immediate retry. A view of confidence against real results.

Find evidence for it and against it. Find better ideas. A thread that shows the hypothesis is wrong is a good result.

## 5. Tools and how to change between them

You have three search services. Use all three.

| Tool | How to call it | Best for |
|---|---|---|
| **Parallel** | Load first: ToolSearch with query `select:mcp__757aba65-411b-43cb-bb75-b3b8d4f1284c__web_search,mcp__757aba65-411b-43cb-bb75-b3b8d4f1284c__web_fetch`. `web_search` takes an objective and 2 to 3 short keyword queries. `web_fetch` reads URLs with an objective. Both need `session_id` (one random 32-character hex string, the same on each call) and `model_name` (your model id). | Long excerpts from the source pages. Reading papers. |
| **Exa** | Bash: `python3 EXA search "<query>" "<objective>" [number]` and `python3 EXA fetch <url> [<url> ...]`. `EXA` is the script path that your task message gives. | Finding papers and essays by meaning. Reading a page. |
| **WebSearch and WebFetch** | Built-in tools. | Other angles, news, product pages. |

Rules:

1. **Mix the tools.** Start a topic with Parallel or Exa. Use WebSearch for a second angle. Read the source with a fetch tool.
2. **When a tool fails, identify it and change.** A failure is: an error, a rate limit (for example 429), a refusal (403), a timeout, or an empty result on a query that must have results.
   - Write one line in the "Tool log" section of your notes: the tool, the error text, the time.
   - Continue immediately with the next tool: Parallel → Exa → WebSearch → Parallel.
   - After about 10 more calls, try the failed tool one time. If it works, use it again.
3. **If all three fail:** wait 60 seconds, try each one time, then stop. List exactly what is open. Do not continue from memory.
4. Do not put personal details or project names into a query.

## 6. Evidence rules

1. **A number goes into your notes only if you read it in the source**: the paper, its abstract, or an official page. This applies to effect sizes, sample sizes and percentages.
2. Give the place in the source (abstract, table, section, page) and the URL or DOI.
3. Label each claim:
   - **V** (verified): you read it in the source.
   - **R** (reported): you saw it only in a secondary source. Name that source.
   - **I** (inferred): your argument.
4. If you cannot verify a number, write "not verified". Do not give the number as a fact.
5. Never describe a product feature or a plot detail that you did not read on a page.
6. Keep each quote shorter than 15 words. Describe in your own words.
7. **Save your work as you go.** Write your notes file after each topic. If the session stops, the finished topics stay.
8. **Check round 1 last.** Do your own research first. Then read the round 1 notes file of your thread as a checklist. Verify or correct each number. List the round 1 claims that were wrong.

## 7. The ten threads

Each thread writes one notes file in the output folder. The file name is in the table.

| # | Thread | Notes file | Round 1 notes |
|---|---|---|---|
| 1 | Interface theory | `01-interface-theory.md` | `notes/01-interface-theory.md` |
| 2 | Companions and Clicky | `02-companions-landscape.md` | `notes/02-companions-landscape.md` |
| 3 | Science fiction | `03-scifi.md` | `notes/03-scifi.md` |
| 4 | Learning science | `04-learning-science.md` | `notes/04-learning-science.md` |
| 5 | AI and learning evidence | `05-ai-learning-evidence.md` | `notes/05-ai-learning-evidence.md` |
| 6 | Frontier products | `06-frontier-products.md` | `notes/06-frontier-products.md` |
| 7 | Sensing and modalities | `07-sensing-modalities.md` | `notes/07-sensing-modalities.md` |
| 8 | Simulation and the two books | `08-generative-worlds.md` | `notes/08-generative-worlds.md` |
| 9 | Learner models and memory | `09-learner-models.md` | `notes/09-learner-models.md` |
| 10 | The sceptic | `10-critics.md` | `notes/10-critics.md` |

### 7.1 Thread 1: theory and history of interface shifts

- For each shift (batch to command line, command line to mouse and GUI, desktop to web, keypad to multitouch, search to prompt, prompt to agents and screen companions): what changed for the human, why it was fundamental, which technology had to exist first, the time from lab to common use.
- Read the thinkers in their own texts: Engelbart, Licklider, Kay (Dynabook, "Personal Dynamic Media", "The Real Computer Revolution Hasn't Happened Yet"), Papert (*Mindstorms*), Shneiderman (direct manipulation), Norman (the two gulfs), Weiser (calm computing), Victor (Magic Ink, Learnable Programming, Seeing Spaces, Dynamicland), Buxton (the long nose), Nielsen (intent-based outcome specification).
- Read 2025 to 2026 essays on interfaces after chat: generative UI, malleable software, ambient agents, Matuschak's "Apps and programming: two accidental tyrannies".
- Make a model: the dimensions along which an interface shifts (who holds the initiative, where the interface is, the modality, what is represented, who translates intent).
- Use the model to list candidate shifts for learning, where less effort is not the goal.
- Find where Kay, Papert and Victor said that the real change for learning has not occurred, and what they said it is.

### 7.2 Thread 2: Clicky and the companion landscape

- Clicky and HeyClicky: read the README, the changelog, the launch posts, interviews. How it works. What Farza said about an "AI teacher". The history of its proactive features (released, removed, restored) with dates. What users praise and what they criticise.
- Other screen-aware and computer-use products of 2025 to 2026: Gemini Live with screen share, ChatGPT voice with screen share, ChatGPT agent, ChatGPT Pulse, Claude computer use and Claude in Chrome, Copilot Vision, Recall, Apple on-screen awareness, Comet, Dia, Cluely, Highlight, Granola, Screenpipe. For each: the interaction primitive, who holds the initiative, any use for teaching.
- Hardware: Meta Ray-Ban Display, Android XR glasses, Vision Pro, the OpenAI device, Friend, Humane, Rabbit, AirPods translation. What worked and what failed.
- When must an AI interrupt? Horvitz 1999, research on interruption, the history of Clippy, 2025 to 2026 papers on proactive agents and how often users accept them.
- Voice: real-time speech models in late 2026, and local options on a Mac.
- What nobody has done for learning with a companion.

### 7.3 Thread 3: science fiction as a design source

- A catalogue of 25 or more works that show learning, teaching machines, knowledge transfer or AI companions. Include: The Diamond Age (the Primer, and the human behind it), Ender's Game, The Matrix, Star Trek (holodeck, Vulcan learning), Iron Man (JARVIS, the holographic bench), Her, Asimov's "Profession" and "The Fun They Had", Vinge's *Rainbows End*, Chiang ("The Lifecycle of Software Objects", "The Truth of Fact, the Truth of Feeling", "Story of Your Life"), Anathem, Dune, Flowers for Algernon, Ready Player One, Snow Crash, Interstellar (TARS), 2001, WALL-E, Klara and the Sun, Edge of Tomorrow, games (Portal, Outer Wilds).
- **Verify each plot detail on a page** (a synopsis, a script, an encyclopedia). Round 1 wrote many from memory.
- For Iron Man: verify what JARVIS does and what Stark does in the workshop scenes. Who designs, who runs the test, who finds the fault?
- For each work: how the person comes to know, the interface, who holds the initiative, the relation (tool, servant, peer, mentor), and whether the story treats it as good or as a warning.
- Group the works into types. For each type: the human wish, what is possible in 2026, where it conflicts with learning science, and a version for today.
- Critiques: Matuschak's "Exorcising us of the Primer" (read all of it), Stephenson's comments of 2024 to 2025 on AI and the Primer, Noessel (*Make It So*, scifiinterfaces.com), papers on design fiction.
- The record: which fiction interfaces became real, which failed, and why.

### 7.4 Thread 4: learning science

- Why human tutoring works: Chi's ICAP; Chi et al. 2001 (the study where tutors did not explain: get the design, the sample and the result); VanLehn's interaction plateau; Lepper's INSPIRE; AutoTutor; Kulik and Fletcher 2016.
- Cognitive apprenticeship, situated learning, worked-example fading, the expertise-reversal effect, the assistance dilemma.
- Productive failure (Sinha and Kapur 2021), discovery learning (Alfieri et al. 2011), the fluency illusion (Kornell and Bjork 2008; Deslauriers et al. 2019), deliberate practice (Macnamara et al. 2014).
- Perception and taste: Kellman's perceptual learning modules (find controlled studies), training of perceptual experts, comparison of cases (Alfieri et al. 2013), interleaving (Brunmair and Richter 2019), studio critique, and any empirical study of how editing skill is taught.
- Mental models of mechanisms: self-explanation (Bisra et al. 2018), refutation texts (Schroeder and Kucera 2022), predict-observe-explain, simulation with guidance (de Jong; Lazonder and Harmsen 2016), drawing (Fiorella and Zhang 2018), gesture (Dargue et al. 2019), free recall against concept mapping (Karpicke and Blunt 2011).
- Motivation of self-directed adults: self-determination theory, interest development, implementation intentions, commitment devices, accountability partners, completion of online courses, Holt's "5 percent problem". What keeps adults in practice for months?
- Transfer: Barnett and Ceci 2002, Sala and Gobet 2017, preparation for future learning.
- Memory: sleep reactivation (Hu et al. 2020), the production effect, the method of loci.
- For each finding: the number with its place in the source, the population, the main limit, and one sentence on the interface capability that was not possible before LLMs.

### 7.5 Thread 5: evidence on AI and learning, 2023 to 2026

For each study: sample, design, measure, the delay between study and test, the effect, and who paid for it or built it.

- Read in full: Bastani et al. PNAS 2025; Kestin et al. Sci Rep 2025; Shen and Tamkin arXiv 2601.20245 (all six patterns, the scores, the group sizes, the exact quiz results); Oreopoulos and Low 2026 (Khanmigo) and the version that opened by itself; the Google and Eedi trials; Barcaui 2025; Contractor and Reyes 2026; World Bank Nigeria; Tutor CoPilot; Learn Your Way; the OpenAI study mode study.
- Cover what round 1 did not: Duolingo Max and voice tutors; the CS50 duck; LiveHint; medical education; 2025 to 2026 meta-analyses and the criticism of them; programming students with a later test; teachable agents on LLMs; AI practice tests; AI feedback on writing; adult professionals and self-directed Learners; any study with voice; any study with a test at 14 days or later; any study where the Learner must predict or attempt before the AI answers (Bucinca et al. 2021 and later; CoMeT arXiv 2609.22993; the camera tutor arXiv 2610.26411).
- Offloading and loss of skill: Kosmyna et al. 2025 and its critics; Lee et al. CHI 2025; Gerlich 2025; the colonoscopy study (Lancet Gastroenterology 2025); the METR trial and its 2026 update.
- Real use: the Anthropic and OpenAI education reports; how often Learners select a study mode; engagement with AI tutors.
- Alpha School: what is measured, and by whom.
- Then answer from verified data only: which designs give durable learning, which give an illusion, and what nobody has tested.

### 7.6 Thread 6: frontier products and prototypes

For each item: the interaction primitive in one line; does the Learner commit first (yes, no, partly); outcome evidence; why it did or did not spread.

- Researchers: Matuschak (read "How Might We Learn?", "Exorcising us of the Primer", "What's worth learning if we have AGI?", the 2026 talk, the write-ups of his highlight and memory experiments; give his full position and his failed experiments); Nielsen; Victor and Dynamicland; Ink and Switch; MIT Media Lab Fluid Interfaces; Stanford; CMU; Google LearnLM, Learn Your Way and "learning interactives" (arXiv 2609.20738); CHI, UIST and Learning@Scale 2025 to 2026.
- Products, from their own pages: NotebookLM; ChatGPT study mode; Claude learning mode and the Learning style of Claude Code; Gemini guided learning; Khanmigo; Synthesis; Brilliant; Math Academy; Duolingo; Speak; Oboe; Ello; Quizlet; Anki with LLMs; Readwise Reader; Scrimba; tldraw; Heptabase; learn modes in Cursor and Copilot; Clicky's teaching skills; LearnHarness; DeepTutor; new 2026 products.
- Say exactly who attempted each of these, and how far they got:
  - (a) a tutor that watches work in a real professional tool, teaches by pointing, then fades;
  - (b) a learner model that follows the person across apps;
  - (c) a model of the Learner's knowledge that the Learner can correct;
  - (d) text that changes because of the reader's errors;
  - (e) real video cut again to teach perception, or an app that trains editing judgement by comparison of cuts;
  - (f) learning in coding agents;
  - (g) the Learner's pointer, drawing or gesture as the answer;
  - (h) a consequence engine: the Learner predicts, then a real model or simulation runs;
  - (i) commitment by one gesture or by voice before an AI answer.
- White space: what nobody attempted. Separately: what was attempted and failed, with the reason.

### 7.7 Thread 7: sensing the Learner and new modalities

For each signal: what it tells you reliably, the measured effect on learning, what is possible today on a MacBook (webcam, microphone, trackpad, AirPods), and the outlook for 3, 5 and 10 years.

- Gaze: webcam eye tracking in 2026, reading research with gaze, detection of mind wandering (D'Mello, Mills, Hutt), "From Gaze to Guidance" (arXiv 2604.08062, read all of it), pointer and scroll as a cheap proxy.
- Affect and mental state: confusion, boredom, flow from face, voice, typing; tutors that react to affect; the criticism of emotion recognition (Barrett et al. 2019).
- Voice: think-aloud, the production effect, voice tutors against text tutors, real-time speech models, local speech on Apple Silicon.
- Brain: consumer EEG, neurofeedback evidence, implants in 2026, stimulation (tDCS and others) with honest effect sizes.
- Sleep: targeted memory reactivation (Rasch 2007; Hu et al. 2020), devices for home use.
- Body and space: gesture, haptics, AR and VR meta-analyses, smart glasses for tutoring.
- Wrist data: heart-rate variability and sleep scores as inputs for the study schedule.
- Privacy: what Learners accept.
- Round 1 read only one paper in this thread. Read the sources this time.

### 7.8 Thread 8: simulation, generated media, and the two books

- Explorable explanations: the history, the evidence (PhET, de Jong, the failure of exploration with no guidance), and why hand-made explorables did not scale (Distill).
- Generated interactives in 2025 to 2026: Claude artifacts, Gemini generative UI, Google "learning interactives" (read the paper), research on the correctness of generated simulations.
- World and video models in late 2026: Genie, Veo, Runway, World Labs, others. Can a model change one variable of a shot and keep the rest? Video editing by instruction.
- Simulation with strong evidence: flight, surgery (Seymour 2002), AI patients. What makes simulation transfer?
- LLM internals: the best interactive tools (Transformer Explainer, bbycroft LLM visualization, Neuronpedia and circuit tracer, Karpathy's courses, others). What they offer and what a Learner misses.
- Film editing: how it is taught; research on perception of cuts (Tim Smith, edit blindness, Cutting on shot length, Nakano on blinks); practice footage with licences; AI tools in DaVinci Resolve, Premiere and Final Cut in 2026.
- **Use the books.** Load the `margo` MCP tools with ToolSearch (`select:mcp__margo__list_library,mcp__margo__search_library,mcp__margo__get_book_text`). Find Murch's "Rule of Six" and his claims about the blink in the book text. Find the chapters of Raschka that fit a "predict, then run" interaction. Quote with anchors. If the books are not in the library, say so.
- Games as teachers: what the evidence says.
- Give 8 interaction ideas for each domain. Each idea must start with a commitment by the Learner.

### 7.9 Thread 9: learner models and long-term memory

- Student models: knowledge tracing (BKT, DKT, LLM-based, 2024 to 2026), knowledge space theory, FSRS and other memory models, Math Academy's method. How accurate are LLMs at inferring what a Learner knows from dialogue or speech? Give numbers.
- Open learner models (Bull, Kay): the evidence that showing Learners their model helps; which forms worked; why they did not spread.
- Views of knowledge: the Khan Academy map, Duolingo's path, graph views, skill trees in games. Which views change behaviour?
- Metacognition: judgments of learning, calibration training, confidence-based tests.
- Memory for AI agents in 2025 to 2026: ChatGPT memory, Claude memory, Mem0, Letta, Zep, memory files, MCP as a carrier of a user model. What works, what fails, how users react.
- Long relations with AI: pedagogical agents across months, teachable agents, sycophancy, dependence, the 2025 to 2026 evidence on AI companions.
- What must stay in the head when AI is always available? Any evidence that knowledge in the head makes a person better at directing AI.
- Give 8 design ideas for "see your own mind".

### 7.10 Thread 10: the sceptic

Attack the hypothesis in section 4 and the whole premise. Do not soften it.

- A century of promises: film, radio, television, teaching machines, PLATO, Logo, tutoring systems, One Laptop per Child, online courses, Khan Academy, Summit, AltSchool, Knewton, VR, Khanmigo. For each: the promise, the measured result, the reason. Read Cuban, Reich, Watters, Meyer, Riley, Holt, von Hippel, Kirschner.
- Structure: use as the limit; Matthew effects; novelty; accountability between people (the tutoring evidence: Nickow et al., Kraft, Saga); credentials. What is the shared ingredient of what worked?
- Attack each part of the hypothesis with evidence:
  1. Commitment on the main path: do Learners accept it? Evidence of preference against useful difficulty; friction and drop-off; forcing functions that users disliked; cases where prediction first harmed novices.
  2. Consequence, not explanation: when does feedback with no explanation fail? (Shute 2008; Van der Kleij et al. 2015; Wisniewski et al. 2020; Kirschner, Sweller and Clark 2006.)
  3. One gesture: does a low-effort answer keep the benefit of generation? Recognition against production.
  4. Perception trainers: does the gain transfer to real creative skill? (Simons et al. 2016 on brain training.)
  5. Confidence views: do they change behaviour? Reviews of learning dashboards.
  6. One Learner who is also the builder: what can this prove? The literature on single-case designs and self-experiment.
- "If AI can do the task, why learn it?": the best evidence and arguments of 2024 to 2026 on both sides.
- Give 5 tests that a sceptic accepts. Say which of them one Learner can run.

## 8. Output of each agent

1. **The notes file** (see the table in section 7). Structure:
   - One section for each topic of the thread.
   - A table in each section: claim | number | population | limit | label | place in source and URL.
   - "Round 1 claims corrected".
   - "Tool log": each tool failure, and the count of calls for each tool.
   - "Still open".
2. **A report to the lead**, 900 words or fewer:
   - The findings that matter most for a new interface, ranked, each with its verified number and label.
   - What supports the hypothesis in section 4, and what opposes it.
   - New ideas that the hypothesis does not include.
   - The count of V claims and R claims.
   - Round 1 errors.
   - Tool failures and what you changed to.
   - What is still open.
