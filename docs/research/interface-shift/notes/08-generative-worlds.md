# 08 Generative worlds: notes (Dec 2026)
Labels: [V]=verified (I read the page or PDF), [S]=search-result excerpt only (reported), [I]=my inference or prior knowledge, not checked.

## 1. Explorables history and evidence
- Distill hiatus, 2 Jul 2021 [S]: volunteer-run, editor burnout; mentorship 20-80 h per article (2018 update); editor-authored articles seen as favouritism. https://distill.pub/2021/distill-hiatus/ , https://distill.pub/2018/editorial-update
- Why hand-made explorables never scaled [I, consistent with Distill post]: cost per piece is tens of hours of design plus code; no reuse across topics.
- Bret Victor 2011 "Explorable Explanations", Nicky Case, Ciechanowski, 3Blue1Brown: [I] not searched (search returned nothing). Do not cite details.
- Quantum Country (Matuschak, Nielsen) [S]: readers who showed 5 days of recall rarely forget after (median 95% accuracy); data correlational; author rates evidence uneven. https://notes.andymatuschak.org/z2Rv4RAjXUrwa3fMYn9Q1iR , https://notes.andymatuschak.org/zqetsQERteJhyPitmRoaeE
- Inquiry learning: Lazonder & Harmsen 2016 RER [S]: moderate guidance beats low guidance; inquiry advantage most clear on transfer. https://research.utwente.nl/en/publications/supporting-inquiry-learning-a-meta-analysis/ . One unattributed claim: guidance in simulations d=0.49 learning, d=0.41 inquiry skills [S, source unknown, do not cite]. de Jong, Linn, Zacharia 2013: virtual not clearly better than physical [S, truncated]. Muilwijk & Lazonder 2023 virtual vs physical: mixed [S]. https://www.frontiersin.org/articles/10.3389/feduc.2023.1163024/full
- Kirschner, Sweller, Clark 2006: "unguided learning does not work" [V, cited in Google PDF refs].
- PhET [S]: >250 think-aloud interviews; students must interact, not watch; Finkelstein et al. 2004 compared simulation vs real equipment (results not read). https://phet.colorado.edu/publications/PhET_Simulations_That_Enhance_Learning.pdf

## 2. LLM-generated interactives
- Google "Harnessing Generative UI for Education: Tailored Learning Interactives", Kovshov et al., 2026-09-16 [V, read PDF]. https://services.google.com/fh/files/misc/learning_interactives.pdf
  - Pipeline: simulation idea (objectives, entities, knobs) -> 5 levelled goals (each critiqued) -> Gen-UI code -> guidance (tour, hints, solutions, feedback). Teacher approves objectives and picks best of K=5.
  - Single-prompt success on pedagogical critiques 3.5%; after 10 generate-critique rounds 69.3% (four critique types: visual, solution, telemetry, mechanical, using rendered Chrome screenshot).
  - 12 US teachers, 36 requests; 3/36 not shown (quality). Usability >=7, mean >8.1. 40 STEM requests, 2 teacher raters each: 86% acceptance. Biology weaker (memorisation topics become textbook sequences); physics and chemistry best.
  - No student learning outcomes yet; pilot announced. Authors state "unguided or pure discovery learning is largely ineffective".
- Google generative UI blog, 18 Nov 2025 [S]: Gemini 3 Pro; dynamic view and visual layout in Gemini app; AI Mode interactive tools; human-expert sites preferred most, gen-UI close second; "can sometimes take a minute or more", "occasional inaccuracies". https://research.google/blog/generative-ui-a-rich-custom-visual-interactive-user-experience-for-any-prompt/
- Correctness benchmarks [S, arXiv ids unverified]: InteractScience arXiv 2510.09724 (most of 30 LLMs gave flawed physics or broken UI for inclined plane); SimuScene 2602.10840; WorldCoder-Bench; "runs but solves wrong physics" 2605.09360. Takeaway: runs and looks right is a weak proxy for correct. https://arxiv.org/html/2510.09724v1
- Claude artifacts, OpenAI canvas, Vercel AI SDK gen UI, tldraw, WebSim: [I] not researched this pass.
- Fixed-instrument vs free generation [I]: Google's own evidence (3.5% -> 69.3%) shows free generation needs heavy critique; a fixed instrument (hand-built, parametrised) is correct by construction.

## 3. World models and generated video
- Genie 3 (5 Aug 2025) [V]: 720p, 24 fps, consistent for a few minutes, visual memory ~1 min; promptable world events (weather, objects); limits: limited agent actions, multi-agent, no perfect real places, legible text only if in prompt, minutes not hours. Education only a one-line claim. https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/
- Project Genie [S]: launched 29 Jan 2026 for US AI Ultra, 60 s per generation. https://9to5google.com/2026/01/29/google-project-genie/
- Genie 4 blog, 18 Nov 2026 [V]: mid-session text prompts edit the world; native audio; up to 3 min per generation; linked worlds; long-term scene permanence "unsolved"; Ultra only; SynthID; no education content in body. https://blog.google/innovation-and-ai/models-and-research/google-deepmind/genie-4-now-available-project-genie/
- Sora: OpenAI announced shutdown of Sora app 24 Mar 2026 [S, many outlets]; API fate unclear. https://www.cbsnews.com/news/sora-ai-openai-discontinues
- Runway Aleph 2.0, 21 May 2026 [V]: edits existing video; clips up to 30 s, 1080p; swap product, background, lighting, remove distractions; reference-frame input; one edit across multi-shot clips; "changing only what you want to change". Paid, web. https://runway.com/news/introducing-aleph-2-and-edit-studio . Independent test of how well "rest held" is true: none found.
- Veo 3.1 object removal/lighting edits [S, aggregator, weak]. World Labs Marble (Sep-Nov 2025) [S]: exports editable 3D worlds; EON Reality education tie-up announced Dec 2024, delivery unconfirmed. Decart/Oasis: nothing found.
- Answer to "change one variable of a shot, hold the rest" [I from above]: for short clips (<=30 s) edits of lighting/background/object are marketed; precise control of cut timing, shot length, camera move, with all else fixed is not shown anywhere I read.

