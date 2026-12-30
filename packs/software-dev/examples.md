## add login

Good answer:

goal: Let people sign in so their data is private to them and survives across devices.
sections:
- Accounts and sessions: Provide sign-up, sign-in and sign-out. / Keep the session in a secure, HTTP-only, same-site cookie with an expiry and renewal. / Replace the session id after sign-in.
- Protection: Check sign-in on the server for every private page and endpoint. / Limit attempts per account and per address. / Use the same error for unknown account and wrong details.
- Edge cases: Return people to the page they wanted after signing in. / Handle an expired session without losing typed input.
decisions: login-method, account-access
out_of_scope: roles and admin screens, two-factor sign-in
done_when: A signed-out request to a private endpoint is refused. / Signing out ends the session on the server. / Repeated wrong attempts are slowed down.
