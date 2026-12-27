---
title: How money gets from one bank to another
summary: A bank balance is a record the bank keeps, and paying means changing records, at one bank, at two banks or with a bank in between.
module: money
order: 2
sources:
  - title: How payments work (Sveriges Riksbank)
    url: https://www.riksbank.se/en-gb/payments--cash/how-payments-work/
    retrieved: "2026-12-26"
  - title: Money creation in the modern economy, Quarterly Bulletin 2014 Q1 (Bank of England)
    url: https://www.bankofengland.co.uk/-/media/boe/files/quarterly-bulletin/2014/money-creation-in-the-modern-economy.pdf
    retrieved: "2026-12-26"
  - title: ISO 20022 learning guide, module 4 (BNY, February 2021)
    url: https://www.bny.com/content/dam/bnymellon/documents/pdf/iso-20022/learning-guide-module4.pdf
    retrieved: "2026-11-23"
  - title: ISO 20022 eRepository, edition 2026-09-04 (intermediary agent and settlement method definitions)
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: "European Central Bank: Tenth survey on correspondent banking in euro (February 2017)"
    url: https://www.ecb.europa.eu/pub/pdf/other/surveycorrespondentbankingineuro201702.en.pdf
    retrieved: "2026-12-26"
  - title: "BIS Committee on Payments and Market Infrastructures: Correspondent banking (July 2016)"
    url: https://www.bis.org/cpmi/publ/d147.htm
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-27"
  by: Claude (AI-drafted, AI review in T-141; owner review open, T-141)
---

## What is a balance?

When your banking app says EUR 5000.00, there is no box in a vault holding your notes. The number is an entry in your bank's **books**, its own records. The Bank of England describes bank deposits, the money in accounts, as a record of how much the bank owes its customers. Your balance is what your bank owes you.

So paying someone by bank transfer does not mean carrying notes to them. It means changing records: what one bank owes to you goes down, and what a bank owes to the person you pay goes up.

The amounts below are made up, and fees are left out to keep the sums simple.

## Same bank

Suppose Example Debtor Ltd and Example Creditor GmbH both had accounts at one bank. Example Debtor Ltd asks the bank to pay EUR 1000.00. The bank changes two entries in its own books:

| Account at the bank   | Before      | After       |
| --------------------- | ----------- | ----------- |
| Example Debtor Ltd    | EUR 5000.00 | EUR 4000.00 |
| Example Creditor GmbH | EUR 200.00  | EUR 1200.00 |

That is the whole payment. The bank then tells the payee that the money has arrived. No other bank is involved, because both records sit in the same books.

## Two banks

In our story the accounts are at different banks: the payer's at TESTGB2LXXX, the payee's at TESTDEFFXXX. TESTGB2LXXX cannot write in the books of TESTDEFFXXX. Two things have to happen:

1. The payee's bank has to hear about the payment: who it is for and how much. This is done by sending it information.
2. Money has to get from the payer's bank to the payee's bank.

The first point is a message. The second is less obvious, so let us take it slowly.

## Banks have accounts too

A bank can open an account at another bank. That may sound odd: a bank is the place that keeps accounts, so why would it need one somewhere else?

The reason is that each bank can write only in its own books. TESTGB2LXXX cannot raise the payee's balance itself. Only TESTDEFFXXX can, and it needs to get the money from TESTGB2LXXX for that. One way to arrange this is an account: TESTGB2LXXX keeps money in an account at TESTDEFFXXX, and TESTDEFFXXX makes payments from it when TESTGB2LXXX asks.

At TESTDEFFXXX, TESTGB2LXXX is then a customer, much like you at your bank. It has a balance, and that balance is what TESTDEFFXXX owes it. Normally there has to be enough money in the account before TESTDEFFXXX makes a payment from it.

In our story TESTGB2LXXX has such an account. This is what our payment changes:

| Account, and at which bank           | Before (EUR) | After (EUR) |
| ------------------------------------ | ------------ | ----------- |
| Example Debtor Ltd at TESTGB2LXXX    | 5000.00      | 4000.00     |
| TESTGB2LXXX at TESTDEFFXXX           | 20000.00     | 19000.00    |
| Example Creditor GmbH at TESTDEFFXXX | 200.00       | 1200.00     |

Read it line by line:

1. The payer's bank takes EUR 1000.00 off its own customer's balance.
2. The payee's bank takes EUR 1000.00 off the balance of the payer's bank. It now owes that bank EUR 1000.00 less, and that is how the payer's bank has paid it. In this step money gets from one bank to the other.
3. The payee's bank adds EUR 1000.00 to the payee's balance.

The last two lines are in the same books, so for TESTDEFFXXX this is like the payment inside one bank above: one customer's balance goes down, another's goes up. In these books, the difference is that one of the customers is a bank.

Such accounts have names of their own. You will meet them in module 3.

## Through a central bank

Two banks do not need to have accounts with each other. Both can hold accounts at a third place that they both use, often the **central bank**, the public institution where the banks of a country or currency area hold accounts of their own. There the payer's bank's balance goes down and the payee's bank's balance goes up by the same amount, and each bank updates its own customer's balance.

Here too, banks have accounts, and paying between them changes records.

Both examples follow a single payment. In practice many payments are often added together, and the banks move the combined amount.

## A bank in between

Sometimes the payer's bank does not pass the payment straight to the payee's bank. It passes it to another bank, which passes it on. There can be several such banks in a row. At each step the same two things happen: information is sent on, and money moves between the two banks of that step.

ISO 20022 calls a bank on this route an **intermediary agent**. Its definition is: "Agent between the debtor's agent and the creditor's agent."

A place where two banks only hold accounts, such as the central bank above, is not an intermediary agent just because of that.

## Why this matters

Two different things are going on: the news of the payment travels, and balances change. The rest of this course is mostly about the news, the messages that banks and their customers send to each other. Keep the two apart: a message can tell a bank about a payment, but the money is in the records.

## Check your understanding

- What does the number in your bank account stand for?
- Both payer and payee use one bank. What changes when a payment is made?
- Why is a payment between two banks harder than a payment inside one?
- Why would a bank open an account at another bank?
- What is an intermediary agent?
