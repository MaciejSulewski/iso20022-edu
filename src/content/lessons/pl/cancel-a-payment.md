---
title: Jak poprosić o anulowanie płatności
summary: Bank, który wysłał płatność przez pomyłkę, może poprosić drugi bank o jej anulowanie komunikatem camt.056. Odpowiedź, tak lub nie, wraca w camt.029.
module: exceptions
order: 3
message: camt.056.001.12
alsoMessages: [camt.029.001.14]
tool:
  kind: flow
  id: camt.056-cancellation
relatedElements:
  - Case/Id
  - Undrlyg/TxInf/OrgnlEndToEndId
  - Undrlyg/TxInf/CxlRsnInf/Rsn/Cd
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definitions and element definitions of camt.056.001.12 and camt.029.001.14, external cancellation reason, investigation confirmation and payment cancellation rejection codes)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Pieniądze wysłano dwa razy. Czy można je odzyskać?

Można o nie poprosić. Nie można ich po prostu zabrać.

To trzeci możliwy przebieg naszej płatności. Dnia 2026-11-23 TESTGB2LXXX zauważa, że płatność na 1000,00 EUR to duplikat: Example Creditor GmbH dostaje już zapłatę w innej płatności. Ale pacs.008 jest już w TESTDEFFXXX, a TESTGB2LXXX nie może niczego zmienić w księgach TESTDEFFXXX. Musi poprosić.

To coś innego niż zwrot z poprzedniej lekcji. Tam działał bank, który otrzymał płatność, bo nie mógł jej dokończyć. Tu działa bank, który ją wysłał, bo płatność nie powinna była wyjść.

## Prośba: camt.056

Taka prośba o cofnięcie płatności to **prośba o anulowanie**. Między bankami służy do niej komunikat **camt.056**. Jego nazwa ISO to `FIToFIPaymentCancellationRequest`. Idzie w tę samą stronę co płatność, z TESTGB2LXXX do TESTDEFFXXX.

O anulowanie może też wystąpić klient, na przykład Example Debtor Ltd. Między bankami prośba nadal ma postać camt.056.

Prośba wskazuje płatność, powtarzając jej referencje, na przykład `E2E-0001`. Może też podać przyczynę. W naszej historii jest to kod DUPL. ISO definiuje go tak: <span lang="en">"Payment is a duplicate of another payment."</span> Po polsku: płatność jest duplikatem innej płatności.

camt.056 nie przenosi pieniędzy. ISO pozwala go użyć zarówno zanim drugi bank przetworzy płatność, jak i potem. W tym drugim przypadku jest to w istocie prośba o oddanie pieniędzy.

## Odpowiedź: camt.029

Drugi bank nie może zostawić prośby bez odpowiedzi. Według ISO na camt.056 <span lang="en">"must be answered"</span>, czyli trzeba odpowiedzieć. Odpowiedzią jest **camt.029**, `ResolutionOfInvestigation`. Słowo <span lang="en">"resolution"</span> oznacza tu wynik.

Odpowiedź zawiera kod. Te dwa kody oznaczają po prostu „tak” i „nie”. Lista ISO ma ich więcej, na przykład dla prośby, która wciąż czeka na decyzję:

| Kod  | Odpowiedź                    | Definicja ISO                                                                  |
| ---- | ---------------------------- | ------------------------------------------------------------------------------ |
| CNCL | Tak, anulowanie się powiodło | <span lang="en">"Used when a requested cancellation is successful."</span>     |
| RJCR | Nie, odmowa anulowania       | <span lang="en">"Used when a requested cancellation has been rejected."</span> |

Uwaga na słowo <span lang="en">"rejected"</span> (odrzucone) w drugim wierszu. Odmowa dotyczy tu prośby, a nie płatności.

W naszej historii TESTDEFFXXX odpowiada godzinę po wysłaniu prośby, a odpowiedź to CNCL: tak.

## Dlaczego odpowiedź może brzmieć „nie”

ISO podaje dwa przykłady: <span lang="en">"too late, irrevocable instruction"</span>, czyli „za późno” i „zlecenie nieodwołalne”. Nieodwołalne to takie, którego nie można już wycofać.

Znaczenie może mieć także odbiorca płatności. Na liście ISO z przyczynami odmowy jest kod dla decyzji odbiorcy i kod dla odbiorcy, który nie odpowiedział.

## „Tak” to jeszcze nie pieniądze

„Tak” to nadal tylko komunikat. Według ISO bank, który przeprowadza anulowanie, musi zwrócić pieniądze bankowi, który o nie poprosił. camt.029 może podać szczegóły tego zwrotu, ale nie przenosi pieniędzy.

Jeśli płatność była już rozliczona, pieniądze wracają osobno, na przykład przez pacs.004, czyli komunikat zwrotu z poprzedniej lekcji. Jeśli nic jeszcze nie zostało rozliczone, nie ma czego odsyłać. (To nasza własna interpretacja, ISO tego nie mówi). Nasza historia kończy się na „tak”. Nie pokazuje, co dzieje się z pieniędzmi.

## Sprawa: jeden numer dla pytania i odpowiedzi

Bank może mieć naraz wiele otwartych próśb tego rodzaju. Aby ich nie pomylić, może otworzyć **sprawę** (<span lang="en">case</span>). Sprawa jest jak teczka z numerem: wszystko, co dotyczy jednego problemu, trafia pod ten numer.

W naszej historii TESTGB2LXXX otwiera sprawę `CASE-2026-0001` i wpisuje jej numer w swoim camt.056. TESTDEFFXXX wpisuje ten sam numer w swoim camt.029. Dzięki temu TESTGB2LXXX od razu widzi, na które pytanie przyszła odpowiedź.

Sprawa jest opcjonalna. ISO wyjaśnia, że niektóre banki mogą używać tego komunikatu bez systemu do obsługi spraw. Wtedy to, czego dotyczy prośba, nadal mogą pokazać referencje płatności.

## Który komunikat i kiedy?

To koniec tego modułu. Oto całość w jednej tabeli:

| Co się stało?                                              | Kto działa?                 | Komunikat             |
| ---------------------------------------------------------- | --------------------------- | --------------------- |
| Płatność została przyjęta lub odrzucona albo musi poczekać | Bank, który ją otrzymał     | pacs.002              |
| Rozliczone pieniądze muszą wrócić                          | Bank, który ma pieniądze    | pacs.004              |
| Płatność nie powinna była wyjść                            | Bank, który ją wysłał       | camt.056              |
| Prośba o anulowanie wymaga odpowiedzi                      | Bank, do którego ją wysłano | camt.029              |
| Zwrócone pieniądze są znów na rachunku płatnika            | Bank płatnika               | camt.054 lub camt.053 |

Linki poniżej pokazują krok po kroku płatność, prośbę i odpowiedź oraz miejsce sprawy i przyczyny w prośbie. Oba są nieobowiązkowe.

## Sprawdź się

- Dlaczego TESTGB2LXXX nie może po prostu zabrać pieniędzy z powrotem?
- camt.029 mówi „tak”. Czy pieniądze wróciły już do TESTGB2LXXX?
- Do czego służy numer sprawy i czy każda prośba musi go mieć?
