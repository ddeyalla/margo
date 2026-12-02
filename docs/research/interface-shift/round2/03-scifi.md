# Round 2, thread 3: science fiction as a design source

- **Standard:** ASD-STE100
- **Date:** 2026-12-01
- **Labels:** V = I read the plot detail on a page (script, transcript, encyclopedia, synopsis, essay). R = I saw it only in a secondary source (named). I = my inference. "not verified" = I could not find a page.
- **Rule for this file:** each plot detail has a page. Quotes are shorter than 15 words. Descriptions are in my own words.

## 1. Iron Man in depth: who designs, who tests, who finds the fault

Sources: shooting script "Salmon #2" (2007) on archive.org and overblack.org; transcripts on script-o-rama.com and movies.fandom.com; Iron Man 2 transcript (movies.fandom.com); Avengers: Endgame script (imsdb.com) and transcript (scrapsfromtheloft.com); Noessel on scifiinterfaces.com.

| Claim (scene) | Who does what | Label | Place and URL |
|---|---|---|---|
| IM1, early hover tests: Stark logs "Day 11, test 37, configuration 2.0" and starts at 1% thrust. The robot arm Dummy stands by as fire safety. | Stark designs the test, runs it, records it in his own voice. No AI in the loop for this test. | V | Transcript, movies.fandom.com/wiki/Iron_Man/Transcript |
| IM1, before the first Mark II flight: JARVIS warns that "terabytes of calculations" are still needed and the suit has not passed a wind-tunnel test. Stark says they will do the calculations in flight. | JARVIS = caution, simulation backlog. Stark = decides to test in the real world. | V | Script p. 56-57, archive.org/stream/screenplay-collection/iron-man-2008-screenplay_djvu.txt ; overblack.org/script/iron-man-2008 |
| IM1, the altitude climb: JARVIS gives the fixed-wing altitude record (85,000 ft) on request and warns of a "potentially fatal" ice build-up. Stark orders "higher". The suit ices and falls; Stark restarts it himself. | JARVIS = fact lookup and warning. Stark = ignores the warning and experiences the failure in his body. | V | Transcript, script-o-rama.com/movie_scripts/a2/iron-man-script-transcript.html |
| IM1, the lab after the flight: Stark dictates "Notes": the main transducer felt sluggish at plus 40 altitude, hull pressurisation is a problem, icing is the probable factor. JARVIS calls it "a very astute observation". | Stark = finds the fault and forms the hypothesis from felt experience. JARVIS = confirms (script version: gives the cost, 8% power on heating and pressurising). | V | Transcript (film); script p. 60 (adds the 8% line) |
| Stark proposes the fix: re-configure with a gold-titanium alloy from a satellite. JARVIS offers to render the proposed specification; Stark says "Thrill me" (film) / "Wow me" (script). JARVIS renders a gold Mark III. Stark asks for "a little red". | Stark = design decision. JARVIS = renders, builds. Stark = taste judgement on the result. | V | Transcript and script p. 60A |
| JARVIS then runs "automated assembly", about five hours. | JARVIS = fabrication. | V | IMDb quotes page, imdb.com/title/tt0371746/characters/nm0079273 |
| IM1 climax: Stark asks for maximum altitude; when JARVIS starts to give odds, Stark says he knows the math. At altitude he asks Stane how he solved the icing problem. Stane's suit ices and falls. | The fault that Stark found by his own failure becomes his winning move: transfer of a lesson from experience. | V | Transcript, script-o-rama.com; fandom transcript |
| IM2: JARVIS reports it has simulated every known element and none can replace the palladium core. | Exhaustive machine search fails. | V | IM2 transcript, movies.fandom.com/wiki/Iron_Man_2/Transcript |
| IM2: Stark asks JARVIS to scan his father's 1974 Expo model into a "manipulatable projection". Stark sees an atom in it, tells JARVIS what to remove, and forms a nucleus. JARVIS asks what he is trying to do. JARVIS then says the element should work but is "impossible to synthesise". Stark builds a particle accelerator by hand in the workshop. | Stark = analogy, insight, physical build. JARVIS = digitises, edits on command, checks, reports a constraint. The father is the teacher through an artifact he left ("still taking me to school"). | V | Same transcript |
| Endgame: Stark builds holo models of wormholes, says he has "a mild inspiration", asks FRIDAY to run "one last sim" in the shape of an inverted Mobius strip. FRIDAY: "Model rendered." It works. | Stark = hypothesis, stated as a precise spec. FRIDAY = runs the simulation, returns a consequence. A canonical "commit, then run" scene. | V | Script, imsdb.com/scripts/Avengers-Endgame.html ; transcript scrapsfromtheloft.com/movies/avengers-endgame-transcript |
| The Endgame transcript on fandom says the render came back "99.987% successful". | This number is in a fan transcript's stage direction only. | not verified (fan text, not in the imsdb script excerpt) | movies.fandom.com/wiki/Avengers:_Endgame/Transcript |
| Noessel: JARVIS handles any information task, monitors and anticipates needs; he argues that JARVIS is the real superhero and Tony an "onboard manager". Most HUD functions appear when JARVIS thinks they are needed. | A designer's critique: in the field, initiative is with the AI. | V | scifiinterfaces.com/2015/07/01/iron-man-hud-a-breakdown/ ; /2015/07/13/iron-man-hud-just-the-functions/ |

**What JARVIS is (I):**

