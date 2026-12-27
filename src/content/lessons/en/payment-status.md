---
title: What the other bank says about a payment
summary: A bank that receives a payment can answer with a status report, pacs.002. The answer can be good news, bad news or "not yet".
module: exceptions
order: 1
message: pacs.002.001.16
tool:
  kind: flow
  id: pacs.002-status
relatedElements:
  - OrgnlGrpInfAndSts/OrgnlMsgId
  - TxInfAndSts/OrgnlEndToEndId
  - TxInfAndSts/TxSts
  - TxInfAndSts/StsRsnInf
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definition and element definitions of pacs.002.001.16, external payment transaction status and status reason codes)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: Claude (AI-drafted, AI review in T-138 and T-139; human review pending, T-145)
---

## The payment was sent. Did the other bank accept it?

The other bank can say so in a message of its own. TESTGB2LXXX has sent TESTDEFFXXX the pacs.008 for EUR 1000.00. TESTDEFFXXX can answer with a **status report**. It says how the payment is doing.

The answer is not always bad news. It can be good, bad or "not yet".

This module starts from the same payment three times and shows three ways it could have gone. They are alternatives, not one long story. In this lesson the receiving bank sends an answer. In the next one it sends the money back. In the last one the sending bank asks to undo the payment.

## The message: pacs.002

The status report is **pacs.002**. ISO's full name for it is `FIToFIPaymentStatusReport`. ISO says it is sent "by an instructed agent to the previous party in the payment chain".

You know the instructed agent: it is the bank that was asked to carry out the payment. So the report goes back one step, to the bank that sent the instruction. In our story TESTDEFFXXX sends it to TESTGB2LXXX. (In real-time payments, ISO says, the report may also go to the receiver of the payment.)

## Good, bad or not yet

The report gives the answer as a short code. ISO publishes a list of these codes. Here are three of them:

| Code | In plain words                                 | ISO's definition                                                                                      |
| ---- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| ACCP | Good so far: two checks went well              | "Preceding check of technical validation was successful. Customer profile check was also successful." |
| PDNG | Not yet: more checks and another report follow | "Payment instruction is pending. Further checks and status update will be performed."                 |
| RJCT | No                                             | "Payment instruction has been rejected."                                                              |

The first check in ACCP is technical: is the message in order? The second is a check of the customer profile. The code list does not explain what that check covers.

## What "accepted" does not say

In our story the report says ACCP. TESTGB2LXXX now knows that the payment has passed these two checks.

It does not know that the money has settled. You met the difference in the previous module: a message gives information, and settlement changes the balances. ACCP speaks only about checks. It also does not say that Example Creditor GmbH has the money.

There are other codes that say more. One of them, ACSC, does speak of completed settlement, but ISO says it can only be used if the two sides have agreed on that. ISO also warns that this status is given "for transaction status reasons, not for financial information". We read this as: even ACSC is not proof that the money is there.

## When the answer is no

RJCT means that TESTDEFFXXX does not carry out the payment. In this course we call that a **rejection**.

The report can also give a reason, for example that the account number is not valid. The reason is optional, so a rejection can come without one.

Our story has no rejection. If there were one, TESTDEFFXXX would not add EUR 1000.00 to the account of Example Creditor GmbH. TESTGB2LXXX would know that it has to look at the payment again.

## Which payment is the report about?

A bank may send many payments in a day, so the report has to say which one it means. It does that by repeating references from the pacs.008:

| Reference                       | In our report   |
| ------------------------------- | --------------- |
| The report's own reference      | `STS-2026-0001` |
| Reference of the pacs.008       | `MSG-2026-0001` |
| End-to-end reference of payment | `E2E-0001`      |

The first one is new, because the report is a new message. The other two are copies. With them TESTGB2LXXX can find the payment in its own records.

## Does a report always come?

Not necessarily. ISO says that the use of this message "may be governed by a bilateral or multilateral agreement between the agents". In other words, two banks, or a group of banks, can agree when they send it.

So if no report has come, that alone does not tell TESTGB2LXXX that something is wrong. It has to know what the banks have agreed.

The links below show the payment and its status report step by step, and where the code and the references sit in the message. Both are optional.

## Check your understanding

- Which bank sends the pacs.002 in our story, and to which bank?
- The report says ACCP. Has the money settled?
- How does TESTGB2LXXX know which payment the report is about?
