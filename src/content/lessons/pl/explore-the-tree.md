---
title: Co jeszcze może zawierać komunikat
summary: Jeden komunikat pokazuje tylko to, co wypełnił nadawca. Drzewo schematu pokazuje wszystko, co komunikat może zawierać, i ile razy.
module: reading
order: 2
message: pacs.008.001.14
tool:
  kind: message
  id: pacs.008.001.14
relatedElements:
  - CdtTrfTxInf/RmtInf/Ustrd
  - CdtTrfTxInf/RmtInf/Strd
  - CdtTrfTxInf/Dbtr/Id/OrgId
  - CdtTrfTxInf/DbtrAgt
  - CdtTrfTxInf/CdtrAgt
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (element definitions and code lists of pacs.008.001.14)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
  - title: "W3C XML Schema Part 0: Primer, second edition"
    url: https://www.w3.org/TR/xmlschema-0/
    retrieved: "2026-11-22"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Skąd wiadomo, co jeszcze może zawierać komunikat?

Trzeba zajrzeć do jego schematu. **Schemat** to definicja napisana dla komputerów. Wymienia każdy element, który może zawierać komunikat, jego miejsce i to, ile razy może wystąpić.

Oto przykład. Wiesz już, że pacs.008 może podawać, czego dotyczy płatność. Ten z naszej historii tego nie robi. Gdzie znalazłaby się taka informacja i w jakiej postaci? Nasz komunikat tego nie powie, bo pokazuje tylko to, co wypełnił nadawca. Powie to schemat.

W obszarze roboczym schemat jest narysowany jako drzewo, pod nagłówkiem „Pełne drzewo schematu”. Na wąskim ekranie to karta **Drzewo**. Każdy komunikat objaśniany w tym serwisie ma takie drzewo i wszystkie czyta się tak samo.

## Otwórz gałąź

Na początku drzewo pokazuje tylko najbardziej zewnętrzne elementy, takie jak `GrpHdr` i `CdtTrfTxInf`. Element, który zawiera inne elementy, ma przed nazwą małą strzałkę ▸. Kliknij ją lub jej dotknij, aby go otworzyć. Na klawiaturze służy do tego strzałka w prawo.

Jeśli klikniesz nazwę, wybierzesz element: pojawią się jego szczegóły, ale gałąź się nie zmieni. Na wąskim ekranie przeniesie cię to na kartę **Szczegóły**. Wróć na kartę **Drzewo**, aby kontynuować.

## Odpowiedź na nasze pytanie

Blok płatności, `CdtTrfTxInf`, może mieć bezpośrednio w sobie 48 różnych elementów. Nasz komunikat używa 10 z nich.

Jednym z pozostałych jest `RmtInf`, czyli **tytuł płatności** (<span lang="en">remittance information</span>). Definicja ISO: <span lang="en">"Information supplied to enable the matching of an entry with the items that the transfer is intended to settle, such as commercial invoices in an accounts' receivable system."</span> Prostymi słowami: mówi odbiorcy, czego dotyczy płatność, aby można było dopasować zapis na rachunku na przykład do faktur. Otwórz strzałką `CdtTrfTxInf`, a w nim `RmtInf`. Zobaczysz dwie postacie:

- `Ustrd` (<span lang="en">unstructured</span>), bez struktury (nieustrukturyzowane): dowolny tekst, na przykład `INV-2026-0458`.
- `Strd` (<span lang="en">structured</span>), ze strukturą (ustrukturyzowane): informacja tego samego rodzaju podzielona na osobne elementy, na przykład element na referencję odbiorcy.

W naszym przykładzie tę część po prostu pominięto.

## Liczby w nawiasach

Oznaczenia są takie same jak w komunikacie: ●, ○, ◆ i ↻. Na prawym końcu każdego wiersza drzewo dodaje dwie liczby. To najmniejsza i największa liczba wystąpień elementu w jego elemencie nadrzędnym. Litera `n` oznacza brak górnej granicy.

| Liczby   | Znaczenie               | Przykład      |
| -------- | ----------------------- | ------------- |
| `[1..1]` | Wymagany, jeden raz     | `GrpHdr`      |
| `[0..1]` | Opcjonalny, jeden raz   | `RmtInf`      |
| `[1..n]` | Wymagany, powtarzalny   | `CdtTrfTxInf` |
| `[0..n]` | Opcjonalny, powtarzalny | `Ustrd`       |

