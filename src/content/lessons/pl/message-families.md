---
title: Rodziny komunikatów i jak czytać ich nazwy
summary: Jakie komunikaty krążą między klientami a bankami w jednej płatności, co oznaczają pain, pacs i camt oraz jak czytać nazwę taką jak pacs.008.001.14.
module: why
order: 2
sources:
  - title: ISO 20022 eRepository, edition 2026-09-04 (business areas, message identifiers and message definitions)
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: SEPA Credit Transfer Customer-to-PSP Implementation Guidelines, 2025 version 1.0 (European Payments Council)
    url: https://www.europeanpaymentscouncil.eu/sites/default/files/kb/file/2025-10/EPC132-08%20SCT%20C2PSP%20IG%202025%20V1.0.pdf
    retrieved: "2026-11-22"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Kiedy używa się którego komunikatu?

Prześledź drogę naszych 1000,00 EUR od Example Debtor Ltd do Example Creditor GmbH. Po drodze różne strony mają sobie do przekazania różne rzeczy, dlatego są różne komunikaty:

1. Example Debtor Ltd prosi swój bank, TESTGB2LXXX, o wykonanie płatności. Komunikat, w którym klient prosi o to bank, to **pain.001**.
2. TESTGB2LXXX przekazuje płatność do TESTDEFFXXX. Komunikat między bankami, który dotyczy płatności klienta, to **pacs.008**.
3. Bank informuje klienta, co zaksięgował na rachunku, na przykład wyciągiem, czyli **camt.053**.

Nie każda płatność używa dokładnie tych trzech. Klient może zlecić płatność inaczej, na przykład w aplikacji bankowej, a banki też mogą informować na inne sposoby.

## Trzy rodziny

ISO 20022 dzieli komunikaty na **obszary biznesowe** (<span lang="en">business areas</span>). Ten kurs nazywa je rodzinami. Rodzinę poznasz po pierwszych czterech literach nazwy.

| Litery | Nazwa obszaru w ISO                                       | Prostymi słowami                                      |
| ------ | --------------------------------------------------------- | ----------------------------------------------------- |
| `pain` | <span lang="en">Payments Initiation</span>              | Klient zleca płatność i dowiaduje się, co się z nią dzieje |
| `pacs` | <span lang="en">Payments Clearing and Settlement</span> | Banki i inne instytucje finansowe przekazują płatności dalej |
| `camt` | <span lang="en">Cash Management</span>                  | Raporty o rachunkach i pieniądzach oraz pytania o nie |

ISO definiuje `pain` i `pacs` tak jak poniżej, a o `camt` mówi, że obejmuje to, co wymienia trzeci punkt:

- `pain`, czyli inicjowanie płatności: <span lang="en">"Messages that support the initiation of a payment from the ordering customer to a financial institution that services a cash account and reporting its status."</span> To znaczy: komunikaty, którymi klient zleca płatność instytucji finansowej prowadzącej rachunek pieniężny, oraz komunikaty, które informują o statusie tej płatności.
- `pacs`, czyli rozliczenie i rozrachunek płatności: <span lang="en">"Messages that support the clearing and settlement processes for payment transactions between financial institutions."</span> To znaczy: komunikaty, które służą rozliczeniu i rozrachunkowi płatności między instytucjami finansowymi.
- `camt`, czyli zarządzanie środkami pieniężnymi: <span lang="en">"cash movements, transactions and balances, plus any exceptions and investigations related to cash transactions"</span>. To znaczy: ruchy pieniędzy, transakcje i salda, a także wyjątki i wyjaśnienia związane z transakcjami pieniężnymi.

„Rozliczenie i rozrachunek” (<span lang="en">clearing and settlement</span>) to tutaj, w przybliżeniu, kroki, w których banki przetwarzają płatności między sobą i płacą sobie nawzajem. Na razie tyle wystarczy. „Wyjątki i wyjaśnienia” (<span lang="en">exceptions and investigations</span>) pojawiają się wtedy, gdy czemuś trzeba przyjrzeć się jeszcze raz, na przykład gdy bank prosi o anulowanie płatności, którą wysłał.

## Jak czytać nazwę

Weźmy `pacs.008.001.14`, komunikat z naszego drugiego kroku. Nazwa ma cztery części oddzielone kropkami:

| Część  | Jak się nazywa                                      | Co mówi                            |
| ------ | --------------------------------------------------- | ---------------------------------- |
| `pacs` | Obszar biznesowy                                    | Jaka to rodzina                    |
| `008`  | Funkcja komunikatu                                  | Który to komunikat w rodzinie      |
| `001`  | Wariant (w ISO także <span lang="en">flavour</span>) | Który to wariant tego komunikatu   |
| `14`   | Wersja                                              | Które to wydanie definicji         |

`pacs.008` mówi więc, jaki to rodzaj komunikatu, a pełna nazwa wskazuje dokładnie, o którą jego definicję chodzi. Ten sam komunikat ma kilka wersji, dlatego nadawca i adresat muszą uzgodnić, której używają.

Każdy komunikat ma też długą nazwę po angielsku. ISO nazywa pacs.008 `FIToFICustomerCreditTransfer`, gdzie „FI” oznacza instytucję finansową (<span lang="en">financial institution</span>). **Polecenie przelewu** (<span lang="en">credit transfer</span>) to płatność, którą strona płatnika wysyła do odbiorcy.

## Co dalej

Nie musisz uczyć się tych nazw na pamięć. Strona [Komunikaty](../../messages/) wymienia komunikaty objaśnione w tym serwisie, więc każdy możesz sprawdzić, gdy na niego trafisz.

## Sprawdź się

- Do której rodziny należy komunikat, w którym klient prosi swój bank o zapłatę?
- Na co wskazują litery `camt`?
- Która część nazwy `camt.053.001.14` to wersja?
