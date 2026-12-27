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
  - title: "European Central Bank: Tenth survey on correspondent banking in euro (February 2017)"
    url: https://www.ecb.europa.eu/pub/pdf/other/surveycorrespondentbankingineuro201702.en.pdf
    retrieved: "2026-12-26"
  - title: "BIS Committee on Payments and Market Infrastructures: Correspondent banking (July 2016)"
    url: https://www.bis.org/cpmi/publ/d147.htm
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-141; human review pending, T-147)"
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

Pierwszy punkt załatwia komunikat. Drugi wymaga wyjaśnienia, więc omówimy go krok po kroku.

## Banki też mają rachunki

Bank może otworzyć rachunek w innym banku. Może to brzmieć dziwnie: to przecież bank prowadzi rachunki, więc po co mu rachunek gdzie indziej?

Powód jest taki: każdy bank może dokonywać zapisów tylko we własnych księgach. TESTGB2LXXX nie może sam zwiększyć salda odbiorcy. Może to zrobić tylko TESTDEFFXXX, a żeby to zrobić, musi dostać pieniądze od TESTGB2LXXX. Jednym ze sposobów jest rachunek: TESTGB2LXXX trzyma pieniądze na rachunku w TESTDEFFXXX, a TESTDEFFXXX na zlecenie TESTGB2LXXX wykonuje z niego płatności.

W TESTDEFFXXX bank TESTGB2LXXX jest wtedy klientem, podobnie jak ty w swoim banku. Ma saldo, a to saldo jest kwotą, którą TESTDEFFXXX jest mu winien. Zwykle na rachunku musi być dość pieniędzy, zanim TESTDEFFXXX wykona z niego płatność.

W naszej historii TESTGB2LXXX ma taki rachunek. Oto co zmienia nasza płatność:

| Czyj rachunek i w którym banku      | Przed (EUR) | Po (EUR) |
| ----------------------------------- | ----------- | -------- |
| Example Debtor Ltd w TESTGB2LXXX    | 5000,00     | 4000,00  |
| TESTGB2LXXX w TESTDEFFXXX           | 20000,00    | 19000,00 |
| Example Creditor GmbH w TESTDEFFXXX | 200,00      | 1200,00  |

Wiersz po wierszu:

1. Bank płatnika odejmuje 1000,00 EUR od salda własnego klienta.
2. Bank odbiorcy odejmuje 1000,00 EUR od salda banku płatnika. Jest mu teraz winien o 1000,00 EUR mniej. Właśnie w ten sposób bank płatnika zapłacił bankowi odbiorcy. W tym kroku pieniądze przechodzą z jednego banku do drugiego.
3. Bank odbiorcy dodaje 1000,00 EUR do salda odbiorcy.

Dwa ostatnie wiersze są w tych samych księgach, więc dla TESTDEFFXXX wygląda to jak opisana wyżej płatność w jednym banku: saldo jednego klienta maleje, a drugiego rośnie. W tych księgach różnica polega na tym, że jednym z klientów jest bank.

Takie rachunki mają własne nazwy. Poznasz je w module 3.

## Przez bank centralny

Dwa banki nie muszą mieć rachunków u siebie nawzajem. Oba mogą mieć rachunki w trzecim miejscu, z którego wspólnie korzystają. Często jest to **bank centralny**, czyli instytucja publiczna, w której własne rachunki mają banki danego kraju lub obszaru walutowego. Tam saldo banku płatnika maleje, a saldo banku odbiorcy rośnie o tę samą kwotę. Każdy z banków zmienia też saldo swojego klienta.

Tu też banki mają rachunki, a płatność między nimi to zmiana zapisów.

Oba przykłady pokazują jedną płatność. W praktyce często sumuje się wiele płatności, a banki przekazują łączną kwotę.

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
- Po co bank miałby otwierać rachunek w innym banku?
- Czym jest bank pośredniczący?
