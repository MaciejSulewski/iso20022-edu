---
title: Kto bierze udział w płatności
summary: Płatnik, odbiorca płatności i ich banki oraz trzy słowa, którymi nazywa ich ISO 20022.
module: money
order: 1
sources:
  - title: ISO 20022 eRepository, edition 2026-09-04 (element definitions of debtor, creditor and agent)
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: How payments work (Sveriges Riksbank)
    url: https://www.riksbank.se/en-gb/payments--cash/how-payments-work/
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Kto uczestniczy w płatności?

Chcesz komuś zapłacić. Najpierw warto zobaczyć, kto bierze w tym udział, bo komunikaty o płatnościach wymieniają te osoby i ich banki. **Komunikat** to tutaj zestaw informacji, ułożony w uzgodniony sposób, który jedna strona wysyła drugiej.

Oto historia, której trzyma się ten kurs. Firma Example Debtor Ltd jest winna 1000,00 EUR innej firmie, Example Creditor GmbH, i chce jej zapłacić. Obie nazwy są zmyślone.

**Rachunek** to ewidencja, którą bank prowadzi dla klienta: co wpłynęło, co wypłynęło i ile zostało. Gotówkę można po prostu wręczyć, ale przelew między rachunkami musi wykonać bank albo inna firma płatnicza. W tej historii są cztery role:

- **Płatnik** to ten, czyje pieniądze są wysyłane: Example Debtor Ltd.
- **Odbiorca płatności** to ten, kto ma je otrzymać: Example Creditor GmbH.
- **Bank płatnika** prowadzi rachunek płatnika. Tutaj jest to bank oznaczony jako TESTGB2LXXX.
- **Bank odbiorcy** prowadzi rachunek odbiorcy płatności. Tutaj jest to bank oznaczony jako TESTDEFFXXX.

TESTGB2LXXX i TESTDEFFXXX to kody BIC, czyli krótkie kody, które oznaczają banki i inne organizacje. Te dwa wymyślono na potrzeby przykładów.

Płatność nie musi odbywać się między firmami. Płatnikiem lub odbiorcą może być osoba prywatna, a oboje mogą mieć rachunki w tym samym banku.

## Jak nazywa ich ISO

ISO 20022 to standard komunikatów finansowych. Wyjaśnia go moduł 1. Na razie wystarczą trzy słowa z tego standardu.

Płatnik to w ISO 20022 <span lang="en">**debtor**</span>, dosłownie „dłużnik”. Definicja ISO brzmi: <span lang="en">"Party that owes an amount of money to the (ultimate) creditor."</span> To znaczy: strona, która jest winna pewną kwotę (ostatecznemu) wierzycielowi.

Odbiorca płatności to w ISO 20022 <span lang="en">**creditor**</span>, dosłownie „wierzyciel”. Definicja ISO brzmi: <span lang="en">"Party to which an amount of money is due."</span> To znaczy: strona, której należy się pewna kwota.

Bank, który obsługuje płatność dla innych, pełni rolę **agenta** (<span lang="en">agent</span>). W naszej historii jest ich dwóch. Nazwa każdego pochodzi od klienta, którego rachunek prowadzi:

- **Bank płatnika** (<span lang="en">debtor agent</span>) to według ISO <span lang="en">"Financial institution servicing an account for the debtor."</span>, czyli instytucja finansowa prowadząca rachunek dłużnika.
- **Bank odbiorcy** (<span lang="en">creditor agent</span>) to <span lang="en">"Financial institution servicing an account for the creditor."</span>, czyli instytucja finansowa prowadząca rachunek wierzyciela.

W tym kursie „instytucja finansowa” oznacza bank lub podobną firmę, która prowadzi rachunki. Prowadzić rachunek to zapisywać wpływy i wypływy, obliczać saldo i informować o nim posiadacza.

W definicji płatnika jest słowo <span lang="en">"(ultimate)"</span>, czyli „ostateczny”. Na razie można je pominąć: w naszej historii pieniądze ostatecznie należą się właśnie tej firmie, która je otrzymuje.

## Nasza historia słowami ISO

| Zwykłe słowa       | Słowo ISO                               | W historii            |
| ------------------ | --------------------------------------- | --------------------- |
| Płatnik            | <span lang="en">Debtor</span>         | Example Debtor Ltd    |
| Odbiorca płatności | <span lang="en">Creditor</span>       | Example Creditor GmbH |
| Bank płatnika      | <span lang="en">Debtor agent</span>   | TESTGB2LXXX           |
| Bank odbiorcy      | <span lang="en">Creditor agent</span> | TESTDEFFXXX           |

Zwróć uwagę na kierunek. „Dłużnik” brzmi jak ktoś, kto ma kłopoty ze spłatą kredytu, ale tutaj oznacza tylko tego, kto jest winien tę konkretną kwotę i ją płaci. Gdy płacisz za zakupy przelewem, w tej płatności to ty jesteś dłużnikiem.

Te słowa dotyczą płatności, a nie osoby. Firma, która dziś jest wierzycielem, jutro może być dłużnikiem.

## Sprawdź się

- Ana płaci Benowi przelewem. Kogo ISO nazywa słowem <span lang="en">debtor</span>, a kogo słowem <span lang="en">creditor</span>?
- Który bank jest w tej płatności bankiem odbiorcy (<span lang="en">creditor agent</span>)?
- Płacisz czynsz właścicielowi mieszkania. Kto z was jest dłużnikiem (<span lang="en">debtor</span>)?
