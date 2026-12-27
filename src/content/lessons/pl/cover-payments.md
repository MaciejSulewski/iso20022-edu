---
title: Płatności pokrywające
summary: Gdy dwa banki nie mają u siebie nawzajem rachunku we właściwej walucie, jednym ze sposobów zapłaty są dwa komunikaty. Jeden powiadamia bank odbiorcy o płatności, a drugi prosi trzeci bank o przeniesienie pieniędzy. Co robi pacs.008, co pacs.009 i co może pójść nie tak.
module: settlement
order: 5
message: pacs.009.001.13
tool:
  kind: flow
  id: pacs.008-agent-chain
relatedElements:
  - CdtTrfTxInf/UndrlygCstmrCdtTrf
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (pacs.008.001.14: interbank settlement date, settlement method codes, cover and serial method)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: "ISO 20022 eRepository, edition 2026-09-04 (pacs.009.001.13: message definition, debtor, creditor, underlying customer credit transfer)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: "BIS Committee on Payments and Market Infrastructures: Correspondent banking (July 2016)"
    url: https://www.bis.org/cpmi/publ/d147.htm
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Co, jeśli dwa banki nie mają u siebie nawzajem rachunku?

Jednym ze sposobów jest użycie banku, w którym oba mają rachunek. To właśnie pokazuje ta lekcja. (Inne sposoby to system rozliczeniowy albo dłuższy łańcuch banków).

Oto nowa zmyślona płatność. Firma Sample Importer Ltd, klient TESTGB2LXXX, jest winna 3100,00 USD firmie Sample Supplier GmbH, klientowi TESTDEFFXXX. Wiesz już, że TESTGB2LXXX ma w TESTDEFFXXX rachunek w euro. Ale ta płatność jest w dolarach amerykańskich, a w naszej historii te dwa banki nie mają u siebie nawzajem rachunku w dolarach.

Oba mają za to rachunek w dolarach w trzecim banku, TESTUS33XXX. Tam pieniądze mogą przejść.

## Dwa komunikaty, dwa zadania

W **metodzie z pokryciem** (<span lang="en">cover method</span>) bank płatnika wysyła dwa komunikaty:

| Komunikat | Dokąd idzie | Zadanie                            |
| --------- | ----------- | ---------------------------------- |
| pacs.008  | TESTDEFFXXX | Powiadamia o płatności             |
| pacs.009  | TESTUS33XXX | Prosi o przeniesienie pieniędzy    |

**pacs.008 powiadamia.** Idzie prosto do banku odbiorcy i mówi, kto komu płaci, ile i za co. Jego metoda rozrachunku to `COVE`, co oznacza: pieniądze przyjdą przez osobną płatność pokrywającą. Komunikat podaje też, że pieniądze przyjdą przez TESTUS33XXX. Bank w tej roli ISO nazywa **bankiem rembursującym** (<span lang="en">reimbursement agent</span>).

**pacs.009 sprawia, że pieniądze przechodzą.** Idzie do TESTUS33XXX i prosi go o przelew z jednego banku do drugiego, jak w poprzedniej lekcji. Płatnikiem jest TESTGB2LXXX, a odbiorcą TESTDEFFXXX. Ten przelew to **płatność pokrywająca** (<span lang="en">cover payment</span>): zapewnia pieniądze na pokrycie płatności klienta. Pieniądze przechodzą, gdy TESTUS33XXX zmienia swoje księgi.

W tym przykładzie TESTDEFFXXX nie otrzymuje pacs.009.

## W czyich księgach?

pacs.009 zawiera `INDA`, więc rozrachunku dokonuje jego adresat, czyli TESTUS33XXX. W naszej historii robi to między dwoma rachunkami we własnych księgach. Salda są zmyślone:

| Rachunek w TESTUS33XXX | Przed (USD) | Po (USD) |
| ---------------------- | ----------- | -------- |
| TESTGB2LXXX            | 50000,00    | 46900,00 |
| TESTDEFFXXX            | 8000,00     | 11100,00 |

