---
title: From MT 103 to pacs.008
summary: For readers who have worked with MT messages. Which message takes the place of which, what is new in pacs.008, and where to find the fields side by side.
module: mt
order: 1
message: pacs.008.001.14
tool:
  kind: mapping
  id: mt103-pacs.008
relatedElements:
  - CdtTrfTxInf/Dbtr/PstlAdr/AdrLine
  - CdtTrfTxInf/Dbtr/PstlAdr/TwnNm
  - CdtTrfTxInf/RmtInf/Ustrd
  - CdtTrfTxInf/RmtInf/Strd/CdtrRefInf/Ref
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (element definitions and code lists of pacs.008.001.14)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
  - title: "Modernising Payments Messaging: The ISO 20022 Standard (Reserve Bank of Australia Bulletin, September 2020)"
    url: https://www.rba.gov.au/publications/bulletin/2020/sep/pdf/modernising-payments-messaging-the-iso-20022-standard.pdf
    retrieved: "2026-12-26"
  - title: SWIFT message types (Wikipedia)
    url: https://en.wikipedia.org/wiki/SWIFT_message_types
    retrieved: "2026-11-22"
  - title: ISO 20022 Handbook (Bank of England)
    url: https://www.bankofengland.co.uk/payments/rtgs-renewal-programme/iso-20022-handbook
    retrieved: "2026-12-27"
  - title: "ISO 20022: Implementing the global payments messaging standard within CHAPS and RTGS (Bank of England)"
    url: https://www.bankofengland.co.uk/payments/rtgs-renewal-programme/iso-20022
    retrieved: "2026-12-27"
  - title: "RTGS Standards Release, November 2027: planned changes for CHAPS Direct Participants, as at 21 December 2026 (Bank of England)"
    url: https://www.bankofengland.co.uk/-/media/boe/files/payments/rtgs-renewal-programme/iso-20022/iso20022-change-request-dec26-for-nov27-chaps-direct-participants.pdf
    retrieved: "2026-12-27"
lastReviewed:
  date: "2026-12-27"
  by: Claude (AI-drafted, AI review in T-139; human review pending, T-146)
---

## I know MT 103. What is different?

This module is optional. It is for you if you have worked with MT messages, the older family from Swift that you met in [Why banks need a shared standard](../why-iso-20022/). If you have not, you can leave it out. Only the last section, "Where to go from here", is for everybody.

The short answer: the job is the same, but the information has more places of its own. An MT 103 tells the next bank about a customer's payment, and so does a pacs.008. As you read in the lesson on the shared standard, much of an MT message is one character after another, which is hard for software to take apart. In a pacs.008 the same kind of information can be split into named elements.

## Which message takes the place of which?

The Bank of England has published a table for CHAPS, a payment system in the UK. It sets the old and the new messages side by side. Here are three of its lines:

| MT message | ISO 20022 | In this course          |
| ---------- | --------- | ----------------------- |
| MT 103     | pacs.008  | The EUR 1000.00 payment |
| MT 202     | pacs.009  | The loan paid back      |
| MT 202 COV | pacs.009  | The cover payment       |

MT 202 and MT 202 COV share one new message. A pacs.009 can be used for a bank's own payment and for a cover. As you saw in [Cover payments](../cover-payments/), a cover can name the customer payment behind it in a part of its own.

An MT 202 had one more use in CHAPS: a payment could be returned with it. For that the table names another message you know, the payment return, pacs.004.

The table belongs to one payment system. It pairs whole messages and does not say that every field has a partner.

There is also a difference in size. An MT 103 is for a single customer credit transfer. A pacs.008 has room for several, each in its own `CdtTrfTxInf` block.

## Example 1: an address

In [the first lesson about ISO 20022](../why-iso-20022/) you saw a made-up address in two forms. This is how the debtor's address can look in a pacs.008, first as a line of free text:

```xml
<PstlAdr>
  <AdrLine>12 Harbour Street Exampletown</AdrLine>
</PstlAdr>
```

and then with a place for each piece:

```xml
<PstlAdr>
  <StrtNm>Harbour Street</StrtNm>
  <BldgNb>12</BldgNb>
  <TwnNm>Exampletown</TwnNm>
</PstlAdr>
```

A program can find the town in the second form without guessing. ISO 20022 allows both forms, and also a mix of them. `AdrLine` can appear up to seven times.

**A rule of one system.** A payment system can be stricter than ISO 20022. CHAPS plans to limit addresses that are only free text. This was meant to happen in November 2026, but in August 2026 the Bank of England put it off. Its plan of December 2026 names November 2027, still to be confirmed:

- Whoever creates a CHAPS payment and gives an address must use separate elements or what the Bank calls the hybrid form. We read that as separate elements with some free text.
- Free text alone may be used only to relay a payment, that is, when a bank in between passes it on.

Other systems have their own rules and dates, and dates move. Check the current rules of the system you work with.

## Example 2: what the payment is for

You met the remittance information in [the previous lesson](../explore-the-tree/). It has the same two forms:

- `RmtInf/Ustrd` holds free text, such as an invoice number.
- `RmtInf/Strd` holds separate elements. The creditor's reference, for example, goes into `Strd/CdtrRefInf/Ref`.

With the second form, the payee's software can match the payment to an invoice without searching through a text.

**Again a rule of one system.** The Bank of England had planned to require the structured form in CHAPS whenever a pacs.008 carries remittance information. As of July 2026 it says that it will not require this from November 2026, and it gives no new date.

## Where are my fields?

Our [mapping table](../../mappings/mt103-pacs.008/) shows MT 103 fields next to pacs.008 elements. For example, field 70, remittance information, is paired with `RmtInf/Ustrd`.

Use it to find your way, not to build a system. It rests on three public sources, and none of them is an official mapping. It is also partial: if a field is missing, that does not mean pacs.008 has no place for it.

## What has not changed

A pacs.008 still says who pays whom, how much and through which banks. It is still a message and not the money. And two banks still need accounts with each other, or a place they share, to settle.

## Where to go from here

This is the end of the course. You can now:

- name the parties of a payment and say what each bank does;
- say which message is used when, from the customer's instruction to the statement;
- tell a message from the money, and say in whose books a payment settles;
- say what can happen when a payment goes wrong;
- open a message and find your way in it.

You do not have to remember every name. Look things up when you need them:

- [Messages](../../messages/): every message this site explains, with an example to open.
- [Flows](../../flows/): payments step by step, showing who sends what to whom.
- [Glossary](../../glossary/): the main words in plain language.

## Check your understanding

- Which ISO 20022 message takes the place of the MT 103 in the Bank of England's table, and which one takes the place of the MT 202 COV?
- What can a program do with the second form of the address that is hard with the first?
- Does ISO 20022 itself forbid an address in free text?
