# Polish course (T-140): design

Task: [[Ledger]] T-140. Builds on [[ADR-022 Polish locale]] and [[2026-12-26-course-design]]. Design calls made without the owner are marked **[call]**.

## Intent

A Polish reader can take the whole course, lessons and quizzes, without meeting English text, apart from official ISO definitions and names.

**Non-goals:** glossary, flows, mapping, changelog, sample scenarios and workspace annotations stay English with the notice they have now.

**Anti-goals:** a Polish quiz whose right answer differs from the English one; two Polish words for one thing.

## Quizzes in Polish

- **[call]** A translation is a file of its own, `src/content/quizzes/pl/<id>.yaml`, with text only: `id`, `title`, `summary`, `lastReviewed`, and per question `id`, `prompt`, `options`, `explanation`. The answer, the lesson and the elements come from the English file, so they cannot drift. The alternative, a full copy as with lessons, would need a check for each copied field; `{ en, pl }` pairs in one file would make every quiz file hard to read.
- `check-content`: a Polish quiz has an English twin; the same question ids in the same order; the same number of options in each question. That the options stand in the same order is for the review: no check can see it.
- A quiz page uses the translation when there is one, with no notice and no `lang="en"`. Without one it falls back to English as now.

## Vocabulary

One Polish word for each term, in lessons, quizzes and UI strings. The payment map (T-134) set the first four. **[call]** for the rest.

| English | Polish |
|---|---|
| payer, debtor | płatnik (ISO: debtor, dłużnik only where the word itself is explained) |
| payee, creditor | odbiorca płatności, odbiorca (ISO: creditor, wierzyciel likewise) |
| debtor agent, creditor agent | bank płatnika, bank odbiorcy |
| intermediary agent | bank pośredniczący |
| instructing agent, instructed agent | bank zlecający, bank przyjmujący zlecenie |
| message, message family | komunikat, rodzina komunikatów |
| settlement, to settle | rozrachunek, rozliczyć (płatność) |
| settlement method | metoda rozrachunku |
| clearing, clearing system | rozliczenie, system rozliczeniowy |
| books, balance, account | księgi, saldo, rachunek |
| entry, credit, debit, booked, pending | zapis, uznanie, obciążenie, zaksięgowany, oczekujący |
| notice, statement | powiadomienie, wyciąg |
| nostro, vostro, loro | unchanged |
| cover payment, cover method, serial method | płatność pokrywająca, metoda z pokryciem, metoda szeregowa |
| rejection, return, cancellation request | odrzucenie, zwrot, prośba o anulowanie |
| case | sprawa |
| end-to-end reference | referencja end-to-end |
| remittance information | tytuł płatności |
| element, tag, attribute, schema | element, znacznik, atrybut, schemat |

- Style: plain and neutral, short sentences, no "Pan/Pani"; the imperative or "możesz" where the English says "you". Amounts as `1000,00 EUR`, but codes, references, element names and XML exactly as in the sample.
- An ISO quotation stays in English in `<span lang="en">`, with its meaning in Polish beside it.
- Link texts use the Polish title of the lesson they open.

## Testing

`check-content` rules shown failing once. `check-i18n.ts`: every translated quiz shows its Polish title and question from the YAML and no notice, and scores a full set of right answers as full marks; a translated lesson likewise shows no notice. When every lesson and quiz is translated, the check for the fallback notice moves to content that is still English (a glossary page), and the unit tests keep covering the fallback of lessons and quizzes.
