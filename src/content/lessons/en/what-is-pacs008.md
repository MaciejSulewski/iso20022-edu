---
title: What is pacs.008?
summary: pacs.008 is the message one bank sends to the next bank to carry a customer's payment on.
module: payment
order: 2
message: pacs.008.001.14
relatedElements:
  - GrpHdr/MsgId
  - CdtTrfTxInf/PmtId/EndToEndId
  - CdtTrfTxInf/IntrBkSttlmAmt
  - CdtTrfTxInf/DbtrAgt
  - CdtTrfTxInf/CdtrAgt
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definitions of pacs.008.001.14 and pain.001.001.13, element definitions)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: Claude (AI-drafted, AI review in T-137; human review pending, T-144)
---

## What does the payer's bank do with the instruction?

TESTGB2LXXX now has the instruction from Example Debtor Ltd: pay EUR 1000.00 to Example Creditor GmbH at TESTDEFFXXX. The payee's account is at another bank, so TESTGB2LXXX has to tell that bank about the payment.

It does not send the customer's message on. It writes a new message of its own, made for use between banks. That message is **pacs.008**. Its full ISO name is `FIToFICustomerCreditTransfer`, where "FI to FI" means from financial institution to financial institution.

In ISO 20022 the payer is the **debtor** and the payee is the **creditor**. ISO says a pacs.008 "is used to move funds from a debtor account to a creditor". That is its purpose. The message itself carries information, and the balances change in the banks' books.

## Who sends it, and to whom

A quick reminder: the **debtor agent** is the payer's bank, and the **creditor agent** is the payee's bank.

ISO says the message is sent "by the debtor agent to the creditor agent, directly or through other agents and/or a payment clearing and settlement system". (An agent is a bank that handles a payment for others.) In our story it goes directly, from TESTGB2LXXX to TESTDEFFXXX. The next lesson shows a payment with another bank in between.

A customer does not send a pacs.008, and does not receive one. It stays between the banks.

## Same payment, new message

Compare the two messages of our story:

| Point of comparison  | The customer's pain.001 | The bank's pacs.008   |
| -------------------- | ----------------------- | --------------------- |
| From                 | Example Debtor Ltd      | TESTGB2LXXX           |
| To                   | TESTGB2LXXX             | TESTDEFFXXX           |
| Own reference        | `PAIN-2026-0001`        | `MSG-2026-0001`       |
| Payer                | Example Debtor Ltd      | Example Debtor Ltd    |
| Payee                | Example Creditor GmbH   | Example Creditor GmbH |
| Amount               | EUR 1000.00             | EUR 1000.00           |
| End-to-end reference | `E2E-0001`              | `E2E-0001`            |

The first three lines are different, because this is a new message with a new sender and a new receiver. The payer, the payee and the end-to-end reference are the same, because both messages describe the same payment. TESTGB2LXXX has copied the end-to-end reference from the instruction, and every later bank should find it just as the payer's side wrote it.

The amount is also the same in our story, but it does not have to be. The pain.001 gives the amount the customer ordered. The pacs.008 gives the amount that moves between the two banks. A currency exchange or charges can make the second one different.

## What it carries

In plain words, a pacs.008 tells the receiving bank:

- who pays and who is paid;
- which banks look after their accounts;
- how much money is to move between the two banks that exchange the message, and on which day;
- the references of the payment.

It can also carry more, such as account numbers and what the payment is for.

One pacs.008 can hold several payments. Each payment then gets a block of its own, with its own payer, payee and amount. Details that belong to the whole message, such as the message's own reference, are written once at the top.

## Optional detail: the element names

You do not need these names to follow the course. They help if you want to look at a real layout later. Each piece of a message has a short name, called an element. `GrpHdr` is the part at the top, and `CdtTrfTxInf` is the block for one payment.

| Element                          | What it tells the receiving bank                                           |
| -------------------------------- | -------------------------------------------------------------------------- |
| `GrpHdr/MsgId`                   | A reference the sending bank gives this message                            |
| `CdtTrfTxInf/PmtId/EndToEndId`   | A reference set by the party that started the payment, passed on unchanged |
| `CdtTrfTxInf/IntrBkSttlmAmt`     | The amount moved between the two banks exchanging this message             |
| `CdtTrfTxInf/DbtrAgt`, `CdtrAgt` | The payer's bank and the payee's bank (both required)                      |

If you know the older MT messages, a later lesson, [From MT 103 to pacs.008](../from-mt103/), compares pacs.008 with one of them.

## Check your understanding

- Which message does the customer send, and which one does the customer's bank send?
- What is the same in the two messages of our story, and what is new?
- A pacs.008 holds three payments. How many payment blocks does it have?
