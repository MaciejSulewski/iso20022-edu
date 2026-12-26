---
title: The message families, and how to read a name
summary: Which messages pass between customers and banks in one payment, what pain, pacs and camt stand for, and how to read a name such as pacs.008.001.14.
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
  date: "2026-12-26"
  by: Claude (AI review, T-133; owner review open, T-141)
---

## Which message is used when?

Follow our EUR 1000.00 from Example Debtor Ltd to Example Creditor GmbH. Different people need to say different things along the way, so there are different messages:

1. Example Debtor Ltd asks its bank, TESTGB2LXXX, to pay. The message for a customer's request to its bank is **pain.001**.
2. TESTGB2LXXX passes the payment to TESTDEFFXXX. The message between banks for a customer's payment is **pacs.008**.
3. A bank tells its customer what was booked on the account, for example with a statement, **camt.053**.

Not every payment uses exactly these three. A customer can give the instruction in another way, such as in a banking app, and banks can report in other ways too.

## Three families

ISO 20022 groups messages into **business areas**. This course calls them families. The first four letters of a name tell you the family.

| Letters | ISO's name for the area           | In plain words                                                |
| ------- | --------------------------------- | ------------------------------------------------------------- |
| `pain`  | Payments Initiation               | A customer starts a payment and hears how it is getting on    |
| `pacs`  | Payments Clearing and Settlement  | Banks and other financial institutions pass payments on       |
| `camt`  | Cash Management                   | Reports on accounts and money, and questions about them       |

ISO defines `pain` and `pacs` like this, and says of `camt` that it includes the items in the third line:

- `pain`: "Messages that support the initiation of a payment from the ordering customer to a financial institution that services a cash account and reporting its status."
- `pacs`: "Messages that support the clearing and settlement processes for payment transactions between financial institutions."
- `camt`: "cash movements, transactions and balances, plus any exceptions and investigations related to cash transactions".

"Clearing and settlement" here means, roughly, the steps by which banks process payments between them and pay each other. This course does not need more than that yet. An "exception or investigation" is what happens when something needs a second look, for example when a bank asks to cancel a payment it sent.

## How to read a name

Take `pacs.008.001.14`, the message for our second step. It has four parts, separated by dots:

| Part   | Name of the part                  | What it says                               |
| ------ | --------------------------------- | ------------------------------------------ |
| `pacs` | Business area                     | The family                                 |
| `008`  | Message functionality             | Which message in the family                |
| `001`  | Variant (ISO also says "flavour") | Which variant of that message              |
| `14`   | Version                           | Which revision of the definition           |

So `pacs.008` says what kind of message it is, and the full name says exactly which definition of it is meant. There are several versions of the same message, so the sender and receiver have to agree which one they use.

Each message also has a long name in English. ISO calls pacs.008 `FIToFICustomerCreditTransfer`, where "FI" stands for financial institution. A **credit transfer** is a payment that the payer's side sends to the payee.

## Where to go next

You do not need to memorise the names. The [Messages page](../../messages/) lists the messages this site explains, so you can look one up when you meet it.

## Check your understanding

- Which family does a message from a customer to their bank, asking to pay, belong to?
- What do the letters `camt` point to?
- In `camt.053.001.14`, which part is the version?
