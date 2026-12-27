---
title: Cztery metody rozrachunku
summary: Komunikat płatniczy zawiera kod, który mówi, jak dwa banki dokonują rozrachunku. Przykłady pokazują, w czyich księgach zmieniają się salda przy INDA, INGA i CLRG.
module: settlement
order: 3
message: pacs.008.001.14
tool:
  kind: message
  id: pacs.008.001.14
relatedElements:
  - GrpHdr/SttlmInf/SttlmMtd
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (pacs.008.001.14: interbank settlement date, settlement method codes, cover and serial method)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: "ISO 20022 eRepository, edition 2026-09-04 (pacs.004.001.15: message definition, instructing agent)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: "A deep dive on pacs.008 (BNY, February 2021)"
    url: https://www.bny.com/content/dam/bnymellon/documents/pdf/iso-20022/learning-guide-module4.pdf
    retrieved: "2026-12-27"
  - title: "How payments work (Sveriges Riksbank)"
    url: https://www.riksbank.se/en-gb/payments--cash/how-payments-work/
    retrieved: "2026-12-27"
  - title: "European Central Bank: Tenth survey on correspondent banking in euro (February 2017)"
    url: https://www.ecb.europa.eu/pub/pdf/other/surveycorrespondentbankingineuro201702.en.pdf
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Skąd dwa banki wiedzą, gdzie przechodzą pieniądze?

Mówi o tym komunikat. pacs.008 musi zawierać **metodę rozrachunku** (<span lang="en">settlement method</span>), czyli jeden z czterech kodów. Kod dotyczy tylko dwóch banków, które wymieniają ten jeden komunikat: nadawcy i adresata.

ISO ma nazwę dla każdego z nich:

- **Bank zlecający** (<span lang="en">instructing agent</span>) to nadawca: wysyła komunikat i prosi o wykonanie płatności.
- **Bank przyjmujący zlecenie** (<span lang="en">instructed agent</span>) to adresat: odbiera komunikat i ma wykonać płatność.

Oto definicje ISO czterech kodów, z ich znaczeniem po polsku:

| Kod  | Definicja ISO i jej znaczenie |
| ---- | ----------------------------- |
| INDA | <span lang="en">"Settlement is done by the agent instructed to execute a payment instruction."</span> Rozrachunku dokonuje agent, któremu zlecono wykonanie polecenia płatniczego. |
| INGA | <span lang="en">"Settlement is done by the agent instructing and forwarding the payment to the next party in the payment chain."</span> Rozrachunku dokonuje agent, który zleca płatność i przekazuje ją następnej stronie w łańcuchu płatności. |
| CLRG | <span lang="en">"Settlement is done through a payment clearing system."</span> Rozrachunek odbywa się przez system rozliczeniowy płatności. |
| COVE | <span lang="en">"Settlement is done through a cover payment."</span> Rozrachunek odbywa się przez płatność pokrywającą. |

Definicje mówią, kto dokonuje rozrachunku. Nie mówią, na którym rachunku saldo rośnie, a na którym maleje. Brakującą część dla pierwszych dwóch kodów dodaje przewodnik banku BNY: przy `INDA` rachunek używany do rozrachunku prowadzi bank przyjmujący zlecenie, a przy `INGA` bank zlecający.

Przy tych dwóch kodach zapytaj więc: kto prowadzi księgi, adresat czy nadawca? Salda poniżej są zmyślone.

## INDA: w księgach adresata

Tę płatność już znasz. TESTGB2LXXX wysyła pacs.008, a TESTDEFFXXX go odbiera. TESTDEFFXXX jest bankiem przyjmującym zlecenie, więc to on dokonuje rozrachunku.

W naszej historii robi to we własnych księgach, na rachunku, który ma u niego TESTGB2LXXX:

| Rachunek w TESTDEFFXXX | Przed (EUR) | Po (EUR) |
| ---------------------- | ----------- | -------- |
| TESTGB2LXXX            | 20000,00    | 19000,00 |
| Example Creditor GmbH  | 200,00      | 1200,00  |