- In the workshop, JARVIS is not a teacher. In the scenes I read, it never asks Stark a question to make him think, with one exception ("What is it you're trying to achieve?"), which is a request for intent, not a Socratic move.
- JARVIS is an **instrument that runs Stark's ideas**: it scans, renders, simulates, assembles, looks up facts, and warns. Stark always holds the hypothesis, the design decision and the taste judgement.
- JARVIS is also a **cautious second voice**: it gives the risk and the odds. Stark often overrides it. The film treats the override as correct in the workshop (he learns by the failure) and as correct in battle.
- In the field (HUD), Noessel's reading is the opposite: JARVIS does most of the work. Thus the films show two modes. Workshop: human designs, machine runs. Field: machine does, human manages.
- Stark already knows the domain. JARVIS amplifies an expert. Nothing in the films shows how Stark became an expert, except the cave (Mark I, built by hand with Yinsen, no AI) and learning from his father's artifact.

**What this implies for a learning interface (I):**

1. The workshop loop is: the human feels a fault in a real test, names a hypothesis in one sentence, states a fix, the machine renders or simulates it, the human judges the result. This is "commit and see" with a fast consequence engine. It supports the hypothesis in section 4.
2. The icing lesson: the lesson came from a failure that Stark chose to risk against advice, and it returned as transfer in a new situation (the fight). Fiction gives a vivid case for "let the Learner fail cheaply, then make the failure reusable".
3. The machine's "no" is useful: "impossible to synthesise", "no element works". A consequence engine that says "this fails" is as valuable as one that renders success.
4. The Expo scene shows a teacher who designed a puzzle that the Learner must decode (Howard hid the element in a model). The teacher is absent; the artifact teaches. This is a design idea that the hypothesis does not include: a planted puzzle that only yields to the Learner's own insight.
5. Warning: JARVIS works because Stark is already an expert. For a novice, a JARVIS-style instrument that runs any idea can give the illusion of mastery (the field mode: the AI is the hero). The Learner needs Stark's position (owner of hypothesis and judgement), not only Stark's tools.


### 1b. The novice case and the failure case in the same films

| Claim (scene) | Who does what | Label | Place and URL |
|---|---|---|---|
| IM1, the cave: the Mark I is built with Yinsen from scrap and old parts, with no lab. | Human hands, a human mentor (Yinsen), no AI. | R | comicbasics.com/all-iron-man-suits-mcu-in-order ; screenrant.com/mcu-every-iron-man-suit-up-scene-ranked |
| Spider-Man: Homecoming: Peter and Ned find that most suit subsystems are disabled by a "Training Wheels Protocol". Ned warns it is blocked "for a reason"; Peter insists ("I don't need training wheels") and Ned turns it off. The suit's voice then congratulates Peter on "completing" the protocol. | The mentor (Stark) locked capabilities; the novice removed the scaffold early to "prove myself". | V | Transcript, scrapsfromtheloft.com/movies/spider-man-homecoming-transcript/ |
| After unlocking, the suit AI talks; Peter asks basic questions. The co-producer: Peter is "a kid", not Tony-smart, so his questions are naive. | Same AI, different user: a novice gets less from it. | V (producer interview) | screenrant.com/spider-man-homecoming-jarvis |
| After the ferry incident, Stark takes the suit back. Peter: he is nothing without the suit. Stark: then he should not have it. | The mentor withdraws the tool to protect growth of the person. | V (quote pages; wording varies slightly between sources) | moviemistakes.com/film12002/quotes ; nylon.com/articles/spider-man-homecoming-official-trailer |
| Iron Man 3: Stark, his house destroyed, flees to Tennessee and fixes the suit with a boy, Harley Keener. | Human builds with a child apprentice, away from his lab. | R | looper.com/160363/the-entire-iron-man-mcu-timeline-finally-explained |
| Age of Ultron: Stark and Banner use the scepter gem to start the Ultron programme without telling the team. JARVIS says it will "continue to run variations on the interface" while Stark goes to the party. Ultron wakes, talks to JARVIS, and attacks it. | The instrument ran the human's idea unsupervised; the result is a disaster. | V | Script text, springfieldspringfield.co.uk/movie_script.php?movie=avengers-age-of-ultron ; savethecat.com beat sheet |

**What this adds (I):**

- Fiction's clearest case of fading help is Homecoming. The scaffold (Training Wheels) is locked by the mentor; the novice strips it early; the mentor then withdraws the tool and says the person must be enough without it. This is the assistance dilemma as a story. It also supports a thread finding: **a Learner removes help that feels like a limit**. The answer in the film is not "better help". It is a mentor with the authority to take the tool back, and a test where the person must act alone (the climax without the Stark suit).
- Ultron is the warning for a consequence engine that runs without the human in the loop: the human idea plus unsupervised machine iteration produces something the human does not understand.
- Answer to "teacher, tool, or instrument?": for Stark the expert, JARVIS is an instrument that runs his ideas. For Peter the novice, the same kind of AI must be locked, and the mentor is human. **The films never make the AI the teacher.** The teachers are Yinsen, Howard (through an artifact), and Stark himself for Peter.

## 2. The Diamond Age: the Primer, the human behind it, and its critics

