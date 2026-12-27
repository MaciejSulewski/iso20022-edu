# Quiz result on the home page (T-155)

Date: 2026-12-27. Asked for by the owner during the T-141 review.

## Decided by the owner

- The home page shows, next to a module's quiz link, the reader's result, with a badge when the quiz is passed.
- Passed means at least 80% right.
- The quiz is not locked behind the lessons.

## Design

- **What is kept:** the best result per quiz, in this browser only. Key `progress.quiz`, value `{ "<quiz id>": { "correct": 5, "total": 6 } }`. No answers, no dates.
- **When:** on "Check my answers". A better share of right answers replaces the stored one; a worse one does not. **[call]** An attempt with a different total (the quiz was changed since) replaces the stored result whatever its share, because the old one is about another quiz.
- **Stale results:** the home page shows a result only if its total equals the quiz's present number of questions. **[call]**
- **Nothing answered:** a check with no option picked stores nothing. **[call]**
- **Reading:** the same rules as for lessons: broken JSON or impossible values count as no result, a blocked storage does not throw, and the home page reads after mount, on back/forward and on changes in another tab.
- **Shown:** after the quiz link, in text, not by colour alone.
  - passed: check mark (decorative) and "Passed: 5 of 6" / "Zaliczony: 5 z 6", in a small bordered badge
  - not passed: "Best result: 3 of 6" / "Najlepszy wynik: 3 z 6", plain muted text
  - not taken: nothing
- **Lesson progress is untouched:** the bar and "2 of 19 lessons done" count lessons only.
- **Texts that become false:** `quiz.intro` says "Nothing is saved". New text: "Your best result is kept in this browser." / "Najlepszy wynik zostaje zapisany w tej przeglądarce."
- **Documents:** a new ADR-024 replaces "keeps nothing between visits" of ADR-019. The code map and the landing page line in the Project Plan name the quiz results.

## Code

- `src/lib/progress.ts`: `parseResults`, `loadResults`, `saveResult`, `passed` beside the lesson functions, with unit tests (threshold: 4 of 5 passes, 4 of 6 does not, 5 of 6 does).
- `Quiz.tsx`: new prop `id`; saves on submit.
- `Course.tsx` and `index.astro`: `quizHref` becomes `quiz: { id, href, total }`; two labels.
- `check-quiz.ts`: take the quiz, go home, read the badge; a worse second attempt keeps the best; under 80% shows no badge; broken storage; the Polish page; axe with a badge and with a plain result; no overflow at 390 px. Totals and answers come from the YAML.

## Not included

A lock, a list of attempts, results for single questions, a course total for quizzes, a reset button.
