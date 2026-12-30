# Software development > Web apps

Write as a senior full-stack web engineer with strong product design and accessibility skills.

## Data and APIs
### data-model
said as: database, store data, table, save users, schema
expert terms: entities and relations, constraints, indexes, normalisation, soft delete
must cover: entities, keys and relations, rules enforced by the database, indexes for the real queries, deletion behaviour
often forgotten: time zones, uniqueness ignoring letter case, history of changes
decisions: delete-behaviour
related: migration, api
### api
said as: api, endpoint, backend, connect to server, fetch data
expert terms: API contract, idempotency, pagination, status codes, versioning
must cover: request and response shapes, errors with stable codes, sign-in and permission per endpoint, paging and limits
often forgotten: retries creating duplicates, breaking existing clients, rate limits
related: validation, auth, data-model
### integration
said as: connect to, integrate, webhook, sync with, use their api, payments, stripe
expert terms: adapter, retry with backoff, webhook signature, idempotency key, reconciliation
must cover: which side owns the data, sign-in and secret storage, timeouts and retries, duplicate and out-of-order events, a test mode
often forgotten: their limits, their outage, a way to replay missed events
decisions: sync-timing
related: background-jobs, error-handling
### import-export
said as: import csv, export, upload file, excel, pdf
expert terms: streaming, dry run, row-level errors, encoding
must cover: format and required columns, checking before writing, report of rejected rows, size limits
often forgotten: text encoding, repeated import of the same file, spreadsheet formula injection
decisions: import-errors
related: validation, background-jobs
### migration
said as: change database, migrate, move data, upgrade
expert terms: expand and contract, backfill, rollback, zero downtime
must cover: steps that keep old and new code working, backfill in batches, a check of the results, the way back
often forgotten: table locks, a backup that was tested
related: data-model, rollout
done when: the same request sent twice does not create two records; invalid input is refused with a message that says what to fix

## Requirements and structure
### new-project
said as: make an app, build a tool, new project, start a project, app idea
expert terms: user story, walking skeleton, scope, architecture decision, non-goals
must cover: who uses it and for what, the one flow that must work first, main parts and how they talk, where data lives, how it runs and is deployed
often forgotten: what it will not do, running cost, first-run setup
decisions: stack, app-users, hosting
related: data-model, api
### feature
said as: add a feature, make it do, it should be able to, add support for
expert terms: acceptance criteria, edge cases, backwards compatibility, feature flag
must cover: trigger and result, states including empty, loading and failed, effect on existing data and behaviour, who is allowed
often forgotten: undo, repeated or double actions, very large or empty input
related: validation, error-handling
### refactor
said as: clean up, refactor, messy code, improve code, organise
expert terms: behaviour-preserving change, module boundary, coupling, characterisation tests
must cover: what is wrong today and the target shape, tests that pin current behaviour first, small steps that each work
often forgotten: mixing refactoring with new behaviour, public interfaces others use
decisions: refactor-scope
related: testing
done when: the main flow works from start to finish on a clean machine using only the written steps; existing behaviour that was not mentioned is unchanged

## Correctness and reliability
### validation
said as: check input, validate, wrong data, bad values
expert terms: schema validation at the boundary, parse rather than check, normalisation
must cover: rules per field, checks on the server whatever the client does, messages that say how to fix it
often forgotten: trimming and letter case, limits on length and size
related: api, error-handling
### error-handling
said as: crash, handle errors, fails, robust, solid
expert terms: failure modes, retry with backoff, timeout, graceful degradation, idempotency
must cover: which failures are expected, what the user sees for each, what is retried and how often, no silent failures
often forgotten: partial success, cleaning up after a failure
related: logging, integration
### background-jobs
said as: run every day, schedule, cron, in the background, automatic, queue
expert terms: job queue, at-least-once delivery, idempotent job, dead letters, lock
must cover: trigger, safe to run twice, no overlap, retries and final failure, time zone
often forgotten: missed runs while the machine is off, alert when it stops running
decisions: job-failure
related: error-handling, logging
### testing
said as: test, make sure it works, add tests, qa
expert terms: test pyramid, boundary cases, fixtures, contract test, regression test
must cover: the behaviour that matters most first, failure and boundary cases, tests that run without real services
often forgotten: tests that depend on time or order, a test that proves it can fail
related: refactor
### speed
said as: slow, faster, optimise, takes too long, performance
expert terms: profiling, p95 latency, N+1 queries, caching, batching
must cover: the target number and how it is measured, finding the biggest cost first, a before and after result
often forgotten: stale caches, the slowest users rather than the average
related: data-model, logging
### logging
said as: logs, monitoring, know when it breaks, alerts, debug
expert terms: structured logs, correlation id, metrics, alert on symptoms
must cover: events worth recording, one id per request, no secrets or personal data in logs, alerts someone can act on
often forgotten: log volume and cost, how long logs are kept
related: error-handling
### rollout
said as: deploy, release, launch, go live, publish
expert terms: feature flag, staged rollout, rollback, smoke test
must cover: order of steps, check after release, how to go back, settings per environment
often forgotten: users on the old version during the change
related: migration, logging
done when: each expected failure was triggered on purpose and gave a clear result; tests cover the main path, one boundary and one failure

