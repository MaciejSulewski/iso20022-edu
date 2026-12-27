---
title: Jak pieniądze trafiają z jednego banku do drugiego
summary: Saldo to zapis, który prowadzi bank, a płacenie to zmiana zapisów w jednym banku, w dwóch bankach albo z jeszcze jednym bankiem pośrodku.
module: money
order: 2
sources:
  - title: How payments work (Sveriges Riksbank)
    url: https://www.riksbank.se/en-gb/payments--cash/how-payments-work/
    retrieved: "2026-12-26"
  - title: Money creation in the modern economy, Quarterly Bulletin 2014 Q1 (Bank of England)
    url: https://www.bankofengland.co.uk/-/media/boe/files/quarterly-bulletin/2014/money-creation-in-the-modern-economy.pdf
    retrieved: "2026-12-26"
  - title: ISO 20022 learning guide, module 4 (BNY, February 2021)
    url: https://www.bny.com/content/dam/bnymellon/documents/pdf/iso-20022/learning-guide-module4.pdf
    retrieved: "2026-11-23"
  - title: ISO 20022 eRepository, edition 2026-09-04 (intermediary agent and settlement method definitions)
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Czym jest saldo?

Gdy aplikacja bankowa pokazuje 5000,00 EUR, w skarbcu nie leży pudełko z twoimi banknotami. Ta liczba to zapis w **księgach** banku, czyli w jego własnej ewidencji. Bank of England opisuje depozyty bankowe, czyli pieniądze na rachunkach, jako zapis tego, ile bank jest winien swoim klientom. Twoje saldo to kwota, którą bank jest winien tobie.

Zapłata przelewem nie polega więc na zanoszeniu komuś banknotów. Polega na zmianie zapisów: maleje kwota, którą jeden bank jest winien tobie, a rośnie kwota, którą bank jest winien osobie, której płacisz.

Kwoty poniżej są zmyślone, a opłaty pominięto, żeby obliczenia były proste.

## Ten sam bank

Załóżmy, że Example Debtor Ltd i Example Creditor GmbH mają rachunki w jednym banku. Example Debtor Ltd prosi bank o zapłatę 1000,00 EUR. Bank zmienia dwa zapisy we własnych księgach:

| Rachunek w banku      | Przed       | Po          |
| --------------------- | ----------- | ----------- |
| Example Debtor Ltd    | 5000,00 EUR | 4000,00 EUR |
| Example Creditor GmbH | 200,00 EUR  | 1200,00 EUR |

To cała płatność. Bank informuje potem odbiorcę, że pieniądze dotarły. Żaden inny bank nie bierze w tym udziału, bo oba zapisy są w tych samych księgach.

## Dwa banki

W naszej historii rachunki są w różnych bankach: płatnika w TESTGB2LXXX, a odbiorcy w TESTDEFFXXX. TESTGB2LXXX nie może niczego zapisać w księgach TESTDEFFXXX. Muszą się wydarzyć dwie rzeczy:

1. Bank odbiorcy musi się dowiedzieć o płatności: dla kogo jest i na jaką kwotę. W tym celu wysyła się mu informacje.
2. Pieniądze muszą trafić z banku płatnika do banku odbiorcy.

W naszej historii banki mogą zrobić to drugie bezpośrednio: bank płatnika, TESTGB2LXXX, ma rachunek w banku odbiorcy, TESTDEFFXXX. Bank odbiorcy zmniejsza saldo tego rachunku o 1000,00 EUR i o tę samą kwotę zwiększa saldo Example Creditor GmbH. Bank płatnika ze swojej strony odejmuje 1000,00 EUR od salda Example Debtor Ltd.

Dwa banki często postępują też inaczej: oba mają rachunki w trzecim miejscu, z którego wspólnie korzystają. Często jest to **bank centralny**, czyli instytucja publiczna, w której własne rachunki mają banki danego kraju lub obszaru walutowego. Tam saldo banku płatnika maleje, a saldo banku odbiorcy rośnie o tę samą kwotę. Każdy z banków zmienia też saldo swojego klienta.

Zasada jest taka sama jak w jednym banku: banki też mają rachunki, a płatność między nimi to zmiana zapisów.

Pokazujemy tu naszą płatność osobno. W praktyce często sumuje się wiele płatności, a banki przekazują łączną kwotę.

## Jeszcze jeden bank pośrodku

Czasem bank płatnika nie przekazuje płatności prosto do banku odbiorcy. Przekazuje ją innemu bankowi, a ten podaje ją dalej. Takich banków może być kilka z rzędu. Na każdym etapie dzieją się te same dwie rzeczy: informacja idzie dalej, a pieniądze przechodzą między dwoma bankami tego etapu.

ISO 20022 nazywa bank na tej trasie **bankiem pośredniczącym** (<span lang="en">intermediary agent</span>). Definicja brzmi: <span lang="en">"Agent between the debtor's agent and the creditor's agent."</span> To znaczy: agent między bankiem płatnika a bankiem odbiorcy.

Miejsce, w którym dwa banki tylko mają rachunki, jak bank centralny z przykładu powyżej, nie staje się przez to bankiem pośredniczącym.

## Dlaczego to ważne

Dzieją się tu dwie różne rzeczy: wędruje wiadomość o płatności i zmieniają się salda. Dalsza część kursu dotyczy głównie wiadomości, czyli komunikatów, które wysyłają sobie banki i ich klienci. Nie myl tych dwóch rzeczy: komunikat może powiadomić bank o płatności, ale pieniądze są w zapisach.

## Sprawdź się

- Co oznacza liczba, którą widzisz na swoim rachunku bankowym?
- Płatnik i odbiorca mają rachunki w jednym banku. Co się zmienia, gdy dochodzi do płatności?
- Dlaczego płatność między dwoma bankami jest trudniejsza niż płatność w jednym banku?
- Czym jest bank pośredniczący?