Pierwsza liczba mówi, czy element jest opcjonalny. 0 oznacza, że tak. Mimo to może go wymagać osobna reguła, o czym przeczytasz niżej.

## Jeden z kilku

Płatnikiem może być firma albo osoba, a ISO ma dla każdej z tych możliwości inny zestaw elementów. Otwórz `CdtTrfTxInf`, potem `Dbtr`, a w nim `Id`. Zobaczysz oba: `OrgId` dla organizacji i `PrvtId` dla osoby. Oba mają symbol ◆, więc komunikat używa tylko jednego z nich.

Liczby mogą tu dziwić, bo w obu wierszach jest `[1..1]`. Czytaj je tak: jeśli wybierzesz ten element, wystąpi on jeden raz.

## Elementy zbudowane tak samo

Wybierz `DbtrAgt` i znajdź w szczegółach pozycję **Typ**. Typ to nazwa struktury, czyli planu budowy elementu. `CdtrAgt` ma ten sam typ, `BranchAndFinancialInstitutionIdentification8`, więc oba zawierają te same elementy w tej samej kolejności.

Dla uczących się to dobra wiadomość. Schemat pacs.008 używa tego jednego typu w 17 miejscach. Jeśli umiesz odczytać dane jednego banku, odczytasz dane każdego.

## Tylko to, co wymagane

Przycisk **Tylko wymagane** robi z drzewem to, co „Widok dla początkujących” z komunikatem.

Gdy jest włączony, bezpośrednio w `CdtTrfTxInf` zostaje tylko siedem elementów: `PmtId`, `IntrBkSttlmAmt`, `ChrgBr`, `Dbtr`, `DbtrAgt`, `CdtrAgt` i `Cdtr`. Naszymi słowami: referencja, kwota, informacja, kto płaci opłaty, oraz płatnik i odbiorca ze swoimi bankami.

## Reguły, których drzewo nie pokazuje

Drzewo patrzy na każdy element osobno. Niektóre reguły łączą dwa elementy. ISO publikuje je jako część definicji komunikatu, a obszar roboczy wymienia je pod drzewem, w części „Reguły biznesowe”.

Dobrym przykładem jest data rozrachunku, `IntrBkSttlmDt`. Ma miejsce w nagłówku grupy i miejsce w każdym bloku płatności, a drzewo pokazuje oba jako opcjonalne. Łączą je jednak dwie reguły. Jeśli data jest w nagłówku grupy, nie może jej być w blokach płatności. Jeśli nie ma jej w nagłówku grupy, musi ją mieć każdy blok płatności. Nasz komunikat nie ma daty w nagłówku grupy, więc musi ją podać blok płatności.

Banki i systemy płatności mogą też uzgodnić własne, bardziej rygorystyczne reguły.

## Znajdź element, udostępnij link

- **Znajdź element**, pole nad drzewem, szuka według znacznika, nazwy lub ścieżki. Wypróbuj `Debtor` albo `Dbtr`. Wybierz wynik, a drzewo otworzy się w tym miejscu. Na wąskim ekranie najpierw zobaczysz szczegóły, a samo miejsce znajdziesz na karcie **Drzewo**.
- **Szukaj**, u góry każdej strony, znajduje elementy i strony. Na klawiaturze naciśnij Ctrl+K, a na Macu ⌘K.
- Gdy wybierasz element, jego ścieżka zostaje dodana do adresu strony, na przykład `#CdtTrfTxInf/Dbtr/Id/OrgId`. Skopiuj ten adres, a u kogoś innego strona otworzy się na tym samym elemencie.

## Czy to już koniec?

Może tak być. Umiesz już prześledzić płatność i odczytać komunikat, który ją przekazuje. Po quizie jest jeszcze jeden moduł, dla osób, które pracowały ze starszymi komunikatami MT. Jeśli MT 103 jest ci zupełnie nieznany, możesz ten moduł pominąć.

## Sprawdź się

- Co `[0..n]` mówi o elemencie?
- Przy `OrgId` i przy `PrvtId` jest `[1..1]`. Dlaczego komunikat i tak zawiera tylko jeden z nich?
- Drzewo pokazuje datę rozrachunku jako opcjonalną. Dlaczego nasz blok płatności i tak musi ją mieć?
