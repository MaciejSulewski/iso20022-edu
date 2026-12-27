---
title: Od MT 103 do pacs.008
summary: Dla osób, które pracowały z komunikatami MT. Który komunikat zastępuje który, co nowego jest w pacs.008 i gdzie znaleźć zestawienie pól.
module: mt
order: 1
message: pacs.008.001.14
tool:
  kind: mapping
  id: mt103-pacs.008
relatedElements:
  - CdtTrfTxInf/Dbtr/PstlAdr/AdrLine
  - CdtTrfTxInf/Dbtr/PstlAdr/TwnNm
  - CdtTrfTxInf/RmtInf/Ustrd
  - CdtTrfTxInf/RmtInf/Strd/CdtrRefInf/Ref
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (element definitions and code lists of pacs.008.001.14)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
  - title: "Modernising Payments Messaging: The ISO 20022 Standard (Reserve Bank of Australia Bulletin, September 2020)"
    url: https://www.rba.gov.au/publications/bulletin/2020/sep/pdf/modernising-payments-messaging-the-iso-20022-standard.pdf
    retrieved: "2026-12-26"
  - title: SWIFT message types (Wikipedia)
    url: https://en.wikipedia.org/wiki/SWIFT_message_types
    retrieved: "2026-11-22"
  - title: ISO 20022 Handbook (Bank of England)
    url: https://www.bankofengland.co.uk/payments/rtgs-renewal-programme/iso-20022-handbook
    retrieved: "2026-12-27"
  - title: "ISO 20022: Implementing the global payments messaging standard within CHAPS and RTGS (Bank of England)"
    url: https://www.bankofengland.co.uk/payments/rtgs-renewal-programme/iso-20022
    retrieved: "2026-12-27"
  - title: "RTGS Standards Release, November 2027: planned changes for CHAPS Direct Participants, as at 21 December 2026 (Bank of England)"
    url: https://www.bankofengland.co.uk/-/media/boe/files/payments/rtgs-renewal-programme/iso-20022/iso20022-change-request-dec26-for-nov27-chaps-direct-participants.pdf
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Znam MT 103. Co się zmienia?

Ten moduł jest opcjonalny. Jest dla osób, które pracowały z komunikatami MT, starszą rodziną komunikatów Swift, znaną ci z lekcji [Dlaczego banki potrzebują wspólnego standardu](../why-iso-20022/). Jeśli to nie twój przypadek, możesz go pominąć. Tylko ostatnia część, „Co dalej”, jest dla wszystkich.

Krótka odpowiedź: zadanie jest to samo, ale więcej informacji ma własne miejsce. MT 103 informuje kolejny bank o płatności klienta i to samo robi pacs.008. Jak wiesz z lekcji o wspólnym standardzie, duża część komunikatu MT to po prostu znak za znakiem, a oprogramowaniu trudno rozłożyć taki tekst na części. W pacs.008 informacje tego samego rodzaju można podzielić na nazwane elementy.

## Który komunikat zastępuje który?

Bank Anglii opublikował tabelę dla CHAPS, systemu płatności w Wielkiej Brytanii. Zestawia ona stare komunikaty z nowymi. Oto trzy z jej wierszy:

| Komunikat MT | ISO 20022 | W tym kursie            |
| ------------ | --------- | ----------------------- |
| MT 103       | pacs.008  | Płatność na 1000,00 EUR |
| MT 202       | pacs.009  | Spłata pożyczki         |
| MT 202 COV   | pacs.009  | Płatność pokrywająca    |

MT 202 i MT 202 COV mają jeden wspólny nowy komunikat. pacs.009 może służyć do własnej płatności banku i do pokrycia. Jak pokazała lekcja [Płatności pokrywające](../cover-payments/), płatność pokrywająca może w osobnej części wskazać płatność klienta, której dotyczy.

MT 202 miał w CHAPS jeszcze jedno zastosowanie: można nim było zwrócić płatność. W tym przypadku tabela podaje inny znany ci komunikat, komunikat zwrotu, pacs.004.

Tabela dotyczy jednego systemu płatności. Łączy w pary całe komunikaty i nie mówi, że każde pole ma swój odpowiednik.

Jest też różnica w rozmiarze. MT 103 służy do jednego polecenia przelewu klienta. W pacs.008 jest miejsce na kilka, każde we własnym bloku `CdtTrfTxInf`.

## Przykład 1: adres

W [pierwszej lekcji o ISO 20022](../why-iso-20022/) był zmyślony adres w dwóch postaciach. Tak może wyglądać adres płatnika w pacs.008, najpierw jako wiersz dowolnego tekstu:

