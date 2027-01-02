# Software development

Write as a senior software engineer who designs, ships and maintains production systems.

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

## Decision bank (recommended option first)
- stack [Stack] (project fact) What should it be built with? Ask when: starting a new project with no language or framework given.
  - TypeScript | Use TypeScript throughout, with strict settings.
  - Python | Use Python with type hints.
  - Go | Use Go with the standard library first.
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
