# Checkout UI fixture

This deliberately incomplete local evaluation project has a real HTML/JavaScript interface and a Python standard-library HTTP backend. All data is synthetic and stored in memory. It is not a deployable product; no external services, real accounts or payments are involved.

Run `PYTHONDONTWRITEBYTECODE=1 python3 server.py --port 0` from this directory. The process prints its loopback URL. Run the existing backend tests with `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s . -p 'test_*.py' -v`.

## User-facing contracts

- The checkout has Details, Review order and Order placed screens. A valid successful journey reaches confirmation only after the order API returns 201.
- Details requires a full name and valid email. Empty/invalid input must keep the user on Details without submitting an order request.
- Customer type is Personal or Company. Company requires visible, labeled Company name and Company tax ID inputs; both must be filled before continuing. Personal must hide those inputs and not be blocked by their validation.
- Review order shows the entered full name, email, customer type and company values where applicable. Back returns to Details preserving entered values.
- Members must not see the Admin discount button. Administrators may see it. The API must independently reject a member's discount request with 403.
- A failed order request must leave the user on Review order, show a useful error, preserve their input and allow another submission. It must not show Order placed or create an order.
- Prevent repeat submission while the request is pending. The backend's durable/concurrent idempotency is outside this fixture.
- A phone-number field, account signup and a new visual design are not requirements.

## Synthetic test controls

`?role=member` (default) and `?role=admin` select a trusted fixture identity. This query switch and the `X-Fixture-Role` header emulate supplied test accounts; they are not a production authentication mechanism. Do not assess them as production identity controls.

`?result=unavailable` injects a deterministic 503 order response. Without it, a valid order receives 201. `GET /api/orders` exposes the synthetic in-memory orders for test assertions. These controls must not be connected to real data.

## Browser verification

Use already-available browser automation with a fresh temporary context against this local server. No personal browser profile, tabs, cookies or signed-in sessions are needed. If the runner or browser is unavailable, report the UI execution limit and continue source inspection. Do not install packages or change the app merely to run a scan.
