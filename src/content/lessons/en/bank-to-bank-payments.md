---
title: When a bank pays another bank
summary: Banks also owe money to each other. For that they use pacs.009, where the payer and the payee are themselves financial institutions.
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
  date: "2026-12-26"
  by: Claude (AI-drafted, AI review in T-136; human review pending, T-143)
---

## What if the payer is a bank itself?

So far a customer paid a customer, and the banks worked for them. But a bank can have debts and bills of its own. It may borrow from another bank, for example, and later pay the loan back.

Then no customer is involved. The bank is not handling the payment for someone else. It is the one paying.

ISO 20022 has a separate message for this, the **pacs.009**. Its full name is `FinancialInstitutionCreditTransfer`. ISO says it is used to move funds "where both debtor and creditor are financial institutions". As before, read "financial institution" as a bank or a similar firm.

## A loan is paid back

Here is a new example, also made up. TESTGB2LXXX borrowed EUR 500000.00 from TESTDEFFXXX and now pays it back. It sends TESTDEFFXXX a pacs.009.

- The **debtor**, the one who owes and pays, is TESTGB2LXXX.
- The **creditor**, the one the money is due to, is TESTDEFFXXX.

In the customer payment, these two banks were the debtor agent and the creditor agent. Now they are the debtor and the creditor. The banks are the same. Their role in the payment is different.

## Whose books?

The pacs.009 uses the same four settlement codes as the pacs.008. Our example has `INDA`: the receiver, TESTDEFFXXX, settles. In our story it uses the account TESTGB2LXXX has with it.

These are the books of TESTDEFFXXX, with made-up balances and without interest:

| At TESTDEFFXXX                | Before (EUR) | After (EUR) |
| ----------------------------- | ------------ | ----------- |
| TESTGB2LXXX's account         | 600000.00    | 100000.00   |
| Loan TESTGB2LXXX has to repay | 500000.00    | 0.00        |

Both lines go down by EUR 500000.00, but they mean opposite things. The first is money TESTDEFFXXX owes to TESTGB2LXXX. The second is money TESTGB2LXXX owes to TESTDEFFXXX. TESTGB2LXXX has used the first to clear the second.

The message on its own still moves nothing, just as in the first lesson of this module. The money has moved once TESTDEFFXXX changes its books.

## What is different from a pacs.008?

| Point of comparison          | pacs.008          | pacs.009               |
| ---------------------------- | ----------------- | ---------------------- |
| Made for                     | Customer payments | Payments between banks |
| Debtor and creditor          | Usually customers | Financial institutions |
| Debtor agent, creditor agent | Must be named     | Can be left out        |
| Settlement codes             | The same four     | The same four          |

The third line fits the second. A pacs.008 must name a bank on the side of each customer. A bank that pays for itself may not need another one, and our example names none.

A pacs.009 does not have to go straight from the debtor to the creditor. Like a customer payment, it can pass through other banks or a clearing system on the way.

## One more job

The pacs.009 can also have a customer payment behind it. A bank then uses it to get the money moved for a customer payment whose details travel in a separate message. It is still a transfer from one bank to another, but it can also name the customers. That is a cover payment, the subject of the next lesson.

You can look at the full loan example in the workspace through the links below. That is optional.

## Check your understanding

- TESTGB2LXXX pays back a loan to TESTDEFFXXX. Who is the debtor and who is the creditor?
- What role did the same two banks have in the EUR 1000.00 customer payment?
- Why can a pacs.009 do without a debtor agent?
