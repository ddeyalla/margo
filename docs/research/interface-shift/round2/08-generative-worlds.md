# Round 2, thread 8 (7.8): simulation, generated media, and the two books

- Standard: ASD-STE100
- Date: 2026-12-01
- Labels: V = I read it in the source. R = only in a secondary source (named). I = my argument.
- Status: complete draft. Sections A to J.

## A. The two books (read in the Margo library)

Both books are in the library. Murch: id 8ca902ef9c7e947108e519e474096ed83a8fda26 (2nd edition, epub). Raschka: id 77ac098bc45c377fb3ce38f5e0dde7388cc6c5ff (epub). Anchors are epub CFI strings from `get_book_text`. All quotes are shorter than 15 words.

### A1. Murch, "The Rule of Six" (chapter "The Rule of Six", blocks 107 to 119)

| Claim | Detail | Label | Anchor |
|---|---|---|---|
| The six criteria, in order | 1 emotion, 2 story, 3 rhythm, 4 eye-trace, 5 planarity, 6 three-dimensional (spatial) continuity | V | block 111, epubcfi(/6/4!/4/248/1:0) |
| The priority rule | Sacrifice from the bottom: "sacrifice your way up, item by item, from the bottom" | V | block 112, epubcfi(/6/4!/4/250/1:0) |
| The weights | Murch gives a value after each item. He says they are "slightly tongue-in-cheek". The text I read gives no numbers: the numbers are not in this edition's text. Murch says emotion is worth more than the other five together under most circumstances. | V (statement); the numeric weights (51, 23, 10, 5, 4, 7 in other sources) are NOT verified here | block 114, epubcfi(/6/4!/4/254/1:0) |
| Masking claim | Higher items tend to hide faults in lower items, "but not vice-versa" | V | block 115, epubcfi(/6/4!/4/256/1:0) |
| Binding claim | Emotion, story, rhythm are "extremely tightly connected"; the lower three are weaker | V | block 117, epubcfi(/6/4!/4/260/1:0) |
| Murch's own warning | He says the aim is a list of priorities and to satisfy all six when possible | V | block 118-119 |

Why this matters for the interface (I): the Rule of Six is a ranking of reasons. A trainer can ask the Learner to name which criterion a cut breaks, and can test the "masking" claim on real pairs of cuts (does a cut that breaks 5 or 6 but keeps 1 to 3 pass unnoticed?).

### A2. Murch, the blink (chapter "Don't Worry, It's Only a Movie", blocks 231 to 250; chapter "Dragnet")

