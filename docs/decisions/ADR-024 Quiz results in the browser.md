# ADR-024 Quiz results in the browser

Status: accepted 2026-12-27 (asked for by the owner during the T-141 review).

**Decision.** The best result of each quiz is kept in the reader's browser (`localStorage`, key `progress.quiz`) as the number of right answers and the number of questions. The home page shows it next to the module's quiz link: a badge "Passed" from 80% right, otherwise the best result as plain text. The quiz stays open to everyone; it does not wait for the lessons. Nothing is sent anywhere.

**Why.** Readers want to see what they have finished, as with lessons. A lock was considered and dropped by the owner: it would stop readers who already know the subject, and ticking the lessons by hand gets around it.

**Consequences.** This replaces "keeps nothing between visits" in [[ADR-019 Quiz as YAML content]]. When a quiz gains or loses questions, its old result no longer counts and is not shown. A quiz whose questions change but not their number keeps its old result. Lesson progress ([[ADR-023 Course in modules]]) is separate and unchanged. Design: [[2026-12-27-t-155-quiz-result-design]].
