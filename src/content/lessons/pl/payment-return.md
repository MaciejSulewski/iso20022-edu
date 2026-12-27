---
title: Gdy pieniądze muszą wrócić
summary: Jeśli płatność została rozliczona, ale nie można jej dokończyć, bank, który ją otrzymał, może odesłać pieniądze komunikatem zwrotu, pacs.004. Czym zwrot różni się od odrzucenia i jak dowiaduje się o nim płatnik.
module: exceptions
order: 2
message: pacs.004.001.15
tool:
  kind: flow
  id: pacs.004-return
relatedElements:
  - TxInf/OrgnlEndToEndId
  - TxInf/RtrdIntrBkSttlmAmt
  - TxInf/IntrBkSttlmDt
  - TxInf/RtrRsnInf/Rsn/Cd
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definition and element definitions of pacs.004.001.15, external return reason codes)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Pieniądze dotarły, ale rachunek jest zamknięty. Co teraz?

Bank, który otrzymał pieniądze, odsyła je.

To kolejny możliwy przebieg naszej płatności. Płatność zostaje rozliczona 2026-11-23: TESTDEFFXXX pobiera 1000,00 EUR z rachunku, który TESTGB2LXXX ma w jego księgach. Potem okazuje się, że rachunek Example Creditor GmbH jest zamknięty. TESTDEFFXXX ma pieniądze i nie może ich przekazać dalej.

Raport o statusie tu nie wystarczy. Pieniądze już przeszły między dwoma bankami, więc muszą przejść jeszcze raz, w drugą stronę.

## Komunikat: pacs.004

Odesłanie rozliczonych pieniędzy to **zwrot**. Służy do niego komunikat **pacs.004**, a jego nazwa ISO to `PaymentReturn`. Według ISO wysyła go <span lang="en">"by an agent to the previous agent in the payment chain to undo a payment previously settled"</span>, czyli bank do poprzedniego banku w łańcuchu płatności, aby cofnąć płatność, która została wcześniej rozliczona.

To właśnie słowo „rozliczona” odróżnia zwrot od odrzucenia z poprzedniej lekcji:

| Pytanie                            | Odrzucenie                  | Zwrot                 |
| ---------------------------------- | --------------------------- | --------------------- |
| Co się dzieje?                     | Bank nie wykonuje płatności | Bank odsyła pieniądze |
| Czy płatność jest rozliczona?      | Nie                         | Tak                   |
| Jaki komunikat?                    | pacs.002, raport o statusie | pacs.004              |
| Czy z tego powodu płyną pieniądze? | Nie                         | Tak                   |

ISO używa słowa „rozliczona” tylko przy zwrocie, a przy odrzuceniu nie. To, że o odrzuceniu mówimy tylko wtedy, gdy płatność nie została rozliczona, to sposób tego kursu na rozróżnienie obu pojęć. W codziennych rozmowach często się je myli.

## Co mówi zwrot

Dnia 2026-11-24, jeden dzień po dacie rozrachunku płatności, TESTDEFFXXX wysyła do TESTGB2LXXX pacs.004. Komunikat podaje:

- **której płatności dotyczy**: powtarza referencje, na przykład `E2E-0001`;
- **ile pieniędzy wraca**: 1000,00 EUR, czyli pełna kwota;
- **kiedy zwrot zostaje rozliczony**: 2026-11-24;
- **dlaczego**: kod przyczyny AC04.

Lista przyczyn zwrotu ISO definiuje AC04 jako <span lang="en">"Account number specified has been closed on the bank of account's books"</span>. Prostymi słowami: rachunek jest zamknięty. Inne przyczyny mają inne kody. Przy pojedynczej płatności, takiej jak nasza, komunikat może też pominąć przyczynę.

## Jak wracają pieniądze

Zwrot, tak jak płatność, trzeba rozliczyć. Dlatego pacs.004 zawiera metodę rozrachunku, jeden z czterech kodów z poprzedniego modułu.

W naszej historii jest to kod `INGA`, więc rozrachunku dokonuje bank, który wysyła komunikat. TESTDEFFXXX robi to we własnych księgach i dopisuje 1000,00 EUR z powrotem do rachunku TESTGB2LXXX. Te salda już znasz: ten zwrot to przykład `INGA` z lekcji [Cztery metody rozrachunku](../settlement-methods/).

## Z powrotem wzdłuż łańcucha

Zwrot trafia do banku, z którego przyszła płatność. W naszej historii są tylko dwa banki, więc jest to TESTGB2LXXX, bank płatnika.

Gdy pośrodku jest jeszcze jeden bank, zwrot idzie krok po kroku, tak jak płatność. Przypomnij sobie płatność z TESTGB2LXXX przez TESTUS33XXX do TESTDEFFXXX. Zwrot poszedłby najpierw z TESTDEFFXXX do TESTUS33XXX. Następnie TESTUS33XXX zwróciłby pieniądze do TESTGB2LXXX własnym komunikatem pacs.004.

## Jak płatnik dowiaduje się o zwrocie?

Nie z pacs.004. Ten komunikat jest dla banków. Według ISO <span lang="en">"should not be used between agents and non-financial institution customers"</span>, czyli nie należy go używać między bankami a klientami, którzy nie są instytucjami finansowymi. Takim klientem jest Example Debtor Ltd.

O zwrocie płatnik dowiaduje się od własnego banku. Gdy TESTGB2LXXX dopisuje 1000,00 EUR z powrotem do rachunku Example Debtor Ltd, jest to uznanie rachunku. Bank może o nim poinformować na dwa znane ci sposoby: powiadomieniem (camt.054) albo wyciągiem (camt.053).

Example Creditor GmbH nadal nie ma zapłaty. Example Debtor Ltd może poprosić tę firmę o nowy numer rachunku i wysłać nową płatność.

Linki poniżej pokazują krok po kroku płatność i jej zwrot oraz miejsce kwoty, daty i przyczyny w komunikacie. Oba są nieobowiązkowe.

## Sprawdź się

- Czym różni się odrzucenie od zwrotu?
- Kto w naszej historii wysyła pacs.004, a kto go otrzymuje?
- Które komunikaty mogą poinformować Example Debtor Ltd, że pieniądze wróciły?