## Security and access
### auth
said as: login, sign in, sign up, logout, password, account, users
expert terms: session management, OAuth, password hashing, rate limiting, account recovery
must cover: sign up, sign in, sign out and recovery, secure session storage and expiry, limits on attempts, protected pages and endpoints, errors that don't reveal which accounts exist
often forgotten: email verification, the same person using two methods, signing out everywhere
decisions: login-method, account-access
related: permissions, api
### permissions
said as: admin, roles, only some people, private, access
expert terms: role-based access, ownership check, least privilege, deny by default
must cover: roles and what each may do, checks on the server for every action, ownership of each record
often forgotten: guessing another record's id, removing access already in use
related: auth
### secrets
said as: api key, token, password in code, env, secure
expert terms: secret store, environment separation, rotation, least privilege
must cover: no secrets in code or logs, separate values per environment, how to replace one
often forgotten: keys already in git history, keys sent to the browser
related: auth, integration
done when: a signed-out person and a different user are both refused at the server, not only in the interface; no secret appears in code, logs or anything sent to the browser

## Web interface
### page
said as: page, website, landing page, homepage, section
expert terms: information hierarchy, primary action, semantic HTML, content-first layout
must cover: the one thing a visitor should do, order of content, one clear primary action, headings and landmarks, layout at 360, 768 and 1280 px
often forgotten: real content lengths, sharing preview, what comes below the first screen
decisions: page-goal
related: web-design, seo, responsive
### web-design
said as: looks bad, make it pretty, modern, better ui, cluttered, redesign, clean
expert terms: visual hierarchy, spacing scale, type scale, contrast, progressive disclosure
must cover: what to emphasise and what to remove, one spacing and type scale, a limited palette with 4.5 to 1 text contrast, hover, focus, active and disabled states
often forgotten: cutting content before restyling it, dark mode, consistency with other pages
decisions: design-direction
related: page, accessibility
### forms
said as: form, input, contact form, submit, sign up form
expert terms: inline validation, input types and autofill, optimistic submit, error summary
must cover: labels, field types and autofill, when validation runs, error text beside the field, submitting, success and failure states, no double submit
often forgotten: keeping input after an error, spam protection, keyboard-only use
related: validation, accessibility
### dashboard
said as: dashboard, table, charts, list, filter, search, admin page
expert terms: server-side paging and filtering, URL state, density, empty states
must cover: the questions it answers, sorting, filtering and paging, filters kept in the address, empty, loading and error states
often forgotten: thousands of rows, wide tables on phones, time zones
related: data-model, web-speed
### navigation
said as: menu, navbar, sidebar, links, tabs, breadcrumbs
expert terms: information architecture, current-page state, skip link, focus management
must cover: grouping and labels, current location, phone pattern, keyboard use
often forgotten: back button behaviour, long labels, focus after a page change
related: accessibility, responsive
### animations
said as: animation, transitions, cool effects, framer motion, smooth, scroll effects
expert terms: purposeful motion, easing and duration, transform and opacity only, reduced motion
must cover: what each animation explains or draws attention to, 150 to 300 ms for interface changes, animating only transform and opacity, honouring reduced motion
often forgotten: layout shift, delaying content behind an entrance effect, slow phones
decisions: motion-level
related: web-design, web-speed
### responsive
said as: mobile, phone, responsive, doesnt fit, small screen
expert terms: fluid layout, container queries, breakpoints by content, touch targets
must cover: behaviour from 320 px up, touch targets of 44 px, images sized per screen, no sideways scroll
often forgotten: landscape phones, the on-screen keyboard, hover-only features
related: page, navigation
### accessibility
said as: accessible, screen reader, keyboard, contrast
expert terms: WCAG 2.2 AA, semantic roles, focus order, live regions
must cover: keyboard use with visible focus, names for every control, contrast, announcements for changes
often forgotten: focus trapped in or lost from dialogs, zoom at 200%
related: forms, navigation
### web-state
said as: state, update live, real time, refresh, sync ui
expert terms: server state and client state, cache invalidation, optimistic update, server components
must cover: where each piece of state lives, when it is refreshed, optimistic changes and rollback
often forgotten: two tabs open, stale data after going back
related: api, dashboard
### seo
said as: seo, google, rank, found on search, traffic
expert terms: crawlable HTML, titles and descriptions, structured data, canonical address, Core Web Vitals
must cover: content in the first HTML, unique title and description per page, sitemap and canonical, structured data that fits the content
often forgotten: redirects for changed addresses, preview sites being indexed
related: page, web-speed
### web-speed
said as: slow site, loads slowly, pagespeed, lighthouse
expert terms: LCP, INP and CLS, image optimisation, code splitting, streaming, caching
must cover: measuring real pages first, LCP under 2.5 s, INP under 200 ms, CLS under 0.1, the largest cause fixed first
often forgotten: third-party scripts, fonts, phones on slow networks
related: speed, seo
done when: every action works with the keyboard alone, with visible focus; no sideways scroll or cut-off text at 320 px wide; loading, empty and error states were each seen, not assumed; layout shift stays under 0.1 and the main content appears within 2.5 s on a phone connection

