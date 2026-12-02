# Research brief, round 3: the future of learning, for any learner and any subject

- **Standard:** ASD-STE100 (Simplified Technical English)
- **Date:** 2026-12-01
- **Use:** each research agent reads this file first. Then it does one thread from section 6.
- **Output folder:** `docs/research/interface-shift/round3/`

## 1. The owner's question

1. Interfaces changed in fundamental steps: typed commands to the mouse, keypad phones to touch screens, the search page to the prompt box.
2. **What is the equivalent fundamental shift for learning?** What has nobody attempted? What will learning look like in the next 10 to 30 years, and what can be built today?
3. The shift must help people to learn, to retain and to practise.
4. References: Clicky by Farza (an AI cursor companion that sees the screen, points and acts) and science fiction (for example JARVIS in Iron Man).
5. The frame is the **user experience and the learning experience**, not a list of study techniques.
6. Research first. Do not build.

## 2. Scope: broad and general

- **Any learner:** children, students, workers, professionals, older adults, self-directed people.
- **Any subject and kind of skill:** facts, concepts, procedures, motor skills (sport, music, surgery, trades), perception and taste, languages, argument and interpretation, social and emotional skills, creative craft.
- **Any setting:** school, university, the workplace, on the job, at home, in a community, in the flow of daily life.
- **Any source:** a book is only one source. The machine can now write a course, a path, a simulation or a coach on demand. Treat that as a central fact.
- Do not centre one product, one book or one subject. Give examples from many domains.

## 3. What we already have: use it, do not redo it

Round 2 notes are in `docs/research/interface-shift/round2/` (files 01 to 10). Claims labelled **V** there were read in the source.

1. Before you search, read the round 2 files that your thread names.
2. Do not search again for a paper that round 2 already verified. Cite it as "round 2, file X".
3. Spend your searches on the **gaps**: new subjects, new populations, new settings, new products.
4. Round 2 tested one hypothesis ("commit first, then see the consequence"). Do not organise your notes around it. It is one candidate among many. Find better ones.

## 4. Tools and how to change between them

You have three search services. Use all three.

| Tool | How to call it | Best for |
|---|---|---|
| **Parallel** | Load first: ToolSearch with query `select:mcp__757aba65-411b-43cb-bb75-b3b8d4f1284c__web_search,mcp__757aba65-411b-43cb-bb75-b3b8d4f1284c__web_fetch`. `web_search` takes an objective and 2 to 3 short keyword queries. `web_fetch` reads URLs with an objective. Both need `session_id` (one random 32-character hex string, the same on each call) and `model_name` (your model id). | Long excerpts from source pages. Reading papers. |
| **Exa** | Bash: `python3 EXA search "<query>" "<objective>" [number]` and `python3 EXA fetch <url> [<url> ...]`. `EXA` is the script path in your task message. | Finding papers and essays by meaning. |
| **WebSearch and WebFetch** | Built-in tools. | Other angles, news, product pages. |

Rules:

1. **Mix the tools.** Start a topic with Parallel or Exa. Use WebSearch for a second angle. Read the source with a fetch tool.
2. **When a tool fails, identify it and change.** A failure is an error, a rate limit (429), a refusal (403), a timeout, or an empty result on a query that must have results. Write one line in the "Tool log": the tool, the error, the time. Continue with the next tool: Parallel → Exa → WebSearch → Parallel. After about 10 more calls, try the failed tool one time.
3. **If all three fail:** wait 60 seconds, try each one time, then stop. List what is open. Do not continue from memory.
4. Do not put personal details or project names into a query.

## 5. Evidence rules

1. A number goes into your notes only if you read it in the source. Give the place (abstract, table, section) and the URL or DOI.
2. Label each claim: **V** (read in the source), **R** (seen only in a secondary source; name it), **I** (your inference).
3. If you cannot verify a number, write "not verified".
4. Never describe a product feature that you did not read on a page.
5. Quotes shorter than 15 words.
6. **Save your notes file after each topic.**

## 6. The six threads

| # | Thread | Notes file | Read from round 2 first |
|---|---|---|---|
| 1 | Kinds of learning, and what each needs | `01-kinds-of-learning.md` | 04, 07, 10 |
| 2 | The machine builds the course | `02-generative-curriculum.md` | 05, 06, 09 |
| 3 | Learning in the flow of work and life | `03-flow-of-work.md` | 02, 05 |
| 4 | Settings and populations beyond the solo reader | `04-settings-populations.md` | 05, 07 |
| 5 | Motivation and the human layer | `05-motivation-human.md` | 04, 10 |
| 6 | The 10 to 30 year view | `06-long-view.md` | 01, 03, 10 |

### 6.1 Kinds of learning, and what each needs

