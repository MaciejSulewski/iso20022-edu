---
title: How a payer tells its bank to pay
summary: What a bank needs to know before it can pay for a customer, and pain.001, the message a customer can use to say it.
module: payment
order: 1
message: pain.001.001.13
tool:
  kind: message
  id: pain.001.001.13
relatedElements:
  - GrpHdr/InitgPty
  - PmtInf/ReqdExctnDt
  - PmtInf/DbtrAcct
  - PmtInf/CdtTrfTxInf/Amt/InstdAmt
  - PmtInf/CdtTrfTxInf/PmtId/EndToEndId
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definition and element definitions of pain.001.001.13)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: Claude (AI-drafted, AI review in T-137; human review pending, T-144)
---

## How does a payer tell its bank to pay?

It gives the bank an instruction. The bank holds the payer's account, but it does not know whom the payer wants to pay until the payer says so.

Think of what you fill in when you make a transfer in a banking app. The bank needs the same things from a company:

| What the bank needs to know          | In our story                                                            |
| ------------------------------------ | ----------------------------------------------------------------------- |
| Which account to take the money from | The account of Example Debtor Ltd at TESTGB2LXXX                        |
| How much to pay                      | EUR 1000.00                                                             |
| Who gets it, and at which bank       | Example Creditor GmbH, with its account number, at TESTDEFFXXX          |
| When to do it                        | 2026-11-21                                                              |
| A reference for this payment         | `E2E-0001`                                                              |

Two of these lines need a closer look.

**The date** is the day on which the payer asks for the money to be taken from its account. It does not say when the payee will have the money. In our story that is two days later, on 2026-11-23.

**The reference** is a short text that the payer's side chooses. It is called the **end-to-end reference**, because it is meant to stay with the payment from one end to the other. You will meet `E2E-0001` again in this module.

## The message: pain.001

A company may have many payments to make, and its computer already knows them. It can send the instruction to its bank as a message. In ISO 20022 this message is **pain.001**. ISO's full name for it is `CustomerCreditTransferInitiation`: a customer starts a credit transfer.

ISO says the message "is used to request movement of funds from the debtor account to a creditor". The important word is "request".

## Who sends it?

ISO calls the sender the **initiating party**. Its definition is: "Party that initiates the payment." There are two cases:

- The debtor sends the message itself. This is our story: Example Debtor Ltd is both the debtor and the initiating party.
- Someone else sends it for the debtor and has the authority to do so. For example, one company in a large group may send the payments of all the others.

The message goes to the debtor agent, the payer's bank. ISO also allows a detour: another bank can receive it first and forward it to the debtor agent.

## One message, many payments

A pain.001 can hold one payment or many. Here is an example of our own: a company pays salaries to 200 people. It can send one pain.001 with 200 payments in it, instead of 200 messages. Each payment has its own payee, amount and reference.

The message in our story holds just one payment.

## What pain.001 is not

**It is not the only way to instruct a bank.** A customer can also use a banking app, for example, and never see a pain.001.

**It is not the payment.** It asks the bank to pay. No balance changes just because the message was sent.

**It is not the message the payer's bank uses to pass the payment on.** For that the bank makes a message of its own. ISO is strict here: the debtor agent must not use pain.001 to carry out the payment. It must use a different message, which is the subject of the next lesson.

Sometimes no message between banks is needed at all. If the payer and the payee have their accounts at the same bank, that bank can change both balances in its own books, as you saw in the first module.

The links below open the pain.001 of our story in the workspace and show where each piece of the instruction sits. That is optional. You can follow the course without it.

## Check your understanding

- Which five things does the bank need to know?
- Can someone other than the debtor send a pain.001?
- Does TESTGB2LXXX send the pain.001 on to TESTDEFFXXX?