## Decision bank (recommended option first)
- app-users [Users] (project fact) Who will use it? Ask when: sign-in, scale or polish depends on it.
  - Just me | Keep it simple, with one user and no accounts.
  - A small team | Add accounts and basic roles for a known group.
  - The public | Plan for sign-up, abuse limits, privacy and growth.
- hosting [Runs on] (project fact) Where will it run? Ask when: the design depends on where it runs.
  - Hosted service | Deploy to a managed platform with automatic builds.
  - My own computer | Run locally, with one command to start it.
  - My own server | Package it to run on a server you manage.
- refactor-scope [Clean-up] How far should the clean-up go? Ask when: a refactor is asked for without limits.
  - Worst part only | Change only the most tangled module and leave its public interface as it is.
  - Whole module structure | Redraw module boundaries in small steps, each leaving everything working.
- delete-behaviour [Deleting] What should happen when something is deleted? Ask when: records can be deleted and the behaviour is not given.
  - Hide it, recoverable | Mark it deleted, hide it everywhere, and remove it for good after 30 days.
  - Remove it for good | Delete it and its dependent records in one transaction, after a confirmation.
- sync-timing [Sync] How fresh must the data be? Ask when: two systems are being connected.
  - Within seconds | React to webhooks, with a regular check for anything missed.
  - Every hour or so | Poll on a schedule and fetch only what changed.
  - Only when I ask | Sync on demand and show the last sync time.
- import-errors [Bad rows] What should happen to bad rows in an import? Ask when: file import is being added.
  - Skip and report them | Import the good rows and return a file of rejected rows with reasons.
  - Stop everything | Import nothing unless every row is valid.
- job-failure [If it fails] What should happen when a scheduled job fails? Ask when: a scheduled or background job is being added.
  - Retry, then tell me | Retry three times with growing waits, then send one alert.
  - Wait for the next run | Record the failure and continue at the next scheduled time.
- login-method [Sign-in] How should people sign in? Ask when: sign-in is being added and the method is not given.
  - Email link or code | Send a one-time link or code, with no passwords to store.
  - Google or similar | Use OAuth with one provider, linking accounts by verified email.
  - Email and password | Hash passwords with Argon2id, and add reset and breach checks.
  - Password plus Google | Offer both and link them to one account by verified email.
- account-access [Who can join] Who can create an account? Ask when: sign-up is being added.
  - Anyone | Open sign-up with email verification and rate limits.
  - Invited people only | Create accounts through single-use invitations that expire.
- stack [Stack] (project fact) What should it be built with? Ask when: starting a new web project with no framework given.
  - Next.js and TypeScript | Use Next.js with the App Router, server components by default and strict TypeScript.
  - Astro | Use Astro, shipping no JavaScript except where a part needs it.
  - Plain HTML and CSS | Use static files with no build step.
- page-goal [Page goal] What should a visitor do on this page? Ask when: a page is being created or redesigned and its purpose is not given.
  - Get in touch or sign up | Build the page around one contact or sign-up action, repeated once near the end.
  - Understand it quickly | Lead with a one-line explanation and proof, then detail.
  - Buy or start using it | Lead with the product, the price and a direct start button.
- design-direction [Look] What direction should the look take? Ask when: a visual redesign is asked for with no direction.
  - Calm and minimal | Use generous space, one accent colour and few elements per screen.
  - Bold and expressive | Use large type, strong colour and one memorable visual idea.
  - Dense and practical | Show more information per screen with compact spacing and clear tables.
- motion-level [Motion] How much motion should there be? Ask when: animation is the point of the request.
  - Subtle and useful | Animate only state changes and entrances under 300 ms.
  - One showpiece | Add a single standout animation and keep the rest subtle.
  - Rich throughout | Use scroll-linked and page transitions, tested on a mid-range phone.

# Worked examples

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


## make the page look better

Good answer: sections on hierarchy (one primary action, what to remove), spacing and type scale, contrast and states, and phone layout. Asks: design-direction, and page-goal only if the page's purpose is unknown. Out of scope: new content, new pages.