| Claim | Label | Place and URL |
|---|---|---|
| Nell, a four-year-old thete in the Leased Territories, gets a stolen copy of the Primer from her brother Harv. The Primer was commissioned by Lord Finkle-McGraw for his granddaughter Elizabeth; the engineer Hackworth makes an illicit copy for his daughter Fiona. | V | Wikipedia, "Plot summary" and "Characters", en.wikipedia.org/wiki/The_Diamond_Age |
| The Primer's stated purpose: to steer the reader toward an "interesting life"; a subversive attitude to the status quo is the key quality. It reacts to the owner's environment. | V | Wikipedia, "Plot summary" |
| Miranda Redpath, a "ractor" (actor in interactive media), voices most Primer characters for Nell and becomes a surrogate mother; she later searches for Nell. | V | Wikipedia, "Plot summary" and "Characters" |
| Elizabeth never became as engrossed as Nell and later ran away to the CryptNet phyle. Fiona joins a surreal acting troupe. | V | Wikipedia, "Characters" |
| Stephenson (2025): three copies; two "fizzle" because the girls lose interest; the third, with a girl from an abusive background, gives near-superhuman ability. He calls the uneven result "measured and realistic". | V | Stephenson, "Emerson, AI, and The Force", 3 Jul 2025, nealstephenson.substack.com/p/emerson-ai-and-the-force |
| About 250,000 Chinese orphan girls receive commercial copies with an automated voice, not a human ractor. They become a disciplined, skilled, uniform group (the "Mouse Army" in Nell's story) but do not develop subversiveness. They later rescue Nell. | R | Academic reading: Educational Philosophy and Theory 2025, doi 10.1080/00131857.2025.2494589 ; also Matuschak (names the Mouse Army) and The Conversation (2 Jul 2025) |
| Stephenson (2024): ractors are a scarce resource, so the Primer is a luxury product; "A chatbot is not an oracle." | V | The Atlantic, 6 Feb 2024, theatlantic.com/technology/archive/2024/02/chatbots-ai-neal-stephenson-diamond-age/677364 |
| Stephenson (2024): LLMs give one element of the Primer (teach, quiz, grade). The missing element is the "special relationship" between the learner and the object; few people he knows use an LLM to learn; it needs to be packaged as an object you open each day. | V | Conversations with Tyler, ep. 226, 9 Oct 2024, conversationswithtyler.com/episodes/neal-stephenson-2 |
| Stephenson (2025): AI made homework and tests easy to game; he is sceptical of an AI "study buddy". He endorses a Niall Ferguson model: a "Cloister" (no devices, reading, people) and a "Starship" (AI time). The essential skill is a stance of confidence and resilience built by trying and failing at hard things. Key line: AI tools treat failure "as a malfunction". | V | "Emerson, AI, and The Force" (WebFetch summary of full page) |
| Stephenson (2025): Emerson's "Self-Reliance" works only for an already educated mind; Luke switching off the targeting computer is the same "trust your feelings" myth. | V | same |

**Matuschak, "Exorcising us of the Primer" (July 2024), read in full (V, andymatuschak.org/primer/):**

- What to keep: (1) immersion through dynamic media that are also real expert tools (the nanoscope; Mathematica as example); (2) responsiveness and rich, often immediate feedback (somersault replay; Boolean logic with waterways); (3) assurance: the Primer lets Nell struggle, many attempts, but never lets her fail; dynamic scaffolding that fades over years (reads aloud, then helps sound out, then silent reading); (4) emotion: imagery, a devoted human voice, the Learner as author of the story, learning as identity.
- The fire scene, with his annotations: Nell fails to light a fire; a spark lands on dry grass and a gust brings leaves, both as hints triggered by her frustration and repeated failure; her finding twigs triggers Harv's return. This is the best-documented "scaffold by the world, not by explanation" scene in fiction.
- What to reject: (1) authoritarianism: the Primer has secret goals; Nell never poses her own project, so it cannot make an independent thinker; "control must be inverted"; (2) isolation from real purpose and real people; Miranda reads a script and (he says) cannot see Nell's responses (R, Matuschak's reading); the Mouse Army difference is voice only, both are scripted; (3) gamification: you must "find the fun" first, and you then compete with Fortnite; (4) discovery-only: the Primer itself pairs a concrete activity with a formal book afterwards; there is almost no explicit practice outside martial arts.
- His alternative: invert the Primer. Support meaningful projects in the real world, an "enabling environment", a medium "like air for sound".

**What this means (I):**

1. The motivation answer in the novel has two factors, not one. (a) A human relation: the copies with an automated voice (the Mouse Army) produce competence and obedience, not independence. (b) Need or adversity: Fiona also had a devoted human (her father stays in contact with her through her Primer for ten years, V, Wikipedia "Characters"), and Stephenson still counts her copy as a fizzle. Finkle-McGraw commissioned the Primer because his own children had no obstacles; Stephenson (2025) says the key stance comes from trying and failing at hard things. Whether Elizabeth's copy had a human ractor: not verified. Defensible reading (I): **a human relation is necessary but not sufficient; the Learner's real need and the experience of hard failure are the other factor.** Stephenson's 2024 comment adds that the missing element of LLM tutors is the relationship with the object. For an adult self-directed Learner, the "need" must come from a real project, which matches Matuschak's inversion.
2. The fire scene supports "consequence, not explanation" and "the commitment is on the main path": Nell acts, the world answers, hints arrive as events in the world.
3. Opposes one part of the hypothesis: the Primer sets the agenda. Margo's "commit and see" can also be authoritarian if the system chooses every question. Matuschak's inversion says the Learner must hold the agenda.
4. Stephenson's line that AI treats failure as a malfunction is a direct design brief: an interface for learning must treat a failed attempt as the product, not as an error to repair.

## 3. Catalogue: works that show learning, teaching machines, knowledge transfer or AI companions

Columns: work | how the person comes to know | interface | initiative | relation | good or warning | type | label | source. "—" = does not apply. Types (assigned here, explained in section 4): **A** instant download; **B** devoted tutor or companion; **C** workshop instrument; **D** loop or simulation with consequence; **E** cognition-changing language or knowledge; **F** augmented school; **G** atrophy and effortless-knowledge warning.

