---
title: Nostro, vostro and loro accounts
summary: Banks hold accounts at other banks. One such account has two names, and which one you use depends on which bank is speaking.
module: settlement
order: 2
sources:
  - title: "European Central Bank: Tenth survey on correspondent banking in euro (February 2017)"
    url: https://www.ecb.europa.eu/pub/pdf/other/surveycorrespondentbankingineuro201702.en.pdf
    retrieved: "2026-12-26"
  - title: "BIS Committee on Payments and Market Infrastructures: Correspondent banking (July 2016)"
    url: https://www.bis.org/cpmi/publ/d147.htm
    retrieved: "2026-12-26"
  - title: "Nostro and vostro accounts (Wikipedia)"
    url: https://en.wikipedia.org/wiki/Nostro_and_vostro_accounts
    retrieved: "2026-12-27"
  - title: "ISO 20022 eRepository, edition 2026-09-04 (pacs.008.001.14: interbank settlement date, settlement method codes, cover and serial method)"
    url: https://www.iso20022.org/iso-20022-message-definitions
    retrieved: "2026-12-26"
lastReviewed:
  date: "2026-12-26"
  by: Claude (AI-drafted, AI review in T-136; human review pending, T-143)
---

## Where does one bank keep money at another bank?

In an account, just as you do. A bank can open an account at another bank, and the other bank keeps the records of it.

In our story TESTGB2LXXX, the bank of Example Debtor Ltd, has an account at TESTDEFFXXX, the bank of Example Creditor GmbH. TESTDEFFXXX keeps the books. TESTGB2LXXX is its customer.

A bank that holds accounts for other banks and makes payments for them is called a **correspondent bank**. TESTDEFFXXX plays that role for TESTGB2LXXX.

## One account, two names

Both banks talk about this account, but from opposite sides. So it has two names, taken from the Italian words for "ours" and "yours":

| Who is speaking | Name       | Meaning              |
| --------------- | ---------- | -------------------- |
| TESTGB2LXXX     | **Nostro** | Our account with you |
| TESTDEFFXXX     | **Vostro** | Your account with us |

There is only one account and one pot of money. TESTGB2LXXX owns the money and says nostro. TESTDEFFXXX keeps the books and says vostro.

To pick the right word, ask: whose money is it, and who is speaking? If the speaker's own money is at another bank, it is a nostro.

## What happens to it in a payment

Now let EUR 1000.00 move from Example Debtor Ltd to Example Creditor GmbH. The balances here are made up, and fees are left out. These are the books of TESTDEFFXXX:

| Account at TESTDEFFXXX | Before (EUR) | After (EUR) |
| ---------------------- | ------------ | ----------- |
| TESTGB2LXXX            | 20000.00     | 19000.00    |
| Example Creditor GmbH  | 200.00       | 1200.00     |
| Both together          | 20200.00     | 20200.00    |

Remember that a balance is what the bank owes the account holder. TESTDEFFXXX owed TESTGB2LXXX EUR 20000.00. Now it owes TESTGB2LXXX 1000.00 less, and owes Example Creditor GmbH 1000.00 more. The total has not changed.

The first line is the settlement between the two banks: TESTGB2LXXX has paid TESTDEFFXXX. The second line passes the money on to the customer.

The account needs enough money for this. The European Central Bank notes that the bank paying from such an account normally needs to have the funds in it, though the bank that keeps the account may agree to lend.

## The other bank's own record

TESTGB2LXXX also needs to know how much it has at TESTDEFFXXX, so it keeps a record of its own. The European Central Bank calls such a record a **mirror account**. It is kept for bookkeeping. The real account stays at TESTDEFFXXX.

These are the books of TESTGB2LXXX for the same payment, again with made-up balances:

| Record at TESTGB2LXXX        | Before (EUR) | After (EUR) |
| ---------------------------- | ------------ | ----------- |
| Example Debtor Ltd's account | 5000.00      | 4000.00     |
| Mirror of its nostro         | 20000.00     | 19000.00    |

Both go down. TESTGB2LXXX owes its customer 1000.00 less, and it has 1000.00 less at TESTDEFFXXX.

## The roles can swap

TESTDEFFXXX could have an account at TESTGB2LXXX as well, for example in pounds. That would be a second account, with the names the other way round: a nostro for TESTDEFFXXX and a vostro for TESTGB2LXXX.

## And loro?

You will also meet **loro**, "theirs". Take care, because it is used in two ways:

- **The same as vostro.** The European Central Bank uses "loro" for an account that a bank keeps for another bank. In that sense TESTGB2LXXX's account is a loro account for TESTDEFFXXX.
- **A third bank's account.** Wikipedia describes a loro as one bank's record of an account that a third party has at another bank. It adds that this is rarely used.

When you read "loro", check which of the two is meant. This course uses nostro and vostro.

## Check your understanding

- Bank A has an account at Bank B. What does each bank call it?
- TESTGB2LXXX pays through its nostro at TESTDEFFXXX. Which bank changes the real account?
- Why does the balance of TESTGB2LXXX go down in the books of TESTDEFFXXX, and not up?