- Make a map of the kinds of learning: facts, concepts, mechanisms, procedures, motor skills, perception and taste, language, argument and interpretation, social skills, creative craft, metacognition. Use real taxonomies (for example Anderson and Krathwohl, Ohlsson, Koedinger's KLI framework, Fitts and Posner, Ericsson) and say where they disagree.
- For each kind: what the learner must produce, what kind of feedback works (with evidence), what a great human teacher does, and what an AI can do now that it could not do before 2023.
- Find the cases where one method helps one kind and hurts another (for example worked examples against problem solving, the expertise reversal effect, guidance in motor learning).
- Motor and embodied skills: AI coaching with video and sensors (sport, music, surgery, physiotherapy, trades). Find studies with outcomes.
- End with a table: kind of learning | what the learner does | what answers back | what AI adds | evidence strength.

### 6.2 The machine builds the course

- Products of 2024 to 2026 that generate a course, a path or lessons on demand. Examples to check: Google Learn Your Way and Gemini guided learning, NotebookLM, ChatGPT study mode, Khanmigo, Coursera and edX AI features, Duolingo's AI-made courses, Oboe, Speak, Synthesis, Brilliant, Math Academy, Alpha School, corporate L&D platforms that generate training. Find new ones. Read their own pages.
- Evidence: are generated courses correct, coherent and well sequenced? Do learners finish them? Do they learn more than with a fixed course? Give numbers from sources.
- Adaptive curricula before LLMs: knowledge space theory (ALEKS), Math Academy, intelligent tutoring systems. What did they prove, and what did LLMs change?
- What does a "course" become when one is made for one person in one minute? Who sets the goal, the order and the standard? What is lost (shared syllabus, community, credential, expert judgement on what matters)?
- Critics: failures and errors of generated courses; personalisation that does not help.

### 6.3 Learning in the flow of work and life

- Learning while doing a real task: just-in-time learning, performance support, on-the-job training, apprenticeship. Evidence.
- Learning beside an AI agent that can do the task: coding agents, writing assistants, medical AI, design tools. Evidence on skill growth and skill loss (round 2 file 05 has offloading studies; extend to new fields and to 2026).
- Designs that keep the human learning while the AI helps: learning modes, fading help, "explain before you accept", review gates. Who built them, and what happened?
- Screen-aware companions (Clicky, Gemini Live, Copilot Vision, others) used for teaching, not only doing. What exists?
- Ambient learning in daily life: glasses, earbuds, phones, language learning in the street, museums. What exists and what worked?

### 6.4 Settings and populations beyond the solo reader

- K-12 schools: AI tutors at scale (for example the Nigeria pilot, Tutor CoPilot, Khanmigo in districts, Alpha School, national programmes in 2025 to 2026). Verify numbers.
- Universities: AI in courses, assessment changes, cheating, oral exams.
- Workplace and professional training: medicine, law, sales, customer support, aviation, the trades. AI role-play, simulated patients and customers. Outcomes.
- Low-resource and global settings: phones, WhatsApp tutors, local languages, cost per learner.
- Children: what is different (attention, safety, play, parents). Older adults.
- For each: what works, measured how, and what the interface is.

### 6.5 Motivation and the human layer

- Why people stop: online course completion, app retention, Duolingo streaks and what they really do, Holt's "5 percent problem".
- What keeps people learning for months: other people (cohorts, coaches, tutors, study groups), stakes, identity, purpose, habit. Evidence with numbers (for example Nickow et al. on tutoring, cohort-based courses, accountability studies).
- Can an AI supply any of this? Evidence on AI companions, AI accountability, parasocial effects, dependence. Where does it fail?
- Hybrid models: AI plus a human (tutor, teacher, peer). What split of work gives the best outcome?
- Games, play and curiosity: what transfers from game design to learning, with evidence.

### 6.6 The 10 to 30 year view

- What is worth learning when AI can do the task? The best arguments and evidence of 2024 to 2026 from both sides (for example Matuschak, Nielsen, economists on skills, employer surveys, studies that show knowledge in the head helps a person to direct AI).
- What happens to credentials, schools, teachers and the "course" as a unit?
- Forecasts and scenarios from serious sources (OECD, World Bank, research labs, Anthropic and OpenAI education reports, academic futures work). Mark them as forecasts.
- Science fiction as direction: use round 2 file 03. Add works that show whole learning societies, not one tutor.
- Interface trends: round 2 file 01 covers interface history. Do not redo it. Add only what is new in 2026 (generative UI, agents, devices, brain-computer interfaces) and what each means for learning.
- End with 3 to 5 candidate "fundamental shifts" for learning, each with what would have to be true and how far today's technology is from it.

## 7. Output of each agent

1. **The notes file.** One section for each topic. A table in each section: claim | number | population | limit | label | source and URL. Then a "Tool log" and "Still open".
2. **A report to the lead, 700 words or fewer, in plain words:**
   - The 5 to 8 findings that matter most, ranked, each with its number and label.
   - New ideas for a fundamental shift in learning.
   - What is white space: nobody has tried it.
   - The count of V and R claims, tool failures, and what is still open.
