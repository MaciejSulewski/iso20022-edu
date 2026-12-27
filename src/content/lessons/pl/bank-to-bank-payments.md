---
title: Gdy bank płaci innemu bankowi
summary: Banki też są sobie winne pieniądze. Używają wtedy pacs.009, w którym płatnik i odbiorca płatności sami są instytucjami finansowymi.
module: settlement
order: 4
message: pacs.009.001.13
tool:
  kind: message
  id: pacs.009.001.13
relatedElements:
  - CdtTrfTxInf/Dbtr
  - CdtTrfTxInf/Cdtr
  - CdtTrfTxInf/IntrBkSttlmAmt
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (pacs.009.001.13: message definition, debtor, creditor, underlying customer credit transfer)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: "ISO 20022 eRepository, edition 2026-09-04 (pacs.008.001.14: interbank settlement date, settlement method codes, cover and serial method)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: "BIS Committee on Payments and Market Infrastructures: Correspondent banking (July 2016)"
    url: https://www.bis.org/cpmi/publ/d147.htm
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Co, jeśli płatnikiem jest sam bank?

Do tej pory klient płacił klientowi, a banki dla nich pracowały. Ale bank może też mieć własne długi i faktury do zapłacenia. Może na przykład pożyczyć pieniądze od innego banku i później je oddać.

Nie ma wtedy żadnego klienta. Bank nie obsługuje płatności dla kogoś innego. Sam płaci.

ISO 20022 ma do tego osobny komunikat, **pacs.009**. Jego pełna nazwa to `FinancialInstitutionCreditTransfer`. Według ISO służy do przenoszenia środków, <span lang="en">"where both debtor and creditor are financial institutions"</span>, czyli gdy i płatnik, i odbiorca są instytucjami finansowymi. Tak jak wcześniej, „instytucja finansowa” oznacza bank lub podobną firmę.

## Spłata pożyczki

Oto nowy przykład, również zmyślony. TESTGB2LXXX pożyczył 500000,00 EUR od TESTDEFFXXX i teraz je oddaje. Wysyła do TESTDEFFXXX pacs.009.

- **Płatnik** (<span lang="en">debtor</span>), czyli ten, kto jest winien pieniądze i płaci, to TESTGB2LXXX.
- **Odbiorca płatności** (<span lang="en">creditor</span>), czyli ten, komu należą się pieniądze, to TESTDEFFXXX.

W płatności klienta te dwa banki były bankiem płatnika i bankiem odbiorcy. Teraz same są płatnikiem i odbiorcą. Banki są te same. Inna jest ich rola w płatności.

## W czyich księgach?

pacs.009 używa tych samych czterech kodów rozrachunku co pacs.008. W naszym przykładzie jest `INDA`: rozrachunku dokonuje adresat, TESTDEFFXXX. W naszej historii używa do tego rachunku, który ma u niego TESTGB2LXXX.

Oto księgi TESTDEFFXXX, ze zmyślonymi saldami i bez odsetek:

| W TESTDEFFXXX                    | Przed (EUR) | Po (EUR)  |
| -------------------------------- | ----------- | --------- |
| Rachunek TESTGB2LXXX             | 600000,00   | 100000,00 |
| Pożyczka do spłaty przez TESTGB2LXXX | 500000,00 | 0,00      |

Kwoty w obu wierszach maleją o 500000,00 EUR, ale oznaczają przeciwne rzeczy. Pierwsza to pieniądze, które TESTDEFFXXX jest winien TESTGB2LXXX. Druga to pieniądze, które TESTGB2LXXX jest winien TESTDEFFXXX. TESTGB2LXXX użył pierwszej, żeby spłacić drugą.

Sam komunikat nadal niczego nie przenosi, tak jak w pierwszej lekcji tego modułu. Pieniądze przejdą dopiero wtedy, gdy TESTDEFFXXX zmieni swoje księgi.

## Czym różni się od pacs.008?

| Co porównujemy                 | pacs.008           | pacs.009                 |
| ------------------------------ | ------------------ | ------------------------ |
| Do czego służy                 | Płatności klientów | Płatności między bankami |
| Płatnik i odbiorca             | Zwykle klienci     | Instytucje finansowe     |
| Bank płatnika, bank odbiorcy   | Trzeba je podać    | Można je pominąć         |
| Kody rozrachunku               | Te same cztery     | Te same cztery           |

Trzeci wiersz pasuje do drugiego. pacs.008 musi podawać bank po stronie każdego klienta. Bank, który płaci za siebie, może nie potrzebować jeszcze jednego banku, i w naszym przykładzie żadnego nie podano.

pacs.009 nie musi iść prosto od płatnika do odbiorcy. Tak jak płatność klienta, może po drodze przejść przez inne banki albo system rozliczeniowy.

## Jeszcze jedno zadanie

Za pacs.009 może też stać płatność klienta. Bank używa go wtedy, żeby przenieść pieniądze potrzebne do płatności klienta, której szczegóły idą w osobnym komunikacie. To nadal przelew z banku do banku, ale może też wymieniać klientów. Taka płatność to płatność pokrywająca, temat następnej lekcji.

Cały przykład z pożyczką możesz obejrzeć w obszarze roboczym, korzystając z linków poniżej. To nieobowiązkowe.

## Sprawdź się

- TESTGB2LXXX spłaca pożyczkę zaciągniętą w TESTDEFFXXX. Kto jest płatnikiem, a kto odbiorcą płatności?
- Jaką rolę miały te same dwa banki w płatności klienta na 1000,00 EUR?
- Dlaczego pacs.009 może się obyć bez banku płatnika?
