# Project decisions

- The "Who Owes Me" ledger (`public.debts`) is merchant-entered only: unpaid orders are NOT auto-imported into it. Keeping it manual avoids double-counting money the orders page already tracks as pending payment.
- Public checkout recovery and review submissions must pass through validated Edge Functions; browser clients may only read merchant-owned recovery records and approved public reviews.
