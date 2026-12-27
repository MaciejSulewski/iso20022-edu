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

It is a text written for a computer. So far this course has described messages in ordinary sentences. A program needs every piece of information in a fixed place, with a label that says what it is.

The messages on this site are written in **XML**, a widely used way to put labels around pieces of text. You will learn enough of it here by reading a message whose content you already know.

## The payment you know, in XML

These lines come from the pacs.008 that TESTGB2LXXX sends to TESTDEFFXXX. Only the indentation is shorter than in the file:

```xml
<PmtId>
  <InstrId>INSTR-0001</InstrId>
  <EndToEndId>E2E-0001</EndToEndId>
  <UETR>8a562c67-ca16-48ba-b074-65581be6f011</UETR>
</PmtId>
<IntrBkSttlmAmt Ccy="EUR">1000.00</IntrBkSttlmAmt>
<IntrBkSttlmDt>2026-11-23</IntrBkSttlmDt>
```

The labels are shortened English words:

- `PmtId`, payment identification: here come the references.
- `InstrId`, instruction identification, is new to you. ISO defines it as "Unique identification, as assigned by an instructing party for an instructed party, to unambiguously identify the instruction." So it is for the two banks that exchange this message.
- `EndToEndId`: the end-to-end reference, chosen by Example Debtor Ltd.
- `UETR`: the long code that points to this one payment.
- `IntrBkSttlmAmt`, interbank settlement amount: EUR 1000.00 is to move between the two banks.
- `IntrBkSttlmDt`, interbank settlement date: it is to move on 2026-11-23.

A little further down come the debtor agent and the creditor agent, each with its BIC:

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

## Four words for what you just read

- A **tag** is a label in angle brackets. `<EndToEndId>` is a start tag, and `</EndToEndId>`, with a slash, is its end tag.
- An **element** is the whole piece: the start tag, the end tag and everything between them.
- **Nesting** means that elements sit inside other elements. `BICFI` sits inside `FinInstnId`, and that sits inside `DbtrAgt`. The element around another one is called its **parent**.
- An **attribute** is extra information inside a start tag. In `<IntrBkSttlmAmt Ccy="EUR">` the attribute `Ccy` says that the currency is EUR.

Both banks have a `BICFI`. Only the parents tell you which bank is which. So this site often writes the way to an element as a path, from the outside in: `CdtTrfTxInf/DbtrAgt/FinInstnId/BICFI`. Here `CdtTrfTxInf` is the block around all the lines you have just read.

## The two blocks

You already know the idea: what belongs to the whole message is written once, and each payment has a block of its own.

- `GrpHdr` is the **group header**. ISO's definition: "Set of characteristics shared by all individual transactions included in the message." Ours holds the message's own reference, its time, the number of payments and the settlement method.
- `CdtTrfTxInf` is the block for one payment. ISO's definition: "Set of elements providing information specific to the individual credit transfer(s)." A message with three payments has three of them.

## See the whole message

This site has a page for each message it explains, called the **workspace**. The link at the end of this lesson opens the one for pacs.008, with our payment in it. It has three parts: the message, a tree of everything a pacs.008 may contain (the subject of the next lesson), and the details of the element you select. On a narrow screen they are three tabs, **XML**, **Tree** and **Details**.

Select an element, and the details show ISO's definition of it. For many elements there is also an explanation in plain English.

The page leaves out the outermost lines of the file. There, an element called `Document` says which **namespace** the file uses, that is, which set of element names. It does so in an attribute, with a long name that ends in `pacs.008.001.14`.

## The markers

Each element has a symbol at the left of its line. A key above the message explains them:

- ● **Required**: must be present. `GrpHdr` is required.
- ○ **Optional**: can be left out. `UETR` is optional.
- ◆ **Choice**: one of several alternatives. The debtor's account is given as an `IBAN` here, but there is another way to give it.
- ↻ **Repeats**: can appear more than once. `CdtTrfTxInf` has this symbol next to ●.

"Required" is meant inside the parent: if an optional parent is left out, so is everything in it.

## Beginner view

The **Beginner view** button hides the optional elements and everything inside them. In our message 17 elements remain. Press it again to bring everything back.

Hidden does not mean unimportant. Company names, BICs and the settlement date are all marked as optional, so they disappear too. Yet our message could not do without the date: a separate rule asks for it. The next lesson comes back to that.

## Codes instead of sentences

Some elements take only a code from a fixed list. Select such an element, and the details show the list under "Allowed codes". ISO publishes some other lists separately, and the page does not show those.

You know one of these elements already: `SttlmMtd`, the settlement method. In our message it says `INDA`, one of [the four settlement methods](../settlement-methods/).

`ChrgBr` is new. It is the **charge bearer**, and it says who pays the banks' fees. ISO's definition: "Specifies which party/parties will bear the charges associated with the processing of the payment transaction." In our message it says `SHAR`, for shared: the debtor pays the fees on the sending side and the creditor pays those on the receiving side. Select it to see ISO's definition of each code.

## Two more examples

Under "Example messages" the page links to two other payments you know: the one through TESTUS33XXX and the one with a cover. In the second, look at `SttlmMtd`: it says `COVE`.

## Check your understanding

- In `<IntrBkSttlmAmt Ccy="EUR">1000.00</IntrBkSttlmAmt>`, which part is the attribute and what does it say?
- Both banks have a `BICFI`. How do you know which one is the payer's bank?
- What does the ○ symbol tell you about an element?