Adresat pobiera pieniądze z rachunku nadawcy. Dla nadawcy ten rachunek to nostro.

## INGA: w księgach nadawcy

Załóżmy teraz, że płatności nie da się dokończyć: okazuje się, że rachunek Example Creditor GmbH jest zamknięty. TESTDEFFXXX musi oddać pieniądze. Służy do tego komunikat zwrotu płatności (pacs.004), który zawiera jeden z tych samych czterech kodów. Tę historię opowiada następny moduł w lekcji [Gdy pieniądze muszą wrócić](../payment-return/).

Kierunek się odwrócił. Teraz nadawcą jest TESTDEFFXXX, więc to on jest bankiem zlecającym. Przy `INGA` rozrachunku dokonuje nadawca. W naszej historii znów używa rachunku, który TESTGB2LXXX ma w jego księgach, ale tym razem saldo rośnie:

| W TESTDEFFXXX         | Przed (EUR) | Po (EUR) |
| --------------------- | ----------- | -------- |
| TESTGB2LXXX           | 19000,00    | 20000,00 |
| Pieniądze do zwrotu   | 1000,00     | 0,00     |

Drugi wiersz to nasze własne uproszczenie. W tej wersji historii 1000,00 EUR pobrano z rachunku TESTGB2LXXX, ale kwota nigdy nie dotarła do Example Creditor GmbH. TESTDEFFXXX przechowuje ją więc do czasu zwrotu.

Porównaj oba przykłady. Księgi są za każdym razem te same: to księgi TESTDEFFXXX. Kod się zmienił, bo w pierwszym komunikacie TESTDEFFXXX był adresatem, a w drugim jest nadawcą.

`INGA` służy nie tylko do zwrotów. Może go zawierać także pacs.008, gdy bank wysyłający prowadzi rachunek banku, do którego wysyła. Płaci wtedy, zwiększając saldo tego rachunku we własnych księgach.

## CLRG: przez system wspólny dla wielu banków

Banki nie muszą przy każdej płatności mieć rachunków u siebie nawzajem. **System rozliczeniowy** (<span lang="en">clearing system</span>) łączy wiele banków. Szwedzki bank centralny opisuje, jak to działa w Szwecji: system przekazuje między bankami informacje o płatnościach i zwykle sumuje wiele płatności, a pieniądze przechodzą potem między rachunkami, które banki mają w banku centralnym.

Gdyby TESTGB2LXXX i TESTDEFFXXX korzystały z takiego systemu, sama płatność na 1000,00 EUR wyglądałaby tak:

| Rachunek we wspólnym miejscu | Przed (EUR) | Po (EUR) |
| ---------------------------- | ----------- | -------- |
| TESTGB2LXXX                  | 80000,00    | 79000,00 |
| TESTDEFFXXX                  | 30000,00    | 31000,00 |

To nie są księgi ani nadawcy, ani adresata.

## COVE: z drugim komunikatem

Przy `COVE` pieniądze przechodzą przez inny bank dzięki osobnej płatności, zwanej płatnością pokrywającą. Jak to działa, pokazuje ostatnia lekcja tego modułu, [Płatności pokrywające](../cover-payments/).

## Wszystkie cztery w skrócie

| Kod  | Gdzie przechodzą pieniądze w naszych przykładach |
| ---- | ------------------------------------------------ |
| INDA | W księgach adresata                              |
| INGA | W księgach nadawcy                               |
| CLRG | Na rachunkach we wspólnym miejscu                |
| COVE | W księgach trzeciego banku                       |

Jeśli chcesz zobaczyć, gdzie ten kod jest w prawdziwym układzie komunikatu, linki poniżej otwierają go w obszarze roboczym. To nieobowiązkowe.

## Sprawdź się

- Komunikat zawiera `INDA`. Czy rozrachunku dokonuje bank, który go wysłał, czy bank, który go otrzymał?
- Dlaczego zwrot w naszej historii zawiera `INGA`, skoro używa tego samego rachunku co płatność?
- Z czego wspólnie korzystają dwa banki, które dokonują rozrachunku metodą `CLRG`?
