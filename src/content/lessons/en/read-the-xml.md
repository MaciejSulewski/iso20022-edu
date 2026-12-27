---
title: What a payment message looks like
summary: The pacs.008 of our story as a computer sees it. How to read its lines, and how this site's workspace helps you.
module: reading
order: 1
message: pacs.008.001.14
tool:
  kind: message
  id: pacs.008.001.14
relatedElements:
  - GrpHdr/MsgId
  - GrpHdr/SttlmInf/SttlmMtd
  - CdtTrfTxInf/PmtId/EndToEndId
  - CdtTrfTxInf/IntrBkSttlmAmt
  - CdtTrfTxInf/ChrgBr
  - CdtTrfTxInf/DbtrAgt
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (element definitions and code lists of pacs.008.001.14)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
  - title: Namespaces in XML 1.0, third edition (W3C)
    url: https://www.w3.org/TR/xml-names/
    retrieved: "2026-11-22"
  - title: Extensible Markup Language (XML) 1.0, fifth edition (W3C)
    url: https://www.w3.org/TR/xml/
    retrieved: "2026-11-22"
  - title: XML introduction (MDN Web Docs)
    url: https://developer.mozilla.org/en-US/docs/Web/XML/Guides/XML_introduction
    retrieved: "2026-11-22"
lastReviewed:
  date: "2026-12-27"
  by: Claude (AI-drafted, AI review in T-139; human review pending, T-146)
---

## What does a payment message really look like?

It is a text, but one written for a computer. So far this course has described messages in ordinary sentences, such as "pay EUR 1000.00 to Example Creditor GmbH". A person understands that. A program needs every piece of information in a fixed place, with a label that says what it is.

The messages on this site are written in **XML**, a widely used way to put labels around pieces of text. You do not need to know it. You will learn enough here by reading a message whose content you already know.

## The payment you know, in XML

These lines come from the pacs.008 that TESTGB2LXXX sends to TESTDEFFXXX. Only the empty space at the start of each line is shorter here than in the file:

```xml
<PmtId>
  <InstrId>INSTR-0001</InstrId>
  <EndToEndId>E2E-0001</EndToEndId>
  <UETR>8a562c67-ca16-48ba-b074-65581be6f011</UETR>
</PmtId>
<IntrBkSttlmAmt Ccy="EUR">1000.00</IntrBkSttlmAmt>
<IntrBkSttlmDt>2026-11-23</IntrBkSttlmDt>
```

The labels are shortened English words. Read out loud, the lines say:

- `PmtId`, payment identification: here come the references of the payment.
- `InstrId`, instruction identification: a reference you have not met yet. ISO defines it as "Unique identification, as assigned by an instructing party for an instructed party, to unambiguously identify the instruction." So it is for the two banks that exchange this message.
- `EndToEndId`: the end-to-end reference is `E2E-0001`. Example Debtor Ltd chose it.
- `UETR`: the long code made to point to this one payment.
- `IntrBkSttlmAmt`, interbank settlement amount: EUR 1000.00 is to move between the two banks.
- `IntrBkSttlmDt`, interbank settlement date: it is to move on 2026-11-23.

A little further down, the message names the two banks:

```xml
<DbtrAgt>
  <FinInstnId>
    <BICFI>TESTGB2LXXX</BICFI>
  </FinInstnId>
</DbtrAgt>
<CdtrAgt>
  <FinInstnId>
    <BICFI>TESTDEFFXXX</BICFI>
  </FinInstnId>
</CdtrAgt>
```

The debtor agent is the financial institution with the BIC TESTGB2LXXX. The creditor agent is the one with the BIC TESTDEFFXXX.

## Four words for what you just read

- A **tag** is a label in angle brackets. `<EndToEndId>` is a start tag. `</EndToEndId>`, with a slash, is the end tag that belongs to it.
- An **element** is the whole piece: the start tag, the end tag and everything between them.
- **Nesting** means that elements sit inside other elements. `BICFI` sits inside `FinInstnId`, and that sits inside `DbtrAgt`. The element around another one is called its **parent**.
- An **attribute** is extra information inside a start tag. In `<IntrBkSttlmAmt Ccy="EUR">` the attribute `Ccy` says that the currency is EUR.

Nesting gives a value its meaning. Both banks have a `BICFI`. Only the parents tell you which bank is which. That is why this site often writes the way to an element as a path, from the outside in: `CdtTrfTxInf/DbtrAgt/FinInstnId/BICFI`.

## The two blocks

A pacs.008 has two main parts. You met the idea when you first read about this message: what belongs to the whole message is written once, and each payment has a block of its own.

- `GrpHdr` is the **group header**. ISO's definition: "Set of characteristics shared by all individual transactions included in the message." In our message it holds the message's own reference, the time it was made, the number of payments and the settlement method.
- `CdtTrfTxInf` is the block for one payment. ISO's definition: "Set of elements providing information specific to the individual credit transfer(s)." All the lines above come from this block. A message with three payments has three of them.

## See the whole message

This site has a page for each message it explains, called the **workspace**. The link at the end of this lesson opens the one for pacs.008, with our payment in it. On a wide screen it has three parts next to each other: the message, a tree of everything a pacs.008 may contain, and the details of the element you select. On a narrow screen they are three tabs, **XML**, **Tree** and **Details**.

This lesson is about the message. The next one is about the tree.

Select an element, and the details show what it means in plain English when we have written an explanation, and always ISO's own definition.

The page leaves out the outermost lines of the file. There, an element called `Document` names the exact message definition, `pacs.008.001.14`, in an attribute. The name in that attribute is called a **namespace**: it says which set of element names the file uses.

## The markers

Each element has a symbol at the left of its line. A key above the message explains them:

- ● **Required**: must be present. `GrpHdr` is required.
- ○ **Optional**: can be left out. `UETR` is optional.
- ◆ **Choice**: one of several alternatives. The debtor's account is given as an `IBAN` here, but there is another way to give an account.
- ↻ **Repeats**: can appear more than once. `CdtTrfTxInf` has this symbol next to ●.

"Required" is meant inside the parent. If an optional parent is left out, the required elements inside it are not needed either.

## Beginner view

The **Beginner view** button hides the optional elements and everything inside them. In our message 17 elements remain. That is a good first look at the skeleton.

Hidden does not mean unimportant. The settlement date, the company names and the BICs disappear too, because ISO's definition of the message allows them to be left out. Press the button again to bring everything back.

## Codes instead of sentences

Some elements do not take free text, only a code from a fixed list. Select such an element and the details show the list under "Allowed codes".

You know one of these elements already. `SttlmMtd` holds the settlement method, and in our message it says `INDA`. The meaning of all four codes is in [The four settlement methods](../settlement-methods/).

`ChrgBr` is new. It is the **charge bearer**, and it says who pays the banks' fees. ISO's definition: "Specifies which party/parties will bear the charges associated with the processing of the payment transaction." In our message it says `SHAR`, for shared: the debtor pays the fees on the sending side and the creditor pays those on the receiving side.

## Two more examples

Under "Example messages" the page links to two other payments you know: the one through TESTUS33XXX and the one with a cover. Open them to compare, for example, `ChrgBr`, which says `DEBT` in the first (the debtor pays all fees), and `SttlmMtd`, which says `COVE` in the second.

## Check your understanding

- In `<IntrBkSttlmAmt Ccy="EUR">1000.00</IntrBkSttlmAmt>`, which part is the attribute and what does it say?
- Both banks have a `BICFI`. How do you know which one is the payer's bank?
- What does the ○ symbol tell you about an element?
- Which block would you look in for the message's own reference?
