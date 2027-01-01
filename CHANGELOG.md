# Changes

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
