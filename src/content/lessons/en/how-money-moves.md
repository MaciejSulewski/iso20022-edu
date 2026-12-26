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
  - title: ISO 20022 eRepository, edition 2026-09-04 (element definition of intermediary agent)
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-26"
  by: Claude (AI review, delegated by the owner, T-133)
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

One common way to do the second is for both banks to hold accounts at a third place that they both use, often the **central bank**, which is the country's or currency area's bank for banks. There the payer's bank's balance goes down by EUR 1000.00 and the payee's bank's balance goes up by the same amount. The customers' balances change too: the payer's bank takes EUR 1000.00 off Example Debtor Ltd's balance, and the payee's bank adds it to Example Creditor GmbH's.

The idea is the same as inside one bank, repeated at a higher level: banks have accounts too, and paying between them changes records.

## A bank in between

Banks cannot all deal directly with each other. When two banks have no direct way to pass money to one another, another bank can stand between them. For example, both of them have an account at that third bank, which lowers one balance and raises the other. There can also be a chain of several banks, each passing the payment to the next.

ISO 20022 calls a bank in this position an **intermediary agent**. Its definition is: "Agent between the debtor's agent and the creditor's agent."

## Why this matters

Two different things are going on: the news of the payment travels, and balances change. The rest of this course is mostly about the news, the messages that banks and their customers send to each other. Keep the two apart: a message can tell a bank about a payment, but the money is in the records.

## Check your understanding

- What does the number in your bank account stand for?
- Both payer and payee use one bank. What changes when a payment is made?
- Why is a payment between two banks harder than a payment inside one?
- What is an intermediary agent?