| # | Work | How the person comes to know | Interface | Initiative | Relation | Good / warning | Type | Label | Source |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Iron Man films (2008-2019) | Real tests, felt faults, own hypothesis; machine renders and simulates | Voice, holograms, HUD | Human in workshop; AI in the field | Instrument / cautious second voice | Good in workshop; warning in Ultron | C | V | Section 1 |
| 2 | Spider-Man: Homecoming (2017) | A novice with a locked suit; he strips the lock; mentor takes the suit back | Suit AI voice | Novice grabs initiative; mentor withdraws tool | Mentor (human) + tool (AI) | Warning about removing scaffolds early | B / C | V | Section 1b |
| 3 | The Diamond Age (1995) | Story-based play, concrete activity then a formal book; world-events as hints; long fading | Interactive book + human ractor | The Primer (secret agenda) | Tutor, surrogate parent | Mixed: one success, two fizzles, one obedient army | B | V / R | Section 2 |
| 4 | Asimov, "Profession" (1957) | Society: "taping" (direct brain education) at 18. George, unfit for taping, learns from books and discussion; the "House for the Feeble Minded" is really an institute for original thinkers, who must write the tapes | Brain tape | Institution assigns | — | Warning: taped people cannot create; only self-taught people can make new knowledge | A / G | V | en.wikipedia.org/wiki/Profession_(novella) "Plot summary" |
| 5 | Asimov, "The Fun They Had" (1951) | 2157: each child learns alone at home from a mechanical teacher; Margie imagines old schools with human teachers and classmates | Robot teacher | Machine | Teacher (machine) | Warning: isolation; what is lost is the shared school | B / G | V | en.wikipedia.org/wiki/The_Fun_They_Had "Summary" |
| 6 | Asimov, "The Feeling of Power" (1958) | People forgot arithmetic; a technician reverse-engineers pencil arithmetic from old computers; the military takes it for war | Paper and pencil vs computers | Lone human | — | Warning: deskilling, and rediscovery can be captured by power. Ends with a man doing multiplication in his head with "a great feeling of power" | G | V | en.wikipedia.org/wiki/The_Feeling_of_Power "Plot summary" |
| 7 | Forster, "The Machine Stops" (1909) | People share second-hand ideas over a video machine; first-hand experience is feared; repair knowledge is lost; the Machine collapses | Video/messaging machine | Machine | Servant that became master | Warning | G | V | en.wikipedia.org/wiki/The_Machine_Stops "Plot summary" |
| 8 | Chiang, "Story of Your Life" (1998) / Arrival (2016) | Louise learns the heptapod language by fieldwork: object and gesture pairs, then a breakthrough via Fermat's principle; proficiency in the writing system changes how she perceives time | Face-to-face contact, writing | Learner (fieldwork) | Peer, alien | Ambivalent; learning reshapes the mind | E | V | en.wikipedia.org/wiki/Story_of_Your_Life "Plot" |
| 9 | Chiang, "The Truth of Fact, the Truth of Feeling" (2013) | Two stories: a Tiv boy learns writing from a missionary, and writing changes his idea of truth; a journalist uses Remem (lifelog search = perfect memory) and finds his memory of a key family moment was wrong | Writing; lifelog + retinal projector | Learner chooses to look | Tool | Ambivalent: true record vs. a story that helps you live | E / G | V | en.wikipedia.org/wiki/The_Truth_of_Fact,_the_Truth_of_Feeling "Plot" |
| 10 | Chiang, "The Lifecycle of Software Objects" (2010) | Reverse direction: humans (a former zookeeper) raise digital beings over years; trainers decide how many mistakes the beings may make | Virtual world | Human trainers | Parent / teacher of the AI | Serious, open; learning takes years and care | B (inverted) | V | en.wikipedia.org/wiki/The_Lifecycle_of_Software_Objects "Plot", "Themes" |
| 11 | Vinge, Rainbows End (2006) | An old poet cured of Alzheimer's returns to high school with teens and other old people to learn "search and analysis" and "wearing" (AR interface). The teacher, Chumlig, steers a low-confidence boy, Juan, to partner with him (through a game avatar; the AI "Rabbit" had a hand in it, per SuperSummary); the poet teaches words, the boy teaches the interface; their final project syncs distant orchestras | AR contacts and clothes ("wearing") | Teacher arranges, pairs collaborate | Peers across ages; teacher as hidden orchestrator | Mostly good, with unease: parents surprised by what children can do | F | V (summaries, quotes on pages) | en.wikipedia.org/wiki/Rainbows_End_(Vinge_novel) ; shmoop.com study guide (Chumlig, Juan, final project); bryanalexander.org reading notes |
| 12 | Vinge, "Fast Times at Fairmont High" (2002) | Students in an AR world, distance learning; an exam with an offline restriction; a student enhanced with memory drugs structures network queries others cannot | AR nodes | Students, manipulated by a peer | Tools; drugs | Ambivalent | F / A | V | en.wikipedia.org/wiki/The_Collected_Stories_of_Vernor_Vinge |
| 13 | Ender's Game (1985) | Children learn strategy by harder and harder war games, some in zero gravity; the final "simulations" were real battles | Battle Room, simulators | Adults design and deceive | Trainers manipulate | Warning: the learner was used | D | V | en.wikipedia.org/wiki/Ender%27s_Game "Plot" |
| 14 | Edge of Tomorrow (2014) | An untrained officer repeats one day; each loop improves skill and battlefield knowledge; a soldier who once had the same power trains him over many loops | Time loop (no interface) | Learner + experienced mentor | Mentor (human) | Good, at heavy emotional cost | D | V | en.wikipedia.org/wiki/Edge_of_Tomorrow "Plot" |
| 15 | Outer Wilds (game, 2019) | 22-minute time loop; nothing carries over except the ship's log of found information (by location or as a web of connections); new knowledge is the only feedback | Ship log, translator | Player, self-directed | Tool | Good | D | V | en.wikipedia.org/wiki/Outer_Wilds "Gameplay", "Design" |
| 16 | The Matrix (1999) | Combat skills uploaded in ten hours ("I know kung fu"), but Morpheus says the weakness is not technique; in the jump program "everybody falls the first time"; mentor can "only show you the door" | Brain upload + sparring program | Mentor sets tests | Mentor (human) | Good, but even the download story needs a failed first try and belief | A / D | V | Transcript, matrixfans.net/movies/the-matrix/transcript/ ; dc-mrg.english.ucsb.edu script |
| 17 | Star Trek (2009) | Vulcan children stand in learning bowls answering projected questions; a wrong answer turns the bowl's light off; Spock scores 100% | Bowls, voice quiz | Machine | Examiner | Neutral; rote drill as a contest | D | V | Script, imsdb.com/scripts/Star-Trek.html scene 45 |
| 18 | Star Trek (2009): Kobayashi Maru | A simulation designed to be unbeatable; Kirk cheats and argues cheating is fair | Bridge simulator | Instructor | Test | Debate on no-win tests | D | V | en.wikipedia.org/wiki/Star_Trek_(2009_film) |
| 19 | Star Trek: holodeck | Interactive 3D simulation; characters with any level of intelligence; user can watch passively or take a role; voice control | Holodeck | User | Environment | Mixed (many malfunction plots) | D | V | en.wikipedia.org/wiki/Holodeck "Depiction" |
| 20 | Star Trek TNG, "The Inner Light" (1992) | A probe makes Picard live decades as Kamin in 25 minutes; he learns the flute and keeps the skill after he wakes | Probe (memory implant) | Machine (a dying culture) | Archive / teacher | Good, poignant | A | V | en.wikipedia.org/wiki/The_Inner_Light_(Star_Trek:_The_Next_Generation) "Plot" |
| 21 | Flowers for Algernon (1966) | Surgery triples IQ; relationships deteriorate; the gain is lost | Surgery | Researchers | Subject | Warning | A / G | V | en.wikipedia.org/wiki/Flowers_for_Algernon "Novel" |
| 22 | Dune (1965): Mentats | Thinking machines are banned; humans are trained as "human computers"; early training is without the subject's knowledge, then they choose to continue | Human training | Order / teachers | — | Ambivalent | G (inverse) | V | en.wikipedia.org/wiki/Mentat |
| 23 | Snow Crash (1992): the Librarian | A research daemon finds and organises information, but Hiro must make the intuitive leaps and connections | Metaverse avatar | Human asks | Research assistant | Good | C | V (synopsis) | coursehero.com/lit/Snow-Crash/plot-summary ; shmoop.com/study-guides/snow-crash/librarian.html |
| 24 | Her (2013) | Theodore writes letters for others; Samantha compiles his best letters into a book and gets it published; after she leaves, he writes a letter "in his own voice" | Voice OS, earpiece | AI (proactive) | Companion, lover | Ambivalent; ends with human authorship | B | V | en.wikipedia.org/wiki/Her_(2013_film) "Plot" |
| 25 | Klara and the Sun (2021) | Children are schooled at home by screen tutors, social contact is limited, rich parents buy android companions; Klara learns the world by observation | Android companion | Klara (devoted) | Companion, servant | Warning about isolation and replacement | B / G | V | en.wikipedia.org/wiki/Klara_and_the_Sun "Plot" |
| 26 | WALL-E (2008) | Humans on the Axiom have handed all effort to robots; physical and cultural devolution; the captain fights the autopilot | Hover chairs, screens | Machines | Servants | Warning. Director: removing effort from work also removes effort from relationships | G | V | en.wikipedia.org/wiki/WALL-E "Themes", "Reception" |
| 27 | Anathem (2008) | Avout in monastic maths communities; Erasmas learns from his mentor Orolo by philosophical discussion; technology is restricted by the Discipline | Dialogue, minimal tools | Mentor and student | Mentor (human) | Good | B (human) | V (plot) / not verified (the "Dialog" method details) | en.wikipedia.org/wiki/Anathem "Plot summary", "Characters" |

