---
title: Co drugi bank mówi o płatności
summary: Bank, który otrzymał płatność, może odpowiedzieć raportem o statusie, pacs.002. Odpowiedź może być dobra, zła albo brzmieć „jeszcze nie wiadomo”.
module: exceptions
order: 1
message: pacs.002.001.16
tool:
  kind: flow
  id: pacs.002-status
relatedElements:
  - OrgnlGrpInfAndSts/OrgnlMsgId
  - TxInfAndSts/OrgnlEndToEndId
  - TxInfAndSts/TxSts
  - TxInfAndSts/StsRsnInf
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definition and element definitions of pacs.002.001.16, external payment transaction status and status reason codes)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Płatność została wysłana. Czy drugi bank ją przyjął?

Drugi bank może to powiedzieć we własnym komunikacie. TESTGB2LXXX wysłał do TESTDEFFXXX pacs.008 na kwotę 1000,00 EUR. TESTDEFFXXX może odpowiedzieć **raportem o statusie**. Taki raport mówi, co dzieje się z płatnością.

Odpowiedź nie zawsze oznacza złe wieści. Może być dobra, zła albo brzmieć „jeszcze nie wiadomo”.

Ten moduł trzy razy zaczyna od tej samej płatności i pokazuje trzy możliwe dalsze ciągi. To osobne warianty, a nie jedna długa historia. W tej lekcji bank, który otrzymał płatność, wysyła odpowiedź. W następnej odsyła pieniądze. W ostatniej bank, który wysłał płatność, prosi o jej cofnięcie.

## Komunikat: pacs.002

Raport o statusie to **pacs.002**. Jego pełna nazwa ISO to `FIToFIPaymentStatusReport`. Według ISO wysyła go <span lang="en">"by an instructed agent to the previous party in the payment chain"</span>, czyli bank przyjmujący zlecenie do poprzedniej strony w łańcuchu płatności.

Bank przyjmujący zlecenie (<span lang="en">instructed agent</span>) już znasz: to bank, któremu zlecono wykonanie płatności. Raport cofa się więc o jeden krok, do banku, który wysłał zlecenie. W naszej historii TESTDEFFXXX wysyła go do TESTGB2LXXX. (Według ISO w płatnościach natychmiastowych raport może trafić także do odbiorcy płatności).

## Dobrze, źle albo jeszcze nie wiadomo

Raport podaje odpowiedź w postaci krótkiego kodu. ISO publikuje listę takich kodów. Oto trzy z nich:

| Kod  | Prostymi słowami                                           | Definicja ISO                                                                                                                |
| ---- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| ACCP | Na razie dobrze: dwie kontrole wypadły pomyślnie           | <span lang="en">"Preceding check of technical validation was successful. Customer profile check was also successful."</span> |
| PDNG | Jeszcze nie wiadomo: będą dalsze kontrole i kolejny raport | <span lang="en">"Payment instruction is pending. Further checks and status update will be performed."</span>                 |
| RJCT | Nie: zlecenie płatnicze zostało odrzucone                  | <span lang="en">"Payment instruction has been rejected."</span>                                                              |

Pierwsza kontrola w ACCP jest techniczna: czy komunikat jest poprawny? Druga to kontrola profilu klienta. Lista kodów nie wyjaśnia, co ta kontrola obejmuje.

## Czego nie mówi słowo „przyjęta”

W naszej historii raport zawiera kod ACCP. TESTGB2LXXX wie już, że płatność przeszła te dwie kontrole.

Nie wie natomiast, czy płatność jest rozliczona. Tę różnicę znasz z poprzedniego modułu: komunikat przekazuje informacje, a rozrachunek zmienia salda. ACCP mówi tylko o kontrolach. Nie mówi też, że Example Creditor GmbH ma już pieniądze.

Są też kody, które mówią więcej. Jeden z nich, ACSC, rzeczywiście mówi o zakończonym rozrachunku, ale według ISO można go używać tylko wtedy, gdy obie strony się na to umówiły. ISO zastrzega też, że ten status podaje się <span lang="en">"for transaction status reasons, not for financial information"</span>, czyli po to, by przekazać status transakcji, a nie jako informację finansową. Rozumiemy to tak: nawet ACSC nie jest dowodem, że pieniądze dotarły.

## Gdy odpowiedź brzmi „nie”

RJCT oznacza, że TESTDEFFXXX nie wykonuje płatności. W tym kursie nazywamy to **odrzuceniem**.

Raport może też podać przyczynę, na przykład nieprawidłowy numer rachunku. Przyczyna jest opcjonalna, więc odrzucenie może przyjść bez niej.

W naszej historii nie ma odrzucenia. Gdyby było, TESTDEFFXXX nie dopisałby 1000,00 EUR do rachunku Example Creditor GmbH. TESTGB2LXXX wiedziałby, że musi jeszcze raz przyjrzeć się płatności.

## Której płatności dotyczy raport?

Bank może wysyłać wiele płatności dziennie, więc raport musi wskazać, o którą chodzi. Robi to, powtarzając referencje z pacs.008:

| Referencja                      | W naszym raporcie |
| ------------------------------- | ----------------- |
| Własna referencja raportu       | `STS-2026-0001`   |
| Referencja pacs.008             | `MSG-2026-0001`   |
| Referencja end-to-end płatności | `E2E-0001`        |

Pierwsza jest nowa, bo raport to nowy komunikat. Dwie pozostałe są przepisane. Dzięki nim TESTGB2LXXX może znaleźć płatność we własnych zapisach.

## Czy raport zawsze przychodzi?

Niekoniecznie. Według ISO użycie tego komunikatu <span lang="en">"may be governed by a bilateral or multilateral agreement between the agents"</span>, czyli może je regulować dwustronna lub wielostronna umowa między bankami. Innymi słowy, dwa banki albo grupa banków mogą ustalić, kiedy go wysyłają.

Jeśli więc raport nie przyszedł, samo to nie mówi TESTGB2LXXX, że coś jest nie tak. Bank musi wiedzieć, co zostało ustalone.

Linki poniżej pokazują krok po kroku płatność i jej raport o statusie oraz miejsce kodu i referencji w komunikacie. Oba są nieobowiązkowe.

## Sprawdź się

- Który bank w naszej historii wysyła pacs.002 i do którego banku?
- Raport zawiera kod ACCP. Czy płatność jest rozliczona?
- Skąd TESTGB2LXXX wie, której płatności dotyczy raport?