## 4. Simulation training evidence
- Seymour 2002, Annals of Surgery 236(4):458-63 [S]: 16 residents, 8 per arm, MIST-VR vs none; blinded raters, interrater >0.80; VR group faster and fewer errors in real cholecystectomy. Small sample. https://pubmed.ncbi.nlm.nih.gov/12368674/
- Flight TER (Roscoe) [S]: (air time saved)/(sim time); TER falls as practice time grows; Hays et al. 1992 Mil Psych 4(2):63-74 meta-analysis positive transfer; PC flight sim example TER 0.38. https://ntrs.nasa.gov/api/citations/19940007058/downloads/19940007058.pdf
- AI virtual patients [S]: mixed. 1-year UK RCT (JMIR 2026) AI group no significant difference; Tyrrell et al. n=378 AI inferior to actors on self-rated communication (-0.36, p=.04); Wang et al. GPT patients 86.79 vs 73.64 on OSCE. Reviews call for larger RCTs. https://www.jmir.org/2026/1/e91886 , https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12634008/
- Conditions for transfer [I, standard literature, not re-read]: task fidelity of the cognitive demands (not graphics), deliberate practice with feedback, graded difficulty, deviation from scripted cases, debrief, measurement against the real task.

## 5. LLM-internals tools
- Transformer Explainer (Georgia Tech/Polo Club, AAAI-25) [S]: GPT-2 runs live in browser (ONNX Runtime, Svelte, D3), >490,000 users. https://arxiv.org/abs/2408.04619 , https://github.com/poloclub/transformer-explainer
- bbycroft LLM viz [S]: 3D animated walkthrough of nano-GPT (86k params per commenter), GPT-2, GPT-3; spacebar steps; blue=weights, green=intermediates. https://github.com/bbycroft/llm-viz
- Circuit tracer + Neuronpedia [S]: released 29 May 2025; attribution graphs for own prompts on Gemma-2-2b, Llama-3.2-1b; annotate, share, intervene by changing feature values. https://anthropic.com/research/open-source-circuit-tracing , https://www.neuronpedia.org/blog/circuit-tracer
- TF Playground, CircuitsVis, nnsight, Karpathy micrograd/nanoGPT/Zero to Hero: [I] known, not searched.
- Gap [I]: tools show a model; none asks the learner to predict first, or to modify code from Raschka's chapters and watch the same picture change.

## 6. Film editing
- Smith, Attentional Theory of Cinematic Continuity, Projections 6(1) 2012 [S]: continuity rules exploit attention cues (sound, gaze, motion, turns) to hide cuts. https://ualresearchonline.arts.ac.uk/id/eprint/21187/
- Nakano 2010 [S]: blinks synchronise across viewers at scene breaks; later work disputes whether it tracks cuts or narrative. https://pmc.ncbi.nlm.nih.gov/articles/PMC2817301 , https://pubmed.ncbi.nlm.nih.gov/30428333/
- Cutting et al. shot length: not found. Murch Rule of Six: from memory only (emotion, story, rhythm, eye-trace, 2D plane, 3D space); verify in the book via search_library.
- Practice footage [S]: EditStock is paid, sells packs and critique; ActionVFX has free practice library >500 clips (VFX oriented). https://www.redsharknews.com/post-vfx/item/2360-editstock-footage-for-editing-practice-and-a-new-way-for-indie-filmmakers-to-make-money , https://www.cgchannel.com/2023/10/actionvfx-launches-free-practice-footage-library/ . Licences not read.
- Resolve 21 (Jun 2026) [S]: IntelliSearch (find objects, words, faces), IntelliScript, Speech Generator, Slate ID; 21.1 AI assistant integration, multicam SmartSwitch; Resolve free, Studio $295. https://petapixel.com/2026/06/03/davinci-resolve-21-officially-released-with-new-photo-editing-ai-tools/ , https://nofilmschool.com/davinci-resolve-update-21-1 . Premiere/Final Cut: not confirmed.
- Teaching exercises [S]: re-edit a 10 s clip with only one cut type; count cuts and compare feeling; compare own cut with film's. https://oscars.org/sites/oscars/files/complet_film_editing_activities_guide.pdf . I found no app that trains editing judgement by comparing cuts (one search; absence not proven).

## 7. Games
- Clark, Tanner-Smith, Killingsworth 2016 RER 86(1):79-122 [S]: games beat non-game instruction on cognitive outcomes. STEM digital-game meta-analyses: ES 0.667 (33 studies, 2022) and g=0.624 (86 studies, 2023) [S]; heterogeneous, mostly short interventions, [I] publication bias likely. https://link.springer.com/content/pdf/10.1186/s40594-023-00424-9.pdf
- KSP in class: arXiv 2508.13259 [S]. Zachtronics, Factorio: only anecdote found.
- Gee principles, Turing Complete, "while True: learn()": [I] not searched.
