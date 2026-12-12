# 09 Learner models, visible knowledge, long-term memory (Dec 2026)
Labels: [V]=verified (read page/abstract/PDF text this session), [R]=reported by a search snippet or secondary source, [I]=my inference, [B]=background knowledge, NOT checked this session.
Note: web-search budget ran out mid-session. Gaps listed at the end.

## 1. Student modelling
- LLMKT (Scarlatos & Lan, LAK25), arXiv 2409.16490 [V]. GPT-4o tags knowledge components and correctness per dialogue turn; fine-tuned Llama 3 predicts next-response correctness.
  CoMTA: Acc 58.01 / AUC 65.79 vs DKT-Sem 56.83/61.82, BKT 51.02/52.50, AKT 49.95/51.40 (most baselines near majority class).
  MathDial: Acc 68.41 / AUC 76.71 vs best baseline AUC 66.18.
  GPT-4o annotation: final-turn correctness accuracy 75.82% (83.33% on human-eval subset) vs humans 85.56%; Krippendorff alpha 0.18 for correctness (class imbalance >90% correct), 0.44 for KC tags.
  URL https://arxiv.org/html/2409.16490v2
- Difficulty-aware dialogue KT with IRT, arXiv 2605.01097 (BEA 2026) [V abstract]; no metrics read. https://arxiv.org/abs/2605.01097
- Bhattacharyya, Mitton, Abboud, Woodhead (Eedi), "Faster, Cheaper, More Accurate: Specialised KT models outperform LLMs", arXiv 2603.02830 [V PDF text]. Eedi multiple-choice maths, predict last 40 responses.
  Accuracy: LLM-based KT 72.8%, SAKT 72.7%, DKT 71.8%, fine-tuned Llama-1B LoRA 71.0%, Gemini-2.5-flash-lite 66.5%, Qwen2.5-7B 64.6%, GPT-4o-mini 58.6%, Llama-1B zero-shot 33.5%. Dataset-bias baseline (item mean correctness) 66.5%: several LLMs fail to beat it.
  KT models: <0.25 s per student, <$2/yr; general LLMs 3.1 s to 55 min per student, $1,000-25,000+/yr; claim 600-12,000x cost gap. https://arxiv.org/abs/2603.02830
