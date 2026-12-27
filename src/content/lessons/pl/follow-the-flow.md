---
title: Gdy płatność przechodzi przez więcej niż dwa banki
summary: Jak jedna płatność klienta przechodzi przez trzy banki w dwóch komunikatach pacs.008, kto wysyła każdy z nich i które referencje się zmieniają, a które nie.
module: payment
order: 3
message: pacs.008.001.14
tool:
  kind: flow
  id: pacs.008-agent-chain
relatedElements:
  - GrpHdr/MsgId
  - CdtTrfTxInf/PmtId/EndToEndId
  - CdtTrfTxInf/PmtId/UETR
  - CdtTrfTxInf/IntrmyAgt1
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definition and element definitions of pacs.008.001.14)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Co, jeśli dwa banki nie współpracują ze sobą bezpośrednio?

Wtedy płatność może przejść przez bank pośrodku. Taki bank pojawił się już w pierwszym module. To **bank pośredniczący** (<span lang="en">intermediary agent</span>).

W naszej głównej historii dwa banki współpracują bezpośrednio. Dlatego ta lekcja używa drugiej zmyślonej płatności. Sample Importer Ltd z Wielkiej Brytanii płaci 2450,50 USD swojemu dostawcy w Niemczech, Sample Supplier GmbH:

| Rola                | Kto                  |
| ------------------- | -------------------- |
| Płatnik             | Sample Importer Ltd  |
| Bank płatnika       | TESTGB2LXXX          |
| Bank pośredniczący  | TESTUS33XXX          |
| Bank odbiorcy       | TESTDEFFXXX          |
| Odbiorca            | Sample Supplier GmbH |

Płatność jest w dolarach amerykańskich, a bank płatnika i bank odbiorcy nie mają u siebie nawzajem rachunku w tej walucie. Dlatego płatność idzie przez TESTUS33XXX, bank w USA.

## Jeden komunikat na każdy etap

pacs.008 idzie od jednego banku do następnego. Tutaj są dwa takie etapy, więc są dwa komunikaty:

1. TESTGB2LXXX wysyła pacs.008 do TESTUS33XXX.
2. TESTUS33XXX wysyła nowy pacs.008 do TESTDEFFXXX.

TESTUS33XXX nie przesyła po prostu dalej komunikatu, który otrzymał. Tworzy własny. Taki sposób działania, od banku do banku, ISO nazywa **metodą szeregową** (<span lang="en">serial method</span>). Gdyby pośrodku był jeszcze jeden bank, byłby też jeszcze jeden komunikat.

Gdy dwa banki nie mają u siebie nawzajem rachunku, pacs.008 można użyć także w inny sposób. Poznasz go pod koniec następnego modułu.

## Kto komu zleca?

ISO ma dwie nazwy dla banków na dwóch końcach jednego etapu:

- **Bank zlecający** (<span lang="en">instructing agent</span>) prosi następny bank o wykonanie płatności. Definicja ISO: <span lang="en">"Agent that instructs the next party in the chain to carry out the (set of) instruction(s)."</span> To znaczy: agent, który zleca następnej stronie w łańcuchu wykonanie polecenia lub zestawu poleceń.
- **Bank przyjmujący zlecenie** (<span lang="en">instructed agent</span>) to bank, do którego ta prośba trafia. Definicja ISO: <span lang="en">"Agent that is instructed by the previous party in the chain to carry out the (set of) instruction(s)."</span> To znaczy: agent, któremu poprzednia strona w łańcuchu zleca wykonanie polecenia lub zestawu poleceń.

Te role dotyczą jednego komunikatu, a nie całej płatności:

| Rola w komunikacie        | Pierwszy pacs.008 | Drugi pacs.008 |
| ------------------------- | ----------------- | -------------- |
| Bank zlecający            | TESTGB2LXXX       | TESTUS33XXX    |
| Bank przyjmujący zlecenie | TESTUS33XXX       | TESTDEFFXXX    |

TESTUS33XXX jest w obu kolumnach. W pierwszym komunikacie przyjmuje zlecenie, a w drugim sam zleca.

Pozostałe role się nie zmieniają. W obu komunikatach płatnikiem jest Sample Importer Ltd, odbiorcą płatności jest Sample Supplier GmbH, a ich banki to bank płatnika i bank odbiorcy.

## Która referencja jest która?

Płatność, która przechodzi przez kilka banków, potrzebuje referencji, z której mogą korzystać wszyscy. Każdy komunikat potrzebuje też własnej. Dlatego w pacs.008 jest miejsce na oba rodzaje.

**`MsgId`** to referencja jednego komunikatu. Nadaje ją bank, który wysyła komunikat, dla banku, który go odbiera. Drugi komunikat jest nowy, więc TESTUS33XXX nadaje mu nowy `MsgId`.

**`EndToEndId`** to referencja end-to-end, znana już z polecenia klienta. Ustala ją strona, która zainicjowała płatność. Według ISO <span lang="en">"is passed on, unchanged, throughout the entire end-to-end chain"</span>, czyli jest przekazywana bez zmian przez cały łańcuch, od początku do końca.

**`UETR`** to skrót od <span lang="en">unique end-to-end transaction reference</span>, czyli unikalna referencja end-to-end transakcji. To długi kod utworzony tak, żeby był unikalny, czyli wskazywał tę jedną płatność i żadną inną. ISO opisuje go jako <span lang="en">"an end-to-end reference of a payment transaction"</span>, czyli referencję end-to-end transakcji płatniczej. My rozumiemy to tak: on też pozostaje bez zmian. W pacs.008 można go pominąć.

W naszych dwóch komunikatach wygląda to tak:

| Referencja   | Pierwszy pacs.008         | Drugi pacs.008 |
| ------------ | ------------------------- | -------------- |
| `MsgId`      | Nowa: `MSG-2026-0042`     | Nowa           |
| `EndToEndId` | `E2E-INV-0457`            | Ta sama        |
| `UETR`       | Kod zaczynający się od `3f1d7c52` | Ten sam        |

Załóżmy, że Sample Supplier GmbH pyta, gdzie są pieniądze. `MsgId` pierwszego komunikatu nie pomoże TESTDEFFXXX, bo ten bank nigdy nie otrzymał tamtego komunikatu. Referencja end-to-end jest w obu komunikatach. Gdy więc TESTDEFFXXX otrzyma drugi komunikat, może po niej znaleźć płatność. Do tego czasu żaden pacs.008 nie powiadomił go o tej płatności.

## A pieniądze?

W tej lekcji śledziliśmy komunikaty. O tym, jak na każdym etapie między bankami przechodzą same pieniądze, mówi następny moduł. Zaczyna go lekcja [Komunikat to nie pieniądze](../message-is-not-money/).

Możesz też [prześledzić tę płatność krok po kroku](../../flows/pacs.008-agent-chain/). Są tam szczegóły, których ten kurs jeszcze nie wyjaśnił, więc na tym etapie to nieobowiązkowe.

## Sprawdź się

- Dlaczego w tej płatności są dwa komunikaty pacs.008?
- Który bank jest bankiem zlecającym w drugim komunikacie?
- Która referencja jest nowa w każdym komunikacie, a która musi pozostać taka sama?