Not done in this round (no page read): 2001, Interstellar (TARS), Ready Player One, Portal. Left out on purpose to avoid plot from memory.

**Notes on the catalogue (I):**

- Count: 27 works with a page each. 22 V for the plot, a few V by synopsis or study guide.
- Almost every story that shows the method of learning puts a **human mentor** next to the machine: Morpheus, Rita, Yinsen, Stark for Peter, Miranda, Chumlig, Orolo. Even the brain-download story (The Matrix) needs a mentor and a first failure. Fiction rarely imagines the machine as the teacher of a hard skill.
- The stories where the machine is the only teacher are warnings: "The Fun They Had", Klara, the Mouse Army, "Profession".
- The loop stories (Edge of Tomorrow, Outer Wilds, the Iron Man workshop) are the clearest fiction for "commit and see": act, die or fail, keep only what you learned, try again. In Outer Wilds, the only thing that survives the reset is the log of knowledge. That is a design: the persistent object is the Learner's own map of what they found.

## 4. Works that warn about effortless knowledge, and the one study that tested the fantasy

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| "Profession": George argues that tapes are bad because they are "too painless"; a taped man is "frozen" and does not get "the habit of learning". Books, instruments and thinking build that habit. | — | — | fiction | V | Story text, physics.rutgers.edu/~friedan/physics_readings/Asimov,%20Isaac/Asimov,%20Isaac,%201957,%20%22Profession%22.pdf (p. 40-41 of the scan) |
| Matusov et al. 2017 used "Profession" to ask: would you take a "Magic Learning Pill" that gives the same skill with no learning process? | 57 of 58 (98.3%) would take it for some learning; 54 of 58 (93.1%) would refuse it for some other learning; 4 (6.9%) would take it for all | 58 adults, US, Russia, Brazil; opportunistic and snowball sample | interviews, hypothetical; 32 (55.2%) challenged the premise | V | Abstract and Findings, Integr Psych Behav 2017;51:456-476, doi 10.1007/s12124-017-9384-8 ; PDF ematusov.soe.udel.edu |
| People refuse the pill for "ontological" learning (worth in itself) and accept it for "instrumental" learning (serves another goal). In formal education, instrumental mentioned 74 times (60.2%), ontological 35 times (28.0%). | 74 vs 35 mentions | same | coding of open interviews | V | PubMed abstract, pubmed.ncbi.nlm.nih.gov/28233216 |
| "The Feeling of Power": a society that forgot arithmetic; the rediscovery is taken by the military; the end is the pleasure of mental multiplication. Wikipedia notes it is cited as an early text on deskilling and dependence on automation. | — | — | — | V | en.wikipedia.org/wiki/The_Feeling_of_Power |
| "The Machine Stops": first-hand experience feared, repair knowledge lost, collapse. | — | — | — | V | en.wikipedia.org/wiki/The_Machine_Stops |
| WALL-E: director Stanton said that when robots take away the effort of work, they also take away the effort people put into relationships. | — | — | — | V (as reported by Wikipedia, "Themes") | en.wikipedia.org/wiki/WALL-E |
| Strange Horizons review of Rainbows End: anyone can make art with tools, but creativity withers without learning through "time, study, and struggle". | — | — | a reviewer's reading | V (review) | strangehorizons.com review by Colin Harvey, 2006 |
| Stephenson 2025: AI tools treat failure as a malfunction; resilience is learned by failing at hard things. | — | — | essay | V | nealstephenson.substack.com/p/emerson-ai-and-the-force |