Oba rachunki to nostro z punktu widzenia banków, do których należą pieniądze. TESTGB2LXXX ma teraz o 3100,00 USD mniej, a TESTDEFFXXX o 3100,00 USD więcej. TESTDEFFXXX może wtedy dodać pieniądze do rachunku Sample Supplier GmbH. Te dwa komunikaty nie mówią, skąd bank się dowiaduje, że pieniądze dotarły.

## Jak pokrycie wskazuje płatność klienta

TESTUS33XXX przenosi pieniądze między dwoma bankami, ale stoi za tym płatność klienta. pacs.009 ma na to opcjonalną część, **bazowe polecenie przelewu klienta** (<span lang="en">underlying customer credit transfer</span>). W naszym przykładzie powtarza ona najważniejsze dane z pacs.008:

- nazwy i rachunki obu klientów oraz ich banki;
- referencje płatności klienta;
- za co jest płatność: faktura INV-2026-0458.

Za pożyczką z poprzedniej lekcji nie stał żaden klient, więc jej pacs.009 nie ma tej części.

Dzięki tej części bank pośrodku widzi, czyją płatność obsługuje. Dlaczego to ważne, wyjaśnia raport o bankowości korespondenckiej z 2016 roku, przygotowany przez CPMI, komitet działający przy Banku Rozrachunków Międzynarodowych. Według raportu banki pośredniczące w takich płatnościach muszą je sprawdzać pod kątem przepisów o przeciwdziałaniu praniu pieniędzy i o sankcjach, a starsze komunikaty płatności pokrywających nie pokazywały klientów.

## Inna droga: metoda szeregowa

Banki mogłyby też użyć **metody szeregowej** (<span lang="en">serial method</span>), znanej z poprzedniego modułu. TESTGB2LXXX wysłałby pacs.008 do TESTUS33XXX, a TESTUS33XXX wysłałby nowy do TESTDEFFXXX. Informacja i pieniądze idą wtedy razem, etap po etapie, a pacs.009 nie jest potrzebny.

Raport CPMI porównuje obie metody. Pochodzi z 2016 roku i opisuje płatności wysyłane starszymi komunikatami MT, więc miej to na uwadze, czytając ten i następny fragment. Według raportu metodę z pokryciem uważa się na ogół za szybszą. Raport zauważa też, że w metodzie szeregowej bank odbiorcy nie wie o nadchodzącej płatności, dopóki nie obsłużą jej banki pośrodku. Raport nie zaleca żadnej z tych metod. Wybór zostawia bankom.

## Co może pójść nie tak

W metodzie z pokryciem wiadomość i pieniądze idą różnymi drogami. Jedno może więc dotrzeć bez drugiego.

Załóżmy, że TESTDEFFXXX ma pacs.008, ale pokrycie zostało zatrzymane w TESTUS33XXX, na przykład z powodu kontroli płatności. TESTDEFFXXX wie o 3100,00 USD, których nie ma. Raport CPMI opisuje to zagrożenie: bank może czuć presję, żeby zapłacić klientowi, zanim nadejdą pieniądze, i musi wtedy mieć możliwość cofnięcia tej płatności.

Raport mówi też, że bank otrzymujący musi dopasować do siebie dwa strumienie komunikatów: szczegóły płatności i pokrycie. W naszym przykładzie TESTDEFFXXX nie dostaje pacs.009, więc musiałby dopasować pacs.008 do pieniędzy, które wpływają na jego rachunek. Raport opisuje w ten sposób pracę banków. Nie jest to reguła ISO 20022.

To znów pierwsza lekcja tego modułu: komunikat dotarł, ale to nie znaczy, że pieniądze przeszły.

Linki poniżej pokazują krok po kroku przepływ z pokryciem oraz tę część pacs.009, która wskazuje płatność klienta. Oba są nieobowiązkowe.

## Sprawdź się

- Który z dwóch komunikatów idzie do TESTDEFFXXX, a który do TESTUS33XXX?
- W czyich księgach przechodzą pieniądze między dwoma bankami?
- TESTDEFFXXX ma pacs.008, ale pieniądze nie nadeszły. Co mogło się stać?
