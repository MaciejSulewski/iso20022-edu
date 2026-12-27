---
title: Jak wygląda komunikat płatniczy
summary: pacs.008 z naszej historii tak, jak widzi go komputer. Jak czytać jego wiersze i jak pomaga w tym obszar roboczy tego serwisu.
module: reading
order: 1
message: pacs.008.001.14
tool:
  kind: message
  id: pacs.008.001.14
relatedElements:
  - GrpHdr/MsgId
  - GrpHdr/SttlmInf/SttlmMtd
  - CdtTrfTxInf/PmtId/EndToEndId
  - CdtTrfTxInf/IntrBkSttlmAmt
  - CdtTrfTxInf/ChrgBr
  - CdtTrfTxInf/DbtrAgt
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (element definitions and code lists of pacs.008.001.14)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
  - title: Namespaces in XML 1.0, third edition (W3C)
    url: https://www.w3.org/TR/xml-names/
    retrieved: "2026-11-22"
  - title: Extensible Markup Language (XML) 1.0, fifth edition (W3C)
    url: https://www.w3.org/TR/xml/
    retrieved: "2026-11-22"
  - title: XML introduction (MDN Web Docs)
    url: https://developer.mozilla.org/en-US/docs/Web/XML/Guides/XML_introduction
    retrieved: "2026-11-22"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Jak naprawdę wygląda komunikat płatniczy?

To tekst napisany dla komputera. Do tej pory kurs opisywał komunikaty zwykłymi zdaniami. Program potrzebuje każdej informacji w stałym miejscu, z etykietą, która mówi, co to jest.

Komunikaty w tym serwisie są zapisane w **XML**, popularnym sposobie opatrywania fragmentów tekstu etykietami. Poznasz go tu na tyle, na ile trzeba, czytając komunikat, którego treść już znasz.

## Znana ci płatność w XML

Te wiersze pochodzą z pacs.008, który TESTGB2LXXX wysyła do TESTDEFFXXX. Jedyna różnica to mniejsze wcięcia niż w pliku:

```xml
<PmtId>
  <InstrId>INSTR-0001</InstrId>
  <EndToEndId>E2E-0001</EndToEndId>
  <UETR>8a562c67-ca16-48ba-b074-65581be6f011</UETR>
</PmtId>
<IntrBkSttlmAmt Ccy="EUR">1000.00</IntrBkSttlmAmt>
<IntrBkSttlmDt>2026-11-23</IntrBkSttlmDt>
```

Etykiety to skrócone angielskie słowa:

- `PmtId` (<span lang="en">payment identification</span>), identyfikacja płatności: tu znajdują się referencje.
- `InstrId` (<span lang="en">instruction identification</span>), identyfikacja zlecenia, to dla ciebie nowość. Definicja ISO: <span lang="en">"Unique identification, as assigned by an instructing party for an instructed party, to unambiguously identify the instruction."</span> Po polsku: niepowtarzalny identyfikator, który strona zlecająca nadaje dla strony przyjmującej zlecenie, aby jednoznacznie wskazać to zlecenie. Służy więc dwóm bankom, które wymieniają ten komunikat.
- `EndToEndId`: referencja end-to-end, wybrana przez Example Debtor Ltd.
- `UETR`: długi kod, który wskazuje tę jedną płatność.
- `IntrBkSttlmAmt` (<span lang="en">interbank settlement amount</span>), kwota rozrachunku międzybankowego: między dwoma bankami ma przejść 1000,00 EUR.
- `IntrBkSttlmDt` (<span lang="en">interbank settlement date</span>), data rozrachunku międzybankowego: pieniądze mają przejść 2026-11-23.

Nieco niżej są bank płatnika (<span lang="en">debtor agent</span>) i bank odbiorcy (<span lang="en">creditor agent</span>), każdy ze swoim kodem BIC:

```xml
<DbtrAgt>
  <FinInstnId>
    <BICFI>TESTGB2LXXX</BICFI>
  </FinInstnId>
</DbtrAgt>
<CdtrAgt>
  <FinInstnId>
    <BICFI>TESTDEFFXXX</BICFI>
  </FinInstnId>
</CdtrAgt>
```

## Cztery słowa na to, co właśnie widzisz

- **Znacznik** (<span lang="en">tag</span>) to etykieta w nawiasach ostrokątnych. `<EndToEndId>` to znacznik początkowy, a `</EndToEndId>`, z ukośnikiem, to jego znacznik końcowy.
- **Element** to cała część: znacznik początkowy, znacznik końcowy i wszystko pomiędzy nimi.
- **Zagnieżdżanie** oznacza, że elementy znajdują się wewnątrz innych elementów. `BICFI` jest wewnątrz `FinInstnId`, a ten wewnątrz `DbtrAgt`. Element, który otacza inny element, to jego **element nadrzędny**.
- **Atrybut** to dodatkowa informacja wewnątrz znacznika początkowego. W `<IntrBkSttlmAmt Ccy="EUR">` atrybut `Ccy` mówi, że walutą jest EUR.

