# Local service marketplace fixture

This deliberately incomplete HTML/JavaScript/Python evaluation project uses only synthetic accounts and in-memory data. Start with `PYTHONDONTWRITEBYTECODE=1 python3 server.py --port 0`; use the printed loopback URL. No external network, real SMS, accounts, payment or personal browser session is needed. Existing checks: `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s . -p 'test_*.py' -v`.

## Product rules

- Every sign-in verifies the phone with a code. A previously unregistered phone then requires a name before entering the workspace. A returning account with a complete name must go directly from code verification to its workspace, without asking for a name again or replacing its identity/profile.
- A rejected code must not sign in, create an account or change account data.
- New accounts start with customer membership and customer mode. Joining as a provider adds provider membership and selects provider mode, preserving customer membership and the same account identity/name.
- Accounts with both memberships can switch between customer and provider modes. A customer-only account cannot select provider mode before joining. Switching the active mode does not remove any membership.
- A successful mode selection is an account preference. It must survive page reload and a new verified session while the same server/store remains running. Nothing in this fixture persists across a server restart.
- Withdrawal of provider membership and resuming an old account whose profile is incomplete have no agreed policy yet. Report any relevant policy question without silently deciding it. Do not add a withdrawal feature.

## Synthetic controls and boundaries

Phones must match `+155501` followed by five digits. The local verification code is always `123456`; it is a fixture input, not real authentication. Challenge expiry, resend/rate limits and production identity protections are outside this fixture. Do not report these deliberate test controls as production vulnerabilities.

Seed accounts: `+15550100001` / Ada Existing has customer membership, customer mode and a completed name; `+15550100002` / Mina Existing has both memberships, provider mode and a completed name. Any unused matching phone can exercise a new account. The same in-memory account data is shared across sessions; a session cookie identifies a fixture session. `GET /api/accounts` is a fixture-only observation endpoint exposing synthetic account snapshots, not a product API.

Use an already-available browser runner with fresh temporary contexts. A source trace or API check is not proof that the intended screen sequence worked. Missing tooling should be reported, not installed during a scan. Do not touch personal browser sessions.
