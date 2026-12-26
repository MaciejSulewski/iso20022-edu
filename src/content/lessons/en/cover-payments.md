---
title: Cover payments
summary: When two banks have no account with each other in the right currency, one way to pay is with two messages. One tells the payee's bank about the payment, the other asks a third bank to move the money. What the pacs.008 and the pacs.009 each do, and what can go wrong.
module: settlement
order: 5
message: pacs.009.001.13
tool:
  kind: flow
  id: pacs.008-agent-chain
relatedElements:
  - CdtTrfTxInf/UndrlygCstmrCdtTrf
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (pacs.008.001.14: interbank settlement date, settlement method codes, cover and serial method)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: "ISO 20022 eRepository, edition 2026-09-04 (pacs.009.001.13: message definition, debtor, creditor, underlying customer credit transfer)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: "BIS Committee on Payments and Market Infrastructures: Correspondent banking (July 2016)"
    url: https://www.bis.org/cpmi/publ/d147.htm
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-26"
  by: Claude (AI-drafted, AI review in T-136; human review pending, T-143)
---

## What if the two banks hold no account with each other?

One way is to use a bank where both of them have an account. That is what this lesson shows. (A clearing system, or a longer chain of banks, are others.)

Here is a new made-up payment. Sample Importer Ltd, a customer of TESTGB2LXXX, owes USD 3100.00 to Sample Supplier GmbH, a customer of TESTDEFFXXX. You know that TESTGB2LXXX has a euro account at TESTDEFFXXX. But this payment is in US dollars, and in our story the two banks have no dollar account with each other.

Both do have a dollar account at a third bank, TESTUS33XXX. The money can move there.

## Two messages, two jobs

In the **cover method**, the payer's bank sends two messages:

| Message  | Goes to     | Its job                        |
| -------- | ----------- | ------------------------------ |
| pacs.008 | TESTDEFFXXX | Tells about the payment        |
| pacs.009 | TESTUS33XXX | Asks for the money to be moved |

**The pacs.008 tells.** It goes straight to the creditor's bank and says who pays whom, how much and what for. Its settlement method is `COVE`, which means: the money comes through a separate cover payment. The message also names TESTUS33XXX as the bank the money comes through. ISO calls a bank in this role a **reimbursement agent**.

**The pacs.009 gets the money moved.** It goes to TESTUS33XXX and asks it to make a transfer from one bank to another, as in the previous lesson. The debtor is TESTGB2LXXX and the creditor is TESTDEFFXXX. This transfer is the **cover payment**: it covers the customer payment with money. The money moves when TESTUS33XXX changes its books.

TESTDEFFXXX does not receive the pacs.009 in this example.

## Whose books?

The pacs.009 carries `INDA`, so its receiver settles. That is TESTUS33XXX. In our story it does this between two accounts in its own books. The balances are made up:

| Account at TESTUS33XXX | Before (USD) | After (USD) |
| ---------------------- | ------------ | ----------- |
| TESTGB2LXXX            | 50000.00     | 46900.00    |
| TESTDEFFXXX            | 8000.00      | 11100.00    |

Both accounts are nostros for the banks that own the money. TESTGB2LXXX now has USD 3100.00 less and TESTDEFFXXX has USD 3100.00 more. TESTDEFFXXX can then add the money to the account of Sample Supplier GmbH. How it hears that the money has arrived is not part of these two messages.

## How the cover names the customer payment

TESTUS33XXX is moving money between two banks, but there is a customer payment behind it. The pacs.009 has an optional part for that, the **underlying customer credit transfer**. In our example it repeats the main facts of the pacs.008:

- the names and accounts of the two customers, and their banks;
- the references of the customer payment;
- what the payment is for, invoice INV-2026-0458.

The loan in the previous lesson had no customer behind it, so its pacs.009 does not have this part.

The part lets the bank in the middle see whose payment it is handling. A 2016 report on correspondent banking by the CPMI, a committee at the Bank for International Settlements, explains why that matters: such banks have to check payments against the rules on money laundering and sanctions, and older cover messages did not show the customers.

## The other way: serial

The banks could also use the **serial method**, which you met in the previous module. TESTGB2LXXX would send the pacs.008 to TESTUS33XXX, and TESTUS33XXX would send a new one to TESTDEFFXXX. The information and the money then travel together, step by step, and no pacs.009 is needed.

The CPMI report compares the two methods. It dates from 2016 and describes payments sent with the older MT messages, so read the points here and in the next section with that in mind. It says the cover method is generally considered faster. It also notes that with the serial method, the creditor's bank does not know a payment is coming until the banks in between have handled it. The report recommends neither. It leaves the choice to the banks.

## What can go wrong

With cover, the news and the money take different routes. So one can arrive without the other.

Suppose TESTDEFFXXX has the pacs.008, but the cover is stopped at TESTUS33XXX, for example because of a check on the payment. TESTDEFFXXX knows about USD 3100.00 that it does not have. The CPMI report describes the danger: a bank may feel pressed to pay its customer before the money is there, and must then be able to take the payment back.

The report also says that the receiving bank has to match two flows of messages, the payment details and the cover. In our example TESTDEFFXXX gets no pacs.009, so it would have to match the pacs.008 with the money that arrives on its account. Matching is how the report describes the work of banks. It is not a rule of ISO 20022.

This is the first lesson of the module again: a message arrived, but that does not mean the money has moved.

The links below show the cover flow step by step and the part of the pacs.009 that names the customer payment. Both are optional.

## Check your understanding

- Which of the two messages goes to TESTDEFFXXX, and which to TESTUS33XXX?
- In whose books does the money move between the two banks?
- TESTDEFFXXX has the pacs.008 but no money has come. What could have happened?
