---
title: Who takes part in a payment
summary: The person paying, the person being paid and their banks, and the three words ISO 20022 uses for them.
module: money
order: 1
sources:
  - title: ISO 20022 eRepository, edition 2026-09-04 (element definitions of debtor, creditor and agent)
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: How payments work (Sveriges Riksbank)
    url: https://www.riksbank.se/en-gb/payments--cash/how-payments-work/
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-26"
  by: Claude (AI review, delegated by the owner, T-133)
---

## Who is in a payment?

You want to pay someone. Before anything else, it helps to see who is involved, because messages about payments name these people and their banks.

Here is the story this course follows. A company called Example Debtor Ltd owes EUR 1000.00 to another company, Example Creditor GmbH, and wants to pay it. Both names are made up.

An **account** is the record a bank keeps of your money with it. There are four parts to this story:

- The **payer** is the one whose money is being sent: Example Debtor Ltd.
- The **payee** is the one who is to receive it: Example Creditor GmbH.
- The **payer's bank** holds the payer's account. Here it is a bank identified as TESTGB2LXXX.
- The **payee's bank** holds the payee's account. Here it is a bank identified as TESTDEFFXXX.

TESTGB2LXXX and TESTDEFFXXX are BICs, short codes that identify banks. These two are invented for examples.

A payment does not have to be between companies. A person can be the payer or the payee, and both can use the same bank.

## The ISO words for them

ISO 20022 is a standard for financial messages. Module 1 explains it. For now, you need only three of its words.

The payer is the **debtor**. ISO's definition is: "Party that owes an amount of money to the (ultimate) creditor."

The payee is the **creditor**. ISO's definition is: "Party to which an amount of money is due."

A bank in a payment is an **agent**. ISO names it by whom it serves:

- The **debtor agent** is, in ISO's words, the "Financial institution servicing an account for the debtor."
- The **creditor agent** is the "Financial institution servicing an account for the creditor."

A "financial institution" here means a bank or a similar firm that looks after accounts. "Servicing an account" means looking after it: keeping its record and carrying out its holder's instructions.

The debtor's definition says "(ultimate) creditor". ISO has a separate term, ultimate creditor, for a party that is finally due the money when that is not the creditor itself. In our story there is no such party, so debtor and creditor are all you need.

## Our story in ISO words

| Plain words  | ISO word       | In the story         |
| ------------ | -------------- | -------------------- |
| Payer        | Debtor         | Example Debtor Ltd   |
| Payee        | Creditor       | Example Creditor GmbH |
| Payer's bank | Debtor agent   | TESTGB2LXXX          |
| Payee's bank | Creditor agent | TESTDEFFXXX          |

Watch the direction. "Debtor" sounds like someone in trouble with a loan, but here it only means the one who owes this particular amount and is paying it. When you pay for your groceries by bank transfer, you are a debtor for that payment.

The words belong to the payment, not to the person. The company that is the creditor today can be the debtor tomorrow.

## Check your understanding

- Who is the debtor, and who is the creditor, when Example Debtor Ltd pays Example Creditor GmbH?
- Which bank is the creditor agent in that payment?
- You pay rent to your landlord. Which of you is the debtor?
