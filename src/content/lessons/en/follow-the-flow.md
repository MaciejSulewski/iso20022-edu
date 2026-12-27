---
title: When a payment passes through more than two banks
summary: How one customer payment crosses three banks with two pacs.008 messages, who sends each one, and which references change or stay the same.
module: payment
order: 3
message: pacs.008.001.14
tool:
  kind: flow
  id: pacs.008-agent-chain
relatedElements:
  - GrpHdr/MsgId
  - CdtTrfTxInf/PmtId/EndToEndId
  - CdtTrfTxInf/PmtId/UETR
  - CdtTrfTxInf/IntrmyAgt1
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definition and element definitions of pacs.008.001.14)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: Claude (AI-drafted, AI review in T-137; human review pending, T-144)
---

## What if the two banks do not deal with each other directly?

Then the payment can go through a bank in between. You met such a bank in the first module. ISO calls it an **intermediary agent**.

In our main story the two banks deal with each other directly. So this lesson uses a second made-up payment. Sample Importer Ltd, in the UK, pays USD 2450.50 to its supplier in Germany, Sample Supplier GmbH:

| Role               | Who                  |
| ------------------ | -------------------- |
| Debtor             | Sample Importer Ltd  |
| Debtor agent       | TESTGB2LXXX          |
| Intermediary agent | TESTUS33XXX          |
| Creditor agent     | TESTDEFFXXX          |
| Creditor           | Sample Supplier GmbH |

The payment is in US dollars, and the payer's bank and the payee's bank have no US dollar account with each other. So the payment goes through TESTUS33XXX, a bank in the US.

## One message for each step

A pacs.008 goes from one bank to the next bank. Here there are two such steps, so there are two messages:

1. TESTGB2LXXX sends a pacs.008 to TESTUS33XXX.
2. TESTUS33XXX sends a new pacs.008 to TESTDEFFXXX.

TESTUS33XXX does not simply forward the message it received. It writes its own. ISO calls this way of working, from one bank to the next, the **serial method**. With one more bank in between there would be one more message.

There is also another way to use pacs.008 when the two banks have no account with each other. You will meet it at the end of the next module.

## Who is asking whom?

ISO has two names for the banks at the two ends of one step:

- The **instructing agent** asks the next bank to carry out the payment. ISO's definition: "Agent that instructs the next party in the chain to carry out the (set of) instruction(s)."
- The **instructed agent** is the bank that is asked. ISO's definition: "Agent that is instructed by the previous party in the chain to carry out the (set of) instruction(s)."

These roles belong to one message, not to the whole payment:

| Role in the message | First pacs.008 | Second pacs.008 |
| ------------------- | -------------- | --------------- |
| Instructing agent   | TESTGB2LXXX    | TESTUS33XXX     |
| Instructed agent    | TESTUS33XXX    | TESTDEFFXXX     |

TESTUS33XXX is in both columns. It is asked in the first message, and it asks in the second.

The other roles do not change. In both messages the debtor is Sample Importer Ltd, the creditor is Sample Supplier GmbH, and their banks are the debtor agent and the creditor agent.

## Which reference is which?

A payment that crosses several banks needs a reference that everybody can use. Each message also needs one of its own. So a pacs.008 has room for both kinds.

**`MsgId`** is the reference of one message. The bank that sends the message sets it, for the bank that receives it. The second message is a new message, so TESTUS33XXX gives it a new `MsgId`.

**`EndToEndId`** is the end-to-end reference you know from the customer's instruction. The party that started the payment sets it. In ISO's words, it "is passed on, unchanged, throughout the entire end-to-end chain".

**`UETR`** stands for unique end-to-end transaction reference. It is a long code that is made to be unique, so that it points to this one payment and no other. ISO describes it as "an end-to-end reference of a payment transaction". We read that as: it too stays the same. A pacs.008 can leave it out.

In our two messages it looks like this:

| Reference    | First pacs.008               | Second pacs.008 |
| ------------ | ---------------------------- | --------------- |
| `MsgId`      | New: `MSG-2026-0042`         | New             |
| `EndToEndId` | `E2E-INV-0457`               | The same        |
| `UETR`       | A code beginning `3f1d7c52`  | The same        |

Suppose Sample Supplier GmbH asks where its money is. The `MsgId` of the first message does not help TESTDEFFXXX, because TESTDEFFXXX never received that message. The end-to-end reference is in both messages. So once TESTDEFFXXX has received the second message, it can find the payment by that reference. Until then, no pacs.008 has told it about this payment.

## And the money?

This lesson followed the messages. How the money itself moves between the banks at each step is the subject of the next module, which starts with [The message is not the money](../message-is-not-money/).

You can also [walk through this payment one step at a time](../../flows/pacs.008-agent-chain/). It shows some details this course has not explained yet, so it is optional here.

## Check your understanding

- Why are there two pacs.008 messages in this payment?
- Which bank is the instructing agent in the second message?
- Which reference is new in every message, and which one must stay the same?
