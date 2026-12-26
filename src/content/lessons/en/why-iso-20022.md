---
title: Why banks need a shared standard
summary: What ISO 20022 is, the problem it solves, and what people mean when they say MT and MX.
module: why
order: 1
sources:
  - title: "Modernising Payments Messaging: The ISO 20022 Standard (Reserve Bank of Australia Bulletin, September 2020)"
    url: https://www.rba.gov.au/publications/bulletin/2020/sep/pdf/modernising-payments-messaging-the-iso-20022-standard.pdf
    retrieved: "2026-12-26"
  - title: "ISO 20022: Implementing the global payments messaging standard within CHAPS and RTGS (Bank of England)"
    url: https://www.bankofengland.co.uk/payments/rtgs-renewal-programme/iso-20022
    retrieved: "2026-12-26"
  - title: ISO 20022 learning guide, module 4 (BNY, February 2021)
    url: https://www.bny.com/content/dam/bnymellon/documents/pdf/iso-20022/learning-guide-module4.pdf
    retrieved: "2026-11-23"
  - title: "ISO 20022 and Swift Dates: What Changes When, 2025 to 2027 (Tan Gravam, October 2026)"
    url: https://gravam.com/blog/iso-20022-swift-dates-2025-2027
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-26"
  by: Claude (AI review, T-133; owner review open, T-141)
---

## Why do banks need a standard?

In module 0, TESTGB2LXXX had to tell TESTDEFFXXX about a payment: who it is for and how much. That news travels as a message, and a computer at the other end has to read it.

This only works if both sides agree in advance what goes into a message, in what order and what each piece means. Is the first name in it the payer or the payee? Is a number an amount or an account? A **standard** is such an agreement, written down so that many organisations can follow the same one.

## What ISO 20022 is

ISO is the International Organization for Standardization. It introduced ISO 20022 in 2004. The Reserve Bank of Australia, that country's central bank, calls it "an open and general purpose global financial electronic communications standard".

It is not one message. It is a shared collection of building blocks, such as "a party", "an account" or "an amount", from which messages are defined. It is used for more than payments: the same bank lists securities, trade services, cards and foreign exchange too. This course stays with payments.

## The problem with the older messages

Banks were sending each other messages long before ISO 20022. Many of them came from Swift, a co-operative that runs a network over which banks and other financial institutions send messages to each other. Its older family of messages is called **MT**, short for "message type".

In 2020 the Reserve Bank of Australia described two drawbacks of MT messages:

- They have room for only a limited amount of information.
- Much of it is a string of characters, one after another, which is hard for software to take apart.

Here is a made-up address to show the second point. Written as one string, it might be `12HarbourStreetExampletown`. A person can guess where the street name ends. A program has a harder time. With separate, named places it looks like this:

| Named place     | Content       |
| --------------- | ------------- |
| Building number | 12            |
| Street name     | Harbour Street |
| Town            | Exampletown   |

Now software can find the town without guessing. ISO 20022 gives information named places like these, and has room for more of it, for example details of the invoice being paid.

## MT and MX

You will often hear **MT** and **MX** side by side. MT is the older family above. **MX** is a name used for messages in the ISO 20022 format; the Bank of England writes "ISO 20022 (MX) format".

For payments sent from one country to another, Swift's network carried both kinds for several years while banks changed over. BNY wrote in 2021 that this overlap would run until November 2025. It ended on 22 November 2025 for payment instructions, the messages that tell another bank to make or pass on a payment. That date is about one network and one kind of message. Other messages and other payment systems have their own timetables.

## What a standard does not do

A standard fixes how information is written. It does not move money. As in module 0, balances change in banks' books, and messages tell people what to do or what happened.

## Check your understanding

- Why must two banks agree on a standard before a computer can read their messages?
- What makes one long string of characters hard for software?
- Which of the two names, MT or MX, goes with ISO 20022?
