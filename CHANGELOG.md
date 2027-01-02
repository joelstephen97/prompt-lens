# Changes

## 0.7.0

- **The first rare skill: Fink alerts from the Rubin Observatory.** Claude alone got 25 of 44 answers right, and 38 of 44 with the skill. Your agent loads it by itself.
- **Prompt Lens looks at the project Claude is working in.** Before, it looked only at the folder you started in, so it could miss your notes.
- **When your line breaks a rule, Claude reads the code and then asks.** The question now names what is in your project.
- **It stays out of running conversations.** It speaks up there only when you start something new, or when your line breaks a rule in your notes.
- **In a project with code but no notes, it asks nothing.** It adds five sentences that tell Claude to find what usually goes wrong. In our tests, this beat a full brief.
- **The first question is now Quick, Solid or As typed.** Before, it asked about the domain, and then up to four questions.
- **Briefs are shorter.** The results have about half as much code as with 0.5.0, and you wait less.
- **`/lens rules`** adds the free rule check to your `CLAUDE.md` and `AGENTS.md`, after you say yes.
- **The domains have half as many words.** Claude already knew most of them, and the results stayed the same.

## 0.5.0

- **In a project with notes, Prompt Lens now checks your line against your own rules.** If you wrote "no accounts" and then type `add a login`, it quotes the rule and asks which way to go. Everything else goes through as you typed it.
- **It no longer writes briefs in those projects.** We tested this, and the briefs made the results worse. Your agent can read the code, and Prompt Lens can't.
- **`ask: <your line>`** brings the questions back for one line.
- **`/lens project off`** stops it from reading your project's notes.
- It now writes a brief for lines such as `backtest my strategy` and `the menu feels slow, fix it` every time. Before, it sometimes missed them.

## 0.4.0

- **Quant trading is a new domain.** It covers market data, signals, backtests, risk and live trading. No working quant has checked it yet. If you are one, [tell us what is wrong](https://github.com/joelstephen97/prompt-lens/issues/new?template=bug.yml).
- **Prompt Lens works in Codex** as a plugin. Cursor, Gemini CLI, OpenCode, Copilot and many other agents can use it as a skill. See [INSTALL.md](INSTALL.md).
- **`/lens review on`** puts the brief in your prompt box, so you can change it before you send it.
- **`/lens questions off`** writes the brief without questions. It lists what it assumed.
- **`/lens history off`** stops it from reading earlier messages.
- **`/lens undo`** puts your own line back in the box.
- `/lens domains` lists the domains, and `/lens stats` counts your briefs. `/lens` now says what happened to your last line.
- It now writes a brief when you ask to test an idea on data, such as a trading rule.
- GitHub now tests every change on Windows, macOS and Linux before a release.

## 0.3.1

- Fixed type warnings in the plugin code.

## 0.3.0

- New icon, banner, demo and README.
