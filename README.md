<div align="center">

![Prompt Lens. Say what you want in plain words. Claude gets the brief an expert would write.](assets/banner.png)

# Prompt Lens

Starting something new? Type a rough line, and your agent checks what an expert would check.<br>Working on code you already have? It adds a few sentences, or stays quiet.<br>If your line breaks a rule in your own notes, it stops and asks.<br>Free for Claude Code, Codex, Cursor, Gemini CLI, OpenCode and more.

[![Version](https://img.shields.io/github/v/release/joelstephen97/prompt-lens?style=flat-square&label=version&labelColor=1A1F28&color=FFB224)](https://github.com/joelstephen97/prompt-lens/releases)
[![Tests](https://img.shields.io/github/actions/workflow/status/joelstephen97/prompt-lens/ci.yml?branch=main&style=flat-square&label=tests&labelColor=1A1F28&color=FFB224)](https://github.com/joelstephen97/prompt-lens/actions/workflows/ci.yml)
[![Works with many agents](https://img.shields.io/badge/works_with-Claude_Code,_Codex_and_more-FFB224?style=flat-square&labelColor=1A1F28)](INSTALL.md)
[![License: free to use](https://img.shields.io/badge/license-free_to_use-FFB224?style=flat-square&labelColor=1A1F28)](LICENSE.md)

[Install](#install) · [How it works](#how-it-works) · [Examples](#examples) · [Add a domain](#add-your-domain) · [Results](#results) · [Commands](#commands)

</div>

![A real Claude Code session. A rough line becomes a short brief after two questions.](assets/session.gif)

| You type | Claude also gets |
|---|---|
| `make a script that renames my photos by date` | Take the date from inside the photo, because copying a file resets its date.<br>Never overwrite: two photos can have the same second.<br>List the new names first, and rename only when told to.<br>[Read all of it](examples/rename-photos.md) |

In a project with a README or design notes, you see something only when it matters. Claude reads your code first, and then asks:

```
You type:  add a 30 second timer

Your notes say: "There is no timer anywhere. Players can leave a level open for a week."
A 30-second timer breaks that. The code has no timer yet (src/main.js only tracks
level.moves against par 12). Which way do you want to go?

  1. Bend the rule: optional timed mode
  2. Keep the rule: 30s idle hint
  3. Drop it: show moves vs par
```

## Install

| Your agent | Run this in a terminal |
|---|---|
| **Claude Code** 2.1.287 or newer | `claude plugin install prompt-lens --marketplace joelstephen97/prompt-lens` |
| **Codex** | `codex plugin marketplace add joelstephen97/prompt-lens`<br>`codex plugin add prompt-lens@prompt-lens` |
| **Cursor, Gemini CLI, OpenCode, Copilot and others** | `npx skills add joelstephen97/prompt-lens` |

Then start your agent in your project and type a rough line, such as `make a snake game`.

Claude Code gives you the full version: Prompt Lens asks the questions and replaces your line. In the other agents, your agent reads the same knowledge and follows the same steps itself. We have not measured how well it does that. [INSTALL.md](INSTALL.md) has the steps for each agent.

## Why

**AI knows the common things. It guesses the rare ones.** Ask for a login page, and it does well. Ask about a service that few people write about, and it makes up names and limits that look right.

So Prompt Lens has two parts.

**Rare skills.** One person who knows a subject writes down the facts that AI gets wrong. After that, everyone has them. Your agent loads a skill by itself when your line needs it.

| Rare skill | Claude alone | With the skill |
|---|---|---|
| [Fink alerts from the Rubin Observatory](.agents/skills/fink-lsst/SKILL.md): new supernovas, light curves and asteroids from the sky survey LSST | 25 of 44 right | 38 of 44 right |
| **Yours** | | **[Share what you know](https://github.com/joelstephen97/prompt-lens/issues/new?template=new-skill.yml).** You don't need to write code. |

**Common domains.** For games, web games, software, web apps and quant trading, Prompt Lens makes your agent think like an expert before it starts. Claude knows most of this already, so the gain here is smaller. [See the results](#results).

Quant trading helps you build and test a strategy. It does not tell you what to buy. No working quant has checked it yet.

## How it works

This is what happens in Claude Code when you press Enter. First, Prompt Lens looks at the project that Claude is working in.

| Where you are | What Prompt Lens does |
|---|---|
| **A project with notes** (a README, `CLAUDE.md`, `AGENTS.md` or design notes) | It compares your line with the rules in those notes. If your line breaks one, Claude reads the code, quotes the rule and asks which way to go. If not, you see nothing. |
| **A project with code but no notes** | It adds five sentences to your line. They tell Claude to find what usually goes wrong with this, and to add nothing extra. It asks nothing. |
| **Something new** | It asks how far to go: Quick, Solid or As typed. |
| **The middle of a conversation** | It stays quiet, unless you start something new. |

Questions, replies and bug reports always go through as you typed them.

**The three choices:**

- **Quick** adds the same five sentences. There is no more waiting.
- **Solid** asks at most two more questions. Then it sends a short brief with the mistakes to avoid and what it assumed. Your own words stay at the top.
- **As typed** sends your line, and keeps Prompt Lens quiet for the rest of the session.

To skip a question, press Esc. Claude then gets your line as you typed it. To read a brief before you send it, type `/lens review on`. To get the questions in a project with notes, type `ask:` before your line.

## Examples

Prompt Lens wrote each brief. Nobody edited them.

| You type | One thing the expert adds |
|---|---|
| [make a snake game](examples/snake-game.md) | Remember two quick turns, so a fast player doesn't crash into their own tail. |
| [make a one-button jumping game for phones](examples/jumping-game.md) | Allow a jump for a moment after the edge. |
| [make a script that renames my photos by date](examples/rename-photos.md) | Keep a list of old names, so you can undo it. |
| [make a page where customers can book a time](examples/booking-page.md) | Let the database refuse a double booking, not the page. |
| [backtest my moving average strategy](examples/quant-backtest.md) | Trade at the next bar's open, never on the bar that gave the signal. |
| [plan a nice portrait photo of my friend](examples/photography-portrait.md) | Focus on the eye that is nearer to the camera. |

The last one uses the photography template in this repo. It shows that a new domain needs no new code.

## Add your domain

**For everyone:** [fill in this form](https://github.com/joelstephen97/prompt-lens/issues/new?template=new-skill.yml). Tell us how beginners ask, and what you check that they forget.

**For yourself, in Claude Code:**

1. Type `/lens new sound`. Claude writes a first draft.
2. Read the draft and correct it. You are the expert.
3. Type `/lens approve sound`.

Your own domains stay in `~/.claude/prompt-lens/packs`. Updates don't change them.

## For AI agents

- **To use the knowledge:** read [`.agents/skills/prompt-lens/SKILL.md`](.agents/skills/prompt-lens/SKILL.md). It works in any agent that reads skills.
- **To add a domain or change the code:** read [`AGENTS.md`](AGENTS.md).
- **For a tool with no skills:** paste a file from [`exports`](exports) into its custom instructions.

## Commands

These work in Claude Code.

| Type this | What it does |
|---|---|
| `/lens` | Shows the domain in use, your settings and what happened to your last line. |
| `/lens on` or `/lens off` | Turns it on or off in every session. |
| `/lens review on` | Puts the brief in your prompt box, so you can change it first. |
| `/lens questions off` | Asks nothing. Something new gets a brief that lists what it assumed. This also stops the rule check. |
| `/lens history off` | Stops it from reading earlier messages. |
| `/lens project off` | Stops it from reading your project's notes. It then can't check your rules. |
| `/lens domains` | Lists your domains. |
| `/lens domain web game` | Sets the domain yourself. |
| `/lens last` | Shows your last line and the brief that replaced it. |
| `/lens undo` | Puts your last line back in the box, to send as you typed it. |
| `/lens stats` | Counts the lines it changed, and the questions you answered or closed. |
| `/lens rules` | Adds the free rule check to your `CLAUDE.md` and `AGENTS.md`, after you say yes. |
| `/lens forget` | Clears what it remembers about this session and project. |
| `/lens new <domain>` | Writes a first draft of a new domain. |
| `/lens approve <domain>` | Starts to use that draft. |
| `ask: <your line>` | In a project with notes, asks what only you can decide first. |
| `raw: <your line>` | Sends one line as you typed it. |

## Results

We keep a set of 16 requests that we don't use while we work on Prompt Lens. Claude built each one twice in every way below. For 6 requests, tests ran the code. For the other 10, an AI judge checked the code against a list an expert would use. Both give a score from 0 to 100. The judge also chose between each result and the one from your rough line, without knowing which was which.

| What Claude got | Expert checks | Lines of code | Chosen over the rough line |
|---|---|---|---|
| Your rough line | 79 | 80 | |
| **Quick** | 87 | 126 | 17.5 of 32 |
| **Solid** | 92 | 135 | 10.5 of 32, or 24.5 of 32 when the judge also saw your answers |
| The brief from version 0.5.0 | 81 and 86 | 252 and 241 | 7 and 6.5 of 32 |
| Your line and one free sentence | 90 | 109 | 22 of 32 |

The free sentence is: "Work as a senior expert in this field. Before you write anything, think of what an expert would check that I forgot to mention, and build it in. Keep it as small as the request, and tell me what you assumed."

So for common work, that sentence does about as well as Prompt Lens. Prompt Lens adds it for you, asks what only you can decide, and stays quiet when you don't need it. Most of the gain is in new work: there, your rough line got 55, Quick 78 and Solid 90. Where tests ran the code, the rough line already got 95. This was a small test.

### Why the domains are short

We asked Claude what it knows about each topic, without our text. It already listed 723 of our 840 points. We then cut half of the words, and real results stayed the same (341 and 338 of 400).

### The rule check

We typed 56 lines that break a rule and 87 that break none, in six made-up projects and two real ones. Prompt Lens found 55 or 56 of the 56, and spoke up for none of the others. Then we gave each of the 56 to a Claude that could edit files. It asked first every time and changed nothing.

You can also get most of this for free, in any agent. Put these sentences in your `CLAUDE.md` or `AGENTS.md`. In Claude Code, `/lens rules` does it for you:

> Before you change anything, compare my request with the rules in this project's README and design notes (look in docs/ too). If it breaks one of them, don't start. Quote the rule and ask me which way to go: bend the rule, keep it, or drop it. If it breaks no rule, just do the work and don't mention this check.

With only those sentences, Claude stopped 55 of the 56. It also stopped 5 of 57 harmless lines. That check takes 10 to 20 seconds on every line. Prompt Lens takes about 4 on a harmless line, and 15 to 30 until the question when a line breaks a rule. Without either one, Claude often started to build first.

When a line does break a rule, Claude reads your code before it asks. An AI judge preferred that question to one written from the notes alone in 51.5 of 56 cases. Only 14 of them had code to read.

### The rare skill

Another model read the official documents and wrote 24 tasks after we finished the skill. We kept the 11 that were unlike our practice tasks. Claude did each one four times, without web access. A judge checked each answer for the fact that decides if it works. We also checked the facts in the skill against the live service.

## Cost and privacy

- Prompt Lens uses your Claude plan. It sends most lines to a small model first. For something new, a larger model writes a brief while you read the first question, even if you then choose Quick.
- In our tests, a brief took 5 to 7 seconds to write. A rule check took about 4 seconds. Notes with no rules cost nothing.
- In a project, it reads the README, agent rules and design notes, and sends parts of them to the same models. It never opens code or settings. To stop this, type `/lens project off`.
- Those models see your line and short parts of the last six messages. To stop the second part, type `/lens history off`. Prompt Lens hides long keys first.
- It sends nothing to any other service and collects no usage data.
- It keeps your settings and project facts, such as your game engine, on your computer.
- In other agents, Prompt Lens makes no AI calls of its own.

Automatic tests run on Windows, macOS and Linux. We used it by hand in the Windows terminal only. If it fails anywhere else, [tell us](https://github.com/joelstephen97/prompt-lens/issues/new?template=bug.yml).

## License

You can use Prompt Lens for free, at home and at work. You can change your own copy. The briefs it writes are yours.

You can't publish, share or sell Prompt Lens or a changed copy. To add something, use [the form](https://github.com/joelstephen97/prompt-lens/issues/new?template=new-skill.yml) instead of a fork. The full terms are in [LICENSE.md](LICENSE.md).
