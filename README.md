<div align="center">

![Prompt Lens. Say what you want in plain words. Claude gets the brief an expert would write.](assets/banner.png)

# Prompt Lens

**Say what you want in plain words. Claude gets the brief an expert would write.**

[![Version](https://img.shields.io/github/v/release/joelstephen97/prompt-lens?style=flat-square&label=version&labelColor=1A1F28&color=FFB224)](https://github.com/joelstephen97/prompt-lens/releases)
[![Claude Code 2.1.287 or newer](https://img.shields.io/badge/Claude_Code-2.1.287+-FFB224?style=flat-square&labelColor=1A1F28)](#install)
[![Agent skill](https://img.shields.io/badge/agent_skill-ready-FFB224?style=flat-square&labelColor=1A1F28)](#for-ai-agents)
[![License: free to use](https://img.shields.io/badge/license-free_to_use-FFB224?style=flat-square&labelColor=1A1F28)](LICENSE.md)

[Install](#install) · [How it works](#how-it-works) · [Examples](#examples) · [Add a domain](#add-your-domain) · [Results](#results) · [Commands](#commands)

</div>

![A real Claude Code session. A rough line becomes a full brief after four questions.](assets/demo.gif)

Prompt Lens is a free plugin for Claude Code. Type a rough line and press Enter. It asks what only you can decide, then Claude starts from an expert's brief.

| You type | Claude gets |
|---|---|
| `character should be able to run` | Start run speed at 1.7x walk speed.<br>Match the run cycle to ground speed, so the feet don't slide.<br>Allow no passing through thin walls.<br>Drain stamina, then refill it after a short delay.<br>Leave walking as it was. Add no dash or slide.<br>[Read the full brief](examples/game-running.md) |

## Install

You need Claude Code 2.1.287 or newer.

1. Run this in a terminal:

   ```
   claude plugin install prompt-lens --marketplace joelstephen97/prompt-lens
   ```

2. Start Claude Code in your project.
3. Type a rough line, such as `add a dash` or `add login to my api`. Press Enter.

To see what Claude received, type `/lens last`.

## Why

**Expert knowledge is hard to reach.** A quant knows why a backtest lies. A sound engineer knows why a voice sounds thin. If you don't know what they check, you can't ask for it.

In Prompt Lens, one expert writes down what they know in one folder. We call that folder a domain. After that, anyone can ask like that expert.

| Domain | It covers |
|---|---|
| Game development | 12 areas, such as movement, combat, enemies and levels |
| Web game | All of the above, plus browsers, phones and touch |
| Software development | Data, security, reliability and product decisions |
| Web apps | All of the above, plus pages, forms and dashboards |
| **Yours** | **[Share what you know](https://github.com/joelstephen97/prompt-lens/issues/new?template=new-skill.yml).** You don't need to write code. |

## How it works

1. Prompt Lens reads your line. If it is a question, a reply or a bug report, your line goes through as you typed it.
2. It asks if it picked the right domain. If you say no, it stays quiet for the rest of the session.
3. It asks up to four questions. Pick an answer or type your own.
4. It sends the brief. Your own words stay at the top.

To skip the questions, press Esc. Claude then gets your line as you typed it.

## Examples

Prompt Lens wrote each brief. Nobody edited them.

| You type | One thing the expert adds |
|---|---|
| [character should be able to run](examples/game-running.md) | Match the run cycle to ground speed, so the feet don't slide. |
| [make it work on phones](examples/web-game-phones.md) | Release held buttons when the player leaves the tab. |
| [add login to my api](examples/api-login.md) | Show the same error for a wrong password and an unknown account. |
| [add search to the customers page](examples/web-app-search.md) | Don't let an old, slow result replace a newer one. |
| [plan a nice portrait photo of my friend](examples/photography-portrait.md) | Focus on the eye that is nearer to the camera. |

The last one uses the photography template in this repo. It shows that a new domain needs no new code.

## Add your domain

**For everyone:** [fill in this form](https://github.com/joelstephen97/prompt-lens/issues/new?template=new-skill.yml). Tell us how beginners ask, and what you check that they forget.

**For yourself, in Claude Code:**

1. Type `/lens new quant`. Claude writes a first draft.
2. Read the draft and correct it. You are the expert.
3. Type `/lens approve quant`.

Your own domains stay in `~/.claude/prompt-lens/packs`. Updates don't change them.

## For AI agents

- **To use the knowledge:** read [`.agents/skills/prompt-lens/SKILL.md`](.agents/skills/prompt-lens/SKILL.md). It works in any agent that reads skills. To install it, run `npx skills add joelstephen97/prompt-lens`.
- **To add a domain or change the code:** read [`AGENTS.md`](AGENTS.md).
- **For a tool with no skills:** paste a file from [`exports`](exports) into its custom instructions.

## Commands

| Type this | What it does |
|---|---|
| `/lens` | Shows the domain in use and what Prompt Lens remembers. |
| `/lens on` or `/lens off` | Turns it on or off in every session. |
| `/lens domain web game` | Sets the domain yourself. |
| `/lens last` | Shows your last line and the brief that replaced it. |
| `/lens forget` | Clears what it remembers about this session and project. |
| `/lens new <domain>` | Writes a first draft of a new domain. |
| `/lens approve <domain>` | Starts to use that draft. |
| `raw: <your line>` | Sends one line as you typed it. |

## Results

It helps most when you care how the result behaves. For a small, obvious request, your own line can be better.

We asked Claude to build ten small game features. It built each one twice: once from the rough line and once from the brief. An AI judge compared the code and did not know which was which.

| What the judge knew | Brief won | Rough line won |
|---|---|---|
| The rough line and your answers | 15 of 20 | 5 of 20 |
| The rough line only | 6 of 20 | 14 of 20 |

This was a small test. The judge read the code and did not play the games. We changed some wording after the test, and we have not tested the software domains this way.

## Cost and privacy

- Prompt Lens uses your Claude plan. It sends most lines to a small model first, to find the domain. A larger model writes the brief.
- A brief took about 8 seconds in our tests, plus your time to answer.
- Those models see your line and short parts of the last six messages. Prompt Lens hides long keys first. It sends nothing to any other service.
- It keeps project facts, such as your game engine, on your computer.

We tested it in the Windows terminal. If it fails on macOS, Linux, VS Code or the desktop app, [tell us](https://github.com/joelstephen97/prompt-lens/issues/new).

## License

You can use Prompt Lens for free, at home and at work. You can change your own copy. The briefs it writes are yours.

You can't publish, share or sell Prompt Lens or a changed copy. To add something, use [the form](https://github.com/joelstephen97/prompt-lens/issues/new?template=new-skill.yml) instead of a fork. The full terms are in [LICENSE.md](LICENSE.md).
