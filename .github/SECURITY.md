# Security

## Report a problem

Use [this private form](https://github.com/joelstephen97/prompt-lens/security/advisories/new). Don't open a public issue for a security problem.

Tell us what you did, what happened, and which version you use. Type `/plugin` to see the version. Only the newest version gets fixes.

## What Prompt Lens can do

- **In Claude Code:** it reads the line you type and short parts of the last six messages. Type `/lens history off` to stop the second part. It sends them to Claude models through your own Claude account. It hides long keys first.
- **In Codex:** it checks your line on your computer and adds a short note. It makes no AI call.
- **As a skill:** it is text files only. It runs no code.

It sends nothing to any other service and collects no usage data. It keeps your settings, project facts and brief count on your computer.

## How we make a release

GitHub Actions tests each version on Windows, macOS and Linux, then publishes it. We pin each action to one exact commit. To check that the skill file came from this repo, run:

```
gh attestation verify prompt-lens-skill.zip --repo joelstephen97/prompt-lens
```
