# Prompt Lens

![Prompt Lens: a rough line goes into a lens and comes out as a clear brief](assets/banner.png)

**Say what you want in plain words. Prompt Lens asks for it the way an expert would.**

It is a free plugin for Claude Code. You type a rough line and press Enter. Prompt Lens adds what an expert would say, then Claude starts work.

You type:

```
character should be able to run
```

Claude gets [a full brief](examples/game-running.md). Here are three lines from it:

```
- Start run speed at 1.7x walk speed, stored beside the existing movement values so it can be tuned.
- Keep collision solid at run speed: no passing through thin walls and no catching on ground seams.
- Run limit: Stamina bar. Running drains stamina, which refills after a short delay; running stops at zero and needs about 20% to start again.
```

![A real session: a rough line becomes a full brief](assets/demo.gif)

## The mission

**Make rare skills easy to reach.**

A beekeeper knows what to check before winter. A sound engineer knows why a voice sounds thin. Most of us never meet these people, so we don't know what to ask for.

In Prompt Lens, one expert writes down their skill in one folder. We call that folder a domain. After that, anyone can ask like that expert.

Prompt Lens has four domains today: games, web games, software and web apps. **[Add yours](https://github.com/joelstephen97/prompt-lens/issues/new?template=new-skill.yml).** You don't need to write code.

## Install

You need Claude Code 2.1.287 or newer.

1. Run this in a terminal:

   ```
   claude plugin install prompt-lens --marketplace joelstephen97/prompt-lens
   ```

2. Start Claude Code in your project.
3. Type a rough line, such as `add a dash` or `add login to my api`. Press Enter.

To see what Claude received, type `/lens last`.

## How it works

1. Prompt Lens reads your line. If it is a question, a reply or a bug report, your line goes through as you typed it.
2. It asks if it picked the right domain. If you say no, it stays quiet for the rest of the session.
3. It asks up to four questions. Pick an answer or type your own.
4. It sends the brief. Your own words stay at the top.

To skip the questions, press Esc. Claude then gets your line as you typed it.

## Real examples

Prompt Lens wrote each brief. Nobody edited them.

| You type | One thing the expert adds |
|---|---|
| [character should be able to run](examples/game-running.md) | Match the run cycle to ground speed, so the feet don't slide. |
| [make it work on phones](examples/web-game-phones.md) | Release held buttons when the player leaves the tab. |
| [add login to my api](examples/api-login.md) | Show the same error for a wrong password and an unknown account. |
| [add search to the customers page](examples/web-app-search.md) | Don't let an old, slow result replace a newer one. |
| [plan a nice portrait photo of my friend](examples/photography-portrait.md) | Focus on the eye that is nearer to the camera. |

The last one uses the photography template in this repo. It shows that a new domain needs no new code.

## Add your skill

**For everyone:** [fill in this form](https://github.com/joelstephen97/prompt-lens/issues/new?template=new-skill.yml). Tell us how beginners ask, and what you check that they forget.

**For yourself, in Claude Code:**

1. Type `/lens new beekeeping`. Claude writes a first draft.
2. Read the draft and correct it. You are the expert.
3. Type `/lens approve beekeeping`.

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

## Does it work?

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
