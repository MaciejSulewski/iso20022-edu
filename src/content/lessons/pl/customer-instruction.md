---
title: Jak płatnik zleca płatność swojemu bankowi
summary: Co bank musi wiedzieć, zanim zapłaci w imieniu klienta, i pain.001, czyli komunikat, którym klient może to przekazać.
module: payment
order: 1
message: pain.001.001.13
tool:
  kind: message
  id: pain.001.001.13
relatedElements:
  - GrpHdr/InitgPty
  - PmtInf/ReqdExctnDt
  - PmtInf/DbtrAcct
  - PmtInf/CdtTrfTxInf/Amt/InstdAmt
  - PmtInf/CdtTrfTxInf/PmtId/EndToEndId
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definition and element definitions of pain.001.001.13)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Jak płatnik zleca płatność swojemu bankowi?

Wydaje bankowi polecenie. Bank prowadzi rachunek płatnika, ale nie wie, komu płatnik chce zapłacić, dopóki się tego od niego nie dowie.

Przypomnij sobie, co wpisujesz, gdy robisz przelew w aplikacji bankowej. Od firmy bank potrzebuje tych samych informacji:

| Co bank musi wiedzieć          | W naszej historii                                             |
| ------------------------------ | ------------------------------------------------------------- |
| Z którego rachunku wziąć pieniądze | Z rachunku Example Debtor Ltd w TESTGB2LXXX               |
| Ile zapłacić                   | 1000,00 EUR                                                   |
| Kto dostanie pieniądze i w jakim banku | Example Creditor GmbH, z numerem rachunku, w TESTDEFFXXX     |
| Kiedy to zrobić                | 2026-11-21                                                    |
| Referencja tej płatności       | `E2E-0001`                                                    |

Dwa z tych wierszy wymagają wyjaśnienia.

**Data** to dzień, w którym płatnik chce, żeby pobrano pieniądze z jego rachunku. Nie mówi, kiedy odbiorca będzie miał pieniądze. W naszej historii dzieje się to dwa dni później, 2026-11-23.

**Referencja** to krótki tekst, który wybiera strona płatnika. Nazywa się **referencją end-to-end** (<span lang="en">end-to-end reference</span>, „od końca do końca”), bo ma towarzyszyć płatności od początku do końca drogi. `E2E-0001` pojawi się w tym module jeszcze nieraz.

## Komunikat: pain.001

Firma może mieć do wykonania wiele płatności, a jej komputer już je zna. Może wysłać polecenie do banku jako komunikat. W ISO 20022 ten komunikat to **pain.001**. Jego pełna nazwa ISO to `CustomerCreditTransferInitiation`: klient inicjuje polecenie przelewu.

Według ISO komunikat <span lang="en">"is used to request movement of funds from the debtor account to a creditor"</span>, czyli służy do złożenia prośby o przeniesienie środków z rachunku płatnika do odbiorcy. Ważne jest tu słowo „prośba” (<span lang="en">request</span>).

## Kto go wysyła?

ISO nazywa nadawcę **stroną inicjującą** (<span lang="en">initiating party</span>). Definicja brzmi: <span lang="en">"Party that initiates the payment."</span>, czyli strona, która inicjuje płatność. Są dwie możliwości:

- Komunikat wysyła sam płatnik. Tak jest w naszej historii: Example Debtor Ltd jest i płatnikiem, i stroną inicjującą.
- Wysyła go za płatnika ktoś inny, kto ma do tego upoważnienie. Na przykład jedna firma w dużej grupie może wysyłać płatności wszystkich pozostałych.

Komunikat trafia do banku płatnika (<span lang="en">debtor agent</span>). ISO dopuszcza też dłuższą drogę: najpierw może go otrzymać inny bank i przesłać dalej do banku płatnika.

## Jeden komunikat, wiele płatności

pain.001 może zawierać jedną płatność albo wiele. Oto nasz własny przykład: firma wypłaca pensje 200 osobom. Zamiast 200 komunikatów może wysłać jeden pain.001 z 200 płatnościami. Każda płatność ma własnego odbiorcę, kwotę i referencję.

Komunikat w naszej historii zawiera tylko jedną płatność.

## Czym pain.001 nie jest

**Nie jest jedynym sposobem wydania polecenia bankowi.** Klient może na przykład użyć aplikacji bankowej i nigdy nie zobaczyć pain.001.

**Nie jest płatnością.** Prosi bank o zapłatę. Samo wysłanie komunikatu nie zmienia żadnego salda.

**Nie jest komunikatem, którym bank płatnika przekazuje płatność dalej.** Do tego bank tworzy własny komunikat. ISO jest tu stanowcze: bankowi płatnika nie wolno użyć pain.001 do wykonania płatności. Musi użyć innego komunikatu, o którym mówi następna lekcja.

Czasem żaden komunikat między bankami nie jest potrzebny. Jeśli płatnik i odbiorca mają rachunki w tym samym banku, bank ten może zmienić oba salda we własnych księgach, co pokazał pierwszy moduł.

Linki poniżej otwierają pain.001 z naszej historii w obszarze roboczym i pokazują, gdzie jest każda część polecenia. To nieobowiązkowe. Kurs będzie zrozumiały i bez tego.

## Sprawdź się

- Jakich pięciu informacji potrzebuje bank?
- Czy pain.001 może wysłać ktoś inny niż płatnik?
- Czy TESTGB2LXXX wysyła pain.001 dalej do TESTDEFFXXX?
