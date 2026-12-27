---
title: Komunikat to nie pieniądze
summary: Komunikat płatniczy informuje bank o płatności. Pieniądze przechodzą w osobnym kroku, zwanym rozrachunkiem, który może przypaść na inny dzień.
module: settlement
order: 1
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (pacs.008.001.14: interbank settlement date, settlement method codes, cover and serial method)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: "BIS Committee on Payments and Market Infrastructures: Correspondent banking (July 2016)"
    url: https://www.bis.org/cpmi/publ/d147.htm
    retrieved: "2026-12-26"
  - title: "European Central Bank: Tenth survey on correspondent banking in euro (February 2017)"
    url: https://www.ecb.europa.eu/pub/pdf/other/surveycorrespondentbankingineuro201702.en.pdf
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Komunikat dotarł. Czy pieniądze też?

Po samym nadejściu komunikatu nie da się tego poznać. Komunikat to informacja. Pieniądze przechodzą wtedy, gdy zmieniają się salda w księgach banku, a to osobny krok.

Wyobraź sobie, że znajomy pisze w sobotę: „Oddam ci pieniądze w poniedziałek”. W sobotę masz wiadomość. Pieniądze przyjdą w poniedziałek, jeśli wszystko pójdzie dobrze.

Między bankami jest tak samo. W naszej historii TESTGB2LXXX wysyła do TESTDEFFXXX pacs.008, czyli znany z poprzedniego modułu komunikat między bankami. Mówi on: ta płatność na 1000,00 EUR jest dla Example Creditor GmbH. TESTDEFFXXX wie już o płatności. Czy ma też pieniądze, to inne pytanie.

## Dwa momenty, dwie daty

Komunikat w naszej historii zawiera dwie daty:

| Co się dzieje           | Data       |
| ----------------------- | ---------- |
| Powstaje komunikat      | 2026-11-21 |
| Pieniądze mają przejść  | 2026-11-23 |

Druga data to **data rozrachunku międzybankowego** (<span lang="en">interbank settlement date</span>). ISO definiuje ją tak: <span lang="en">"Date on which the amount of money ceases to be available to the agent that owes it and when the amount of money becomes available to the agent to which it is due."</span> To znaczy: data, w której kwota przestaje być dostępna dla agenta, który jest ją winien, a staje się dostępna dla agenta, któremu się należy. Przypomnijmy: agent to bank, który obsługuje płatność dla innych.

Prościej: do tego dnia z pieniędzy może korzystać bank płacący, a od tego dnia bank, który je otrzymuje.

Obie daty mogą też przypadać na ten sam dzień. Chodzi tylko o to, że odpowiadają na dwa pytania: kiedy powstał komunikat i kiedy przechodzą pieniądze?

Zauważ, że sama data rozrachunku też jest tylko wierszem w komunikacie. Mówi, kiedy pieniądze mają przejść. Niczego nie przenosi.

## Co więc przenosi pieniądze?

Odpowiedź padła już w pierwszym module: zmieniają się zapisy. Jedno saldo maleje, a drugie rośnie. Gdy dzieje się to między bankami, żeby zrealizować płatność, nazywa się to **rozrachunkiem** (<span lang="en">settlement</span>).

Płatność między dwoma bankami ma więc dwie strony:

- **Komunikat** mówi, kto komu płaci, ile i kiedy.
- **Rozrachunek** zmienia salda, które banki mają u siebie nawzajem albo w miejscu, z którego oba korzystają.

Tym rachunkom przyjrzy się następna lekcja. Na razie wystarczy wiedzieć, że istnieją i że nikt nie zmieni ich samym napisaniem komunikatu. Zapisu musi dokonać bank, który prowadzi księgi.

## Co jest pierwsze?

Nie ma jednej kolejności. W naszej historii najpierw jest komunikat, a data rozrachunku przypada dwa dni później.

Może też być odwrotnie. Europejski Bank Centralny opisuje płatność, która idzie przez bank pośrodku. Na jego liście kroków ten bank najpierw dodaje pieniądze do rachunku, który bank otrzymujący ma w jego księgach, a dopiero potem wysyła temu bankowi komunikat.

## Dlaczego ta różnica jest ważna?

Między komunikatem a rozrachunkiem bank, który ma otrzymać pieniądze, wie o nich, ale jeszcze ich nie ma. Jeśli od razu zapłaci klientowi, używa własnych pieniędzy i ufa, że reszta nadejdzie. Co może wtedy pójść nie tak, pokazuje ostatnia lekcja tego modułu.

Ta różnica pomaga też czytać to, co piszą inni. ISO w swoim opisie mówi, że pacs.008 <span lang="en">"is used to move funds"</span>, czyli służy do przenoszenia środków. Potraktuj to jako cel komunikatu.

ISO idzie dalej, gdy dwa banki dokonują rozrachunku na rachunku, który jeden z nich ma u drugiego, tak jak w naszej historii. Mówi, że komunikat wtedy <span lang="en">"contains both the funds for the customer transfer(s) as well as the payment details"</span>, czyli zawiera zarówno środki na przelew lub przelewy klienta, jak i szczegóły płatności. To słowa ISO. My rozumiemy je tak: jeden komunikat wykonuje dwa zadania. Podaje szczegóły płatności, a zarazem dotyczy samego rozrachunku. W naszej historii prosi TESTDEFFXXX o dokonanie rozrachunku, więc nie trzeba drugiego komunikatu dotyczącego pieniędzy. Salda nadal zmieniają się dopiero wtedy, gdy zapisu dokona bank, który prowadzi księgi.

## Sprawdź się

- Bank otrzymuje dziś pacs.008 z jutrzejszą datą rozrachunku. Co ma dzisiaj?
- Co się zmienia przy rozrachunku płatności?
- Czy pieniądze mogą przejść, zanim dotrze komunikat?