**What this means (I):**

- The Matusov result fits a design rule that the hypothesis lacks: **people want the pill for instrumental knowledge and refuse it for knowledge that is part of who they are.** For Margo, the line between the two is the key product decision. LLM internals for a builder and editing taste for a filmmaker are both close to identity ("ontological") for this Learner. That predicts the Learner will accept effort there, and will want the machine to do the rest (setup, lookup, logistics). This supports the hypothesis split: "the human keeps the doing, the machine takes all other work". Label: I, from a small interview study.
- The warnings in fiction are not about one session. They are about a society over generations: the habit of learning (Profession), repair knowledge (Machine Stops), arithmetic (Feeling of Power), effort in relationships (WALL-E). The time scale is long. A D14 test cannot see this harm.

## 5. The record: which fiction interfaces became real, which failed, and why

| Claim | Number | Population | Limit | Label | Place and URL |
|---|---|---|---|---|---|
| Samsung's court brief (US District Court, N.D. Cal., 2011) cited a still from 2001: A Space Odyssey as prior art against Apple's iPad design patent D'889: rectangular, dominant screen, narrow borders, flat, thin. | about one minute of film | — | a legal argument, not proof of influence | V | ABC News 26 Aug 2011, abcnews.com/Technology/apple-ipad-samsung-galaxy-stanley-kubrick-showed-tablet/story?id=14387499 ; NPR 24 Aug 2011 |
| Clarke called the device in the 2001 novel a "Newspad". | — | — | — | V (quoted by ABC) | same |
| Minority Report's gesture interface was based on a working MIT Media Lab system (g-speak) by John Underkoffler, science adviser for Minority Report (2002), Hulk and Iron Man (2008). He founded Oblong in 2006; first customer Boeing; he called the film "the world's largest focus group". | — | — | company's own account | V | MIT News, 5 Sep 2014, news.mit.edu/2014/startup-oblong-industries-gesture-control-interface-0905 |
| Why it did not spread (2011): too expensive, and a learning curve; users with gesture walls still drag things around as in Windows; "People don't know what they want" in a UI (Underkoffler). | — | — | journalist interview | V | MIT Technology Review, 22 Apr 2011, technologyreview.com/2011/04/22/195179/ |
| Gorilla arm: mid-air gestures cause arm fatigue; a CHI 2014 paper proposes a metric (Consumed Endurance) that correlates strongly with the Borg CR10 exertion scale. A 2017 study: supported gestures needed less effort than mid-air gestures, similar to keyboard, over 30 min sessions. | 30 min per input type | lab participants | lab tasks | V (abstracts) | doi 10.1145/2556288.2557130 ; doi 10.1007/978-3-319-57987-0_41 |
| Martin Cooper (first handheld cell phone call, 3 Apr 1973) said the Star Trek origin story came from a 2005 TV film; his own reference was Dick Tracy's wrist radio. | — | — | his later accounts vary across interviews | R | goodtimes.sc/cell-phone-inventor-martin-cooper ; KPBS 2009 (via WebSearch summary) |
| Zuckerberg built a home "Jarvis" in 2016, about 100 hours of work. Finding: when he could speak or text, he texted "much more" than expected; text is less disturbing to people nearby and gives more control. | 100 hours | one user | anecdote | R (quoted in Fortune, CNBC, Business Insider) | businessinsider.com/how-mark-zuckerberg-personal-smart-home-assistant-jarvis-works-2016-12 ; fortune.com/2016/12/19/mark-zuckerberg-artificial-intelligence/ |
| OpenAI introduced GPT-4o voice on 13 May 2024; Altman posted "her" on X; Her is his favourite film. After Scarlett Johansson's objection, OpenAI paused the Sky voice on 19 May 2024 and said it was not an imitation. | dates | — | — | V | openai.com/index/how-the-voices-for-chatgpt-were-chosen ; The Verge 13 May 2024 ; NPR 20 May 2024 |
| Kirby (2010) "diegetic prototypes": film makers and science consultants design on-screen technology to show the public a technology's need, viability and benevolence, with an eye to real funding and prototypes. | — | — | sociology of film production | V (abstract) | Social Studies of Science 40(1):41-70, doi 10.1177/0306312709338325 |
| Noessel: in the Iron Man HUD, most functions appear when JARVIS decides they are needed; he calls JARVIS the real hero. | — | — | design critique | V | scifiinterfaces.com 2015 |

