# Course generation evaluation

December 19–20, 2026 · [Implementation plan](../plans/2026-12-19-2342-feat-course-lesson-design-plan.md)

## What we tested

The [benchmark](../../scripts/evaluate-lessons.mjs) ran the course compiler with the Codex CLI and `gpt-6-luna` in separate temporary libraries. Each run requested the outline and first lesson, then read the saved Markdown, citation cards and Glances. Defaults were intermediate, focused and 30 minutes. The beginner prompt deliberately overrides one default. The survey used a synthetic source. No personal reading history was needed.

Both rounds used the new compiler. Round one exposed problems during implementation. Round two repeated the same prompts after fixes. The experiment does not establish an improvement over a measured version of the old compiler.

| Prompt | First review | Second review | Lessons planned in round two | First lesson words | Round two time |
| --- | ---: | ---: | ---: | ---: | --- |
| Percentage recovery | 18/20 | 20/20 | 1 | 536 | 81 s |
| Campus survey | 17/20 | 19/20 | 1 | 1,056 | 138 s |
| Production support agent | 18/20 | 19/20 | 11 | 1,555 | At least 199 s before retry, then 49 s to resume |

First-round runs took 180, 199 and 269 seconds respectively. Generation time varies with provider load, course scope and review findings. A separate survey attempt failed plan validation before publication. The planner and validation feedback now specify a plain text case description. A fresh run succeeded.

## How the lessons were scored

A separate AI reader for each round assessed the goal, outline, first chapter and available evidence. The second reader did not see the automated scores. Each dimension scores 0 for absent, 1 for misleading, 2 for a substantial gap, 3 for useful with a minor gap and 4 for strong. Each cell shows first → second.

| Case | Fit to goal and level | Correctness and evidence | Sequence | Worked reasoning and mistake | New problem and solution |
| --- | --- | --- | --- | --- | --- |
| Percentage recovery | 3 → 4 | 4 → 4 | 3 → 4 | 4 → 4 | 4 → 4 |
| Campus survey | 4 → 4 | 2 → 3 | 3 → 4 | 4 → 4 | 4 → 4 |
| Production support agent | 4 → 4 | 3 → 4 | 4 → 4 | 4 → 3 | 3 → 4 |

The total went from 53/60 to 58/60. All six published samples scored 100/100 on the [structural checks](../../lib/shared/course-eval.ts). Those checks can detect empty sections, broken references or duplicate text while missing an ambiguous example or weak evidence. A single chapter cannot test repetition between chapters. Optional quizzes were absent. These are subjective artifact reviews, and different readers and stochastic generation can change the scores. Learning, retention and full-course completion remain unmeasured.

## Findings and changes

1. **Percentage recovery.** “I'm a beginner. Why does a 20% loss need a 25% gain to recover? Teach me how to calculate it for any loss.” The first outline retained the intermediate default. The curriculum now has to state the starting level. Round two selected beginner, demonstrated why a 20% rebound only reaches $96 from $80, treated a total loss separately and gave the reader a 30% case to solve.
2. **Campus survey.** “Using the attached field notes, teach me how to decide whether a survey estimate represents the entire campus. Show me how to correct it.” The initial citation showed only the opening sentence. The citation now includes the complete short paragraph with recruitment and response counts. Round two showed why 60% among respondents becomes 40% after enrollment weighting and why selection within groups still matters. The separate practice survey gave 53.5% and 47.5%. The lesson combined the calculation and its limitations in one sitting.
3. **Support agent.** “I know Python and have used an LLM API. Teach me to build, evaluate and operate reliable AI agents in production. I want to build a customer support agent by the end.” The first lesson blurred a customer claim and verified account information. Review now checks the difference. Writers revising a section can see the others. In round two the reviewer withheld a chapter after an unsuccessful revision. Retry reused the eleven-lesson outline and rewrote only the two flagged sections. The chapter includes a reusable task contract, a ticket routing table and a meal-kit delivery exercise.

### Targeted checks after scoring

- A new beginner outline gave a pass criterion without disclosing the answer. The survey outline named enrollment and respondent denominators explicitly, though one concept still contained a worked estimate. The criterion itself withheld the practice answer.
- The support table labeled “How long do returns take?” as answerable despite ambiguity between a return window and refund processing. An initial recheck missed this. The reviewer now reads each decision without its rationale first. In a live replay with the saved chapter and a reconstructed section plan, it flagged the row. The rewrite made the decision conditional, asked which timeframe the customer meant and escalated if the published policy was unavailable. The next review returned no repairs.
- These checks exercised specific stages. The published samples and their scores above were kept unchanged.

## Reproduce

Run from the repository root with the Codex CLI signed in. Each command makes live model calls and prints its temporary directory. A completed run leaves `report.json` there, with the outline, structural results and the path to the chapter. To resume an interrupted run, append that directory's basename as a fourth argument after the case name. Timing for a resumed run covers only that invocation.

```sh
node scripts/evaluate-lessons.mjs --live percentages
node scripts/evaluate-lessons.mjs --live sampling
node scripts/evaluate-lessons.mjs --live agents
```

The survey fixture has 800 commuters and 200 residents enrolled. At a dorm entrance, 48 out of 60 resident respondents and 12 out of 40 commuter respondents favored later dining hours. Participation was voluntary and limited to passersby. See the script for the full text.

For teaching scores, give a fresh reader the goal, outline, chapter and citation cards without the structural score. Ask for one score and a concrete observation per dimension using the rubric above. Verify the calculations against the supplied counts and follow each worked decision using only what the learner sees.

The full automated suite passed with 1,059 tests across 106 files. TypeScript, lint for changed code and the Git whitespace check passed.
