# Install Prompt Lens

Find your agent. Each part takes about a minute.

| Your agent | What happens when you press Enter |
|---|---|
| [Claude Code](#claude-code) | For something new, Prompt Lens asks how far to go, then adds what an expert would check. In a project with notes, it speaks up only when your line breaks a rule in them. |
| [Codex](#codex) | Prompt Lens adds a note to a rough line. In a new project, Codex then reads the expert knowledge and writes the brief itself. In a project with notes, it checks your line against them instead. |
| [Cursor, Gemini CLI, OpenCode, Copilot and others](#other-agents) | Your agent decides when to use the skill. You can also ask for it by name. |
| [Apps with no skills](#apps-with-no-skills) | You paste the knowledge in once. |

The Claude Code version does the most. The knowledge is the same in all of them.

## Claude Code

You need version 2.1.287 or newer.

```
claude plugin install prompt-lens --marketplace joelstephen97/prompt-lens
```

Start Claude Code in your project. Type `/lens` to see that it is on.

Use the plugin or the skill, not both. With both, one line can get two briefs.

- **Update:** `claude plugin update prompt-lens@prompt-lens`
- **Remove:** `claude plugin uninstall prompt-lens@prompt-lens`

## Codex

You need Node.js on your computer, because the note comes from a small script.

```
codex plugin marketplace add joelstephen97/prompt-lens
codex plugin add prompt-lens@prompt-lens
```

Codex does not run a new hook until you trust it:

1. Start `codex` and type `/hooks`.
2. Read the Prompt Lens hook, then trust it.
3. Start a new session.

If you don't trust the hook, you can still type `$prompt-lens:prompt-lens` before a line.

- **Remove:** `codex plugin remove prompt-lens@prompt-lens`

## Other agents

This works for Cursor, Gemini CLI, OpenCode, GitHub Copilot, Windsurf, Cline, Zed, Goose, Amp and more. Run it in your project folder:

```
npx skills add joelstephen97/prompt-lens
```

It asks which agents you use, and which skills you want. `prompt-lens` holds the common domains. Each rare skill, such as `fink-lsst`, is separate. Add `--global` to install it for every project.

- The installer is [a separate tool](https://github.com/vercel-labs/skills). It sends usage data to its makers. To stop that, set `DISABLE_TELEMETRY=1` first.
- **By hand:** copy the folder [`.agents/skills/prompt-lens`](.agents/skills/prompt-lens) into `.agents/skills` in your project.
- **Update:** `npx skills update prompt-lens`
- **Remove:** `npx skills remove prompt-lens`

To use it by name, type: `use prompt-lens: add a health bar`.

## Apps with no skills

Open a file in [`exports`](exports) and copy the text into the custom instructions of your app. There is one file for each domain.

If your app takes a skill as a file, download `prompt-lens-skill.zip` from [the newest release](https://github.com/joelstephen97/prompt-lens/releases/latest).

## What we test

Before each release, we install Prompt Lens in Claude Code and Codex on Windows, macOS and Linux. We also check that Gemini CLI and OpenCode find the skill. Every Monday, we do the same with the newest version of each one. We don't test the other agents. If one of them fails, [tell us](https://github.com/joelstephen97/prompt-lens/issues/new?template=bug.yml).
