---
title: Asking to undo a payment
summary: A bank that sent a payment by mistake can ask the other bank to cancel it with a camt.056. The answer, yes or no, comes back in a camt.029.
module: exceptions
order: 3
message: camt.056.001.12
alsoMessages: [camt.029.001.14]
tool:
  kind: flow
  id: camt.056-cancellation
relatedElements:
  - Case/Id
  - Undrlyg/TxInf/OrgnlEndToEndId
  - Undrlyg/TxInf/CxlRsnInf/Rsn/Cd
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definitions and element definitions of camt.056.001.12 and camt.029.001.14, external cancellation reason, investigation confirmation and payment cancellation rejection codes)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: Claude (AI-drafted, AI review in T-138; human review pending, T-145)
---

## The money was sent twice. Can we take it back?

You can ask for it back. You cannot simply take it.

This is the third way our payment could have gone. On 2026-11-23 TESTGB2LXXX notices that the payment of EUR 1000.00 is a duplicate: Example Creditor GmbH was already being paid with another payment. But the pacs.008 is with TESTDEFFXXX now, and TESTGB2LXXX cannot change anything in the books of TESTDEFFXXX. It has to ask.

This is different from the return in the last lesson. There, the receiving bank acted because it could not complete the payment. Here, the sending bank acts because the payment should not have been sent.

## The request: camt.056

Asking to undo a payment is called a **cancellation request**. The message between banks is **camt.056**. ISO's name for it is `FIToFIPaymentCancellationRequest`. It goes the same way as the payment did, from TESTGB2LXXX to TESTDEFFXXX.

The wish to cancel can also come from a customer, such as Example Debtor Ltd. Between the banks the request is still a camt.056.

The request says which payment it means by repeating its references, such as `E2E-0001`. It can also say why. In our story the reason is the code DUPL. ISO defines it as "Payment is a duplicate of another payment."

A camt.056 moves no money. ISO allows it both before the other bank has processed the payment and after. In the second case it is really a request to give the money back.

## The answer: camt.029

The other bank must not leave the request without an answer. ISO says a camt.056 "must be answered". The answer is **camt.029**, `ResolutionOfInvestigation`. "Resolution" here means the outcome.

The answer carries a code. These two give the simple yes and no. ISO's list has more, for example for a request that is still pending:

| Code | Answer | ISO's definition                                           |
| ---- | ------ | ---------------------------------------------------------- |
| CNCL | Yes    | "Used when a requested cancellation is successful."        |
| RJCR | No     | "Used when a requested cancellation has been rejected."    |

Take care with the word "rejected" in the second line. It is the request that is turned down, not the payment.

In our story TESTDEFFXXX answers one hour after the request, and the answer is CNCL: yes.

## Why the answer can be no

ISO gives two examples: "too late, irrevocable instruction". Irrevocable means that it cannot be called back.

The payee can matter too. ISO's list of reasons for a "no" has a code for a decision by the creditor and one for a creditor who has not replied.

## Yes is not the money

A "yes" is still only a message. ISO says that a bank that carries out a cancellation must return the money to the bank that asked. The camt.029 can give details of that return, but it does not move the money.

If the payment had already settled, the money goes back separately, for example with a pacs.004, the payment return from the last lesson. If nothing has settled yet, there is nothing to send back. (That is our own reading; ISO does not say it.) Our story stops at the "yes". It does not show what happens to the money.

## The case: one number for question and answer

A bank can have many such requests open at once. To keep them apart, it can open a **case**. A case is like a file with a number on it, and everything about one problem goes under that number.

In our story TESTGB2LXXX opens the case `CASE-2026-0001` and writes the number in its camt.056. TESTDEFFXXX writes the same number in its camt.029. So TESTGB2LXXX sees at once which question has been answered.

The case is optional. ISO explains that some banks may use the message without a system that works with cases. The references of the payment can then still show what the request is about.

## Which message when?

That is the end of this module. Here it is in one table:

| What happened?                           | Who acts?                     | Message              |
| ---------------------------------------- | ----------------------------- | -------------------- |
| A payment was accepted, rejected or has to wait | The bank that received it | pacs.002          |
| Settled money has to go back             | The bank that has the money   | pacs.004             |
| A payment should not have been sent      | The bank that sent it         | camt.056             |
| A request to cancel needs an answer      | The bank that was asked       | camt.029             |
| Returned money is back on the payer's account | The payer's bank         | camt.054 or camt.053 |

The links below show the payment, the request and the answer step by step, and where the case and the reason sit in the request. Both are optional.

## Check your understanding

- Why can TESTGB2LXXX not just take the money back?
- The camt.029 says yes. Is the money back at TESTGB2LXXX?
- What does the case number do, and does every request need one?
