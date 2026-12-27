---
title: Skąd odbiorca wie, że pieniądze dotarły
summary: Dwa komunikaty, którymi bank może informować klienta o rachunku, czyli powiadomienie o pojedynczych zapisach (camt.054) i wyciąg z saldami (camt.053).
module: payment
order: 4
message: camt.053.001.14
alsoMessages: [camt.054.001.14]
tool:
  kind: flow
  id: pain.001-to-camt.053
relatedElements:
  - Stmt/Bal
  - Stmt/Ntry
  - Stmt/Ntry/CdtDbtInd
  - Stmt/Ntry/NtryDtls/TxDtls/Refs/EndToEndId
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definitions of camt.053.001.14 and camt.054.001.14, element definitions)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Skąd odbiorca płatności wie, że pieniądze dotarły?

Mówi mu o tym jego bank. 2026-11-23 TESTDEFFXXX dodaje 1000,00 EUR do rachunku Example Creditor GmbH. Firma nie widzi ksiąg banku, więc bank informuje ją o tym, co zrobił.

Ta lekcja pokazuje dwa rodzaje takich informacji:

- **powiadomienie**: „to się właśnie stało na twoim rachunku”;
- **wyciąg**: „to wszystko, co zaksięgowaliśmy w tym okresie, a to jest twoje saldo”.

## Najpierw kilka słów

**Zapis** (<span lang="en">entry</span>) to jeden wiersz w ewidencji rachunku. Mówi, że jakąś kwotę dodano albo odjęto.

Dla właściciela rachunku:

- **uznanie** (<span lang="en">credit</span>) to zapis, który dodaje pieniądze;
- **obciążenie** (<span lang="en">debit</span>) to zapis, który je odejmuje.

Zapis jest **zaksięgowany** (<span lang="en">booked</span>), gdy bank skończył zapisywać go na rachunku. Do tego czasu jest **oczekujący** (<span lang="en">pending</span>).

W naszej historii rachunek odbiorcy w TESTDEFFXXX zostaje uznany kwotą 1000,00 EUR. Rachunek płatnika w TESTGB2LXXX zostaje obciążony kwotą 1000,00 EUR.

## Powiadomienie: camt.054

2026-11-23 o 14:05 UTC TESTDEFFXXX wysyła do Example Creditor GmbH powiadomienie. Informuje ono o jednym zapisie: uznaniu na 1000,00 EUR.

Ten komunikat to **camt.054**. Jego pełna nazwa ISO to `BankToCustomerDebitCreditNotification`. Może informować o jednym zapisie albo o kilku, o uznaniach i obciążeniach razem. Nie podaje salda.

camt.054 może też informować o zapisie, który jest jeszcze oczekujący. Powiadomienie nie zawsze więc oznacza, że pieniądze już są. Trzeba sprawdzić status zapisu. W naszej historii zapis jest zaksięgowany.

## Wyciąg: camt.053

Krótko po północy, 2026-11-24, TESTDEFFXXX wysyła drugi komunikat, wyciąg za 2026-11-23:

| Wiersz wyciągu   | Kwota       |
| ---------------- | ----------- |
| Saldo początkowe | 5000,00 EUR |
| Uznanie          | 1000,00 EUR |
| Saldo końcowe    | 6000,00 EUR |

Wiersze pasują do siebie: 5000,00 + 1000,00 = 6000,00. Gdyby nie pasowały, firma wiedziałaby, że czegoś brakuje albo coś się nie zgadza. (W innych lekcjach ten rachunek ma inne salda, na przykład 200,00 EUR. Służą one tylko jako ilustracja).

Ten komunikat to **camt.053**, `BankToCustomerStatement`. Zawiera wyłącznie zapisy zaksięgowane i zawsze podaje informacje o saldzie.

## Który co mówi?

| Pytanie                           | Powiado&shy;mienie (camt.054) | Wyciąg (camt.053)                     |
| --------------------------------- | ------------------------ | ------------------------------------- |
| Co obejmuje?                      | Jeden lub więcej zapisów | Zaksięgowane zapisy i salda rachunku  |
| Czy podaje salda?                 | Nie                      | Tak                                   |
| Czy może mieć zapisy oczekujące?  | Tak                      | Nie                                   |

Firma, która chce szybko wiedzieć o wpływach, patrzy na powiadomienie. Firma, która chce porównać swoje księgi z księgami banku, patrzy na wyciąg.

## Która to płatność?

Example Creditor GmbH może otrzymywać wiele płatności po 1000,00 EUR. W naszej historii powiadomienie i wyciąg zawierają referencję `E2E-0001`. Firma Example Debtor Ltd ustaliła ją w swoim poleceniu, banki przekazały ją dalej, a teraz dotarła ona na drugi koniec. Jeśli płatnik podał tę referencję odbiorcy, odbiorca od razu widzi, która płatność dotarła. Bank może też tę referencję pominąć, bo w obu komunikatach jest opcjonalna.

## Co bank musi wysyłać

ISO 20022 określa, jak wyglądają te komunikaty. Nie mówi, że dostaje je każdy klient. To zależy od tego, co uzgodnił on z bankiem. Klient może dostawać jeden z nich, oba albo żaden i po prostu sprawdzać rachunek w aplikacji.

Bank płatnika może informować w ten sam sposób. TESTGB2LXXX może wysłać do Example Debtor Ltd powiadomienie albo wyciąg, w którym widać obciążenie.

## Cała historia w czterech komunikatach

| Komunikat | Kto komu mówi                           | Co mówi                             |
| --------- | --------------------------------------- | ----------------------------------- |
| pain.001  | Example Debtor Ltd do TESTGB2LXXX       | Proszę zapłacić 1000,00 EUR         |
| pacs.008  | TESTGB2LXXX do TESTDEFFXXX              | Oto płatność dla waszego klienta    |
| camt.054  | TESTDEFFXXX do Example Creditor GmbH    | Dodano 1000,00 EUR                  |
| camt.053  | TESTDEFFXXX do Example Creditor GmbH    | Oto podsumowanie dnia, z saldami           |

Tak wygląda płatność, która się udaje, od pierwszej prośby do ostatniej informacji. Linki poniżej pokazują tę samą historię krok po kroku i otwierają wyciąg w obszarze roboczym. Oba są nieobowiązkowe.

## Sprawdź się

- Czy uznanie zwiększa, czy zmniejsza saldo twojego rachunku?
- Który z tych dwóch komunikatów może podać ci saldo?
- Example Creditor GmbH dostaje camt.054 z zapisem oczekującym. Czy pieniądze są zaksięgowane?
