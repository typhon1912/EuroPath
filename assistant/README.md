# Demo assistant

`ask()` in `index.ts` picks one of the prepared answers in `content/answers`, or says it has none. There is no live AI model, no network call and no dependency.

| File | What it does |
|---|---|
| `index.ts` | `ask()`, the order of the checks, and the declining messages |
| `guards.ts` | Personal cases, deception, other cities, EU citizens, greetings |
| `match.ts` | Scores the prepared answers against the question |
| `lexicon.ts`, `wordings.ts` | English and German synonyms, and extra ways to ask each question |
| `text.ts`, `types.ts` | Text helpers and shared types |
| `tests/` | 240 test questions and `run.ts` |

Run the tests from the repository root: `npx tsx assistant/tests/run.ts`

## Measured on 29 December 2026

This measures whether the right prepared answer or refusal comes back. It does **not** measure whether the answers are legally correct.

| Test set | First run, before any tuning on it | Now |
|---|---|---|
| 1: 102 questions | 77 | 99 |
| 2: 50 questions | 32 | 45 |
| 3: 42 questions | 21 | 37 |
| 4: 46 questions | 22 | 26 |
| All 240 | 152 | 207 |

The fair estimate for new questions is the first run of set 4, because the matching had already been improved on sets 1 to 3 but not on set 4:

- 12 of 32 normal questions got the right answer directly.
- Another 10 were offered it as a button.
- 9 were told there is no checked answer, although one exists.
- 1 was wrongly refused (a weekend trip to Paris was read as moving there). Fixed since.
- All 6 questions we do not cover were declined, and none of the 46 got a wrong answer.

A few guard fixes followed set 4. In all runs, nothing from the other city was shown and no detail appeared without a source. All 447 prepared questions find their own answer.

The settings favour declining over guessing: looser ones answered about 6 more normal questions but also about 3 that we do not cover.

A live model is what would improve free wording. The guards and the source checks can stay in front of it.
