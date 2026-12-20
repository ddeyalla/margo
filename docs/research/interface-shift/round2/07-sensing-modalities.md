# Thread 7.7: Sensing the Learner and new modalities (round 2)

- Date: 2026-12-01. Labels: V = read in source, R = reported by a secondary source, I = inferred.
- Status: work in progress. Sections are saved after each topic.

## 1. Gaze: "From Gaze to Guidance" (arXiv 2604.08062), read in full

Source: https://arxiv.org/abs/2604.08062 (PDF read with pdftotext). Danry, Hernandez, Wilson, Maes, Amores (Microsoft Research, MIT Media Lab). Shown as a UIST 2026 submission in the PDF header (V). Not peer-reviewed at the time of reading (I).

| Claim | Number | Population | Limit | Label | Place |
|---|---|---|---|---|---|
| Sensor was Meta Aria glasses (2 inward eye cameras + forward camera), not a webcam | n/a | 36 analysed adults (41 recruited, 5 excluded) | Glasses, not a laptop webcam. Gaze is computed on-device with an open Aria model | V | Sec 3.2, 4.1 |
| Design: within-subjects, 2 conditions (gaze-aware assistant vs text-only assistant that also infers likely trouble from text), counterbalanced, 1 passage per condition, spoken talk with the assistant | n/a | Wikipedia passages (Inflation, Plate Tectonics) | Passage order fixed. Short texts | V | Sec 4.2-4.4 |
| Recall (3 literal facts per passage), control vs gaze-aware | 88.9% vs 96.3%; paired diff +7.4 pp, 95% CI [1.3, 13.5]; p = 0.0187; dz = 0.41 | n = 36 | Ceiling effect (authors say so). Test was right after the session (no delay mentioned). Not transfer | V | Sec 6.1 |
| Definition probe | 77.8% vs 83.3%; +5.6 pp, CI [-10.5, 21.6]; p = 0.4873; dz = 0.12 | n = 36 | Not significant | V | Sec 6.1 |
| Concept inventory (transfer-type items) | 49.1% vs 51.9%; +2.8 pp, CI [-10.3, 15.8]; p = 0.6679; dz = 0.07 | n = 36 | Not significant. So no transfer gain | V | Sec 6.1 |
| Self-rated understanding did not differ between conditions | n/a | n = 36 | Objective recall gain was not matched by felt learning | V | Sec 6.1 |
| Perceived accuracy of the analysis | 4.31 vs 5.50 (1-7 scale); diff 1.19, CI [0.60, 1.79]; p = 0.00027 | n = 36 | Self-report | V | Sec 6.2 |
| 23 of 36 preferred the gaze-based analysis | 63.9% | n = 36 | Preference only | V | Sec 6.2 |
| User spoke fewer words with the gaze-aware assistant | 83.25 vs 57.28 words; Wilcoxon p = 0.0469; dz = -0.29 | n = 36 | Exploratory | V | Sec 6.3 |
| Gaze misread rereading, skimming, cross-checking as confusion; authors call gaze "a probabilistic behavioral cue" | n/a | 5 named participants (P4, P7, P12, P14, P18) | Qualitative | V | Sec 8.0.4, 9 |
| Real-time interruption failed in pilots: assistant spoke at bad moments "even when the underlying inference was correct" | n/a | Pilot sessions (size not given) | Reason the study used retrospective help after reading | V | Sec 9.1 |
| Authors: benefit is targeting, not better explanation; deeper gain needs retrieval prompts, self-explanation | n/a | n/a | Authors' reading | V | Sec 9 |
| Latency: gaze to assistant output 4.1 s average; speech round trip under 2 s | n/a | n/a | Cloud realtime API (gpt-4o-realtime-preview) | V | Sec 3.3 |

Reading for Margo (I): this paper supports "gaze helps pick where to ask", not "gaze helps learning by itself". The one significant gain is on literal recall with a ceiling. There is no transfer gain and no delayed test. It does not need a webcam to be tested by Margo because the study used glasses.

