---
status: accepted
date: 2026-12-26
---
# ADR-023 Course in modules

**Decision:** The home page is a course in modules for a reader starting from zero, who knows neither ISO 20022 nor how banks pay each other. Lessons lead to one another (and to their module's quiz), progress is saved per lesson in `localStorage`, and the header links Course, Messages, Flows and Glossary. A map of one payment, from which every message is reached, belongs on the Messages page (T-134). Modules without lessons are not shown. Design: [[2026-12-26-course-design]].

**Why:** The six Start-here steps were one pacs.008 path, built when the site had one message and not changed when Stage 2 added seven. A beginner got no introduction, saw XML second and could not find the other messages.

**Replaces:**
- the six steps and one lesson per step ([[ADR-010 UX direction]], [[ADR-016 Lessons as Markdown content]]);
- the pacs.008 focus of the site ([[ADR-004 Scope pacs.008]]);
- the quiz's back-link lesson ([[ADR-019 Quiz as YAML content]]): a quiz now belongs to a module, and the way back is that module on the home page.

The lesson `check-yourself` is removed, so `/lessons/check-yourself/` stops working, and progress from the six steps is not carried over.

**Calls** (made without the owner):
- **[call]** A lesson's `tool.kind` is `message`, `flow` or `mapping`. The spec also lists `quiz`, but a quiz belongs to a module, so no lesson needs it.
- **[call]** Schema changes that no page uses yet are left to the task that needs them: glossary terms without a message (T-136), `plainTitle` and `group` on messages (T-134).
- **[call]** Module numbers are positions among the shown modules, from 0, so there are no gaps while content is missing.
- **[call]** `quiz/pacs.008` belongs to `reading`, though two questions cover settlement and MT. T-139 revises it.

Added later: the best quiz result next to each module's quiz link ([[ADR-024 Quiz results in the browser]]).

See [[Project Plan]].
