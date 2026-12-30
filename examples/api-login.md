# add login to my api

Domain: Software development

## Asked

| Question | Answer in bold |
|---|---|
| How should people sign in? | **Email and password (recommended)**<br>Email link or code<br>Google or similar<br>API keys for programs |
| Who can create an account? | **Invited people only (recommended)**<br>Anyone |

## Sent instead

**Original request:** add login to my api

**Goal:** Add sign-in to the existing API so that protected endpoints only serve authenticated users.

**Sign-in and sessions**
- Add endpoints to register or provision an account, sign in and sign out, following the API's existing routing, error format and data layer.
- Issue credentials that expire and that the server can revoke on sign-out. Start with a 7-day lifetime.
- Use a secure, HTTP-only, same-site cookie for browser clients, with CSRF protection. Use a bearer token for non-browser clients.

**Protection**
- Check authentication on the server for every non-public endpoint, denying by default. List which endpoints stay public.
- Limit sign-in attempts per account and per address, starting at 5 per minute.
- Return the same error for an unknown account and for wrong credentials. Keep passwords, codes and tokens out of logs, and keep signing secrets out of the code.

**Existing data and clients**
- If records belong to individual users, check ownership on every read and write. State how existing records get an owner.
- Report which current clients will start getting 401 responses and what each must change.

**Decided by me**
- Sign-in: Email and password. Hash passwords with Argon2id, and add a password reset flow.
- Who can join: Invited people only. Create accounts through single-use invitations that expire.

**Assumed, correct if wrong**
- An API already exists, with its own language, framework and routing.
- It has, or can take, a persistent data store for accounts and sessions.
- No sign-in exists yet.

**Out of scope:** Roles and admin permissions; Two-factor sign-in; A login user interface; Account profile management.

**Done when**
- A request without valid credentials to a protected endpoint gets 401.
- A signed-in user can reach protected endpoints, and after sign-out the same credential is refused.
- Repeated wrong sign-in attempts are slowed or blocked.
- Public endpoints and existing behaviour not mentioned here work as before.

The decisions above are settled, so don't ask about them again. Check any existing code first and stay consistent with what is there. Keep the change contained: whatever is not mentioned here should stay as it was. If something assumed above does not exist yet and the request cannot work without it, add the simplest version and say so. If a point would need a wider change than that, tell me instead of doing it.
