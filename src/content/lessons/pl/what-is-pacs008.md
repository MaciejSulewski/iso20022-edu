---
title: Czym jest pacs.008?
summary: pacs.008 to komunikat, który jeden bank wysyła do kolejnego, aby przekazać dalej płatność klienta.
module: payment
order: 2
message: pacs.008.001.14
relatedElements:
  - GrpHdr/MsgId
  - CdtTrfTxInf/PmtId/EndToEndId
  - CdtTrfTxInf/IntrBkSttlmAmt
  - CdtTrfTxInf/DbtrAgt
  - CdtTrfTxInf/CdtrAgt
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definitions of pacs.008.001.14 and pain.001.001.13, element definitions)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: Claude (AI-drafted, AI review in T-137; human review pending, T-144)
---

## Co bank płatnika robi z poleceniem?

TESTGB2LXXX ma już polecenie od Example Debtor Ltd: zapłacić 1000,00 EUR na rzecz Example Creditor GmbH w TESTDEFFXXX. Rachunek odbiorcy jest w innym banku, więc TESTGB2LXXX musi powiadomić ten bank o płatności.

Nie wysyła dalej komunikatu klienta. Tworzy nowy, własny komunikat, przeznaczony do wymiany między bankami. Tym komunikatem jest **pacs.008**. Jego pełna nazwa ISO to `FIToFICustomerCreditTransfer`, gdzie „FI to FI” oznacza „od instytucji finansowej do instytucji finansowej”.

W ISO 20022 płatnik to **dłużnik** (debtor), a odbiorca płatności to **wierzyciel** (creditor). Według ISO komunikat pacs.008 <span lang="en">"is used to move funds from a debtor account to a creditor"</span>, czyli służy do przeniesienia środków z rachunku dłużnika do wierzyciela. Taki jest jego cel. Sam komunikat przenosi informacje, a salda zmieniają się w księgach banków.

## Kto go wysyła i do kogo

Krótkie przypomnienie: **bank zleceniodawcy** (debtor agent) to bank płatnika, a **bank beneficjenta** (creditor agent) to bank odbiorcy płatności.

Według ISO komunikat jest wysyłany <span lang="en">"by the debtor agent to the creditor agent, directly or through other agents and/or a payment clearing and settlement system"</span>, czyli przez bank zleceniodawcy do banku beneficjenta, bezpośrednio albo przez innych agentów i/lub system rozliczeń i rozrachunku płatności. (Agent to bank, który obsługuje płatność dla innych). W naszej historii idzie bezpośrednio, z TESTGB2LXXX do TESTDEFFXXX. Następna lekcja pokazuje płatność z jeszcze jednym bankiem pośrodku.

Klient nie wysyła pacs.008 ani go nie otrzymuje. Ten komunikat pozostaje między bankami.

## Ta sama płatność, nowy komunikat

Porównaj dwa komunikaty z naszej historii:

| Co porównujemy         | pain.001 od klienta   | pacs.008 od banku     |
| ---------------------- | --------------------- | --------------------- |
| Od kogo                | Example Debtor Ltd    | TESTGB2LXXX           |
| Do kogo                | TESTGB2LXXX           | TESTDEFFXXX           |
| Referencja komunikatu  | `PAIN-2026-0001`      | `MSG-2026-0001`       |
| Płatnik                | Example Debtor Ltd    | Example Debtor Ltd    |
| Odbiorca płatności     | Example Creditor GmbH | Example Creditor GmbH |
| Kwota                  | 1000,00 EUR           | 1000,00 EUR           |
| Referencja end-to-end  | `E2E-0001`            | `E2E-0001`            |

Pierwsze trzy wiersze się różnią, bo to nowy komunikat, z nowym nadawcą i nowym odbiorcą. Płatnik, odbiorca płatności i referencja end-to-end są takie same, bo oba komunikaty opisują tę samą płatność. TESTGB2LXXX przepisał referencję end-to-end z polecenia i każdy kolejny bank powinien ją otrzymać dokładnie taką, jaką podała strona płatnika.

Kwota w naszej historii też jest taka sama, ale nie musi tak być. pain.001 podaje kwotę, którą zlecił klient. pacs.008 podaje kwotę przenoszoną między dwoma bankami. Przewalutowanie albo opłaty mogą sprawić, że ta druga będzie inna.

## Co przenosi

Mówiąc prosto, pacs.008 informuje bank, który go odbiera:

- kto płaci i kto otrzymuje płatność;
- które banki prowadzą ich rachunki;
- ile pieniędzy ma przejść między dwoma bankami, które wymieniają ten komunikat, i którego dnia;
- jakie referencje ma płatność.

Może też zawierać inne dane, na przykład numery rachunków i tytuł płatności (<span lang="en">remittance information</span>), czyli czego płatność dotyczy.

Jeden pacs.008 może zawierać kilka płatności. Każda ma wtedy własny blok, z własnym płatnikiem, odbiorcą i kwotą. Dane dotyczące całego komunikatu, na przykład jego własna referencja, są zapisane raz, na początku.

## Dla chętnych: nazwy elementów

Te nazwy nie są potrzebne do dalszej nauki. Przydadzą się, jeśli później zechcesz zobaczyć prawdziwy układ komunikatu. Każda część komunikatu ma krótką nazwę i jest nazywana elementem. `GrpHdr` to część na początku, a `CdtTrfTxInf` to blok jednej płatności.

| Element                          | Co mówi bankowi, który odbiera komunikat                                              |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| `GrpHdr/MsgId`                   | Referencja, którą bank wysyłający nadaje temu komunikatowi                            |
| `CdtTrfTxInf/PmtId/EndToEndId`   | Referencja ustalona przez stronę, która zainicjowała płatność, przekazywana bez zmian |
| `CdtTrfTxInf/IntrBkSttlmAmt`     | Kwota przenoszona między dwoma bankami, które wymieniają ten komunikat                |
| `CdtTrfTxInf/DbtrAgt`, `CdtrAgt` | Bank płatnika i bank odbiorcy płatności (oba wymagane)                                |

Jeśli znasz starsze komunikaty MT, dalsza lekcja, <a href="../from-mt103/" lang="en">From MT 103 to pacs.008</a>, porównuje pacs.008 z jednym z nich.

## Sprawdź się

- Który komunikat wysyła klient, a który jego bank?
- Co jest takie samo w dwóch komunikatach z naszej historii, a co jest nowe?
- pacs.008 zawiera trzy płatności. Ile ma bloków płatności?
