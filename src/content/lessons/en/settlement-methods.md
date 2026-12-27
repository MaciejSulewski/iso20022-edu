---
title: The four settlement methods
summary: A payment message carries a code that says how the two banks settle. Worked examples show whose books change with INDA, INGA and CLRG.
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
  date: "2026-12-26"
  by: Claude (AI-drafted, AI review in T-136; human review pending, T-143)
---

## How do the two banks know where the money moves?

The message says so. A pacs.008 has to carry a **settlement method**, one of four codes. The code covers only the two banks that exchange this one message: the bank that sends it and the bank that receives it.

ISO has a name for each of the two:

- The **instructing agent** is the bank that sends the message and asks for the payment to be carried out.
- The **instructed agent** is the bank that receives the message and is to carry it out.

These are ISO's definitions of the four codes:

| Code | ISO's definition                                                                                                 |
| ---- | ---------------------------------------------------------------------------------------------------------------- |
| INDA | "Settlement is done by the agent instructed to execute a payment instruction."                                   |
| INGA | "Settlement is done by the agent instructing and forwarding the payment to the next party in the payment chain." |
| CLRG | "Settlement is done through a payment clearing system."                                                          |
| COVE | "Settlement is done through a cover payment."                                                                    |

The definitions say who settles. They do not say which account goes up or down. A guide by the bank BNY adds the missing piece for the first two: the account used for settlement is kept by the instructed agent with `INDA`, and by the instructing agent with `INGA`.

So for these two codes, ask: who keeps the books, the receiver or the sender? The balances below are made up.

## INDA: in the receiver's books

This is the payment you know. TESTGB2LXXX sends the pacs.008 and TESTDEFFXXX receives it. TESTDEFFXXX is the instructed agent, so TESTDEFFXXX settles.

In our story it does that in its own books, on the account TESTGB2LXXX has there:

| Account at TESTDEFFXXX | Before (EUR) | After (EUR) |
| ---------------------- | ------------ | ----------- |
| TESTGB2LXXX            | 20000.00     | 19000.00    |
| Example Creditor GmbH  | 200.00       | 1200.00     |

The receiver takes the money from the sender's account. For the sender, that account is its nostro.

## INGA: in the sender's books

Now suppose the payment cannot be completed: the account of Example Creditor GmbH turns out to be closed. TESTDEFFXXX has to give the money back. The message for that is the payment return (pacs.004), and it carries one of the same four codes. The next module tells this story in [When the money has to go back](../payment-return/).

The direction has turned round. TESTDEFFXXX is now the sender, so it is the instructing agent. With `INGA`, the sender settles. In our story it again uses the account TESTGB2LXXX has in its books, but this time the balance goes up:

| At TESTDEFFXXX        | Before (EUR) | After (EUR) |
| --------------------- | ------------ | ----------- |
| TESTGB2LXXX           | 19000.00     | 20000.00    |
| Money held for return | 1000.00      | 0.00        |

The second line is our own simplification. In this version of the story the EUR 1000.00 was taken from TESTGB2LXXX but never reached Example Creditor GmbH, so TESTDEFFXXX holds it until it goes back.

Compare the two examples. The books are the same both times: those of TESTDEFFXXX. The code changed because TESTDEFFXXX was the receiver in the first message and is the sender in the second.

`INGA` is not only for returns. A pacs.008 can carry it too, when the sending bank keeps an account for the receiving bank. It then pays by raising the balance of that account in its own books.

## CLRG: through a system many banks share

Banks do not need accounts with each other for every payment. A **clearing system** connects many banks. The Swedish central bank describes how this works in Sweden: the system passes payment information between the banks and usually adds many payments together, and the money then moves between accounts the banks hold at the central bank.

If TESTGB2LXXX and TESTDEFFXXX both used such a system, a payment of EUR 1000.00 on its own would look like this:

| Account at the shared place | Before (EUR) | After (EUR) |
| --------------------------- | ------------ | ----------- |
| TESTGB2LXXX                 | 80000.00     | 79000.00    |
| TESTDEFFXXX                 | 30000.00     | 31000.00    |

These are not the books of the sender or of the receiver.

## COVE: with a second message

With `COVE`, a separate payment, the cover payment, brings the money through another bank. [Cover payments](../cover-payments/), the last lesson of this module, shows how.

## All four at a glance

| Code | Where the money moves in our examples |
| ---- | ------------------------------------- |
| INDA | The receiver's books                  |
| INGA | The sender's books                    |
| CLRG | Accounts at a shared place            |
| COVE | A third bank's books                  |

If you like to see where the code sits in a real layout, the links below open it in the workspace. That is optional.

## Check your understanding

- A message carries `INDA`. Does the bank that sent it settle, or the bank that received it?
- Why does the return in our story carry `INGA` when it uses the same account as the payment?
- What do two banks that settle with `CLRG` share?
