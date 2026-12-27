---
title: When the money has to go back
summary: If a payment has settled but cannot be completed, the receiving bank can send the money back with a payment return, pacs.004. How that differs from a rejection, and how the payer hears about it.
module: exceptions
order: 2
message: pacs.004.001.15
tool:
  kind: flow
  id: pacs.004-return
relatedElements:
  - TxInf/OrgnlEndToEndId
  - TxInf/RtrdIntrBkSttlmAmt
  - TxInf/IntrBkSttlmDt
  - TxInf/RtrRsnInf/Rsn/Cd
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definition and element definitions of pacs.004.001.15, external return reason codes)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: Claude (AI-drafted, AI review in T-138; human review pending, T-145)
---

## The money arrived, but the account is closed. What now?

The receiving bank sends the money back.

This is another way our payment could have gone. The payment settles on 2026-11-23: TESTDEFFXXX takes EUR 1000.00 from the account TESTGB2LXXX has in its books. Then it turns out that the account of Example Creditor GmbH is closed. TESTDEFFXXX has the money and cannot pass it on.

A status report is not enough here. The money has already moved between the two banks, so it has to move again, in the other direction.

## The message: pacs.004

Sending settled money back is called a **return**. The message for it is **pacs.004**, and ISO's name for it is `PaymentReturn`. ISO says it is sent "by an agent to the previous agent in the payment chain to undo a payment previously settled".

The word "settled" is what sets it apart from the rejection in the last lesson:

| Question                    | Rejection                       | Return                    |
| --------------------------- | ------------------------------- | ------------------------- |
| What happens?               | The bank does not carry it out  | The bank sends money back |
| Has the payment settled?    | No                              | Yes                       |
| Which message?              | pacs.002, status report         | pacs.004                  |
| Does money move because of it? | No                           | Yes                       |

Of the two, ISO says "settled" only of the return. Using "rejection" for a payment that has not settled is how this course keeps the two apart. In everyday talk people often mix them up.

## What the return says

On 2026-11-24, one day after the settlement date of the payment, TESTDEFFXXX sends TESTGB2LXXX a pacs.004. It says:

- **which payment**: it repeats the references, such as `E2E-0001`;
- **how much goes back**: EUR 1000.00, the full amount;
- **when the return settles**: 2026-11-24;
- **why**: the reason code AC04.

ISO's list of return reasons defines AC04 as "Account number specified has been closed on the bank of account's books". In plain words: the account is closed. There are other codes for other reasons. For a single payment like ours, the message can also leave the reason out.

## How the money goes back

A return has to settle, just as a payment does. So a pacs.004 carries a settlement method, one of the four codes from the previous module.

In our story the code is `INGA`, so the bank that sends the message settles. TESTDEFFXXX does that in its own books and puts EUR 1000.00 back on the account of TESTGB2LXXX. You have already seen these balances: this return is the `INGA` example in [The four settlement methods](../settlement-methods/).

## Back along the chain

The return goes to the bank the payment came from. In our story there are only two banks, so that is TESTGB2LXXX, the payer's bank.

With a bank in between, the return takes one step at a time, as the payment did. Think of the payment from TESTGB2LXXX through TESTUS33XXX to TESTDEFFXXX. A return would go from TESTDEFFXXX to TESTUS33XXX first. TESTUS33XXX would then return the money to TESTGB2LXXX with a pacs.004 of its own.

## How does the payer find out?

Not from the pacs.004. That message is for banks. ISO says it "should not be used between agents and non-financial institution customers", and Example Debtor Ltd is such a customer.

The payer hears from its own bank. When TESTGB2LXXX puts the EUR 1000.00 back on the account of Example Debtor Ltd, that is a credit on the account. The bank can report it in the two ways you know: with a notice (camt.054) or a statement (camt.053).

Example Creditor GmbH still has not been paid. Example Debtor Ltd can ask for its new account number and send a new payment.

The links below show the payment and its return step by step, and where the amount, the date and the reason sit in the message. Both are optional.

## Check your understanding

- What is the difference between a rejection and a return?
- Who sends the pacs.004 in our story, and who receives it?
- Which messages can tell Example Debtor Ltd that the money is back?
