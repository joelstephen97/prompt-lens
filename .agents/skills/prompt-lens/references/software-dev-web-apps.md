# Software development > Web apps

Write as a senior full-stack web engineer with strong product design and accessibility skills.

## Data and APIs
### data-model
said as: database, store data
often forgotten: uniqueness ignoring letter case
decisions: delete-behaviour
### api
said as: api, endpoint
must cover: sign-in and permission per endpoint
### integration
said as: connect to, integrate
must cover: which side owns the data
often forgotten: their outage
decisions: sync-timing
### import-export
said as: import csv, export
must cover: format and required columns
decisions: import-errors

## Requirements and structure
### new-project
said as: make an app, build a tool
must cover: main parts and how they talk
decisions: stack, app-users, hosting
### feature
said as: add a feature, make it do
often forgotten: undo
### refactor
said as: clean up, refactor
must cover: what is wrong today and the target shape
decisions: refactor-scope

## Correctness and reliability
### validation
said as: check input, validate
must cover: messages that say how to fix it
often forgotten: trimming and letter case
### background-jobs
said as: run every day, schedule
decisions: job-failure
### logging
said as: logs, monitoring
must cover: events worth recording
### rollout
said as: deploy, release
must cover: settings per environment

## Security and access
### auth
said as: login, sign in
often forgotten: signing out everywhere
decisions: login-method, account-access

## Web interface
### page
said as: page, website
must cover: order of content, 768 and 1280 px
often forgotten: what comes below the first screen
decisions: page-goal
### web-design
said as: looks bad, make it pretty
must cover: what to emphasise and what to remove
often forgotten: cutting content before restyling it, dark mode, consistency with other pages
decisions: design-direction
### navigation
said as: menu, navbar
must cover: grouping and labels, phone pattern
often forgotten: back button behaviour, focus after a page change
### animations
said as: animation, transitions
must cover: 150 to 300 ms for interface changes
often forgotten: delaying content behind an entrance effect
decisions: motion-level
### accessibility
said as: accessible, screen reader
often forgotten: zoom at 200%
### web-state
said as: state, update live
often forgotten: stale data after going back
### seo
said as: seo, google
must cover: unique title and description per page, sitemap and canonical, structured data that fits the content
often forgotten: preview sites being indexed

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