```xml
<PstlAdr>
  <AdrLine>12 Harbour Street Exampletown</AdrLine>
</PstlAdr>
```

a potem z osobnym miejscem na każdą część:

```xml
<PstlAdr>
  <StrtNm>Harbour Street</StrtNm>
  <BldgNb>12</BldgNb>
  <TwnNm>Exampletown</TwnNm>
</PstlAdr>
```

W drugiej postaci program znajdzie miejscowość bez zgadywania. ISO 20022 dopuszcza obie postacie, a także ich połączenie. `AdrLine` może wystąpić do siedmiu razy.

**Reguła jednego systemu.** System płatności może być bardziej rygorystyczny niż ISO 20022. CHAPS planuje ograniczyć adresy, które są tylko dowolnym tekstem. Miało to nastąpić w listopadzie 2026 r., ale w sierpniu 2026 r. Bank Anglii to odłożył. Jego plan z grudnia 2026 r. podaje listopad 2027 r., co wymaga jeszcze potwierdzenia:

- Kto tworzy płatność CHAPS i podaje adres, będzie musiał użyć osobnych elementów albo postaci, którą Bank Anglii nazywa hybrydową. Rozumiemy ją jako osobne elementy i trochę dowolnego tekstu.
- Sam dowolny tekst wolno będzie stosować tylko przy przekazywaniu płatności, czyli wtedy, gdy bank pośrodku podaje ją dalej.

Inne systemy mają własne reguły i terminy, a terminy się przesuwają. Sprawdź aktualne reguły systemu, z którym pracujesz.

## Przykład 2: czego dotyczy płatność

Tytuł płatności (<span lang="en">remittance information</span>) znasz z [poprzedniej lekcji](../explore-the-tree/). Ma te same dwie postacie:

- `RmtInf/Ustrd` zawiera dowolny tekst, na przykład numer faktury.
- `RmtInf/Strd` zawiera osobne elementy. Na przykład referencja odbiorcy trafia do `Strd/CdtrRefInf/Ref`.

Przy drugiej postaci oprogramowanie odbiorcy może dopasować płatność do faktury bez przeszukiwania tekstu.

**Znów reguła jednego systemu.** Bank Anglii planował wymagać w CHAPS postaci ze strukturą zawsze, gdy pacs.008 zawiera tytuł płatności. Według stanu z lipca 2026 r. informuje, że nie będzie tego wymagać od listopada 2026 r., i nie podaje nowego terminu.

## Gdzie są moje pola?

Nasza [tabela mapowania](../../mappings/mt103-pacs.008/) pokazuje pola MT 103 obok elementów pacs.008. Na przykład pole 70, tytuł płatności, jest zestawione z `RmtInf/Ustrd`.

Używaj jej, aby się zorientować, a nie do budowy systemu. Opiera się na trzech publicznych źródłach i żadne z nich nie jest oficjalnym mapowaniem. Jest też niepełna: brak pola nie oznacza, że pacs.008 nie ma dla niego miejsca.

## Co się nie zmieniło

pacs.008 nadal mówi, kto komu płaci, ile i przez które banki. To nadal komunikat, a nie pieniądze. A dwa banki nadal potrzebują rachunków u siebie nawzajem albo wspólnego miejsca, aby rozliczyć płatność.

## Co dalej

To koniec kursu. Umiesz już:

- nazwać strony płatności i powiedzieć, co robi każdy bank;
- powiedzieć, którego komunikatu używa się w której sytuacji, od polecenia klienta do wyciągu;
- odróżnić komunikat od pieniędzy i powiedzieć, w czyich księgach płatność zostaje rozliczona;
- powiedzieć, co może się stać, gdy płatność pójdzie nie tak;
- otworzyć komunikat i się w nim odnaleźć.

Nie musisz pamiętać każdej nazwy. Sprawdzaj je, gdy będą potrzebne:

- [Komunikaty](../../messages/): każdy komunikat objaśniany w tym serwisie, z przykładem do otwarcia.
- [Przepływy](../../flows/): płatności krok po kroku, z informacją, kto, co i komu wysyła.
- [Słownik](../../glossary/): najważniejsze słowa wyjaśnione prostym językiem.

## Sprawdź się

- Który komunikat ISO 20022 zastępuje w tabeli Banku Anglii MT 103, a który MT 202 COV?
- Co program może łatwo zrobić z drugą postacią adresu, a z pierwszą trudno?
- Czy samo ISO 20022 zabrania adresu w postaci dowolnego tekstu?