- Language Bottleneck Models (Berthon & van der Schaar), arXiv 2506.16982 [R]. Encoder LLM writes a text knowledge-state summary; frozen decoder predicts answers from it. Claims accuracy rivalling KT with far fewer trajectories; aggregate numbers not found. Relevant: a natural-language, human-readable learner model. https://arxiv.org/abs/2506.16982
- Borchers, Vie, Azevedo, arXiv 2602.01015 [R]: LLM-simulated think-aloud (630 chemistry utterances) is over-coherent, verbose, less variable than humans. Accuracy of inferring knowledge from speech: not found. https://arxiv.org/abs/2602.01015
- LLM misconception identification arXiv 2605.00294 (GPT-4o on question data + lecture transcripts) [R]; no accuracy found. Claim in 2603.02830 related work that LLMs do better than simple baselines on misconceptions but worse than explicit misconception models [R].
- BKT, DKT, AKT, SAKT, DKVMN, SAINT: baselines in the tables above [V]. Original DKT history (Piech 2015), BKT (Corbett & Anderson 1995), ALEKS/knowledge space theory (Doignon & Falmagne), Duolingo half-life regression (Settles & Meeder, ACL 2016, https://aclanthology.org/P16-1174/ [V metadata only; results not read]), FSRS [B].
- Math Academy FIRe (Justin Skycak) [V]: separate "encompassing" graph from prerequisite graph with weights set by experts; passed advanced review sends fractional credit down; failures send penalties up; review/lesson choice compresses reviews; per student-topic speed multiplier. Author says no formal academic studies yet; claims are company's own. https://justinmath.com/individualized-spaced-repetition-in-hierarchical-knowledge-structures/ ; https://mathacademy.com/how-our-ai-works [R]
- Read: no source found this session that reports accuracy of inferring a knowledge state from free speech or think-aloud. Treat as an open gap [I].

## 2. Open learner models (OLMs)
- Review, Frontiers in Education 2026 (doi 10.3389/feduc.2025.1760183) [V]: 666 screened, 26 empirical studies (higher ed, STEM), qualitative synthesis, no pooled effect sizes, no formal risk of bias. Taxonomy: inspectable, negotiable, editable, persuasive/adaptive.
  Learning effects mixed (some +13/100 points, one p=0.001; one null). Metacognition inconsistent. Chou & Zou 2020: 66% of students revised self-assessments after OLM feedback, many had overestimated. Al-Shanfari 2020: visualising alignment improved confidence-judgement accuracy, mostly for low achievers. Suleman 2016: negotiation improved self-assessment accuracy. Negotiable forms strongest for calibration; editable needs scaffolding or learners become overconfident; most studies short-term.
  https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2025.1760183/full
- Bull & Kay 2013 chapter "Open Learner Models as Drivers for Metacognitive Processes" [R, narrative review]. Bodily, Kay, Aleven et al. LAK18 systematic review of OLMs vs dashboards [R]. Bull 2004: students like the idea but may not look at the model when it is available [R]. https://research.birmingham.ac.uk/en/publications/open-learner-models-as-drivers-for-metacognitive-processes/
- Independent OLMs historically small scale [R, Bull & Kay framework]. Why not mainstream: no source found stating causes; my inference: model accuracy was weak, benefit needs reflection scaffolds, dashboards ship as analytics for teachers, and mainstream products optimise engagement not calibration [I].
- Meta-analysis of OLM effects on learning/metacognition: not found.

## 3. Visualising knowledge
- Khan Academy knowledge map [R, forum]: staff/community replies say removed after Missions and Course Mastery launched; users claim Google Maps API dependence and skill-tree API shutdown (2020). No official rationale found. https://support.khanacademy.org/hc/da/community/posts/360027982751/comments/360004311611
- Obsidian graph view [R]: forum threads and blogs call global graph decorative; scaling failure at ~130k notes; local graph useful. Defence (Konik) [V]: uses = spot orphans, sync duplicates, gauge article readiness, find unused ideas. https://www.eleanorkonik.com/its-not-just-a-pretty-gimmick-in-defense-of-obsidians-graph-view ; https://codeculture.store/blogs/developer-culture/obsidian-graph-view-useful
- Knowledge graph visualisation research found concerns practitioners/enterprise, not learner behaviour change: no experiment found showing that a learner's own knowledge map changes study behaviour (outside OLM studies above) [V of absence in search].
- Duolingo path, Anki heatmaps, skill trees in games, Zettelkasten, Heptabase, MOCs, memory palaces: not searched [B only]. 

## 4. Metacognition and calibration
- Benjamin, Bjork & Schwartz 1998: retrieval fluency drives predictions, misleads [R]. Koriat & Bjork 2006: foresight bias, JOLs made with answer visible overrate learning [R]. Delayed JOLs more accurate; may act as retrieval practice; evidence on learning benefit mixed (Tekin & Roediger 2021) [R]. Learners underestimate benefit of retrieval; contrastive/delayed-cue elicitation helps (Springer 2013) [R]. Links: https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/Koriat_Bjork_2006_JEP-LMC.pdf ; https://link.springer.com/article/10.3758/s13421-012-0274-5
- Brier-score self-forecasting, confidence-based assessment (e.g. Gardner-Medwin): not searched [B only].

## 5. Agent memory
- ChatGPT: split into saved memories and reference chat history; chat-history memory not directly editable; OpenAI help says old saved memory got stale; auto-updated memory summary with manual edit; deleting a chat does not remove its memory; Willison said past chats interfere with precise prompting; Axios: know-it-all feel [R]. https://help.openai.com/en/articles/8590148-memory-and-newer-features- ; https://www.axios.com/2025/07/11/chatgpt-memory-update
- Claude: memory per project, toggle/delete/incognito, work-focused, import/export from other providers (experimental), Claude Code memory has no sync across machines (GitHub issue) [R]. https://support.claude.com/en/articles/12123587-importing-and-exporting-your-memory-from-chatgpt-and-other-ai-providers
- Mem0 paper arXiv 2504.19413 [V abstract]: +26% relative LLM-judge vs OpenAI memory on LoCoMo, 91% lower p95 latency and >90% token saving vs full context. Secondary: 66.9 vs 52.9 accuracy, 1.44 s vs 17.12 s p95 [R]. Benchmarks self-reported and disputed (Zep vs Mem0 harness fight; Letta file+grep agent 74.0% on LoCoMo vs Mem0 68.5% [R]). Inference: plain files plus search is a strong baseline [I]. https://arxiv.org/abs/2504.19413 ; https://mem0.ai/blog/ai-agent-memory-benchmark
- Gemini personal context, Apple on-device context, Limitless/Rewind, Solid, MCP as user-model carrier, sleep-time compute: not verified [B only]. User reactions: only anecdotal press/forum evidence found; no survey of stale-memory rate.

## 6. Companions and risk
- Cheng et al., arXiv 2510.01395 [V]: 11 models affirm users 50% more than humans; 2 preregistered experiments N=1,604: sycophancy lowers willingness to repair conflict, raises conviction of being right, raised trust and wish to reuse. https://arxiv.org/abs/2510.01395
- MIT Media Lab/OpenAI RCT, arXiv 2503.17473 [R]: 981 people, 4 weeks, 9 conditions; no significant effect of conditions; heavier voluntary use correlated with more loneliness, dependence, problematic use, less socialisation (correlational). https://arxiv.org/abs/2503.17473
- Oxford preprint arXiv 2512.01991 [V]: RCTs N=3,534, relationship-seeking AI; enjoyment faded, attachment grew; no measurable psychosocial benefit after a month of heavy use. https://arxiv.org/abs/2512.01991
- Aalto CHI 2026 [R]: Reddit analysis ~2,000 users, distress language rose after starting AI companion; observational. https://www.aalto.fi/en/news/ai-companions-can-comfort-lonely-users-but-may-deepen-distress-over-time
- Protege effect, Chase et al. 2009 [R]: students try harder for a teachable agent than for themselves, esp. lower achievers; small lab studies; Biswas Betty's Brain with self-regulation mentor transferred to later learning [R]. https://purl.stanford.edu/zm369yx3532 ; https://link.springer.com/doi/10.1007/s10956-009-9180-4
- Social robots with children (Kory Westlund & Breazeal 2019: 17 children, 8 sessions over 2 months, rapport modulates learning; Ramachandran & Scassellati help-seeking gains) [R, small]. Cassell: not searched.

## 7. Externalised memory
- Google effect: 2018 replication project replicated in 62% of attempts at about half effect size; Google Stroop replication (PeerJ 2020) found no conclusive effect; "digital amnesia" coined by Kaspersky survey 2015 [R]. https://peerj.com/articles/10325 ; https://www.mcgill.ca/oss/article/critical-thinking-technology/digital-amnesia-has-been-exaggerated
- Matuschak 2024 [V]: keep in head what feeds taste/steering, communication vocabulary, purpose, conceptual repertoire, hands-on bootstrapping, agency; memorised details for well-defined subtasks lose value; bright lines = contingent tasks and meaning in doing. https://andymatuschak.org/worth-learning-agi
- MIT "Your Brain on ChatGPT" arXiv 2506.08872 [V abstract]: 54 people (18 in session 4); LLM group weakest EEG connectivity, lowest ownership, poor quoting of own work; small, not peer reviewed as far as I know [I]. https://arxiv.org/abs/2506.08872
- Evidence that knowledge in the head improves directing agents: no controlled study found. Related [R]: users with domain expertise judged AI answers better (ChatGPT use study); Wharton report: expert personas do not raise accuracy (arXiv 2512.05858). Treat as open [I].

## 8. Portable credentials: not searched this session; [B] nothing learner-owned has reached scale; LinkedIn skills are platform-owned.

## Gaps (searches exhausted): Duolingo HLR numbers, ALEKS, FSRS vs alternatives, Cassell, Heptabase, skill-tree research, Brier on self, Gemini/Apple/Limitless/Solid/MCP, Open Badges/LER, Microsoft critical-thinking survey.