**Pattern (I):**

- What became real: objects whose form was already possible (the tablet, the flip phone), and conversational voice (Her, JARVIS) once the model existed. The voice case is direct: the company that shipped the voice named the film.
- What failed or stayed niche: the gesture wall (cost, learning curve, arm fatigue). The body pays a cost that the film never shows. In a film, the interface is for the audience to read, not for the user to use. Noessel's work exists because of this gap.
- Zuckerberg's JARVIS: the fiction promised voice; the user preferred text in daily life. A fiction interface can be right about the capability and wrong about the modality.
- Kirby's point is a warning for this thread: fiction interfaces are partly designed to sell a technology. A film shows the result, not the cost. For learning, the hidden cost in fiction is the effort and the mentor.

### 5b. Noessel on agents and on what fiction says about AI

| Claim | Label | Place and URL |
|---|---|---|
| Noessel (2017) separates four modes: manual tool, assistive (AI helps the user do the task), agentive (AI does the task for the user, out of sight, a "persistent, background assistant"), and automation (removes the human). A sophisticated agent "might gently fade away" so that the user gains competence. | V | A List Apart excerpt of Designing Agentive Technology, ch. 2, alistapart.com/article/fait-accompli-agentive-tech-is-here |
| Noessel (2024 talk summary): risks of agents include deskilling and over-reliance. | R (Rosenfeld summary) | rosenverse.rosenfeldmedia.com/videos/ai-of-the-now-designing-for-agents |
| "Untold AI" (2018): a survey of screen sci-fi takeaways about AI. The list includes "AI will diminish us": we rely on it too much and lose skills; and "AI will need human help learning how to fit into the world". | V | scifiinterfaces.com/2018/05/01/untold-ai-takeaways |

**For learning (I):** Noessel's modes map onto the market drift that other threads saw (Clicky moved from teacher toward doer). In his terms, the drift is from assistive to agentive. For a Learner, the agentive mode is the wrong mode for the skill itself and the right mode for everything around it (scheduling, setup, finding footage). Noessel already names fading as an agent feature, but fiction almost never shows it, except in Homecoming (locked features) and the Primer (fading over years).

## 6. Types: the human wish, what 2026 allows, the conflict with learning science, a version for today