| Claim | Detail | Label | Anchor |
|---|---|---|---|
| Origin | He noticed that Gene Hackman "would blink very close to the point where I had decided to cut" (The Conversation) | V | block 240, epubcfi(/6/6!/4/224/1:0) |
| Huston quote | Huston: look at a lamp, then back; "You blinked. Those are cuts." | V | block 243, epubcfi(/6/6!/4/230/1:0) |
| Claim 1: blink is not only for moisture | Blink rate follows emotion and thought, not the room | V (as Murch's claim) | block 246, epubcfi(/6/6!/4/236/1:0) |
| Claim 2: timing of the blink | The listener blinks "at the precise moment" they "get" the idea | V (as Murch's claim) | block 249, epubcfi(/6/6!/4/242/1:0) |
| Claim 3: link to the cut | The blink occurs where a cut could happen, "Not a frame earlier or later" | V (as Murch's claim) | block 250, epubcfi(/6/6!/4/244/2/1:0) |
| Softer claim in "Dragnet" | The cut point "should be a potential blink point"; he does not expect a blink at every cut | V | epubcfi(/6/6!/4/286/1:0) |
| Murch's own proposal | He says someone should film an audience in infrared and study when they blink | V | chapter "A Galaxy of Winking Dots", epubcfi(/6/6!/4/294/1:0) |

Note (V): Murch writes "I believe" and "my hunch". The book states these as observation and belief. It reports no measurement. Section D lists the later tests.

### A3. Raschka, where "predict, then run a real small model" fits

Book chapters (from the chapter list of `get_book_text`). Quote anchors are from `search_library` and `get_book_text`.

| Chapter | The prediction the Learner commits to | What the real run shows | Label | Anchor |
|---|---|---|---|---|
| 3.3.1 Simple self-attention (blocks 630-673) | "For the query token, which other tokens get the most weight?" Mark on the sentence. | Attention weights from dot products, the context vector | V (chapter exists, text shows "context vector" role) | epubcfi(/6/24!/4/2[book-content]/2[sbo-rt-content]/74[p43]/2/1:0) |
| 3.5.1 Causal mask (blocks 798-833) | "Which cells of the weight matrix become zero?" Draw the mask. | The book says: mask with 1s above the diagonal, replaced with -inf | V | epubcfi(/6/24!/4/2[book-content]/2[sbo-rt-content]/398[p224]/2/1:0) |
| 5.3.1 Temperature (blocks 1397-1423) | "If T goes from 1 to 5, what happens to the share of 'forward'?" Sketch the bars. | Book data: logits for "every effort moves you"; greedy picks "forward"; 1,000 samples gave forward 582, toward 343; "pizza" appears about 4% at T = 5 | V | blocks 1402, 1411, 1421; epubcfi(/6/28!/4/2[book-content]/2[sbo-rt-content]/362[p195]/2/1:0) and .../378[p203]/2/1:0 |
| 5.3.2 Top-k (blocks 1424-1442) | "With k = 3, which tokens survive? What is the sampling share of the third?" | The book masks all but the top k logits with -inf before softmax | V | epubcfi(/6/28!/4/2[book-content]/2[sbo-rt-content]/388[p209]/4/2/1:0) |
| 5.1.2 Loss (blocks 1231-1306) | "Will the loss of this untrained model be near 0 or near ln(vocab)?" Number guess. | The real cross-entropy of the model | I (chapter title only read) | chapter list |
| 5.2 Training (blocks 1351-1387) | "After one epoch, what will the model write for this prompt?" Write the text. | The real generation after each epoch | I (chapter title only read) | chapter list |
| 2.5 Byte pair encoding (blocks 447-470) | "How many tokens will this word become?" | The real tokenizer | I (chapter title only read) | chapter list |
| 6 / 7 Fine-tuning (blocks 1534-2089) | "After fine-tuning, which messages does the classifier flag?" | The real accuracy on held-out data | I (chapter titles only read) | chapter list |

Reader state (V, `list_library`): progress 0.0908, 11 highlights, 1 card set with 1 card due, 13 threads. Murch: no progress, no highlights.

Fit judgement (I): the book already runs code in each chapter. The Learner can run it. What the book never does is ask the Learner to commit to the outcome first. The text states each result straight after the code.

## B. Edit-training tools: does anything train editing judgement by comparing cuts, or by marking a cut point? (focus a)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| EditMentor (EditStock team) sells an interactive course with "150 challenges". The page says: decide which clips to delete, trim or rearrange; answer questions on performance, story, pacing; "instant creative feedback plus a score". Price $299 (offer) from $399. | 150 challenges, 13 lessons | adults, novice to professional | The page does not say how a score is made, or if the Learner compares two cuts. It does not say if the Learner commits before feedback. Not verified. | V (page text) | https://editmentor.com/pro-workshops/advanced-editing-workshop-with-stephen-mark-ace |
| ReelCraft (SoluLab case study) pins critique to timecodes and lines up versions side by side so moved cuts are visible. It is a client case study of a platform build, not a published learning study. | none | editing students | Marketing page. Learning effect not measured on the page. | V (page text) | https://www.solulab.com/case-study/elearning-platform-for-film-and-video-editing-education |
| Edit 3000: "interactive film editing lessons", cut types (match on action, jump cut, eyeline match) with film examples. I did not see a cut-marking task on the pages I read. | none | general | Home page only. Interaction not verified. | V (page); interaction unknown | https://edit3000.com/ |
| Monocurator worksheet: four shots, one shot moved (D first or last), same lengths. A one-variable contrast with the Learner's own editor. No scoring. | none | school and self-study | A worksheet. | V | https://monocurator.com/free-footage-for-editing-practice/ |
| Paired-cut exercises are common advice: "cut the same dialogue scene twice: one fast, one pause-led" (a course outline) and "Taste grows through contrast". | none | adults | Course outline only. | V (page) | https://abodid.com/premiere-pro-masterclass/ |
| Pairwise "which cut is better" data exists in research, not in a learner product. Huang et al. (Adobe/USC, ICCVW 2021) ran a web study: pick the better start or end clip of two 2-second clips. In the control set, the majority of 5 raters chose the clip at the editor's real boundary over a random negative clip: 90.00% (start), 76.66% (end), 81.66% (clip). 15 raters from Upwork, 3,000 pairs, 5 raters per page. This is a test of real cut against random cut. It does not test two expert cuts a few frames apart. | 3,000 pairs; 15 raters | video producers | The text of the paper says "76% for starting point and 90% for ending point" in one place and Table 2 says start 90.00 and end 76.66: the paper disagrees with itself. | V (table values) | https://openaccess.thecvf.com/content/ICCV2021W/CVEU/papers/Huang_Learning_Where_To_Cut_From_Edited_Videos_ICCVW_2021_paper.pdf , Table 2 |
| Pardo et al. (ICCV 2021, KAUST/Adobe) "Learning to Cut": human study with ten professional editors, pairs of cuts. A professional cut was chosen over a random cut 73.3% of the time, over the audio-visual baseline 72.5%, over the model 67.5% (pairs of one professional cut and one other source). None of this measures disagreement between experts, and none tests alternatives a few frames apart. 5 projects, >8 hours of raw footage from Editstock, 120 professional cuts. The authors chose editors not the public because the general population "is unable to perceive the fine-grained details of good cuts" (their citation [59]). | 10 editors; 120 cuts | professional editors | The "general population" claim is the authors' citation, not tested here. | V (Figure 5, section 4.3) | https://openaccess.thecvf.com/content/ICCV2021/papers/Pardo_Learning_To_Cut_by_Watching_Movies_ICCV_2021_paper.pdf |

Verdict on (a) (I, not proof of absence): in my searches (Parallel x2, Exa x1, WebSearch x0 so far) I found no product or paper where a Learner marks a cut point on raw footage and then sees the editor's real cut for the same footage, and no study that tests whether such practice improves editing judgement. I found two datasets of the right kind in the computer-vision papers (Editstock footage with professional cuts; pairwise cut ratings). The EditMentor challenges are the closest product. I could not read their design. Treat "nobody has done it" as "I did not find it".

## C. What the research says about how viewers perceive cuts

### C1. Edit blindness and Smith (focus d)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| First empirical test: viewers press to detect edits in feature films. 15.8% of valid edits were missed overall. Missed: between scene 9.4%, within scene 25.1%, match action 32.4%, gaze match 10.9%. | 117 valid cuts (26 / 34 / 15 / 42) | 7 people, Edinburgh community, mean age 28.7 | Very small sample. Abstract says "a quarter" within-scene and "a third" with onset of motion; the numbers I give are from the results text read through WebFetch. | V (abstract; the per-type numbers read via WebFetch of the page) | Smith and Henderson 2008, J. Eye Movement Research 2(2):11; https://www.mdpi.com/1995-8692/2/2/11 (numbers re-checked by curl of the page: 15.8, 25.1, 32.4, 9.4, 10.9, 1.2%, 11.6, n = 7, 117 cuts) |
| Blinks and cuts: P(blink at the exact edit) = 1.2%. Detected cuts coincided with a blink 1.09%, missed cuts 1.06%. Within-scene cuts with +/-100 ms window: 11.6% of missed cuts had a blink against 3.3% of detected (t(6) = -2.426, p = .051). | 1.2% | as above | Marginal. The authors say it needs replication. | V (via WebFetch of page) | same page |
| Abstract: most missed cuts seem due to inattentional blindness as viewers follow the narrative, not blink suppression | n/a | as above | | V | same page, abstract |
| Smith's attentional theory: continuity editing creates conditions in which the cut does not capture attention, existence constancy is assumed, expectations are met after the cut. A saccade when an object leaves the screen edge can hide the cut. | n/a | thesis experiments | Thesis abstract; individual sample sizes not read | V (abstract) | Smith 2006 thesis, https://eprints.bbk.ac.uk/id/eprint/18954/1/18954.pdf ; AToCC paper Projections 6(1) 2012 https://www.berghahnjournals.com/view/journals/projections/6/1/proj060102.xml |
| Smith's own reply restates: a third of match-action cuts missed; a quarter of within-scene cuts missed | 1/3, 1/4 | | Quote of the author's earlier work in a reply | R (UAL reply PDF) | https://ualresearchonline.arts.ac.uk/id/eprint/21186/2/eb3aa0e2-a63d-496e-9db5-2c2655da3bb3.pdf |

### C2. Tests of Murch's blink claim (focus d)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Nakano et al. 2009: blinks were highly synchronized between and within viewers of the same short video stories, "but were not explicitly tied to the scene breaks". They happened at low-attention moments: end of an action, absence of the main character, a long shot, a repeated scene. No synchrony for a background video or a story read aloud. | not read | Mr. Bean video stories without sound (R: from the WebSearch summary of the paper) | Abstract read. Sample size not read. Videos had no sound. | V (abstract) | Proc R Soc B 276:3635; https://royalsocietypublishing.org/rspb/article/276/1673/3635/72874/Synchronization-of-spontaneous-eyeblinks-while |
| The magic-trick study found synchronized blinks but "unrelated to the cuts in the stimulus video" | not read | not read | Different task (a magic video). Sample not verified. | R (PMC page excerpt) | https://pmc.ncbi.nlm.nih.gov/articles/PMC4824881 |
| Wiley/Cognitive Science (Magliano and Zacks 2011): "no significant differences" in blink and saccade patterns at editing boundaries versus within shots (citing Smith and Henderson 2008). | n/a | | secondary statement in an intro | V (the text of the intro, which is the paper's own words about earlier work) | https://onlinelibrary.wiley.com/doi/full/10.1111/j.1551-6709.2011.01202.x |
| Andreu-Sanchez et al. 2018 (Neuroscience): cuts decreased blink rate in the first second after them. 36 subjects, 112 cuts (33 Hollywood-style, 79 MTV-style). | mean SBR in the first 1 s after cuts 11.07 +/- 7.66 per min (comparison value not read) | 36 | Comparison number not read. | V (excerpt from the paper page) | https://www.sciencedirect.com/science/article/abs/pii/S0306452218306882 |
| Andreu-Sanchez 2017 Sci Rep: three versions of one story (one shot, classical, MTV style); the blink rate falls as average shot length falls. 40 participants (20 media professionals). Professionals blinked less. Stimulus only 198 s. | N = 40 | 20 professionals / 20 not | Short stimulus; the authors note it | V (abstract and discussion excerpt) | https://pmc.ncbi.nlm.nih.gov/articles/PMC5318946 |

Verdict (I, with V sources): Murch's strong claim ("a blink at the cut, not a frame earlier or later") is not supported. Smith and Henderson found a blink at 1.2% of edits. Nakano found shared blinks that are tied to attention, not to the cut. What survives is a weaker claim: viewers blink at implicit breaks in attention, and a good cut falls near such a break. This is a plus for the product: the Learner can test Murch's claim themselves on footage.

### C3. Cutting on shot length

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Cutting, DeLong, Nothelfer: in 150 Hollywood films from 1935 to 2005 (10 per year, every 5 years), shot lengths became more correlated with their neighbours and the power spectra approached 1/f. Correlation of the autoregressive index with release year r = .44 (95% CI .27 to .54). The authors suggest the 1/f pattern may help to harness attention to the narrative. | 150 films | Hollywood | Descriptive, not a test of viewer attention; the link to attention is the authors' suggestion | V (abstract of PDF and results) | https://jordandelong.com/pubs/2010/AttentionEvolution.pdf (Psych Science 2010; the JOV page was a separate paper on shot structure) |
| About 95% of editing boundaries are cuts | 95% | films | Cited from Cutting 1995/2005 in a secondary paper | R (Magliano and Zacks 2011 intro, PMC3208769) | https://pmc.ncbi.nlm.nih.gov/articles/PMC3208769/ |

## D. Can a 2026 model change one variable and keep the rest? (focus c)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Runway Aleph 2.0 (21 May 2026): in-context video editing; edit one frame and the model carries it; edits up to 30 s at 1080p; vendor says it "changes only what you ask" and preserves background and lighting; multi-shot clips. Vendor says most models "add new cuts" and change objects. | 30 s, 1080p | n/a | Vendor claim. No independent number in the text I read. | V (that the vendor says it) | https://runway.com/news/introducing-aleph-2-and-edit-studio ; https://help.runwayml.com/hc/en-us/articles/52150503729171-Aleph-2-0-Prompting-Guide |
| IVEBench (ICLR 2026) has a "video fidelity" dimension: whether the edited video keeps the unedited parts of the source. 600 videos, 600 prompts. Open models compared (Lucy-Edit-Dev, Omni-Video, ICVE, Ditto). | 600 videos | benchmark | Table values not read in context | V (Table 1, section 4.3 excerpts) | https://proceedings.iclr.cc/paper_files/paper/2026/file/ddfe6bae7b869e819f842753009b94ad-Paper-Conference.pdf |
| MoviEdit-Bench (arXiv 2611.02737, 2 Nov 2026): 64 generated multi-shot videos, 128 edit scenarios; dimensions include non-subject preservation, edit localization, cross-shot consistency. | 64 / 128 | benchmark | I read the benchmark description only | V (excerpt) | https://arxiv.org/html/2611.02737 |
| The papers' own framing: existing benchmarks are short single-shot clips; preservation is a metric to optimise, so it is not solved. | n/a | | | V (MoviEdit excerpt; VIVA CVPR 2026 states preservation of unedited regions is "a key metric") | https://openaccess.thecvf.com/content/CVPR2026/papers/Cong_VIVA_VLM-Guided_Instruction-Based_Video_Editing_with_Reward_Optimization_CVPR_2026_paper.pdf |

Key point (I): to change only the position of a cut by N frames you do not need a generative model. A cut is a timeline operation on real footage. A trim or a roll edit in any editor, or ffmpeg, does it with exact preservation of everything else. Generative models are needed only if the content must change (relight, change an actor's look, change the background) and these edits are what Aleph-class models are sold for. For a trainer of cut judgement the right tool is therefore real footage plus a deterministic timeline (V on the product claims; I on the inference).

## E. Predict-before-run tools for LLMs (focus b)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Human next-token prediction game (authors of arXiv 2212.11281; names not read): the player guesses the single most likely next token, then the true token is shown. Humans' mean top-1 accuracy was 29%; GPT-3 56%; even GPT-Neo-125M beat all players. Seven players who guessed >500 tokens (about 5 hours) stayed at 0.26 to 0.32: no clear gain with practice. Total 18,530 guesses. | 29% vs 56% | web volunteers | Self-selected sample. Not a test of learning. | V (results section) | arXiv 2212.11281, https://arxiv.org/html/2212.11281v2 |
| `next_token` (UBC, a classroom game by a university author, 2026-03): the player guesses the next word, then sees a probability distribution, entropy, perplexity, a temperature slider. The README says the distributions are "pre-baked" and are "researched approximations", not from a live model. 3 commits, 0 stars. | n/a | classroom use | Not a real model run. No outcome data. | V (README) | https://github.com/ehsanx/next_token |
| `logits_game` shows top tokens and a path map from a real HF model (default google/gemma-3-1b-pt). It scores the main path. It does not ask for a prediction first. | n/a | | 2 commits | V (README) | https://github.com/adrian-ehrenhofer/logits_game |
| "Learning How LLMs Work Through Games" (Chen et al., arXiv 2603.28374, 2026): "Learn Like an LLM" (guess shape sequences from a hidden set) and "Tag-Team Text Generation". The player predicts and gets feedback, then a debrief. The paper describes design; the part I read gives no learning effect. | n/a | public | Design paper | V (excerpt) | https://arxiv.org/html/2603.28374 |
| Transformer Explainer (Georgia Tech): live GPT-2 small (124 M parameters) in the browser; own text, temperature slider, top-k and top-p, attention hover. The CHI 2026 version includes a user study; participants asked for deeper attention insight. The tool has no step where the Learner commits first (from the feature list). | 124 M parameters | non-experts | I did not read the study's sample or scores. | V (feature list, GitHub README); study numbers not verified | https://poloclub.github.io/transformer-explainer/ ; https://github.com/poloclub/transformer-explainer ; https://arxiv.org/html/2408.04619v2 |
| AnimatedLLM (Charles University, TeachNLP 2026): pre-computed traces of real open LLMs (Olmo 3, Aya Expanse, Llama 3.2, Qwen 3, GPT-2) on curated prompts, step by step. Feedback "generally positive" at outreach events. | n/a | high-school visitors | Pre-computed, so the Learner cannot run an own input. No outcome data. | V (abstract) | https://aclanthology.org/2026.teachingnlp-1.1.pdf ; https://arxiv.org/html/2601.04213v2 |
| TransforLearn (Warwick, IEEE VIS): interactive tutorial. Tutorial group scored higher on most items and was faster (p < 0.005 for several items). | group sizes not read | | I read only the summary | V (abstract and 7.2.1 excerpt); sizes not verified | https://wrap.warwick.ac.uk/id/eprint/180739/1/WRAP-TransforLearn-interactive-visual-tutorial-transformer-model-23.pdf |
| Neuronpedia + Anthropic circuit tracer: attribution graphs for your own prompt on open models (Gemma 2 2B, Llama 3.2 1B); you can set feature values and see the output change. Open sourced 29 May 2025. | n/a | researchers | Hard for novices: the ELIA study says users were "overwhelmed" by the main circuit graph | V (Anthropic page; ELIA paper) | https://www.anthropic.com/research/open-source-circuit-tracing ; https://aclanthology.org/2026.eacl-demo.9.pdf |
| ELIA (TU Berlin, EACL 2026 demo): 18 undergraduate CS students, within-subjects, 3 questions per page; average correctness Experts 1.00, Intermediates 0.98, Novices 0.95. | 18 | novice and intermediate | No control group; ceiling effect; no delay | V | https://arxiv.org/html/2602.18262v1 |
| Predict-Observe-Explain: the student commits to a prediction and a reason, observes, then compares. Liew and Treagust 1998 found it surfaces ideas contrary to science even in top students. Cautions: students see what the prediction primed them to see; ask open questions, not menus. | n/a | school science | Source is a secondary page (AIPLA, Univ. Copenhagen) restating a 1998 conference paper | R | https://aipla.ku.dk/project/tutors/poe |

Verdict on (b) (I): I found predict-then-reveal games for next-token guessing (Shlegeris et al. with a real model; two small 2026 classroom games). I found no tool that locks a Learner's prediction about attention, the mask, temperature or loss and then runs a real small model on the Learner's input. I found no outcome data for any of them.

### C4. More on cut perception, with one-variable manipulations of real footage (focus a, c, d)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Swenberg and Eriksson 2018: two versions of the same documentary sequence. One was finished by a film editor to continuity. In the other, some frames were altered toward discontinuity. Gaze hits in the editor's areas of interest did not differ. Saccade frequency and relative pupil size rose after the edits in the altered version. | 33 students | Swedish students, eye tracked | One sequence; abstract only | V (abstract) | Swenberg and Eriksson, SAGE 2018 (journal name not read); https://journals.sagepub.com/doi/10.1177/0276237417744590 |
| "Match-Action: The Role of Motion and Audio in Creating Global Change Blindness in Film" (Media Psychology vol 20 no 2; authors not read on the page I saw): the authors removed motion before or after the cut in real Hollywood clips, with or without sound. Removing post-cut motion cut detection time and the chance of missing the cut. Removing pre-cut motion had no effect. Edit blindness "mostly disappeared" without audio. | not read | adults | Abstract only. Sample not read. | V (abstract) | https://www.tandfonline.com/doi/full/10.1080/15213269.2016.1160789 |
| Levin et al. (as cited in a 2023 Phil Trans B paper): judgement of continuity was not affected by 400 ms overlaps or ellipses between shots unless viewers were told to scrutinise the edits | 400 ms | not read | Second-hand | R (Phil Trans B 2023 review) | https://royalsocietypublishing.org/rstb/article/379/1895/20220426/42716/Perceptual-oddities-assessing-the-relationship |
| Media professionals (20) blinked less than non-professionals (20) for each edit style; mean blink rates: 13.776 /min one-shot, 13.427 Hollywood (ASL 5.9 s), 12.421 MTV (ASL 2.4 s) | N = 40 | 6+ years media experience | Short stimulus (198 s); small differences | V | Andreu-Sanchez et al., Sci Rep 2017; https://www.nature.com/articles/srep43267 |
| Pardo et al. cite that the general population cannot see fine detail of good cuts | n/a | | Their citation [59]; not tested by me | R | Pardo et al. ICCV 2021, section 4.3 |
| Murch's book itself says the weighting values are "slightly tongue-in-cheek". The percentages are not in the epub text I searched. | n/a | | Searches for "51%" and for the five numbers found no hit. The values are probably in a figure or table that the text layer does not include (I). | V (search result) | A1 |

Reading (I): the field has cleaner tests of what hides a cut than of what makes a cut good. The Learner can re-run small versions of three of these on their own eyes: detect-the-cut with and without sound, motion removed before or after, frame-altered versus editor's version. Each is one variable on real footage. None needs a generative model.

## F. Generated interactives and the correctness problem

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Google "Learning Interactives" (Kovshov et al., 16 Sep 2026): with one prompt, a generated simulation that meets the pedagogical requirements succeeds "only 3.5% of the time". After 10 generate-and-critique rounds, 69.3% pass all critiques. The critiques use code and the rendered Chrome screenshot. | 3.5% to 69.3% | generated simulations | Pass-all-critiques is the authors' automatic test, not a student test | V | Section 2, "Gen-UI"; https://services.google.com/fh/files/misc/learning_interactives.pdf |
| Teacher study: 12 US STEM teachers, 3 requests each, 36 requests. K = 5 simulations per request, internal raters chose the best. 3 of 36 were judged too poor to show. Usability rated 7 or above by all teachers, average above 8.1. | 12 / 36 / 3 | teachers | Best-of-5 with internal raters; no students | V | Section 3.1 |
| Rated set: 40 requests, K = 5 each, two teacher raters; overall acceptance 86%. Biology weaker (memorisation topics become "textbook sequence"); physics and chemistry best. | 86% | teachers | No student outcome. The authors announce a pilot. | V | Section 3.2 |
| The authors state that unconstrained use of generative AI can cause cognitive offloading and aim to "preserve the cognitive friction" | n/a | | | V | Section 1 |
| InteractScience benchmark (open-compass): 30 LLMs generate interactive scientific demos; the best "program functionality overall" score in the README table is 41.47% (Claude-Sonnet-4-20250514), best "perfect" 16.08% (GPT-5). The models tested are mid-2025 models. | 41.47%, 16.08% | benchmark | Old models by Dec 2026; the number is a floor for today, not a current value | V (README table) | https://github.com/open-compass/InteractScience |
| Gemini generative UI (18 Nov 2025) and other products: not re-read this round | n/a | | | not verified | see round 1 |

Reading (I): a generated simulation is wrong or broken often enough that a Learner who is being tested on it needs a fixed, checked instrument. For Margo this means: generate the explanation, but run the Learner's prediction on a hand-built or verified engine (Raschka's own code; a timeline in real footage).

## G. Explorables, guidance, and why they did not scale

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Lazonder and Harmsen 2016 meta-analysis (72 studies): guidance helps inquiry learning. Effect on learning activities d = 0.66 (95% CI 0.44 to 0.88), performance success d = 0.71 (0.52 to 0.90), learning outcomes d = 0.50 (0.37 to 0.62). Type of guidance did not moderate learning outcomes. | d = 0.50 learning outcomes | school and college | Pooled over very mixed studies | V | Abstract; https://doi.org/10.3102/0034654315627366 |
| Alfieri et al. 2011, as cited inside that paper: inquiry with minimal or no guidance is less effective than explicit instruction (d = -0.38). With adequate guidance it beats expository teaching (d = 0.30). | -0.38; 0.30 | | Quoted from a later paper | R (Lazonder and Harmsen 2016, p. 684) | https://pure.rug.nl/ws/portalfiles/portal/81069469/Meta_analysis_of_inquiry_based_learning_Effects_of_guidance.pdf |
| d'Angelo et al. 2014 (cited there): simulation over non-simulation d = 0.62; supported simulation d = 0.49 learning and d = 0.41 inquiry skills; guidance not effective for simulation in maths | as listed | | Quoted from the same paper | R | same PDF |
| de Jong et al. 2023 (ERR 39): "pure discovery" is not supported; Lazonder and Harmsen found all six guidance types equally effective, and only one of the six was direct instruction | n/a | | | V (the review text) | https://www.escholarship.org/content/qt6f0364t4/qt6f0364t4.pdf |
| PhET: simulations replaced real equipment in 1/3 of sections of a college circuits lab. The PhET team's summaries say conceptual learning is better or the same, and that sims are less suited to lab skills and troubleshooting. Evidence comes mostly from the PhET team. | not read | college | No independent replication found in the results | R (PhET and search summary) | https://phet.colorado.edu/publications/PhET_Simulations_That_Enhance_Learning.pdf |
| Distill paused 2 July 2021. Reasons: volunteer burnout, journal overhead; some editors spent more than 50 hours on one submission | 50 h | | | V (page text read) | https://distill.pub/2021/distill-hiatus/ |

Reading (I): the hand-made explorable did not scale because each took tens of hours of expert craft. That cost is the one thing LLMs change. The evidence says the guidance is the active ingredient, not the animation.

## H. Simulation that transfers, games, AI patients

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Seymour 2002: 16 surgical residents, 8 per arm; VR trained to expert criterion vs control; real cholecystectomy; gallbladder dissection 29% faster; non-VR 9 times more likely to fail to progress (P < .007), 5 times more likely to injure or burn (P < .04); mean errors 1.19 vs 7.38 per case (P < .008). | n = 16 | surgical residents | Tiny sample; the criterion was set by experts | V (abstract) | Ann Surg 236(4):458-63; PMID 12368674; via Europe PMC |
| Dawe et al. 2014: 27 RCTs and 7 non-randomised studies; those who reached proficiency in simulation did better with patients; "structured programme" with set proficiency levels | 27 RCTs | surgical trainees | | V (abstract) | https://bjssjournals.onlinelibrary.wiley.com/doi/10.1002/bjs.9482 |
| Cook et al. 2012, simulation design features, pooled skill effects: range of difficulty 0.68 (20 studies), repetitive practice 0.68, distributed practice 0.66 (6), interactivity 0.65 (89), multiple learning strategies 0.62 (70), individualized learning 0.52 (59), mastery 0.45 (3, p = .57), feedback 0.44 (80), longer time 0.34, clinical variation 0.20 (16, p = .24), group training -0.22 (8, p = .09) | as listed | health professions | Between-study comparisons; effect sizes for simulation vs simulation are small by design | V (abstract) | https://www.tandfonline.com/doi/full/10.3109/0142159X.2012.714886 |
| Hatala et al. 2014: feedback in simulation procedural training, pooled effect 0.74 (95% CI 0.38 to 1.09); terminal feedback better than concurrent for novices' retention; long-term data lacking | 0.74 | | | V (abstract) | https://link.springer.com/article/10.1007/s10459-013-9462-8 |
| Decay: skills show minimal decay after 2 weeks, more after more than 90 days; many studies had fewer than 10 participants | n/a | surgical | | V (abstract) | https://www.sciencedirect.com/science/article/pii/S1479666X2030113X |
| Korteling et al. 2017: entertainment flight games (no instructional support). Falcon 4.0 gamers did better than a control group on a high-fidelity F-16 simulator; near and far transfer. Quasi-experimental, pre-existing groups. | n = 37 | gamers | Self-selection | V (abstract) | https://journals.sagepub.com/doi/10.1177/1046878116671057 |
| Clark, Tanner-Smith, Killingsworth 2016: games vs non-game g = 0.33 (95% CI 0.19 to 0.48, k = 57, n = 209); augmented game designs vs standard games g = 0.34 (0.17 to 0.51, k = 20, n = 40). "the key role of design beyond medium". | 0.33; 0.34 | K-16 | Studies 2000 to 2012 | V (abstract via Europe PMC) | Rev Educ Res 86(1):79-122; https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544 |
| AI patient RCT, abstract at ARVO 2025: 84 students; LLM digital-twin patient with voice vs training with real patients; history-taking score +10.50 points (95% CI 4.66 to 16.33, p < 0.001) for the LLM group | 84 | medical students | Conference abstract; test is the history-taking assessment | V (abstract) | https://iovs.arvojournals.org/article.aspx?articleid=2804486 |
| Tyrrell et al. 2025: AI voice virtual patient vs actors, crossover; 396 students, 378 (95%) completed at least one survey; outcome is self-rated communication skill | 378 | UK medical students | Self-rated, one session | V (abstract) | https://pmc.ncbi.nlm.nih.gov/articles/PMC12634008/ |

What makes simulation transfer (I, built on the rows above): practice to a criterion set by experts, graded difficulty, feedback, repetition, spread over days, and a test on the real task. Graphic realism is not on the list. Seymour tested performance on the real operation; the learning-interactives paper tested no student.

## I. World and video models in late 2026

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Genie 3 (5 Aug 2025): navigable in real time at 24 fps, 720p, consistent "for a few minutes", visual memory about 1 minute; promptable world events (weather, objects) | 24 fps; 720p | n/a | Research model | V | https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/ |
| Project Genie (29 Jan 2026): prototype for US Google AI Ultra subscribers 18+, generations capped at 60 s; may not follow real-world physics; promptable events not yet in it | 60 s | | | V | https://blog.google/innovation-and-ai/models-and-research/google-deepmind/project-genie/ |
| Genie 4 (18 Nov 2026): mid-session text prompts edit the world; native audio; Ultra subscribers, Pro waitlist; team still works on camera latency, complex physics, audio precision, long-term scene permanence. No education content. | n/a | | Per-generation length not stated for Genie 4 | V | https://blog.google/innovation-and-ai/models-and-research/google-deepmind/genie-4-now-available-project-genie/ |
| An i-scoop page says Genie 4 came on 27 Oct 2026 with 2-minute consistency | n/a | | Disagrees with the official post date; ignore | not verified | https://www.i-scoop.eu/genie-4-world-model/ |
| Runway Aleph 2.0, 21 May 2026, see D | | | | V | D |

Reading (I): no world model I found offers a hand-on-a-variable teaching instrument. They give a plausible world, not a checked one. For physics-like mechanisms a generated world is the wrong tool.

## J. NLE tools and practice footage in 2026

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| DaVinci Resolve 21 (released June 2026): new AI tools reported as IntelliSearch, Speech Generator, CineFocus, Face tools, Slate ID and others; Studio $295 and the AI suite is Studio only; 21.1 (8 Sep 2026) added "AI assistant integration"; the article gives no detail on what it does | n/a | | Details not read | R (WebSearch summary; nofilmschool page says no details) | https://nofilmschool.com/davinci-resolve-update-21-1 ; https://petapixel.com/2026/06/03/davinci-resolve-21-officially-released-with-new-photo-editing-ai-tools/ |
| Adobe Max, 10 Nov 2026 (Creative Bloq): "a Creative Agent, generative gap-fill" for Premiere; tasks not read | n/a | | Article text cut off | R | https://www.creativebloq.com/news/adobe-premiere-pro-is-getting-an-ai-agent-to-do-the-boring-editing-jobs |
| Apple (30 Jun 2026): Final Cut Pro gets Generate Captions and Auto Mask | n/a | | | R (WebSearch summary of MacRumors) | https://www.macrumors.com/2026/06/30/apple-creator-studio-gets-new-ai-features/ |
| I found no feature in Resolve, Premiere or Final Cut that scores a cut or asks the user to predict a cut | n/a | | Absence from search results, not from the products | I | |
| Practice footage: Editstock (paid; used in the Pardo study: 8+ hours of raw footage in 5 projects, licensed). The licence terms for the Learner's use are not read. | 8 h | | | V (Pardo) | Pardo et al. 4.3 |

## Interaction ideas (each starts with a commitment by the Learner)

### Film editing (Murch), 8 ideas

1. **Mark the cut.** The Learner taps the frame where shot A should end, on raw footage with a known editor's cut. Then the system overlays the editor's frame and the distance in frames. Over many pairs, the app shows the Learner's bias (early or late). Show the editor's cut as "one expert's choice". No study I read measures how far two experts differ on the same cut, so the app should collect that spread (show the Learner a band, not a point, once data exists). Huang et al. Table 2 shows only that raters prefer a real boundary over a random one.
2. **Pick the better cut, with a staircase.** The Learner chooses cut A or cut B (same footage, the out-point moved by N frames by a timeline, not a generative model) and states a confidence. N starts large and shrinks after correct picks. Then the editor's choice appears with the Rule of Six item that differs. Reason (I): detection of a few altered frames is not shown for lay viewers; Swenberg and Eriksson found that frame changes moved saccades and pupil size without moving gaze hits.
3. **Predict the viewer.** The Learner bets how many of 10 cuts a viewer (themselves) will miss. Then they do a real cut-detection run, with sound and without. Compare bet and result. Anchor: 15.8% of cuts missed overall in a 7-person study (Smith and Henderson), audio mattered a lot in a later study.
4. **Name the broken criterion.** The Learner picks which of the six criteria this cut breaks, or "none". Then the app shows the Murch passage with anchor. This tests his masking claim: do lower-order breaks go unnoticed when emotion and story hold?
5. **Next shot.** The Learner picks which of 4 available takes follows this shot, before seeing the editor's choice. This is next-token prediction for film. Reveal, then ask why.
6. **Test the blink.** The Learner predicts whether their own blinks will fall on cuts, then watches a clip with the webcam on. Show the result against the 1.2% base rate in Smith and Henderson. One Learner is one data point, so label it as a demo, not a test of the claim.
7. **Hold or cut.** On a reaction shot, the Learner sets the hold length and says what the viewer should feel. Three versions play blind (theirs, the editor's, one shifted), and the Learner picks which one reads as the intended feeling. Compare intent and pick.
8. **Move one shot.** The Learner orders four shots and writes what a viewer will think first. Two days later (D2) they watch both orders blind. Based on the one-variable worksheet at monocurator.com.

### LLM internals (Raschka), 8 ideas

1. **Draw the attention row.** The Learner draws weights over the tokens for one query word. Then the real small model's weights overlay the drawing (book section 3.3.1).
2. **Fill the mask.** The Learner fills a 5-by-5 grid with the cells that survive causal masking. Then the book's code runs and the real matrix appears (section 3.5.1).
3. **Sketch the temperature.** The Learner draws the bars for T = 0.1, 1 and 5 for the book's nine logits. Then the real softmax runs. They also guess how often "pizza" appears at T = 5; the book says about 4% (section 5.3.1).
4. **Name the top three.** The Learner types the three most likely next tokens with rough probabilities for a prompt. The local model runs. Score by rank. Baseline: human top-1 accuracy was 29% against 56% for GPT-3 in a large web game.
5. **Guess the loss.** Before training, the Learner enters the loss they expect at step 0 and after one epoch. The tiny model trains on the Mac and the curve overlays the guess (section 5.1.2 and 5.2).
6. **Predict the ablation.** The Learner writes what happens if one head, the positional encoding, or the mask is removed. The Learner then changes the line of code, and the real output shows.
7. **Count the tokens.** The Learner guesses how many BPE tokens five words become. The real tokenizer runs (section 2.5).
8. **Bet on a failure.** The Learner picks a prompt where they claim the model will fail, and says why. The model runs 20 samples at a chosen temperature. The app shows the failure rate and where the claim was right or wrong.

## Hypothesis check (section 4 of the brief)

Supports:
- Interactivity (0.65) and feedback (0.44) are among the strongest design features in simulation education (Cook 2012, V). Guidance matters more than the simulation (Lazonder and Harmsen, d = 0.50 for outcomes, V).
- Predict-observe-explain has a long history as a diagnostic (R, via AIPLA summary of Liew and Treagust 1998).
- Seymour 2002 (V) shows practice to a criterion on a simulator transfers to the real task, with n = 16.
- The two verified "predict then reveal" games for LLMs (arXiv 2212.11281; two 2026 classroom games) show that people like to guess. (I)

Against or complicating:
- No outcome data for any predict-first LLM game or any cut-comparison trainer that I found. The core claim is untested.
- Generated media is not reliable enough to be the consequence engine: 3.5% single-pass success (V), best 41.47% on InteractScience with 2025 models (V). Use real code and real timelines.
- Practice on prediction may not improve prediction: players with 500+ guesses (about 5 hours) stayed at 26 to 32% (V). A Learner can feel stuck. Pair prediction with an explanation step.
- Fine cut discrimination is unmeasured. Huang and Pardo compare a real cut with a random cut; they do not compare two expert cuts a few frames apart (V, reading of their tables). Pardo cites that lay viewers cannot see fine cut detail (R). So a pick-the-better-cut task at small offsets may sit under a novice's threshold. Murch's blink claim is not supported by the 1.2% base rate (V). The system should say when a book claim fails.
- Unguided exploration does not work (Alfieri d = -0.38, R).
- Game effects are modest: g = 0.33 (V).

New ideas outside the hypothesis (I):
- The Learner as the experimental subject: run small edit-blindness and blink tests on the Learner's own eyes and bring Murch's claims to the test.
- A one-variable timeline as the consequence engine for film: move a cut by N frames on real footage, with exact preservation. No generative model.
- Murch's masking claim as a test for the Learner's own cuts.
- A staircase for cut discrimination: start with large frame offsets, shrink them as the Learner succeeds. This measures the Learner's own threshold, which no study I read has measured, and it matches Cook 2012: range of difficulty has the largest pooled effect (0.68, V).
- Two-baseline scoring: against the editor and against base rates (1.2% blinks, 29% human next-token accuracy).

## Round 1 claims corrected or confirmed (notes/08-generative-worlds.md)

| Round 1 claim | Result | Source |
|---|---|---|
| Google learning interactives: 3.5% to 69.3%; 12 teachers, 36 requests, 3/36 rejected; usability 7 or above, mean above 8.1; 40 requests, 86% | Confirmed (V, read the PDF text) | Section 2, 3.1, 3.2 of the PDF |
| Genie 4 blog 18 Nov 2026: "up to 3 min per generation" | Wrong as a Genie 4 claim. The exact sentence in the post sits under "Today's Genie 3 updates include": "Explore for up to 3 minutes per generation (up from 60 seconds)". Genie 4 length is not stated. Long-term scene permanence is a stated open problem (V, page source read by curl). | https://blog.google/innovation-and-ai/models-and-research/google-deepmind/genie-4-now-available-project-genie/ |
| Genie 3: 720p, 24 fps, few minutes, 1 minute memory | Confirmed (V) | deepmind.google blog |
| Project Genie 29 Jan 2026, 60 s | Confirmed (V, Google blog) | blog.google |
| Runway Aleph 2.0 21 May 2026, 30 s 1080p | Confirmed (V) | runway.com news |
| Seymour 2002: 16 residents, 8 per arm, blinded, interrater above 0.80 | Confirmed (V). Added: 29% faster, errors 1.19 vs 7.38. | abstract |
| "Murch Rule of Six: from memory only" | Now verified in the book text, with anchors (A1). The percentage weights are not in the text version. | library |
| Nakano 2010: blinks synchronise "at scene breaks" | Wrong. Nakano et al. 2009 (Proc R Soc B 276) found synchrony not tied to scene breaks; it clusters at low-attention moments. Year is 2009. | abstract |
| Lazonder and Harmsen: "moderate guidance beats low guidance; advantage clearest on transfer" | Partly confirmed. The abstract reports guidance helps (d = 0.50 learning outcomes) and that the type of guidance did not moderate outcomes. The "clearest on transfer" part is not in the abstract I read: not verified. | abstract |
| "d = 0.49 learning, d = 0.41 inquiry skills (source unknown)" | Source found: d'Angelo et al. 2014, cited inside Lazonder and Harmsen 2016 (R). | RUG PDF |
| Transformer Explainer ">490,000 users" | Not verified this round. | |
| bbycroft "86k params per commenter" | Not verified. The repo page names a tiny minGPT model that sorts letters A, B, C and does not give a parameter count. | github.com/bbycroft/llm-viz |
| Clark et al. 2016: games beat non-game instruction | Confirmed with numbers: g = 0.33 (k = 57). | Europe PMC abstract |
| Sora app shutdown 24 Mar 2026 | Not checked this round (not relevant here). | |
| Distill hiatus 2 Jul 2021; 20 to 80 h per article | Both confirmed (V). The 2021 hiatus post says some editors spent more than 50 hours on one submission. The 2018 editorial update says mentorship "can take as much as 20-80 hours per article". | https://distill.pub/2021/distill-hiatus/ , https://distill.pub/2018/editorial-update/ |
| Round 1 said "no app trains editing judgement by comparison" | Still holds in my search, with caveats: EditMentor (150 challenges, score) exists and I could not read its design. | B |

Count of table rows by label (script count of the label cell): V 72, R 12, I 5, not verified 2. Many V rows hold several numbers.

## Tool log

- Exa: search "Nakano blink..." returned HTTP 429 (Exa free MCP rate limit), 2026-12-01 early in the session. Exa search for Seymour returned HTTP 429 again later. Both times I changed to Parallel and WebSearch. Exa worked again for 3 later searches. Exa calls: 10 (2 failed).
- Parallel: web_fetch of the Google learning interactives PDF failed with the free-tier rate limit. I changed to curl plus pdftotext (worked). Parallel web_search calls: 8, no failures; web_fetch: 3 calls, 1 failed.
- WebSearch: 7 calls, no failures. WebFetch: 9 calls; a PubMed page returned a cookie page and a PMC page returned a reCAPTCHA check. I did not bypass the check. I used the Europe PMC REST API for the Seymour and Clark abstracts instead.
- margo (read only): list_library 1, search_library 11, get_book_text 6. curl: 7 calls (one PMC page blocked by reCAPTCHA, not bypassed). No write tool used.

## Still open

- EditMentor: how a challenge works (does the Learner commit before the score? does it compare cuts?). Needs the product itself.
- Transformer Explainer CHI 2026 user study: sample and scores not read.
- Whether any 2026 world or video model can change one variable of a shot with measured exact preservation: only vendor claims and benchmark descriptions read; benchmark table values not read.
- Murch's percentage weights: not in the epub text.
- Premiere and Final Cut AI features: only news summaries.
- Hays 1992 flight transfer ratio: not read this round.
- Licence terms of practice footage (Editstock and others).
- No outcome study of predict-first practice for LLM internals or for editing judgement: none found; this is the white space.
