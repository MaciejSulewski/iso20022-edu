---
title: How the payee finds out that the money is there
summary: Two messages a bank can use to tell a customer about an account, a notice of single entries (camt.054) and a statement with balances (camt.053).
module: payment
order: 4
message: camt.053.001.14
alsoMessages: [camt.054.001.14]
tool:
  kind: flow
  id: pain.001-to-camt.053
relatedElements:
  - Stmt/Bal
  - Stmt/Ntry
  - Stmt/Ntry/CdtDbtInd
  - Stmt/Ntry/NtryDtls/TxDtls/Refs/EndToEndId
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (message definitions of camt.053.001.14 and camt.054.001.14, element definitions)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: Claude (AI-drafted, AI review in T-137; human review pending, T-144)
---

## How does the payee find out that the money is there?

Its bank tells it. On 2026-11-23 TESTDEFFXXX adds EUR 1000.00 to the account of Example Creditor GmbH. The company cannot see into the bank's books, so the bank reports what it has done.

This lesson shows two kinds of report:

- a **notice**: "this has just happened on your account";
- a **statement**: "this is everything we booked in this period, and this is your balance".

## A few words first

An **entry** is one line in the records of an account. It says that an amount was added or taken away.

For the owner of the account:

- a **credit** is an entry that adds money;
- a **debit** is an entry that takes money away.

An entry is **booked** when the bank has finished recording it in the account. Until then it is **pending**.

In our story the payee gets a credit of EUR 1000.00 on its account at TESTDEFFXXX. The payer gets a debit of EUR 1000.00 on its account at TESTGB2LXXX.

## The notice: camt.054

At 14:05 UTC on 2026-11-23, TESTDEFFXXX sends Example Creditor GmbH a notice. It reports one entry: a credit of EUR 1000.00.

The message is **camt.054**. ISO's full name for it is `BankToCustomerDebitCreditNotification`. It can report one entry or several, credits and debits together. It does not say what the balance is.

A camt.054 can also report an entry that is still pending. So a notice does not always mean that the money is there. The reader has to look at the status of the entry. In our story the entry is booked.

## The statement: camt.053

Shortly after midnight, on 2026-11-24, TESTDEFFXXX sends a second message, the statement for 2026-11-23:

| Line in the statement | Amount      |
| --------------------- | ----------- |
| Opening balance       | EUR 5000.00 |
| Credit                | EUR 1000.00 |
| Closing balance       | EUR 6000.00 |

The lines fit together: 5000.00 + 1000.00 = 6000.00. If they did not fit, the company would know that something is missing or wrong. (Other lessons show other balances for this account, such as EUR 200.00. Those are only illustrations.)

The message is **camt.053**, `BankToCustomerStatement`. It contains booked entries only, and it always comes with balance information.

## Which one tells you what?

| Question                         | Notice (camt.054)   | Statement (camt.053)                          |
| -------------------------------- | ------------------- | --------------------------------------------- |
| What does it cover?              | One or more entries | The booked entries and balances of an account |
| Does it give balances?           | No                  | Yes                                           |
| Can it include pending items?    | Yes                 | No                                            |

A company that wants to know quickly about money coming in looks at a notice. A company that wants to check its own books against the bank's looks at a statement.

## Which payment was it?

Example Creditor GmbH may receive many payments of EUR 1000.00. In our story both reports carry the reference `E2E-0001`. Example Debtor Ltd set it in its instruction, the banks passed it on, and now it has reached the other end. If the payer has told the payee this reference, the payee can see at once which payment has arrived. A report can also leave the reference out, because it is optional in both messages.

## What a bank has to send

ISO 20022 defines what these messages look like. It does not say that every customer gets them. That depends on what the bank and the customer have agreed. A customer may get one of the two, both, or neither, and simply look at the account in an app.

The payer's bank can report in the same way. TESTGB2LXXX could send Example Debtor Ltd a notice or a statement that shows the debit.

## The whole story in four messages

| Message  | Who tells whom                       | What it says                        |
| -------- | ------------------------------------ | ----------------------------------- |
| pain.001 | Example Debtor Ltd tells TESTGB2LXXX | Please pay EUR 1000.00              |
| pacs.008 | TESTGB2LXXX tells TESTDEFFXXX        | Here is a payment for your customer |
| camt.054 | TESTDEFFXXX tells Example Creditor GmbH | EUR 1000.00 was added            |
| camt.053 | TESTDEFFXXX tells Example Creditor GmbH | Here is your day, with balances  |

That is a payment that works, from the first request to the last report. The links below show the same story step by step and open the statement in the workspace. Both are optional.

## Check your understanding

- Does a credit raise or lower the balance of your account?
- Which of the two messages can tell you your balance?
- Example Creditor GmbH gets a camt.054 with a pending entry. Is the money booked?
