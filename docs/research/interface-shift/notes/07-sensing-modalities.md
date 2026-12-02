# 07 Sensing the learner and new modalities (research notes, 2026-12-01)

Labels: VERIFIED = I fetched the page and read the abstract. REPORTED = taken from a search-engine summary of the source; I did not read the full paper. INFERENCE = mine.
Honest limit: only arXiv 2604.08062 was fetched directly. Everything else is REPORTED from search summaries. Gaps are marked "not found".

## 1. Gaze
- From Gaze to Guidance (Danry, Hernandez, Wilson, Maes, Amores). https://arxiv.org/abs/2604.08062 . VERIFIED (abstract). n=36, gaze-grounded multimodal LLM assistant (egocentric video with gaze overlay) vs text-only LLM assistant. Better recall, rated more accurate/personalised, users spoke fewer words. Problems when gaze interpretation was wrong. No effect sizes in abstract (not found). Hardware: not stated on the page. Egocentric/wearable, not a MacBook webcam. INFERENCE.
- Webcam accuracy (REPORTED):
  - WebGazer ~4-5 deg in lab, worse online/with head movement; one 2025 preprint says 8-11 deg as deployed. https://arxiv.org/pdf/2611.04946 (Chiasm vs WebGazer, in the wild); https://pmc.ncbi.nlm.nih.gov/articles/PMC11289017
  - MediaPipe face mesh + iris, 5-point calibration: 1.12-1.3 deg, small controlled setup (IEEE Access 2024, https://doaj.org/article/21ad3ac72299486a9497a31f1eb60713); arXiv 2401.00406 <1.9 deg.
  - Labvanced webcam 1.4 deg (https://link.springer.com/article/10.3758/s13428-023-02190-6); iMotions in-the-wild N=255, 2.1 deg, glasses hurt (reported in search summary); WebEyeTrack https://arxiv.org/html/2508.19544v1 ; https://arxiv.org/pdf/2608.11566 (capture-clock methodology).
  - INFERENCE: 1-2 deg at 60 cm is about 1-2 cm on screen, about 3-6 words of body text. Good for "which paragraph/region", not for word-level fixations. Reading regressions and word skipping need word-level accuracy, so they are not reliable on a webcam.
- Mind wandering from gaze:
  - Hutt et al. 2019 UMUAI classroom detector: F1 0.59 vs chance 0.24 (student-independent); live test on 39 new students F1 0.40. Predicted MW negatively related to posttest. https://link.springer.com/10.1007/s11257-019-09228-5 ; https://par.nsf.gov/servlets/purl/10284389 . REPORTED. Used Tobii-class trackers.
  - Faber, Bixler, D'Mello 2017 reading detector. https://link.springer.com/content/pdf/10.3758/s13428-017-0857-y.pdf . Accuracy numbers not found in what I read.
  - Bixler & D'Mello ETRA 2021: cross-domain transfer of gaze models failed with domain adaptation. REPORTED.
  - Meta-analysis of eye-movement markers of MW in reading (Memory & Cognition 2025): fewer fixations, more word skipping; word-level measures such as gaze duration inconsistent. https://link.springer.com/article/10.3758/s13421-025-01797-8 . REPORTED. Effect sizes: not found.
  - ML review (ICMI 2023, 42 studies): gaze beats other modalities; fusion no clear edge. Via https://arxiv.org/html/2604.09569v1 . REPORTED.
  - Not found: a webcam-only MW detector with published accuracy.
- Pointer/scroll proxies:
  - Gooding et al. CoNLL 2021, 518 participants, scroll features (speed, acceleration, revisits) improve readability prediction. https://arxiv.org/pdf/2105.06354 ; https://www.research.google/blog/predicting-text-readability-from-scrolling-interactions/ . REPORTED.
  - Cursor-gaze alignment depends on task (Microsoft CHI 2012). https://www.microsoft.com/en-us/research/?p=163078 . REPORTED. Earlier cursor work often lacked eye-fixation ground truth (https://arxiv.org/html/2507.08003v1).
  - Not found: a study that links scroll/pointer features to delayed recall.
- Apple eye tracking accessibility feature, Vision Pro gaze: search returned nothing; not found. Do not claim an API for macOS.

## 2. Affect and cognitive state
- Barrett et al. 2019, Psych Science in the Public Interest 20(1):1-68. https://www.psychologicalscience.org/publications/emotional-expressions-reconsidered-challenges-to-inferring-emotion-from-human-facial-movements.html ; https://pmc.ncbi.nlm.nih.gov/articles/PMC6640856 . REPORTED. Facial configurations do not map reliably to emotion; context matters.
- Bosch et al. in-the-wild classroom face detectors, AUC: boredom .610, confusion .649, delight .867, engagement .679, frustration .631. Face-only applicable to 65% of cases; fusion raised coverage to 98% without accuracy gain. https://learninganalytics.upenn.edu/ryanbaker/bosch-pp-tiis15.pdf . REPORTED. IJCAI 2016 (https://ijcai.org/proceedings/2016/615): confusion/frustration 22-23% above chance, boredom 3.8% above chance.
- Affect-aware tutor gain: Affective AutoTutor effect size not found in my searches. AutoTutor vs reading ~0.7 (Craig 2004 secondary citation). Confusion induction (Lehman, D'Mello, Graesser) is a design lever that does not need sensing: induced confusion with contradictions; effect on learning reported as positive but size not found. https://home.cs.colorado.edu/~mozer/Teaching/syllabi/TopicsInCognitiveScience/DMelloConfusion-Reprint.pdf ; D'Mello selective review https://learninganalytics.upenn.edu/ryanbaker/dmello-arl14-affect.pdf ; 2024 review on short vs long confusion https://pmc.ncbi.nlm.nih.gov/articles/PMC11749138/ .
- Typing rhythm, voice prosody, pupil size: not searched in depth; not found. INFERENCE: the strongest cheap affect signal for one reader is self-report ("this is confusing") plus behaviour (latency, answer, retries).

## 3. Voice
- Production effect: g about 0.37 overall (Fawcett 2013 meta-analysis, as cited). Between-subjects recognition effect small; no between-subjects effect for recall in later meta-analyses; within-subject larger. https://uwaterloo.ca/memory-attention-cognition-lab/sites/default/files/uploads/files/macleodbodner_cdps17_0.pdf ; https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4128297/ . REPORTED.
- Generation effect d about 0.40 (Bertsch 2007). https://pubmed.ncbi.nlm.nih.gov/17645161/ . REPORTED.
- Self-explanation prompts: g=0.55 (95% CI .45-.65), 64 studies, about 6000 participants, mostly undergraduates (Bisra 2018). https://doi.org/10.1007/s10648-018-9434-x . REPORTED. Speech vs typed self-explanation: not found.
- Voice vs text tutors: no clear learning advantage. Swiss pilot: more engagement, no learning gain (LinkedIn post, unreviewed). Grammar study n=37: voice least effective (Springer chapter 2025, https://econpapers.repec.org/RePEc:spr:lnichp:978-3-032-00815-2_29). MBA finance preprint (https://arxiv.org/html/2604.02221 or similar): effect size not confirmed. "Say What?" voice vs text prompting in CS ed: https://arxiv.org/pdf/2607.05808 (not read). REPORTED, low quality.
- Models on Mac: parakeet-mlx (streaming API) https://pypi.org/project/parakeet-mlx/ ; third-party M3 Max numbers: parakeet-tdt-0.6b-v3 RTFx 73, Kokoro 82M MLX time-to-first-chunk 126 ms (self-reported, unverified, https://huggingface.co/spaces/sonic-speech/README/blob/main/README.md). ChipChat low-latency cascaded on-device pipeline: https://arxiv.org/html/2509.00078v1 .
- Full duplex: NVIDIA PersonaPlex 7B (Jan 2026) 4-bit 5.3 GB, Swift/MLX port, about 68 ms per step on M2 Max (one secondary source) https://awesomeagents.ai/news/personaplex-7b-apple-silicon-swift-mlx/ ; NemotronLabs VoiceChat arXiv 2609.21967 (11B, barge-in about 480 ms claimed by a news page, unverified). Moshi and Sesame: no Mac data found. Prosody understanding: not found.

## 4. Brain
- Consumer EEG: 2025 real-world benchmark (Emotiv EPOC X, Muse S vs research grade): consumer devices less sensitive to task demand, weaker alignment with subjective ratings. https://pubmed.ncbi.nlm.nih.gov/41456250/ . Muse 2 workload preprint positive but not peer reviewed https://arxiv.org/html/2505.07592v2 . Neurable: no independent validation found (IEEE Spectrum https://spectrum.ieee.org/eeg-headphones-neurable-one is journalism).
- Apple ear-EEG: patent filing only (https://9to5mac.com/2025/11/28/airpods-brain-signal-study-patent/). No product. Not a Mac capability.
- Neurofeedback: Cortese 2016, 13 trials, 520 children with ADHD; no significant effect with probably-blinded ratings or sham controls; lab attention SMD 0.13 (-0.09 to 0.36). https://pubmed.ncbi.nlm.nih.gov/27238063/ . 2024 JAMA Psychiatry meta-analysis (38 RCTs) same conclusion. REPORTED. Population is ADHD, not healthy adult learners (different population).
- BCI: Neuralink >20 implanted, 2 in VOICE speech study (Sept 2026 report, unverified); Synchron about 10 implanted (2025) mostly click control; Precision FDA 510(k) limited use 2025; BrainGate/UC Davis speech 43.75% open WER in an open-vocabulary test as reported. https://www.npr.org/sections/health-shots/2025/06/30/nx-s1-5339708/brain-computer-interface-implants-disabilities-neuralink . All for people with paralysis. Learning use: none found.
- tDCS: Horvath 2015 found no reliable single-session cognitive effect in healthy adults (https://www.pubmed.gov/25701175/); contested (Hill 2015 small positive; Brunoni 2014 partial). Effect size: not found by me. tACS, ultrasound: not found.
- DARPA TNT: goal >=30% faster learning; no published learning-outcome results found. https://www.darpa.mil/research/programs/targeted-neuroplasticity-training

## 5. Sleep and memory
- Hu et al. 2020 Psych Bulletin: 91 experiments, 212 effect sizes, N=2004; overall Hedges g=0.29 (CI .21-.38); SWS g=0.27 (.20-.35); NREM2 g=0.32 (.04-.60); no effect in REM or wake. https://pmc.ncbi.nlm.nih.gov/articles/PMC7144680 ; https://www.pubmed.gov/32027149/ ; DOI 10.1037/bul0000223. REPORTED. Works for declarative and skill memory. Cue must be paired with the item at learning; cue during sleep.
- Rasch et al. 2007 (odor, SWS): better recall with odor re-presented in SWS. REPORTED via review snippets. Paller lab: sounds since 2009; 2026 J Sleep Res: concurrent odors and sounds nullified benefit https://faculty.wcas.northwestern.edu/~paller/JSR2026.pdf .
- Home closed-loop TMR: vocabulary at home with wearable EEG, cued pseudowords +8.6% translation accuracy, uncued -4.6% (n not found). https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12592824/ . Whitmore automated SleepStim https://www.biorxiv.org/content/10.1101/2022.06.28.497977.full.pdf . Unsupervised home TMR "mixed" (summary). No consumer-device RCT found.
- INFERENCE: App plus wearable TMR is possible only with sleep staging; Apple Watch stage accuracy is weak for SWS onset timing; open-loop cues risk waking the user (waking removes the benefit). Not a Mac-only feature.

## 6. Body and space
- Passive haptic learning (Starner/Seim): randomized vibrotactile vs visual n=14: timing error 12.1% vs 22.3%, no accuracy difference (arXiv 2406.06720, https://arxiv.org/pdf/2406.06720). Piano n=12 (Seim 2015, https://morse.gatech.edu/assets/p111-seim.pdf). Braille: passive group about one third more accurate than control; 93.3% of letters recognised (secondary source). REPORTED. Needs a glove: not Mac.
- VR meta-analyses: language learning 21 studies, g=0.662 linguistic, 0.570 affective, immersive larger (2026); teacher education g=0.524; practical skills STEM g=0.477 (https://link.springer.com/article/10.1186/s40594-024-00487-2); STEM 2023 g=0.33 with desktop beating HMD; higher-ed g=0.98 with large heterogeneity. https://www.frontiersin.org/articles/10.3389/frvir.2025.1620905/full ; https://pmc.ncbi.nlm.nih.gov/articles/PMC10001289 . REPORTED. Method of loci in VR: not found.
- Embodied learning: vocabulary meta-analysis 52 studies g=0.65 between, 0.27 within (Springer 2026, https://link.springer.com/article/10.1007/s10648-026-10194-9); all-discipline g=0.406 with inflation caveat (https://www.frontiersin.org/articles/10.3389/fpsyg.2025.1658797); gesture observation about as good as performing for L2 vocabulary (https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10669578/).
- Smart glasses: small, uncontrolled, engagement outcomes (Geng et al. 2025, Flinders). Lumilo teacher glasses older. No effect size found. Motion capture coaching: not found.

## 7. Wrist biometrics
- No study found that tests Oura or Apple Watch readiness against learning outcomes. Lab HRV-in-sleep and procedural memory link exists (https://pubmed.ncbi.nlm.nih.gov/31454120/). 2026 Sensors: weak link of wearable HRV to self-reported wellbeing. Cognitive readiness review https://arxiv.org/html/2501.03537v1 . REPORTED. INFERENCE: use sleep duration and self-rated alertness, not HRV scores.

## 8. Privacy and acceptability
- 2026 online experiment, 132 Australian students: strong opposition to camera attention and emotion tracking; autonomy and privacy ranked above learning gains; gaze tracking as disliked as facial emotion. https://arxiv.org/abs/2602.11074 . REPORTED. Interaction-log alternatives may feel less invasive. HICSS 2024 n=108 https://learninganalytics.upenn.edu/ryanbaker/HICSS_2024.pdf . Population: students being monitored by institutions; a self-chosen personal tool is a different case (INFERENCE).
- On-device: MediaPipe, WebEyeTrack, parakeet-mlx, Kokoro, Whisper all run locally. Camera frames need not leave the Mac. INFERENCE.
