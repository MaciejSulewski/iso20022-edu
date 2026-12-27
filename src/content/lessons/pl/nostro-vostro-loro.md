---
title: Rachunki nostro, vostro i loro
summary: Banki mają rachunki w innych bankach. Jeden taki rachunek ma dwie nazwy, a wybór zależy od tego, który bank o nim mówi.
module: settlement
order: 2
sources:
  - title: "European Central Bank: Tenth survey on correspondent banking in euro (February 2017)"
    url: https://www.ecb.europa.eu/pub/pdf/other/surveycorrespondentbankingineuro201702.en.pdf
    retrieved: "2026-12-26"
  - title: "BIS Committee on Payments and Market Infrastructures: Correspondent banking (July 2016)"
    url: https://www.bis.org/cpmi/publ/d147.htm
    retrieved: "2026-12-26"
  - title: "Nostro and vostro accounts (Wikipedia)"
    url: https://en.wikipedia.org/wiki/Nostro_and_vostro_accounts
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Gdzie bank trzyma pieniądze w innym banku?

Na rachunku, tak samo jak ty. Bank może otworzyć rachunek w innym banku, a ten drugi bank prowadzi zapisy tego rachunku.

W naszej historii TESTGB2LXXX, bank firmy Example Debtor Ltd, ma rachunek w TESTDEFFXXX, banku firmy Example Creditor GmbH. TESTDEFFXXX prowadzi księgi. TESTGB2LXXX jest jego klientem.

Bank, który prowadzi rachunki innych banków i wykonuje dla nich płatności, nazywa się **bankiem korespondentem** (<span lang="en">correspondent bank</span>). TESTDEFFXXX pełni tę rolę dla TESTGB2LXXX.

## Jeden rachunek, dwie nazwy

Oba banki mówią o tym samym rachunku, ale z przeciwnych stron. Dlatego ma on dwie nazwy, wzięte z włoskich słów, które znaczą „nasz” i „wasz”:

| Kto mówi    | Nazwa      | Znaczenie             |
| ----------- | ---------- | --------------------- |
| TESTGB2LXXX | **Nostro** | Nasz rachunek u was   |
| TESTDEFFXXX | **Vostro** | Wasz rachunek u nas   |

Jest tylko jeden rachunek i jedna pula pieniędzy. TESTGB2LXXX jest właścicielem pieniędzy i mówi nostro. TESTDEFFXXX prowadzi księgi i mówi vostro.

Żeby wybrać właściwe słowo, zapytaj: czyje to pieniądze i kto mówi? Jeśli własne pieniądze mówiącego są w innym banku, to jest nostro.

## Co się z nim dzieje podczas płatności

Niech teraz 1000,00 EUR przejdzie od Example Debtor Ltd do Example Creditor GmbH. Salda są tu zmyślone, a opłaty pominięte. Oto księgi TESTDEFFXXX:

| Rachunek w TESTDEFFXXX | Przed (EUR) | Po (EUR) |
| ---------------------- | ----------- | -------- |
| TESTGB2LXXX            | 20000,00    | 19000,00 |
| Example Creditor GmbH  | 200,00      | 1200,00  |
| Oba razem              | 20200,00    | 20200,00 |

Pamiętaj, że saldo to kwota, którą bank jest winien posiadaczowi rachunku. TESTDEFFXXX był winien TESTGB2LXXX 20000,00 EUR. Teraz jest mu winien o 1000,00 mniej, a firmie Example Creditor GmbH o 1000,00 więcej. Suma się nie zmieniła.

Pierwszy wiersz to rozrachunek między dwoma bankami: TESTGB2LXXX zapłacił TESTDEFFXXX. Drugi wiersz to przekazanie pieniędzy klientowi.

Na rachunku musi być na to dość pieniędzy. Europejski Bank Centralny zauważa, że bank płacący z takiego rachunku zwykle musi mieć na nim środki, choć bank, który prowadzi rachunek, może zgodzić się udzielić mu kredytu.

## Własny zapis drugiego banku

TESTGB2LXXX też musi wiedzieć, ile ma w TESTDEFFXXX, dlatego prowadzi własny zapis. Europejski Bank Centralny nazywa taki zapis **rachunkiem lustrzanym** (<span lang="en">mirror account</span>). Służy on do celów księgowych. Prawdziwy rachunek pozostaje w TESTDEFFXXX.

Oto księgi TESTGB2LXXX dla tej samej płatności, znów ze zmyślonymi saldami:

| Zapis w TESTGB2LXXX         | Przed (EUR) | Po (EUR) |
| --------------------------- | ----------- | -------- |
| Rachunek Example Debtor Ltd | 5000,00     | 4000,00  |
| Rachunek lustrzany nostro   | 20000,00    | 19000,00 |

Oba salda maleją. TESTGB2LXXX jest winien swojemu klientowi o 1000,00 mniej i ma o 1000,00 mniej w TESTDEFFXXX.

## Role mogą się odwrócić

TESTDEFFXXX też mógłby mieć rachunek w TESTGB2LXXX, na przykład w funtach. Byłby to drugi rachunek, z nazwami na odwrót: nostro dla TESTDEFFXXX i vostro dla TESTGB2LXXX.

## A loro?

Spotkasz też słowo **loro**, „ich”. Uważaj, bo używa się go na dwa sposoby:

- **To samo co vostro.** Europejski Bank Centralny nazywa „loro” rachunek, który bank prowadzi dla innego banku. W tym sensie rachunek TESTGB2LXXX jest dla TESTDEFFXXX rachunkiem loro.
- **Rachunek trzeciego banku.** Wikipedia opisuje loro jako prowadzony przez jeden bank zapis rachunku, który ktoś trzeci ma w innym banku. Dodaje, że tego słowa rzadko się używa.

Gdy czytasz „loro”, sprawdź, o które z tych dwóch znaczeń chodzi. Ten kurs używa słów nostro i vostro.

## Sprawdź się

- Bank A ma rachunek w Banku B. Jak nazywa go każdy z tych banków?
- TESTGB2LXXX płaci ze swojego nostro w TESTDEFFXXX. Który bank zmienia prawdziwy rachunek?
- Dlaczego w księgach TESTDEFFXXX saldo TESTGB2LXXX maleje, a nie rośnie?
