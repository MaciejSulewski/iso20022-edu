---
title: What else a message may contain
summary: One message shows only what its sender filled in. The schema tree shows everything the message may contain, and how often.
module: reading
order: 2
message: pacs.008.001.14
tool:
  kind: message
  id: pacs.008.001.14
relatedElements:
  - CdtTrfTxInf/RmtInf/Ustrd
  - CdtTrfTxInf/RmtInf/Strd
  - CdtTrfTxInf/Dbtr/Id/OrgId
  - CdtTrfTxInf/DbtrAgt
  - CdtTrfTxInf/CdtrAgt
sources:
  - title: "ISO 20022 eRepository, edition 2026-09-04 (element definitions and code lists of pacs.008.001.14)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-27"
  - title: "W3C XML Schema Part 0: Primer, second edition"
    url: https://www.w3.org/TR/xmlschema-0/
    retrieved: "2026-11-22"
lastReviewed:
  date: "2026-12-27"
  by: Claude (AI-drafted, AI review in T-139; human review pending, T-146)
---

## How do I know what else a message may contain?

You look at its schema. A **schema** is a definition written for computers. It lists every element a message may contain, where each one goes and how often it may appear.

The pacs.008 of our story says who pays whom and how much. It does not say what the payment is for. Could it? One message cannot answer that, because it shows only what its sender filled in. The schema can.

In the workspace the schema is drawn as a tree, under the heading "Full schema tree". On a narrow screen it is the **Tree** tab. Every message this site explains has such a tree, and all of them are read in the same way.

## The answer for our question

The payment block, `CdtTrfTxInf`, may hold 48 different elements directly inside it. Our message uses 10 of them.

One of the others is `RmtInf`, the **remittance information**. ISO's definition: "Information supplied to enable the matching of an entry with the items that the transfer is intended to settle, such as commercial invoices in an accounts' receivable system." In plain words: it tells the payee what the payment is for. Open `RmtInf` and you find two forms:

- `Ustrd`, unstructured: free text, for example `INV-2026-0458`.
- `Strd`, structured: the same kind of information split into elements of its own, for example one for the creditor's reference.

So yes, our message could say what it is for. In our example this part was simply left out.

## The numbers in brackets

The markers are the same as in the message: ●, ○, ◆ and ↻. At the right end of each line the tree adds two numbers. They are the fewest and the most times the element may appear inside its parent. The letter `n` means that there is no upper limit.

| Numbers  | Meaning                | Example       |
| -------- | ---------------------- | ------------- |
| `[1..1]` | Required, once         | `GrpHdr`      |
| `[0..1]` | Optional, once         | `RmtInf`      |
| `[1..n]` | Required, can repeat   | `CdtTrfTxInf` |
| `[0..n]` | Optional, can repeat   | `Ustrd`       |

The first number tells you whether you can leave the element out. If it is 0, you can.

## One of several

A debtor can be a company or a person, and ISO has a different set of elements for each. Open `Dbtr`, then the `Id` inside it, and you find both: `OrgId` for an organisation and `PrvtId` for a person. Both have the ◆ symbol, so a message uses only one of them.

The numbers can look odd here, because both lines say `[1..1]`. Read them as: if you pick this one, it appears once.

## Elements built the same way

Select `DbtrAgt` and look for **Type** in the details. A type is the name of a structure, a building plan for an element. `CdtrAgt` has the same type, `BranchAndFinancialInstitutionIdentification8`, so both contain the same elements in the same order.

This is good news for a learner. The schema of pacs.008 uses this one type in 17 places. If you can read one bank, you can read them all.

## Only what is required

The **Required only** button does for the tree what Beginner view does for the message, with one difference: it keeps both sides of a choice, since one of them is needed.

With the button on, only seven elements are left directly inside `CdtTrfTxInf`: `PmtId`, `IntrBkSttlmAmt`, `ChrgBr`, `Dbtr`, `DbtrAgt`, `CdtrAgt` and `Cdtr`. In our words: a reference, an amount, who pays the fees, and the payer and the payee with their banks.

The schema is not the only set of rules. Below the tree there is a list called "Business rules", with rules that connect elements to each other. Banks and payment systems can also agree on stricter rules of their own.

## Find an element, share a link

- **Find an element**, the box above the tree, searches by tag, name or path. Try `Debtor` or `Dbtr`. Pick a result and the tree opens at that place.
- **Search**, at the top of every page, finds elements and pages. On a keyboard, press Ctrl+K, or ⌘K on a Mac.
- When you select an element, its path is added to the address of the page, for example `#CdtTrfTxInf/Dbtr/Id/OrgId`. Copy that address, and it opens at the same element for someone else.

## Is this the end?

It can be. You can now follow a payment, and you can read the message that carries it. After the quiz there is one more module, for people who have worked with the older MT messages. If you have never seen an MT 103, you can leave it out.

## Check your understanding

- What does `[0..n]` tell you about an element?
- `OrgId` and `PrvtId` both say `[1..1]`. Why does a message still hold only one of them?
- Our message does not say what the payment is for. How can you find out whether it could?
