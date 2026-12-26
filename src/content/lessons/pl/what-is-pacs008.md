---
title: Czym jest pacs.008?
summary: pacs.008 to komunikat, który jeden bank wysyła do kolejnego, aby przekazać dalej płatność klienta.
module: payment
order: 1
message: pacs.008.001.14
relatedElements:
  - GrpHdr/MsgId
  - CdtTrfTxInf/PmtId/EndToEndId
  - CdtTrfTxInf/IntrBkSttlmAmt
  - CdtTrfTxInf/DbtrAgt
  - CdtTrfTxInf/CdtrAgt
sources:
  - title: SEPA Credit Transfer Inter-PSP Implementation Guidelines, 2025 version 1.0 (European Payments Council)
    url: https://www.europeanpaymentscouncil.eu/sites/default/files/kb/file/2025-10/EPC115-06%20SCT%20Inter-PSP%20IG%202025%20V1.0.pdf
    retrieved: "2026-11-22"
  - title: SEPA Credit Transfer Customer-to-PSP Implementation Guidelines, 2025 version 1.0 (European Payments Council)
    url: https://www.europeanpaymentscouncil.eu/sites/default/files/kb/file/2025-10/EPC132-08%20SCT%20C2PSP%20IG%202025%20V1.0.pdf
    retrieved: "2026-11-22"
  - title: "ISO 20022: Citi Mini Series & Reference Guide Part 2 (Citi)"
    url: https://www.citibank.com/tts/sa/flippingbook/2021/ISO-20022-Citi-Mini-Series-and-Reference-Guide-Part-2/6/
    retrieved: "2026-11-22"
  - title: ISO 20022 Handbook (Bank of England)
    url: https://www.bankofengland.co.uk/payments/rtgs-renewal-programme/iso-20022-handbook
    retrieved: "2026-11-22"
lastReviewed:
  date: "2026-12-26"
  by: Claude (AI review, delegated by the owner, T-128)
---

## W skrócie

pacs.008 to komunikat wymieniany między bankami. Gdy klient zleca swojemu bankowi zapłatę na rzecz kogoś innego, banki biorące udział w tej płatności muszą ją sobie przekazać. Służy do tego właśnie pacs.008.

Pełna nazwa ISO tego komunikatu to FIToFICustomerCreditTransfer. „FI to FI” oznacza „od instytucji finansowej do instytucji finansowej”. Według definicji ISO komunikat <span lang="en">"is used to move funds from a debtor account to a creditor"</span>, czyli służy do przeniesienia środków z rachunku dłużnika do wierzyciela. **Dłużnik** (debtor) to zleceniodawca, który płaci, a **wierzyciel** (creditor) to beneficjent, który otrzymuje płatność.

Nazwa składa się z kilku części. `pacs` to rodzina komunikatów, `008` to ten komunikat w ramach rodziny, a `001.14` to wariant i wersja, których używa ta strona.

## Kto go wysyła i do kogo

Każda strona płatności ma swój bank, który w ISO 20022 nazywa się **agentem** (agent):

- **Bank zleceniodawcy** (debtor agent) prowadzi rachunek dłużnika.
- **Bank beneficjenta** (creditor agent) prowadzi rachunek wierzyciela.
- **Bank pośredniczący** (intermediary agent) to bank stojący między bankiem zleceniodawcy a bankiem beneficjenta.

Według definicji ISO komunikat jest wysyłany <span lang="en">"by the debtor agent to the creditor agent, directly or through other agents and/or a payment clearing and settlement system"</span>, czyli przez bank zleceniodawcy do banku beneficjenta, bezpośrednio albo przez innych agentów i/lub system rozliczeń i rozrachunku płatności.

## Co przenosi

Komunikat ma dwie główne części. Nagłówek grupy (`GrpHdr`) występuje raz i zawiera dane wspólne dla wszystkich płatności w komunikacie. Pod nim znajduje się co najmniej jeden blok transakcji (`CdtTrfTxInf`); każdy opisuje jedną płatność. Nie ma tu grupowania: każda płatność ma własny blok.

| Element                          | Co mówi bankowi, który odbiera komunikat                                                         |
| -------------------------------- | -------------------------------------------------------------------------------- |
| `GrpHdr/MsgId`                   | Referencja, którą bank wysyłający nadaje temu komunikatowi                       |
| `CdtTrfTxInf/PmtId/EndToEndId`   | Referencja ustalona przez stronę, która zainicjowała płatność, przekazywana bez zmian |
| `CdtTrfTxInf/IntrBkSttlmAmt`     | Kwota rozrachunku międzybankowego: kwota przenoszona między dwoma bankami, które wymieniają ten komunikat           |
| `CdtTrfTxInf/DbtrAgt`, `CdtrAgt` | Dwa banki prowadzące rachunki dłużnika i wierzyciela (oba wymagane)                 |

Poza tym komunikat wskazuje dłużnika i wierzyciela i może zawierać numery rachunków, tytuł płatności (<span lang="en">remittance information</span>, czyli czego płatność dotyczy) i inne dane. Wszystkie elementy są wymienione w obszarze roboczym.

## Czym różni się od polecenia klienta

Klient zwykle nie wysyła pacs.008. Przekazuje polecenie swojemu bankowi, a do tego służy inna rodzina komunikatów: `pain` (inicjowanie płatności). W wytycznych SEPA polecenie przelewu `pain.001` wysyła płatnik do swojego banku. pacs.008 to komunikat używany między bankami.

## Jak ma się do tego MT 103

MT 103 to komunikat Swift MT dla płatności klienta. Citi nazywa pacs.008 odpowiednikiem MT 103, a podręcznik Banku Anglii (Bank of England) wymienia MT 103 <span lang="en">"Customer Transfer"</span> obok pacs.008. Lekcja <a href="../from-mt103/" lang="en">From MT 103 to pacs.008</a> porównuje je dokładniej.

## Sprawdź się

- Który bank jest bankiem zleceniodawcy, gdy wysyłasz przelew znajomemu, który ma rachunek w innym banku?
- Który komunikat wysyła klient, a który bank?
- Dlaczego jedna płatność może przejść przez więcej niż dwa banki?
