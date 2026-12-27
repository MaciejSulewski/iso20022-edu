---
title: Dlaczego banki potrzebują wspólnego standardu
summary: Czym jest ISO 20022, jaki problem rozwiązuje i co oznaczają skróty MT i MX.
module: why
order: 1
sources:
  - title: "Modernising Payments Messaging: The ISO 20022 Standard (Reserve Bank of Australia Bulletin, September 2020)"
    url: https://www.rba.gov.au/publications/bulletin/2020/sep/pdf/modernising-payments-messaging-the-iso-20022-standard.pdf
    retrieved: "2026-12-26"
  - title: "ISO 20022: Implementing the global payments messaging standard within CHAPS and RTGS (Bank of England)"
    url: https://www.bankofengland.co.uk/payments/rtgs-renewal-programme/iso-20022
    retrieved: "2026-12-26"
  - title: ISO 20022 learning guide, module 4 (BNY, February 2021)
    url: https://www.bny.com/content/dam/bnymellon/documents/pdf/iso-20022/learning-guide-module4.pdf
    retrieved: "2026-11-23"
  - title: "ISO 20022 Migration: Client Resources (J.P. Morgan)"
    url: https://www.jpmorgan.com/insights/payments/fx-cross-border/iso-20022-migration
    retrieved: "2026-12-26"
  - title: "ISO 20022: First 120 days live (J.P. Morgan)"
    url: https://www.jpmorgan.com/insights/payments/fx-cross-border/iso-20022-format-guidance-swift-cbpr
    retrieved: "2026-12-26"
  - title: "ISO 20022: A common payments language (U.S. Bank)"
    url: https://www.usbank.com/corporate-and-commercial-banking/treasury-payment-solutions/iso-20022.html
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-27"
  by: "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)"
---

## Po co bankom standard?

W module 0 TESTGB2LXXX musiał powiadomić TESTDEFFXXX o płatności: dla kogo jest i na jaką kwotę. Taka wiadomość wędruje jako komunikat, a po drugiej stronie musi go odczytać komputer.

To działa tylko wtedy, gdy obie strony wcześniej uzgodnią, co zawiera komunikat, w jakiej kolejności i co oznacza każda jego część. Czy pierwsza nazwa to płatnik, czy odbiorca płatności? Czy liczba to kwota, czy numer rachunku? **Standard** to właśnie takie uzgodnienie, spisane po to, żeby wiele organizacji mogło stosować to samo.

## Czym jest ISO 20022

ISO to Międzynarodowa Organizacja Normalizacyjna (<span lang="en">International Organization for Standardization</span>). Wprowadziła ISO 20022 w 2004 roku. Reserve Bank of Australia, bank centralny Australii, nazywa go <span lang="en">"an open and general purpose global financial electronic communications standard"</span>, czyli otwartym, globalnym standardem elektronicznej komunikacji finansowej o ogólnym zastosowaniu.

To nie jest jeden komunikat. To wspólny zbiór elementów składowych, takich jak „strona”, „rachunek” czy „kwota”, z których definiuje się komunikaty. Służy nie tylko płatnościom: ten sam bank centralny wymienia też papiery wartościowe, obsługę handlu (<span lang="en">trade services</span>), karty i wymianę walut. Ten kurs zajmuje się płatnościami.

## Problem ze starszymi komunikatami

Banki wysyłały sobie komunikaty na długo przed ISO 20022. Wiele z nich pochodziło od Swift. To spółdzielnia, która prowadzi sieć, przez którą banki i inne instytucje finansowe wysyłają sobie komunikaty. Jej starsza rodzina komunikatów nazywa się **MT**, od angielskiego <span lang="en">"message type"</span>, czyli „typ komunikatu”.

W 2020 roku Reserve Bank of Australia opisał dwie wady komunikatów MT:

- Mieszczą tylko ograniczoną ilość informacji.
- Duża część tych informacji to ciąg następujących po sobie znaków, który programowi trudno rozłożyć na części.

Drugą wadę pokazuje zmyślony adres. Zapisany jednym ciągiem może wyglądać tak: `12 Harbour Street Exampletown`. Człowiek domyśli się, gdzie kończy się nazwa ulicy. Programowi jest trudniej. Z osobnymi, nazwanymi miejscami wygląda to tak:

| Nazwane miejsce | Zawartość      |
| --------------- | -------------- |
| Numer budynku   | 12             |
| Nazwa ulicy     | Harbour Street |
| Miejscowość     | Exampletown    |

Teraz program znajdzie miejscowość bez zgadywania. ISO 20022 ma takie nazwane miejsca, choć adres nadal można przesłać jako zwykłe wiersze tekstu. Mieści też więcej informacji, na przykład szczegóły opłacanej faktury.

## MT i MX

Skróty **MT** i **MX** często pojawiają się obok siebie. MT to starsza rodzina opisana powyżej. **MX** to nazwa używana dla komunikatów w formacie ISO 20022. Bank of England pisze <span lang="en">"ISO 20022 (MX) format"</span>, czyli „format ISO 20022 (MX)”.

W płatnościach wysyłanych z jednego kraju do drugiego sieć Swift przez ponad dwa lata przenosiła oba rodzaje, a banki w tym czasie przechodziły na nowy. Bank BNY napisał w 2021 roku, że ten okres przejściowy potrwa do listopada 2025 roku. W tym miesiącu skończył się on dla głównych komunikatów, którymi banki przekazują sobie płatności. Niektóre inne komunikaty, na przykład wyciągi z rachunku, mogą nadal być przesyłane jako MT. To harmonogram jednej sieci. Inne systemy płatnicze mają własne.

## Czego standard nie robi

Standard ustala, jak zapisać informacje. Nie przenosi pieniędzy. Tak jak w module 0, salda zmieniają się w księgach banków, a komunikaty mówią, co zrobić albo co się stało.

## Sprawdź się

- Dlaczego dwa banki muszą uzgodnić standard, zanim komputer będzie mógł czytać ich komunikaty?
- Dlaczego jeden długi ciąg znaków jest trudny dla programu?
- Czy po zakończeniu okresu przejściowego dla płatności w sieci Swift zniknęły wszystkie komunikaty MT?