## 2. Lowest-cost commitment: voice vs typing vs handwriting (focus a, b)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Production effect, between-subjects, recognition (2013 meta) | g = 0.37, CI [0.16, 0.57]; 8 studies, 12 effects | Mostly students, word lists | Recognition only; no recall studies in that set | V | Abstract/Results. https://neurofog.ca/static/media/publications/2013_Fawcett_ActaPsychologica.pdf.pdf |
| Updated meta: between-subject production improves recognition; no effect on overall recall; recall effect only at late serial positions; fewer intrusions | recognition hits +4.3% CI [2.7, 5.9]; 39 recognition + 22 recall effects, 26 articles | Word lists | Lab word lists, not concepts | V | Abstract + Results. https://www.apa.org/pubs/journals/features/cep-cep0000302.pdf |
| Reading aloud beats silent reading; singing adds a small extra | sing vs silent 0.57 (HDI 0.48-0.66); aloud vs silent 0.43 (HDI 0.31-0.55); sing minus aloud 0.14 (HDI 0.01-0.27). Scale of these numbers not stated in the excerpt: not verified | Word lists, 4 experiments + meta | Singing gain only with same-colour test | V (existence), scale not verified | Models section. https://econtent.hogrefe.com/doi/full/10.1027/1618-3169/a000614 |
| Typing vs speaking an answer on a retrieval test: no difference in amount recalled or in the later testing effect; covert retrieval gave about the same benefit as overt | no effect-size in abstract | 3 experiments, paired associates, 2-day delay | Word pairs, not concepts. Says covert retrieval is enough | V | Abstract, Discussion. https://pubmed.ncbi.nlm.nih.gov/22898928 |
| Typing vs ASR speech for vocabulary retrieval practice: similar recall; response-time scheduling helps both | n = 50 | Adults | Vocabulary | V | Abstract. https://www.sciencedirect.com/science/article/pii/S0885230823000979 |
| Same group: speech helps dyslexic learners; "in typical learners, speech may actually impair learning"; ASR word accuracy cited as over 95% | n/a in excerpt | Dyslexic + typical adults | CogSci proceedings; details not read in full | V (quote of authors' claim) | Discussion. https://escholarship.org/content/qt57w2x9vr/qt57w2x9vr.pdf |
| Spoken vs typed human tutoring changed learning gains a lot; for computer tutoring modality made less difference | no number in abstract | Physics students | 2004-2006 ASR | V | Abstract. https://people.cs.pitt.edu/~litman/ijaied06.pdf |
| Typing may block spontaneous self-explanation: typed students paraphrased (Hausmann and Chi 2002, cited) | n/a | n/a | Cited inside Litman; original not read | R (Litman 2006) | Intro. same URL |
| Oral explaining to a fictitious peer beat written explaining on inference questions, only for high-complexity text | N = 115 | University students, novices | Immediate/short test; one topic | V | Abstract/Highlights. https://www.sciencedirect.com/science/article/pii/S0959475219307297 |
| Later paper by same group: meta-analytic evidence showed benefit for oral but not written explaining; Exp 1 found no differences among conditions | n/a in excerpt | Students | Writing as a medium is weaker | V | Highlights/Discussion. https://www.sciencedirect.com/science/article/abs/pii/S0959475220307337 |
| Spoken learning journals gave larger comprehension (day 1) and retention (day 7) than written ones; spoken entries 4x longer | N = 163; effect size not in abstract: not verified | German high school students, 1 video lecture | One topic; delay 7 days; medium also changes length | V | Abstract. https://www.sciencedirect.com/science/article/pii/S0959475225001744 |
| Handwritten vs typed lecture notes, college achievement | handwriting g = 0.248 (p < 0.001); typing gives more notes g = 0.919; 24 studies, 21 articles | College students | Lecture note-taking, not answering. Author group favours handwriting | V | Abstract. https://doi.org/10.1007/s10648-024-09914-w |
| Direct replication of Mueller and Oppenheimer: no significant difference by medium in immediate quiz | n = 145 (Tufts) | Undergraduates | Immediate quiz, no review of notes | R (APS Observer) | https://www.psychologicalscience.org/publications/observer/obsonline/no-benefit-handwriting-notes.html |

Reading (I): the evidence that the medium of the answer matters is weak and mixed. The act of retrieval matters most (I; see Smith and Karpicke in section 12). Speech gives longer, more elaborated output (Luft 2026) and may help self-explanation (Litman, Jacob). Typing has no clear advantage for memory. A tap or a drag has no direct test in what I found. This is a gap. Margo can use voice as the cheap commitment with a note: for pure fact recall it makes no difference; for explanation it may help.

## 3. Local speech-to-text on Apple Silicon, 2026 (focus b)

All numbers are from vendor or hobby benchmarks. None is peer-reviewed except the WhisperKit paper (ICML workshop style, by the vendor) and the Open ASR Leaderboard paper. Read speech and clean audio are easier than a tired Learner talking about "attention heads".

| Claim | Number | Setup | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| WhisperKit (Whisper large-v3-turbo, on device, streaming) | 2.2% WER, 0.46 s latency | TIMIT-type benchmark, Apple device | Vendor paper | V | Abstract. https://arxiv.org/html/2507.10860 |
| Apple SpeechAnalyzer (macOS/iOS 26) vs Whisper | WER 14.0 vs whisper-small.en 12.8 vs base.en 15.2 on earnings calls; Apple 70x real time (M4 mini) | 12 h Earnings22 subset | Vendor (Argmax), June 2025 beta | V | Table. https://www.argmaxinc.com/blog/apple-and-argmax |
| Apple SpeechAnalyzer on LibriSpeech | test-clean 2.12%, test-other 4.56%; legacy SFSpeechRecognizer 9.02% / 16.25% | M2 Pro, 5,559 utterances | App maker (Lyonesse); read audiobook speech | V | https://lyonesse.app/blog/apple-speech-api-benchmark.html |
| Same, round 2: Parakeet TDT v2 CoreML 2.01% / 3.40%; v3 2.51% / 4.28% | as shown | M2 Pro | English, read speech | V | https://lyonesse.app/blog/parakeet-moss-apple-speech-benchmark.html |
| Independent reproduction: Apple 1.82% = Whisper large-v3 1.82%, Parakeet v2 1.69% on LibriSpeech; out of domain (Earnings-22) Apple 12.03%, Whisper turbo 12.35%, Parakeet about 11.2% | as shown | macOS 26 harness | Hobby repo; says the "most accurate" claim is within noise | V | https://github.com/Inkvi/apple-speech-benchmark-repro |
| Push-to-talk latency, M4 MacBook Air: Parakeet TDT v3 2.50% WER, 0.10 s; Whisper large-v3-turbo 2.89%, 0.68 s | as shown | 1,002 clips, 2026-08-22 | Blog post | V | https://dev.to/konrad_sierzputowski_c86a/how-i-benchmarked-on-device-speech-to-text-on-apple-silicon-whisper-vs-parakeet-dne |
| Streaming Parakeet EOU on M2 (small chunks) | 320 ms chunks 4.87% WER; 160 ms chunks 8.29% | LibriSpeech test-clean | Library docs | V | https://docs.fluidinference.com/reference/benchmarks |
| Open ASR Leaderboard: 86 models (74 open) as of 27 March 2026; WER and RTFx metrics | n/a | Paper | Normalised text hides punctuation, filler words | V | https://www.isca-archive.org/interspeech_2026/srivastav26_interspeech.pdf |

Reading (I): a local transcript of spoken answers is good enough today (about 2 to 5% WER on clean English; first text in 0.1 to 0.7 s). The open risk is technical vocabulary and accented speech: no benchmark that I read tests "KV cache", "softmax" or film terms. This is a gap Margo can test in one afternoon with its own words. The brief's rule: do not claim it works for these terms.

## 4. Webcam eye tracking for reading (focus: gaze)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Webcam reading study 2026: webcam gaze correlated with EyeLink, median r = 0.805; word-frequency effect found in webcam data but noisier; online with own webcam "data quality was much poorer" but reliable effects still found | r = 0.805 | 3 experiments (lab co-registration with chinrest; online) | Large 60 pt font (letter = 1.46 degrees), 3 to 4 lines, short single sentences; chinrest in lab; Labvanced system; effective sampling about 56 Hz | V | Abstract + Methods. https://link.springer.com/article/10.3758/s13428-026-03199-3 |
| Same paper: power for the word-frequency effect in webcam data | 60 participants and 60 items for 80% power (fixation duration); at least 130 and 130 for skipping probability | Simulation from Exp 3 | Group-level effect, not one Learner | V | Exp 3 summary. same URL |
| Same paper: WebGazer reported average error 4.17 degrees; at that error gaze is more than 12 letters away; EyeLink about 0.5 degrees = 1.4 letters | 4.17 deg; 0.5 deg | n/a | Intro summary of earlier work | V | Intro. same URL |
| Same paper: Labvanced accuracy 1.45 deg (SD 0.76) reported earlier; Kaduk 2023 overall accuracy 1.4 deg, precision 1.1 deg, vs EyeLink 1000 | 1.4 deg / 1.1 deg | Lab, not reading | Not a reading task | V | Abstract Kaduk. https://link.springer.com/article/10.3758/s13428-023-02237-8 |
| Short saccades of 20 to 70 ms are only 1 to 4 samples at 60 Hz; authors suggest one sentence at a time | n/a | n/a | Authors' discussion | V | General discussion. BRM 2026 URL above |
| GazeFollower (open-source, Python, deep learning) | accuracy 1.11 cm and precision 0.11 cm after calibration; 0.92 cm with fine-tuning; N = 31 | 31 adults | Result in cm, not degrees; screen distance not given in excerpt. Said "on par with budget commercial eye trackers" | V | Abstract. https://dl.acm.org/doi/10.1145/3729410 |
| WebGazer systematic test: mean angular error 10.3 to 13.6 degrees across settings | 10.322 to 13.556 deg; 20 participants | Browser, point-density settings | A bad configuration; shows spread of results | V | Abstract. https://pmc.ncbi.nlm.nih.gov/articles/PMC13600206 |

Reading (I): a MacBook webcam can tell which line or paragraph block, and with large type roughly which word, at a group level. It cannot give per-word fixations of one Learner in normal book type. For Margo's hypothesis, gaze is not a commit-first signal. Word-level gaze on a book page needs about 1.5 degrees or better, a calibration (4 to 7 min on the vendor site, R), a still head. The brief's "pointer and scroll as a cheap proxy" is covered in section 7.

## 5. Mind wandering detection and gaze-triggered interventions

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Eye-Mind Reader: when a gaze classifier said "mind wandering", reader had to self-explain, then re-read if score low. Yoked control got the same prompts at times not tied to wandering. No difference right after reading; after one week the intervention group was higher on fact and inference questions | ds = .352 (textbase) and .307 (inference); p = .031 and .040 | Adults reading texts (lab, research-grade eye tracker); sample size not read in the excerpt: not verified | Lab; expensive tracker; effect is the value of timing, because control also self-explained | V | Abstract + Results. https://par.nsf.gov/servlets/purl/10284391 |
| Classroom version with off-the-shelf eye tracker (about 100 to 200 USD per the paper): interventions reorientated attention, reduced mind wandering, improved delayed retention only for students with low prior knowledge who "occasionally" wandered | 287 high-school students, two studies; effect size not in abstract | Intelligent tutor, biology | Subgroup finding; gaze hardware, not a MacBook webcam | V | Abstract. https://dl.acm.org/doi/10.1145/3411764.3445269 |
| Gaze-based mind wandering detector, classroom, student-independent | F1 = 0.59 vs chance 0.24 offline; live test F1 = 0.40 vs chance 0.24 (n = 39) | 135 high-school students (Study 1); gaze tracked in 75% (both eyes) | Off-the-shelf tracker, not webcam | V | Abstract. https://link.springer.com/article/10.1007/s11257-019-09228-5 |
| Webcam-based gaze (Hutt 2024): comprehension prediction better than chance; for "correct vs incorrect" best model kappa = 0.57 using local AOI features | kappa 0.57; correct answers 88% base rate | Short reading tasks, multiple choice | Local features need known answer locations on screen | V | Results. https://learninganalytics.upenn.edu/ryanbaker/BRMWebcamGaze.pdf |
| Calibration-free webcam fixation features (ICMI 2022): comprehension AUROC .77; mind wandering AUROC .58 and .56. Human judges watching 10 s videos: AUROC .55 | as shown | Three datasets | Saccade features not computable from webcam | V | Discussion. https://dl.acm.org/doi/fullHtml/10.1145/3536221.3556580 |
| Multimodal detection in lecture video (eye tracking + face video + wristband), probes | aware MW AUC-PR 0.396 (20% above chance); unaware 0.267 (14% above); combined 0.637 (40% above) | N = 87 | Needs eye tracker + wristband; moderate at best | V | Abstract. https://dl.acm.org/doi/10.1145/3678957.3685710 |
| Facial video alone in online lectures: weighted F1 up to about 0.67 for the best feature model at 20 s window; chance-like for the "not focused" class on many models | e.g. DNN 20 s weighted accuracy 0.68, F1 0.65 | Online lecture viewers | Small samples; class imbalance | V | Table 3. https://openaccess.thecvf.com/content/CVPR2022W/CVPM/papers/Lee_Predicting_Mind-Wandering_With_Facial_Videos_in_Online_Lectures_CVPRW_2022_paper.pdf |
| Mind wandering vs reading comprehension (meta-analysis): 25 papers, 73 correlations | 3,926 participants; correlation value not read: not verified | Mostly English-speaking | Online probes mostly (76.7%) | V (counts) | Results. https://link.springer.com/article/10.3758/s13423-022-02141-w |
| 2026 reviews exist: systematic review with multimodal benchmarking (Computers and Education 2026-11-11); meta-analysis of eye-movement markers of mind wandering (Memory and Cognition 54(3), 2026) | not read | n/a | Found in reference list only | R | https://www.sciencedirect.com/science/article/pii/S0360131526002216 |

Reading (I): the best result for Margo's hypothesis is Eye-Mind Reader. The sensor only decides when to ask. What the Learner must do is commit: self-explain, then re-read. Gaze detection is weak (F1 about 0.4 live, AUROC about 0.56 to 0.58 from webcam). Even so, a yoked-control design shows that the timing carried an effect of about 0.3 SD at one week. A weak detector can still give a gain if the intervention is cheap and harmless when wrong. This is I, with one lab study as basis.

## 6. Affect: confusion, boredom, flow; tutors that react; the criticism

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Barrett et al. 2019: people do sometimes smile when happy etc. "more than chance", but expression varies a lot across cultures, situations and people; one facial configuration often does not mean one emotion; a scowl often communicates something other than an emotional state | no single number | Review of the evidence on 6 emotion categories | Reviews posed expressions and lab work; does not rule out detecting "confusion" in a given task context | V | Abstract. https://pubmed.ncbi.nlm.nih.gov/31313636/ |
| Face and body detectors of learner affect: AUROC .610 to .867 for affect, .816 for off-task | as shown | Students in classrooms (D'Mello chapter) | Moderate; face must be visible | V | Chapter 12 text. https://solaresearch.org/wp-content/uploads/hla22/HLA22_Chapter_12_Dmello.pdf |
| Dialogue/conversational cues alone predicted boredom, confusion, flow, frustration; 5-class accuracy peak 42% (chance 20%); one state vs neutral 68 to 78% (chance 50%) | as shown | AutoTutor sessions | Old (2007) | V | Abstract. https://link.springer.com/article/10.1007/s11257-007-9037-6 |
| Affective AutoTutor vs plain AutoTutor: 84 learners, two 30 min sessions; helped low-domain-knowledge learners in session 2; less effective for high-knowledge learners and in session 1; improved later transfer test | N = 84; no effect size in chapter | Students, computer literacy/physics | Old study; affective response was empathy/encouragement by an avatar | V | Chapter 12 text. same SOLAR URL; also https://link.springer.com/chapter/10.1007/978-3-642-13388-6_29 |
| Boredom was persistent and linked to poorer learning and gaming the system; frustration less persistent; confusion and engaged concentration most common; delight and surprise rare | not given in abstract | Philippines, USA; 3 learning environments | Field observation | V | Abstract. https://www.sciencedirect.com/science/article/pii/S1071581909001797 |
| Sensor-free (log-only) frustration detectors "show low detection accuracy and are not generalisable across ITSs" | n/a | Literature statement in a 2024 paper | Statement of related work | V | Intro. https://link.springer.com/article/10.1007/s11257-024-09402-4 |

Reading (I): face-based emotion labels are weak evidence, and Barrett's critique is strong for labels like "frustrated". A narrower claim is safer: a task-specific signal (stuck, off-task) in a known context. Learning gain from affect-sensitive response is limited to low-knowledge learners in one old study (V, above). Margo's Learner is an expert-in-training adult reading a book alone. Affect detection from face has no tested gain for this group (I).

## 7. Behaviour log without a camera: latency, hesitation, rereads, scroll (focus d)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Discretised first response time improved knowledge-tracing prediction of next correctness | "confirmed the value" (no number in abstract): not verified | Tutoring-system students (ASSISTments type) | 4-page EDM paper 2012 | V | Abstract. https://eric.ed.gov/?id=ED537228 |
| A short first response time can mean high proficiency or gaming; a long one can mean careful thought or lack of concentration | n/a | KT survey text | Survey statement, not a measurement | V | Sec IV-C. https://arxiv.org/html/2105.15106v4 |
| Response time is inversely related to confidence; RT is usually negatively related to accuracy, with exceptions where they correlate positively | n/a | Cited findings in a CogSci paper | Secondary statement | R (Aguiar et al. 2018 citing Weber and Brewer 2006; Koriat 2008) | Intro. https://gregtrafton.com/papers/Interruptions%20Lead%20to%20Improved%20Confidence-Accuracy%20Calibration_%20Response%20Time%20as%20an%20Internal%20Cue%20for%20Confidence.pdf |
| Response duration (not only initiation time) tracks confidence, over and above initiation time; shown in 3 experiments including a city-pair estimate task | numbers not read: not verified | Online samples | PNAS 2026; only first page of results read | R (search excerpt) | https://www.pnas.org/doi/10.1073/pnas.2612367123 |
| In mouse tasks, wrong answers were faster for one bias task (cognitive reflection type) and slower for another; the direction of "slow = wrong" depends on the task | e.g. d = 0.34 for minimum distance to non-chosen option, CF task | Online adults, 3 studies | Reasoning puzzles, not learning | V | Table 10. https://onlinelibrary.wiley.com/doi/full/10.1002/bdm.70025 |
| Regression (reread) eye movements: in struggling adult readers, regression-path duration uniquely predicted comprehension-question accuracy; longer rereads went with better explanations | n/a in abstract | Struggling adult readers | Eye tracker, not pointer | V | Abstract. https://journals.sagepub.com/doi/10.1177/00222194221081473 |
| Gaze models of deep comprehension (self-explanation quality): r = .322 and .354; delayed 1 week inference test r = .288, .354 | N = 106 and 131 | Adults, 6,500-word text, Tobii TX300 | Moderate correlations; research tracker | V | Abstract. https://link.springer.com/article/10.1007/s11257-022-09346-7 |
| Rereads are ambiguous: participants said rereads/skims were wrongly read as confusion; they were where they understood best, or topics they knew | n/a | 5 of 36 named | Qualitative | V | Gaze to Guidance Sec 8.0.4 |
| Delaying feedback by 3 s after a response helped later retention of face-name pairs; delay lets curiosity grow | not read | Adults | Cited as a timing cue for a commit-then-see design | R (excerpt of Memory and Cognition 2011) | https://link.springer.com/article/10.3758/s13421-011-0092-1 |

Reading (I): the camera-free log is cheap and legal to keep, but each signal is ambiguous alone. Latency means "known" or "guessed" depending on task. Rereads mean "stuck" or "checking". What the log can do well is relative: the same Learner's latency on the same item over days. This links to FSRS (already in Margo) and to the idea of "latency as a second grade" (I). No study that I read tests scroll-back as a confusion signal in a book reader. This is open.

## 8. Pupil size and surprise (focus c)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Pupil dilation signals surprise (risk prediction error) after unexpected outcomes, not reward as such | correlation of surprise formalisations with each other 0.96 and 0.84; pupil effect size not read: not verified | Adults, card game with eye tracker | Lab eye tracker, controlled light | V | Appendix/Summary. https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2011.00115/full |
| Pupil and EEG slow wave both reflect surprise about decision outcome when confidence varies | not read | Adults, elementary perceptual task | Needs conscious access to feedback | V | Abstract. https://academic.oup.com/cercor/article/31/7/3565/6210084 |
| Pupil alone separated high vs low cognitive load with accuracy up to 75%; only EEG gave 80% | 75% / 80% | n-back, lab | Cited by a review (Hogervorst 2014) | R (van der Wel and van Steenbergen 2018) | Review text. https://link.springer.com/article/10.3758/s13423-018-1432-y |
| Pupil foreshortening error (gaze angle changes apparent pupil size) can be larger than typical cognitive pupil effects; popular trackers do not correct it; geometric model removed 82.5% of it, optimised model 97.5% | 82.5% / 97.5% | Artificial eye | Lab model | V | Abstract/Conclusions. https://link.springer.com/article/10.3758/s13428-015-0588-x |
| Phone NIR + RGB pupilometer vs clinical device in a light-reflex test: median MAE 0.27 mm absolute, 3.52% change error | 0.27 mm; 3.52% | Smartphone with depth/NIR camera | Large light-reflex range; the authors warn light-reflex tests make errors look small; needs NIR camera | V | Abstract + Limits. https://dl.acm.org/doi/10.1145/3491102.3502493 |
| PupilNet on a commodity RGB tablet camera: difference from head-mounted tracker -2.6% to 2.8% | -2.6 to 2.8% | 11 participants | Tablet, controlled light | V | Abstract. https://dl.acm.org/doi/10.1145/3161164 |

Reading (I): no paper that I found measures pupil surprise after a wrong prediction with a laptop webcam. The physics point against it: a surprise effect is small, the reading screen changes brightness and the pupil reacts to light far more, and gaze angle changes the apparent size. A MacBook has no infrared pupil camera. Verdict: not possible today with useful reliability (I, label guess for the number of years). The test is cheap to try but I would not build on it.

## 9. Blinks and film cuts (focus e)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Murch proposed a link between blink rate and the moment of cutting (Murch 1995) | n/a | n/a | Claim by editor, cited by researchers | R (Neuroscience 2018 article, Andreu-Sánchez group) | Intro. https://www.sciencedirect.com/science/article/pii/S0306452218306882 |
| Smith and Henderson 2008: across 7 films, probability that a blink happens at the exact moment of an edit was 1.2%; missed cuts were not linked to blinks. Their conclusion: attention is absent or suppressed during blinks and saccades | 1.2%; valid cuts coinciding with a blink 1.09%, missed cuts 1.06% | Viewers of 7 feature films (cut-detection task) | Cut detection task, not learning | V | Results/Conclusion. https://www.mdpi.com/1995-8692/2/2/11 |
| Nakano 2009: spontaneous blinks synchronised across viewers during video stories, but not tied to scene breaks; sync at low-attention moments (end of an action, main character absent, long shot, repeated scene); no sync with background video or audio story | n/a in abstract | Adults | Short videos | V | Abstract. https://royalsocietypublishing.org/rspb/article/276/1673/3635/72874/Synchronization-of-spontaneous-eyeblinks-while |
| Nakano 2013 (PNAS): fMRI, blink onset linked with momentary activation of default mode network | n = 10 | Adults, Mr Bean clips | Small | V | Methods. https://www.pnas.org/doi/10.1073/pnas.1214804110 |
| Blink synchrony rises with interest in a video (soccer, shogi); blink rate did not follow interest but followed the number of shot transitions | n/a in abstract | Adults | Lab | V | Abstract. https://pubmed.ncbi.nlm.nih.gov/30428333 |
| Same narrative in 3 editing styles: blinks increased when actor left the scene and during repeated actions; decreased where visual information was crucial; content mattered more than editing style | n/a in abstract | Viewers | Small lab | V | Abstract. https://pmc.ncbi.nlm.nih.gov/articles/PMC8065395/ |
| Webcam blink detection with Eye Aspect Ratio: adaptive threshold at mean - 2 SD, 15 consecutive frames at 60 Hz; compared with Gazepoint tracker; 25 volunteers. Accuracy numbers not read | not verified | 25 students | Result values not read | V (method), results not verified | Methods. https://ietresearch.onlinelibrary.wiley.com/doi/10.1049/ccs2.12088 |
| Earlier webcam blink classifier: classification error under 5% | under 5% | Not stated in abstract | Open vs closed frames | V | Abstract. https://link.springer.com/chapter/10.1007/978-3-319-19222-2_9 |
| Blink detection from pupil trackers depends on device, algorithm and blink definition | n/a | n/a | Warning on comparability | V | Abstract. https://www.sciencedirect.com/science/article/pii/S1877050923013492 |
| Deep-learning models detected up to 6.9 of 7 instructed blinks per trial (webcam) | 6.9 / 7 | 62 participants (df 61) | Instructed blinks with a beep, not spontaneous | V | Results. https://pmc.ncbi.nlm.nih.gov/articles/PMC11133145 |

Reading (I): blink timing is a real signal of attention breaks (Nakano), but the strong "cut at the blink" claim is not supported by cut data (Smith and Henderson: 1.2%). A Margo "compare your blinks with the cut points" feature is possible as a toy. It has two limits. A 30 fps webcam can miss short blinks (a blink is about 250 ms, source: Biondi methods; 30 fps gives about 7 frames), and no study shows that showing a Learner their blink sync improves editing judgement. As research on perception it is a good project; as a learning intervention it has no evidence. This is I.

## 10. Sleep: targeted memory reactivation (focus f)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Meta-analysis: overall sleep TMR Hedges g = 0.29, 95% CI [0.21, 0.38]; NREM2 g = 0.32 CI [0.04, 0.60]; slow-wave sleep g = 0.27 CI [0.20, 0.35]; not effective in REM or during wakefulness | 91 experiments, 212 effect sizes, N = 2,004 | Mostly young adults, lab, word pairs, object locations, skills | Authors: effect "small to moderate"; says benefit in education and clinics "can only be answered" by future studies there | V | Abstract/Conclusion. https://psycnet.apa.org/record/2020-08052-001 and https://pmc.ncbi.nlm.nih.gov/articles/PMC7144680 |
| 2024 review: TMR can improve classroom-learned information (Gao 2020, cited), motor skills, emotional memory; home devices exist (Dreem headband with bone-conduction sound; odour at home without EEG) | n/a | Review | Narrative review, not a meta-analysis | V | Home applications section. https://www.nature.com/articles/s41539-024-00244-8 and PMC11018807 |
| Unsupervised home TMR with an mp3 player: benefit only in the subgroup with no sleep disturbance; those who reported being disturbed by the words showed impaired memory; significant only in night 3 | 66 participants, 3 nights | Young adults, Dutch-German vocabulary | No sleep monitoring | V | Abstract. https://www.nature.com/articles/s41539-019-0044-2 |
| Home closed-loop TMR with Dreem 2 EEG headband: cued pseudowords +8.6%, uncued -4.6% (not significant); session x stimulus interaction p = 0.007 | 24 adults, 40 pseudowords | Young adults, home | Small sample; pseudowords; vendor headband (availability in 2026 not verified) | V | Abstract/Results. https://onlinelibrary.wiley.com/doi/full/10.1111/jsr.70000 |
| SleepStim wearable: Exp 1 no overall memory benefit (benefit correlated with cue intensity); Exp 2 with limited cue intensity: benefit; wrist device plus phone could be enough | n/a in excerpt | Adults at home | Excerpt only | V (excerpt) | Discussion. https://pmc.ncbi.nlm.nih.gov/articles/PMC9649863/ |
| Home TMR after imagery rescripting (emotional memories) with a wearable EEG band | 80 participants; rescripting alone d = 0.76 to 1.66 | Healthy adults | Added gain from TMR "some" characteristics; not replicated in clinics | V | Abstract. https://www.nature.com/articles/s41398-024-03192-4 |

Reading (I): TMR is real and small (g about 0.3 in the lab). Home use works in some small studies and fails in others when sleep is disturbed. For Margo it needs a Learner who plays cues during NREM sleep: sounds paired with cards or book passages during study. A simple Mac-only version would be an audio cue at study plus a bedside speaker at night, without sleep staging. The unsupervised home study (Goldi and Rasch) shows this can harm sleep and memory for some people. The honest status: a research toy for one Learner; not a product yet. No D14 transfer evidence (all outcome tests are recall or skill measured after one night or a few nights; I).

## 11. Brain: EEG, neurofeedback, stimulation (focus g), part 1

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| tDCS single session, healthy adults: no reliable cognitive effect in 59 analyses (42 replicated outcomes) | none significant | Healthy 18 to 50 | 2015 review; later work argues state-dependency | V | Abstract/Highlights. https://www.sciencedirect.com/science/article/pii/S1935861X15008578 |
| tDCS + cognitive training, working memory, healthy adults (2026 meta-analysis) | Hedges g = 0.191, 95% CI [0.062, 0.320]; 23 studies, 135 effects; untrained-task effect smaller and not significant; follow-up borderline | Healthy adults | Working-memory training task, not reading or concept learning | V | Abstract/Conclusion. https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2026.1902938/full |
| Older adults, tDCS + training, working memory | SMD = 0.35, 95% CI 0.11 to 0.59; 6 RCTs, 323 participants | Healthy older adults | Small meta-analysis | V | Abstract. https://www.frontiersin.org/journals/aging-neuroscience/articles/10.3389/fnagi.2024.1454755/full |
| Single-session anodal tDCS: "negligible immediate cognitive benefits" | 13 cognitive studies, n = 496; not significant | Healthy adults and athletes | Heterogeneous | V | Conclusion. https://www.nature.com/articles/s41598-026-45549-3 |
| Cerebellar tDCS and motor learning | SMD = -0.52 (negative favours tDCS), CI -0.90 to -0.14; I2 = 83%; Egger test shows small-study effects | 20 studies, 739 observations | Motor tasks; authors ask for larger trials | V | Abstract. https://onlinelibrary.wiley.com/doi/10.1111/ejn.70716 |
| Neurofeedback for attention in healthy adults | SMD = 0.27, CI 0.10 to 0.44 overall (15 RCTs, 569 participants); no significant pooled effect in the 8 sham-controlled trials | Healthy adults | Sham-controlled is the fair test | V | Abstract. https://direct.mit.edu/imag/article/doi/10.1162/imag_a_00053/118349/Efficacy-of-neurofeedback-training-for-improving |
| EEG neurofeedback in adult ADHD (2026): RCTs show small, generally non-significant effects; "do not demonstrate evidence of efficacy over placebo" | 7 studies, n = 390 | Adults with ADHD | Clinical population | V | Abstract. https://link.springer.com/article/10.1186/s11689-026-09720-1 |
| ADHD neurofeedback (JAMA Psychiatry 2024): no group-level evidence as a stand-alone treatment in probably blinded outcomes | n/a in excerpt | ADHD, children and adults | Clinical | V | Conclusion. https://jamanetwork.com/journals/jamapsychiatry/fullarticle/2827733 |

## 12. Voice tutors vs text tutors with LLMs; gesture, VR, wrist data (focus a, b, body and space)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Voice vs text for prompt-writing in programming class: typed prompts succeeded more often on first attempt for 2 of 3 problems; no difference once voice prompts were edited; most students tried only text and preferred it | N = 919; no percentages given on abstract page | Intro programming students, self-chosen modality | Exploratory; not a learning test; students chose their mode | V | arXiv abstract (ITiCSE 2026). https://arxiv.org/abs/2607.05808 |
| 2026 MBA finance voice vs text tutor: 86 randomised, 51 did both tests, 29 in modality analysis; voice raised experience but not learning | n = 29 in analysis | MBA students | Read only in a commentary page; paper not read | R (Unite.AI commentary via WebSearch) | Summary. https://www.unite.ai/?p=496198 |
| Swiss school pilot: text tutors adopted more; voice tutors gave more engagement; no learning advantage | n/a | School pupils | LinkedIn post, unreviewed | R | WebSearch summary |
| Older Wizard-of-Oz test (2011, ITS): spoken and typed input gave equal learning gains, above no-intervention control | n/a | Students | Pre-LLM | R | WebSearch summary of https://pubmed.ncbi.nlm.nih.gov/21443377/ |
| Gesture helps comprehension: "moderate, beneficial effect"; producing gestures gave larger effects than observing; 83 independent samples | exact g not in abstract: not verified | Learners of all ages | Gesture with speech vs speech alone; not a Mac input | V | Abstract (Europe PMC). doi 10.1037/bul0000202 |
| Retrieval practice with short-answer, multiple-choice or hybrid questions, then a test 1 week later: all formats beat study-only on verbatim and inference questions; little or no advantage of short answer over multiple choice in 3 of 4 experiments; advantage appeared in Exp 4 when initial retrieval success was raised | N = 372 (4 experiments); no effect sizes read | Students reading texts, lab | Short-answer and multiple choice are both commits; no voice, tap or drawing format tested | V | Abstract, read in full PDF. https://learninglab.psych.purdue.edu/downloads/2014/2014_Smith_Karpicke_Memory.pdf |
| VR meta-analysis: practical skills g = 0.477 (37 studies, 2000 to 2022); largest in medical students | g = 0.477 | VR vs control | Reported only through search summary; media comparison designs; no delayed outcome in that summary | R | https://link.springer.com/article/10.1186/s40594-024-00487-2 |
| Wearable HRV or sleep score as input to study schedule: no randomized comparison found | none | n/a | Search found nothing | V (absence in one search, not proof) | WebSearch |
| Brain implants 2026: all clinical trials target paralysis, ALS, blindness; no enhancement trials for healthy users; Synchron paused trials in Nov 2026 per one trade article; Neuralink 21 participants per a Jan 2026 update | numbers conflict across sources | Patients | Weak sources (blogs, aggregator). ClinicalTrials.gov not checked | R, not verified | WebSearch. e.g. https://www.mddionline.com/neurological/synchron-s-bci-trial-pause-what-went-wrong-with-stentrode |

## 13. Privacy: what Learners accept (focus h)

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Students responded negatively to AI monitoring "regardless of sensing methods" (gaze attention vs facial emotion); valued targeted intervention; autonomy and privacy ranked first of six ethical concerns, then transparency, accuracy, fairness, learning benefit; preferred system-generated hints to teacher-initiated help (agency, embarrassment) | N = 132 | Australian university students, online video-scenario experiment | Scenarios of institutional monitoring, not a self-chosen personal tool | V | Abstract. https://arxiv.org/abs/2602.11074 |
| Online graduate CS students: survey of 301 on affect data at scale (concerns about sensor discomfort and privacy) | n = 301 | Online CS master's students | No acceptance rate read | R | https://par.nsf.gov/servlets/purl/10310022 (via WebSearch) |
| Engagement-data survey: many students comfortable with dashboards; concern about facial expression and chat data | n = 108 | Online students | Excerpt only | R | https://learninganalytics.upenn.edu/ryanbaker/HICSS_2024.pdf |
| Behavioural data like keyboard input accepted without major concern; other sensors seen as more intrusive | n = 50 | Online participants | Rating scale, 2019 | R | https://www-live.dfki.de/fileadmin/user_upload/import/10727_KOALA_UserAcceptance_MUM_final.pdf |
| In Gaze to Guidance, participants valued the effortless help, but the paper lists privacy risks to bystanders from egocentric cameras | n/a | n = 36 | Authors' ethics section | V | Sec 10 of the PDF |

Reading (I): camera sensing of the Learner is disliked when imposed. A single adult who chooses and controls their own sensor is a different case, and no study tests that. The behaviour log is the least resisted signal (R, n = 50). Local processing is a design answer, not a measured acceptance gain.

## 14. Synthesis table (signal | reliable meaning | learning gain evidence | MacBook today | outlook)

| Signal | What it tells you reliably | Evidence of learning gain | On a MacBook today | Outlook |
|---|---|---|---|---|
| Spoken answer (transcribed locally) | The text of what the Learner can say; longer, richer output than typing | Spoken journals beat written ones at day 1 and day 7 (N = 163, effect size not verified); answer format matters little once retrieval succeeds (Smith and Karpicke, V); LLM voice vs text tutors: engagement up, learning not shown | Yes. Apple SpeechAnalyzer 2.12% / 4.56% WER (LibriSpeech); Parakeet 0.1 s latency (M4 Air); domain terms untested | 3 y: standard. 5 y: full-duplex voice. 10 y: assumed |
| Typed or tapped answer | Content and latency | Handwriting vs typing notes g = 0.248 (lecture notes, 24 studies); replication found no immediate difference | Yes | stable |
| Answer latency, hesitation, retries (log) | Relative strength of one item for one Learner; ambiguous alone | First response time improves knowledge tracing (abstract, no number); RT tracks confidence | Yes, no sensor | 3 y: standard in schedulers |
| Scroll back, rereading (log) | Rereads can be stuck or checking | No study linking scroll to delayed recall found | Yes | open research |
| Webcam gaze | Region or line level, group-level word effects with big type and chin rest | Gaze-triggered self-explanation: ds 0.35 and 0.31 at one week (lab tracker). Gaze-aware assistant: +7.4 pp recall, no transfer gain (glasses) | Partly: 1.1 to 1.5 deg best case; 4 deg or worse for open-source defaults | 3 y: line-level; 5 y: usable; 10 y: standard |
| Mind wandering from gaze | Probabilistic; F1 0.40 live vs chance 0.24 | Delayed gain when the detector only times a self-explanation prompt | Not with webcam alone (AUROC 0.56 to 0.58) | needs better sensing |
| Face and affect (confusion, boredom) | Weak. Barrett 2019 | Affective AutoTutor helped low-knowledge learners (N = 84, old) | Possible but unproven for Margo | low |
| Pupil size | Arousal, load, surprise in the lab with controlled light | None for learning | No (RGB webcam; light and gaze angle confound) | 10 y with IR cameras |
| Blinks | Attention breaks; sync at low-attention moments | None for learning; Smith and Henderson: 1.2% of cuts coincide with a blink | Rough (30 fps webcam) | research toy |
| Sleep cues (TMR) | n/a | g = 0.29 [0.21, 0.38] lab; home studies small and mixed | Not with a Mac alone | 5 y: wearable; no D14 evidence |
| EEG, tDCS, neurofeedback | Weak with consumer devices | tDCS + training g = 0.191 (WM); neurofeedback no sham effect (attention) | No | low |
| Implants | Patients only | None | No | out of scope |
| Gesture, VR | Gesture helps comprehension (moderate); VR practical skills g = 0.477 (R) | See left | Trackpad and drawing yes; VR needs headset | 3 to 5 y: Vision Pro class |
| Wrist HRV, sleep score | Sleep loss shows in HRV | None for scheduling | Watch not Mac | open |

## 15. Round 1 claims corrected

| Round 1 claim | Status after round 2 |
|---|---|
| Gaze-aware assistant paper (arXiv 2604.08062) | Confirmed and sharpened: Aria glasses, n = 36, recall +7.4 pp with a ceiling effect, no transfer gain. |
| Hutt F1 0.59 vs 0.24 chance, live 0.40 | Confirmed (Eye-Mind Reader, read). |
| Production effect g = 0.37 | Corrected: it is the between-subjects recognition result, not an overall effect. The updated meta-analysis found no between-subject recall effect. |
| WebGazer 4.17 deg | Confirmed. The preprint figure of 8 to 11 deg was not checked. |
| TMR numbers (Hu 2020) and home TMR +8.6% / -4.6% | Confirmed; home study n = 24 now known. |
| Privacy survey n = 132 | Confirmed (arXiv 2602.11074). |
| Eye-Mind Reader | Missing in round 1. Added. |
| Webcam word-level reading | Narrowed: BRM 2026 shows group-level word-frequency effects, not per-Learner word-level fixations. |
| Bisra g = 0.55, Bertsch d = 0.40, Cortese 2016, passive haptic learning, MediaPipe, WebEyeTrack, PersonaPlex, Parakeet RTFx 73, Bosch per-state AUCs, DARPA TNT | Not re-verified. Keep as R. |
| VR and embodied-learning meta-analysis | Only practical skills g = 0.477 seen again (R). |

## 16. Tool log

| Tool | Failure | Time | Change |
|---|---|---|---|
| Exa search | HTTP 429 (free MCP limit), at least 3 times (webcam eye tracking, mind wandering, VR) | mid-session | Switched to Parallel, then WebSearch |
| Parallel search/fetch | Free-tier rate limit after about 8 to 9 calls (implants, privacy queries) | late session | Switched to WebSearch and WebFetch |
| WebFetch Springer | Redirect to idp.springer.com (cookie authorization), twice | mid-session | Did not follow; used Parallel fetch and abstract pages |
| PubMed via WebFetch | Cookie notice page | mid-session | Used Europe PMC |
| Europe PMC REST | Empty or invalid JSON for several queries | mid-session | Worked for Dargue 2019 only; other sources used |

Exact counts from the transcript: Parallel search 15, Parallel fetch 3, Exa script 8 (3 or more returned 429), WebSearch 8, WebFetch 5, other Bash (curl, pdftotext, note writes) 11, Read 1. Retry rule: Exa and Parallel were not retried after the 10-call mark; the lead's retry rule was not followed.

## 17. Still open

- Effect sizes not verified: Luft 2026 (spoken journals), Jacob 2020, Dargue 2019 pooled g, gesture meta-analysis g.
- Eye-Mind Reader sample size; Biondi blink accuracy.
- Any study that links scroll-back or reread to delayed recall.
- Webcam pupil change for surprise: no direct study found.
- Learner acceptance of a self-chosen, locally processed sensor: no study.
- Implants and the Synchron pause: ClinicalTrials.gov not checked.
- Home TMR with a Mac only: no D14 evidence.
- Local ASR on domain terms (Raschka, Murch vocabulary): untested.
