# New-user free credit grant

## Outcome
Give each newly created account a one-time balance of 100 free credits without changing the existing daily allowance, Pro monthly credits, or purchased top-ups.

## Implementation
- Audit the current signup trigger, wallet buckets, balance display, spend order, ledger behavior, and access policies.
- Add a dedicated welcome-credit balance in the existing wallet and grant it only when the auth-user trigger first creates the wallet; preserve existing accounts and make the grant idempotent.
- Include the new bucket in balance totals, spend logic, account display, and credit reporting where applicable.
- Add a focused regression test proving new accounts receive exactly 100 welcome credits and existing credit pools remain unchanged; run the test suite and verify the preview.

## Technical details
- Use an additive Supabase migration for the wallet column and security-definer signup/spend function changes; do not grant clients direct wallet writes.
- Charge credits in the existing daily → monthly → welcome → top-up order so current daily and Pro balances retain priority while signup credits remain distinct and non-expiring.
- Record the one-time grant in the existing ledger if its current semantics support grant history.