---
title: The message is not the money
summary: A payment message tells a bank about a payment. The money moves in a separate step, called settlement, which can fall on another day.
module: settlement
order: 1
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (pacs.008.001.14: interbank settlement date, settlement method codes, cover and serial method)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: "BIS Committee on Payments and Market Infrastructures: Correspondent banking (July 2016)"
    url: https://www.bis.org/cpmi/publ/d147.htm
    retrieved: "2026-12-26"
  - title: "European Central Bank: Tenth survey on correspondent banking in euro (February 2017)"
    url: https://www.ecb.europa.eu/pub/pdf/other/surveycorrespondentbankingineuro201702.en.pdf
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-26"
  by: Claude (AI-drafted, AI review in T-136; human review pending, T-143)
---

## A message arrived. Has the money moved?

You cannot tell from the arrival alone. A message is information. The money moves when balances change in a bank's books, and that is a separate step.

Think of a friend who writes on Saturday: "I will pay you back on Monday." On Saturday you have the news. The money comes on Monday, if all goes well.

It is the same between banks. In our story TESTGB2LXXX sends TESTDEFFXXX a pacs.008, the bank-to-bank message from the previous module. It says: this payment of EUR 1000.00 is for Example Creditor GmbH. TESTDEFFXXX now knows about the payment. Whether it also has the money is another question.

## Two moments, two dates

The message in our story carries two dates:

| What happens         | Date       |
| -------------------- | ---------- |
| The message is made  | 2026-11-21 |
| The money is to move | 2026-11-23 |

The second date is called the **interbank settlement date**. ISO defines it as the "Date on which the amount of money ceases to be available to the agent that owes it and when the amount of money becomes available to the agent to which it is due." An agent, remember, is a bank that handles the payment for others.

In plain words: up to that day the paying bank can use the money, and from that day the receiving bank can.

The two dates can also be the same day. The point is only that they answer two questions: when was the message made, and when does the money move?

Notice that the settlement date is itself a line in a message. It says when the money is meant to move. It does not move anything.

## What does move the money?

You met the answer in the first module: records change. One balance goes down and another goes up. When this happens between banks to complete a payment, it is called **settlement**.

So a payment between two banks has two sides:

- **The message** says who pays whom, how much and when.
- **The settlement** changes the balances that the banks hold with each other, or at a place they both use.

The next lesson looks at those accounts. For now it is enough to know that they exist, and that nobody can change them just by writing a message. The bank that keeps the books has to make the entry.

## Which comes first?

There is no single order. In our story the message comes first and the settlement date is two days later.

It can also be the other way round. The European Central Bank describes a payment that goes through a bank in the middle. In its list of steps, that bank first adds the money to the receiving bank's account in its own books, and then sends the receiving bank the message.

## Why does the difference matter?

Between the message and the settlement, the receiving bank knows about money it does not have yet. If it pays its customer straight away, it uses its own money and trusts that the rest will follow. The last lesson of this module shows what can go wrong then.

It also helps you read what others write. ISO's own description says a pacs.008 "is used to move funds". Take that as the purpose of the message.

ISO goes further for two banks that settle over an account one of them has with the other, as in our story. It says the message then "contains both the funds for the customer transfer(s) as well as the payment details". Those are ISO's words. We read them like this: one message does two jobs. It gives the details of the payment and also deals with the settlement. In our story it asks TESTDEFFXXX to settle, so no second message is needed for the money. The balances still change only when the bank that keeps the books makes the entry.

## Check your understanding

- A bank receives a pacs.008 today, and the settlement date in it is tomorrow. What does the bank have today?
- What changes when a payment is settled?
- Can the money move before the message arrives?