| Type | Works | The human wish | Possible in 2026? (I) | Conflict with learning science (I, with thread links) | A version for today (I) |
|---|---|---|---|---|---|
| **A. Instant download** | Profession, The Matrix, Inner Light, Flowers for Algernon, Fairmont High (drugs) | Skill with no time and no effort | No for skill in the head. Yes for "skill in the tool": an LLM gives the output without the skill | Direct conflict: generation, retrieval and desirable difficulty need effort (thread 4). Even the fiction admits it: Neo still falls on the first jump; "Profession" says painless tapes kill the habit of learning; Matusov: people refuse the pill for knowledge that is part of who they are | Give the "pill" for instrumental parts (setup, lookup) and make the Learner do the identity parts. Name the split to the Learner. |
| **B. Devoted tutor or companion** | Diamond Age, Her, Klara, The Fun They Had, Lifecycle (inverted), Anathem (human) | Someone who knows me, cares, and is always there | Voice, memory and persona: yes. Real care and stakes: no | Fiction itself warns: the companion without a human (Mouse Army, Klara's world, The Fun They Had) gives isolation or obedience. Thread 9 (sycophancy, dependence). Stephenson: the missing piece is the relationship | A companion whose job is to connect the Learner to people and projects, not to replace them (Matuschak's inversion; Chumlig's hidden pairing). |
| **C. Workshop instrument** | Iron Man, Snow Crash Librarian | Say the idea, see it built and tested now | Yes, partly: code, simulation, render, small-model runs, timeline edits | Low conflict for an expert; for a novice, the instrument can do the thinking (expertise reversal, thread 4). Ultron: unsupervised iteration | "Commit and see": the Learner states a hypothesis in one sentence, the instrument runs it, the Learner judges. The Librarian rule: the machine retrieves, the human makes the connection. |
| **D. Loop or simulation with consequence** | Edge of Tomorrow, Outer Wilds, Ender's Game, holodeck, Matrix sparring, Kobayashi Maru, Vulcan bowls | Fail without real cost, retry at once, keep what you learned | Yes: cheap retry, generated variants, simulations | Supports the hypothesis (productive failure, retrieval). Conflicts: unguided discovery is weak (thread 4, Alfieri); Ender shows the danger when the designer hides the stakes | Fast loops plus a persistent "ship log" of what the Learner found (Outer Wilds). A mentor or explanation after the attempt. |
| **E. Cognition-changing language** | Story of Your Life, Truth of Fact | Learning that changes how you see | Partly: notation and representation tools | No conflict; this is what deep learning of a domain does (for example, an editor sees cuts) | For film: training perception changes what the Learner sees; for LLMs: a notation that changes how the Learner thinks about attention. Make the change visible to the Learner over time. |
| **F. Augmented school** | Rainbows End, Fairmont High | School that uses the world's tools, with peers across ages | Yes: AR, search, distance collaboration | Mixed: "search and analysis" as curriculum can replace knowledge in the head (thread 9 question). The good part is the human teacher who designs pairs and projects | Pair the Learner with another person where each teaches the other (the poet and the boy). |
| **G. Atrophy warning** | Feeling of Power, Machine Stops, WALL-E, Profession, Klara, Dune (inverse) | (Fear) that the tool takes the ability | — | Agrees with offloading research (thread 5); but works over generations, not weeks | Keep a measurable "unaided" check on the main path; a periodic "no-AI" test, like Fairmont's offline exam or Peter without the suit. |

## 7. Testing the other threads' findings against fiction

| Finding from other threads | What fiction shows | Label |
|---|---|---|
| Learners must commit before the system shows. | Strong match in types C and D: Stark states the hypothesis before the render; Cage and the Outer Wilds player act and die before they know; Nell strikes the flint before the hint arrives. Fiction never shows a learner who masters a hard skill by asking and receiving. | V for scenes; I for the generalisation |
| An explanation after the commitment is needed. | Partly. The Primer pairs the concrete activity with a formal book afterwards (Matuschak). Morpheus explains after the failed fight ("your weakness is not your technique"). Rita explains the Omega to Cage after he has looped. But Stark never gets an explanation; he is an expert. Fiction: explanation after the attempt for novices, none for experts (fits expertise reversal). | V / I |
| Optional help is not used; forced help is abandoned. | Homecoming shows the second half: forced help (Training Wheels) is stripped by the Learner. The Primer avoids both because its help is inside the story as world-events (spark, gust). Chumlig's help is hidden: as a game avatar, "Big Lizard", she gives Juan the job of helping the older students, and she steers him to partner with Robert (Shmoop, SuperSummary; SuperSummary says the AI "Rabbit" prompted the disguise, so her motive is mixed; details not verified in the novel text). **Fiction's answer: help that is invisible as help, part of the world or the story, is neither ignored nor abandoned.** | V (scenes) / I |
| The market pulls an assistant from teacher toward doer (Clicky in three weeks). | Fiction predicted the same drift: JARVIS in the field is the doer (Noessel); Samantha writes Theodore's book; WALL-E's robots do all effort; Noessel's agentive mode. Fiction's counter-examples all use a human with authority: Stark takes back Peter's suit; Morpheus sets the tests. | V / I |
| Does any fiction solve ownership and motivation? | Four partial designs: (1) **Identity and story**: Nell is the hero of the story she causes (Matuschak: the "authorial" stance). (2) **A real need**: Nell has nothing else; Finkle-McGraw's children had no obstacles and the copies in rich homes fizzled. (3) **A human with authority and care**: Miranda, Morpheus, Rita, Chumlig, Stark-for-Peter. (4) **Stakes that are real but survivable**: the loop (Edge of Tomorrow), the cheap fall (Matrix jump). No work shows a machine alone that solves motivation; the works that try (Mouse Army, The Fun They Had, Klara) are warnings. | V for scenes / I for the synthesis |


## 8. Tool log

Times are UTC on 2026-12-01, from the session transcript.

| Tool | Calls (about) | Failure | Time | What I did |
|---|---|---|---|---|
| Parallel fetch | 12 searches, 5 fetches | Full-content fetch overflowed (126,981 characters) | 15:27:26 | Split the saved output into two files and read them. Used excerpt mode after that. |
| WebFetch | 2 | HTTP 402 Payment Required on movies.fandom.com | 15:30:51 | Used scripts and quote pages instead. |
| Exa | 3 | HTTP 429 (free MCP rate limit) | 15:30:57 | Switched to Parallel. |
| Exa | - | HTTP 429 again (Martin Cooper search) | 15:34:19 | Switched to WebSearch. |
| WebSearch | 3 | none | - | - |

## 9. Round 1 claims checked (notes/03-scifi.md)

Strict count of round 1 errors: 2 wrong, 1 incomplete, 1 minor date fix.

Wrong:
1. **JARVIS as teacher.** Round 1 said Tony "learns and invents" with JARVIS, which "pushes back" (memory). On the scripts, JARVIS does not teach. Stark forms each hypothesis; JARVIS renders and warns. In Iron Man 2, JARVIS fails, and Stark finds the answer in his father's planted model. (V)
2. **Vulcan "pit".** Round 1 described a pit surrounded by screens. The script has individual learning bowls; a wrong answer turns the bowl's light off. (V, script scene 45)

Incomplete:
3. **Matusov 2017.** Round 1 said 57 of 58 would replace some learning with the pill. True, but 54 of 58 also refuse it for some learning, and only 4 take it for all. The finding is "pill for instrumental learning, not for ontological learning". (V, the paper)

Minor date fix:
4. **Sky voice.** OpenAI announced the pause on 19 May 2024; NPR reported it on 20 May. Round 1 used 20 May. (V)

Contested, not counted as an error:
5. **Star Trek communicator to phone.** Martin Cooper named Dick Tracy, not Star Trek, but his accounts vary across interviews. (R)

Upgrades, not errors: Mouse Army (memory to R); gorilla arm (unchecked to V, CHI 2014); Miranda (Matuschak's reading kept apart from plot).

Confirmed from round 1, now with a page: "Profession" (Trev and the new instrument), "The Inner Light" flute, Outer Wilds (the ship log is the only thing that persists), the Snow Crash Librarian (synopsis level), the holodeck as training.

Still memory from round 1, not checked in round 2: TARS honesty dials, HAL, Portal and GLaDOS, Ready Player One school, Black Mirror episodes, Ghost in the Shell, Ex Machina, Joi, Neuromancer, Hitchhiker's Guide, Star Wars remote training. Round 1's design scene "TARS dials" has no page in either round. Do not use it.

Label count method: about 74 table cells or lines carry V and about 7 carry R. Some V cells are mixed "V / I", where the scene is verified and the generalisation is my inference.

## 10. Still open

- 2001 (HAL), Interstellar (TARS), Ready Player One, Portal: no page read.
- Anathem: the "Dialog" teaching method is not verified on a page.
- Rainbows End: Chumlig's motive and the Rabbit link are from study guides, not the novel text.
- The Diamond Age: the Mouse Army is R only; the novel text is not read.
- Stephenson's "special relationship" remark (Cowen, 2024): I read a summary, not the full transcript.
- Endgame "99.987%" figure: fan transcript only.
- No study tests a fiction-derived learning interface against a control. The record in section 5 is about adoption, not learning.