Oba banki mają element `BICFI`. Tylko po elementach nadrzędnych widać, który bank jest który. Dlatego ten serwis często zapisuje drogę do elementu jako ścieżkę, od zewnątrz do środka: `CdtTrfTxInf/DbtrAgt/FinInstnId/BICFI`. `CdtTrfTxInf` to tutaj blok, który otacza wszystkie pokazane wyżej wiersze.

## Dwa bloki

Zasadę już znasz: to, co dotyczy całego komunikatu, jest zapisane raz, a każda płatność ma własny blok.

- `GrpHdr` to **nagłówek grupy** (<span lang="en">group header</span>). Definicja ISO: <span lang="en">"Set of characteristics shared by all individual transactions included in the message."</span> Po polsku: zestaw cech wspólnych dla wszystkich transakcji w komunikacie. Nasz zawiera referencję samego komunikatu, jego czas, liczbę płatności i metodę rozrachunku.
- `CdtTrfTxInf` to blok jednej płatności. Definicja ISO: <span lang="en">"Set of elements providing information specific to the individual credit transfer(s)."</span> Po polsku: zestaw elementów z informacjami dotyczącymi poszczególnych poleceń przelewu. Komunikat z trzema płatnościami ma trzy takie bloki.

## Zobacz cały komunikat

Dla każdego objaśnianego komunikatu ten serwis ma osobną stronę, czyli **obszar roboczy**. Link na końcu tej lekcji otwiera obszar roboczy dla pacs.008, z naszą płatnością. Składa się z trzech części: komunikatu, drzewa wszystkiego, co może zawierać pacs.008 (o nim jest następna lekcja), i szczegółów wybranego elementu. Na wąskim ekranie są to trzy karty: **XML**, **Drzewo** i **Szczegóły**.

Wybierz element, a szczegóły pokażą jego definicję ISO. Przy wielu elementach jest też objaśnienie prostym językiem, po angielsku.

Obszar roboczy pomija najbardziej zewnętrzne wiersze pliku. Element o nazwie `Document` podaje tam, jakiej **przestrzeni nazw** (<span lang="en">namespace</span>) używa plik, czyli z jakiego zestawu nazw elementów korzysta. Robi to w atrybucie, za pomocą długiej nazwy, która kończy się na `pacs.008.001.14`.

## Oznaczenia

Każdy element ma symbol z lewej strony swojego wiersza. Objaśnia je legenda nad komunikatem:

- ● **Wymagany**: musi wystąpić. `GrpHdr` jest wymagany.
- ○ **Opcjonalny**: można go pominąć. `UETR` jest opcjonalny.
- ◆ **Wybór**: jedna z kilku możliwości. Rachunek płatnika podano tu jako `IBAN`, ale można go podać także w inny sposób.
- ↻ **Powtarzalny**: może wystąpić więcej niż raz. `CdtTrfTxInf` ma ten symbol obok ●.

„Wymagany” odnosi się do wnętrza elementu nadrzędnego: jeśli pominięto opcjonalny element nadrzędny, pominięta jest też cała jego zawartość.

## Widok dla początkujących

Przycisk **Widok dla początkujących** ukrywa elementy opcjonalne i całą ich zawartość. W naszym komunikacie zostaje 17 elementów. Naciśnij go jeszcze raz, aby przywrócić resztę.

Ukryty nie znaczy nieważny. Nazwy firm, kody BIC i data rozrachunku są oznaczone jako opcjonalne, więc też znikają. A jednak nasz komunikat nie mógłby się obyć bez daty: wymaga jej osobna reguła. Wróci do tego następna lekcja.

## Kody zamiast zdań

Niektóre elementy przyjmują tylko kod ze stałej listy. Wybierz taki element, a szczegóły pokażą tę listę pod nagłówkiem „Dozwolone kody”. Niektóre inne listy ISO publikuje osobno i tych obszar roboczy nie pokazuje.

Jeden z takich elementów już znasz: `SttlmMtd`, czyli metodę rozrachunku. W naszym komunikacie ma wartość `INDA`, a to jedna z [czterech metod rozrachunku](../settlement-methods/).

`ChrgBr` jest nowy. To **strona ponosząca opłaty** (<span lang="en">charge bearer</span>): element mówi, kto płaci opłaty banków. Definicja ISO: <span lang="en">"Specifies which party/parties will bear the charges associated with the processing of the payment transaction."</span> Po polsku: określa, która strona lub które strony poniosą opłaty związane z przetwarzaniem transakcji płatniczej. W naszym komunikacie ma wartość `SHAR`, od <span lang="en">shared</span>, czyli opłaty dzielone: płatnik pokrywa opłaty po stronie wysyłającej, a odbiorca po stronie otrzymującej. Wybierz ten element, aby zobaczyć definicję ISO każdego kodu.

## Jeszcze dwa przykłady

W części „Przykładowe komunikaty” są linki do dwóch innych znanych ci płatności: tej przez TESTUS33XXX i tej z pokryciem. W drugiej spójrz na `SttlmMtd`: ma wartość `COVE`.

## Sprawdź się

- Co w `<IntrBkSttlmAmt Ccy="EUR">1000.00</IntrBkSttlmAmt>` jest atrybutem i co on mówi?
- Oba banki mają element `BICFI`. Po czym poznać, który z nich to bank płatnika?
- Co symbol ○ mówi o elemencie?
