---
title: Following a payment from bank to bank
summary: How one customer payment crosses several banks, which references change at each step and which one stays, and what settlement means.
module: payment
order: 2
message: pacs.008.001.14
tool:
  kind: flow
  id: pacs.008-agent-chain
relatedElements:
  - GrpHdr/MsgId
  - CdtTrfTxInf/PmtId/EndToEndId
  - CdtTrfTxInf/PmtId/UETR
  - GrpHdr/SttlmInf/SttlmMtd
  - CdtTrfTxInf/IntrmyAgt1
sources:
  - title: ISO 20022 eRepository, edition 2026-09-04 (message definitions of pacs.008.001.14 and pacs.009)
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
  - title: ISO 20022 Handbook (Bank of England)
    url: https://www.bankofengland.co.uk/payments/rtgs-renewal-programme/iso-20022-handbook
    retrieved: "2026-11-22"
  - title: MT202 COV (Wikipedia)
    url: https://en.wikipedia.org/wiki/MT202_COV
    retrieved: "2026-11-22"
  - title: Cover Matching (Oracle Banking Payments documentation)
    url: https://docs.oracle.com/en/industries/financial-services/banking-payments/14.7.0.0.0/crbug/cover-matching.html
    retrieved: "2026-11-22"
lastReviewed:
  date: "2026-12-26"
  by: "Claude (AI review, delegated by the owner, T-093); cover matching wording: AI review in T-135"
---

## The cast

Say Ana banks with a small bank in one country and pays Ben, who banks somewhere else. Ana is the **debtor** and Ben the **creditor**. Ana's bank is the debtor agent and Ben's bank is the creditor agent. If the two banks have no direct link, one or more **intermediary agents** sit between them. The schema describes `IntrmyAgt1` as the agent between the two end banks, and numbers any further ones.

## One message per step (serial method)

In the serial method, Ana does not send a pacs.008. Her bank does, to the next bank in the chain. That bank sends a pacs.008 of its own to the one after it, and so on. So a payment crossing three banks is carried by more than one message.

This is why the message has more than one reference:

- `GrpHdr/MsgId` names this one message. The schema says the sender of the message assigns it and sends it to the next party. The next message in the chain gets a new one.
- `CdtTrfTxInf/PmtId/EndToEndId` is set by whoever started the payment. The schema says it is passed on unchanged through the whole chain, so Ana's bank and Ben's bank see the same value.
- `CdtTrfTxInf/PmtId/UETR` is also meant as an end-to-end reference. It is optional here.

Each message also names who is sending (`InstgAgt`, the instructing agent) and who receives (`InstdAgt`, the instructed agent).

## Settlement

Passing the instruction is not the same as moving the money. **Settlement** is the transfer of the funds between two banks. The group header says how this is done between the sender and the receiver of that one message, in `GrpHdr/SttlmInf/SttlmMtd`. The schema lists four codes, shown here in our words:

- `INDA`: the receiving bank settles.
- `INGA`: the sending bank, which also forwards the payment, settles.
- `COVE`: settlement happens through a separate cover payment.
- `CLRG`: settlement happens through a payment clearing system.

[The four settlement methods](../settlement-methods/), in the next module, works through an example of each and shows whose books change.

The group header can also name reimbursement agents (`InstgRmbrsmntAgt` and others), banks through which one party repays the other.

## Serial and cover

The ISO definition of pacs.008 names two ways to use the message when a payment needs more than two banks, or when the two banks do not settle over an account they hold with each other.

In the **serial** method the pacs.008 goes from each bank to the next one in the chain, and the money follows the same route.

In the **cover** method the pacs.008 carries only the payment details, and its settlement method is `COVE`. The sending bank moves the money separately: it sends a second message, a financial institution credit transfer (`pacs.009`), to a **reimbursement agent**, a bank that passes the funds on to the receiving side. The older Swift form of that second message is the MT 202 COV, and for CHAPS the Bank of England's handbook lists it against a `pacs.009` usage. The second message goes to the reimbursement agent, not straight to the receiving bank, so the receiving bank has to link the money credited to its account with the payment. One bank software manual does this by comparing reference, amount, currency and date with a cover message or credit advice the bank receives. It describes the older MT messages and is not an ISO 20022 rule.

## See it step by step

[Walk through this flow, one step at a time](../../flows/pacs.008-agent-chain/).

## Check your understanding

- Which reference stays the same from Ana's bank to Ben's bank?
- Does `COVE` mean the sending bank, the receiving bank or a separate payment settles?
- Why can one payment need more than one pacs.008?
