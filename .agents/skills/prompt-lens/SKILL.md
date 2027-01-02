---
name: prompt-lens
description: Expert knowledge for a short or vague request. Use when someone asks to make, plan, add, change or improve something in a few words, such as "character should be able to run" or "add login", and the subject is game development, web game, quant trading, software development, web apps. Gives what an expert would check, what people forget and the questions to ask, so the first result is closer to what they want.
---

# Prompt Lens

1. **In a project with a README, agent rules or design notes:** read them and the code, then do the request. Write no brief. But if the request would break a rule or a non-goal written there, stop before you change anything. Quote that rule, offer two or three ways to go (bend the rule, keep it, or drop it), and wait for the answer.
2. **Where code exists but no notes:** write no brief and ask nothing. First find what usually goes wrong with exactly this, and where it meets the code that is there. Handle that inside the thing they asked for, and add nothing else.
3. **For something new:** ask one question first, and only if the request is short or vague. "Quick" means small, with the usual mistakes avoided. "Solid" means you cover what an expert would insist on. "As typed" means you leave it alone, and do not offer again.
4. **For "solid":** ask at most 2 more questions, and only where two people who type this same line would want clearly different results. Use the decision bank, recommended option first. Then tell them in 3 to 6 short points what you will get right, and do the work.
5. Say nothing about Prompt Lens for a question, a reply, a bug report, a go-ahead, or a request that already says what finished looks like.

Each point is about the very thing they asked for. Leave out what any strong programmer does anyway, and never add a feature, page, setting or file that they did not ask for. Build the smallest thing that does it well. Copy paths, links, code and names exactly.

## Domains

Read the one file that fits before you start.

- **Game development** (`references/game-dev.md`): Designing or building a video game, including mechanics, levels, enemies, game feel, art, audio and multiplayer. Suggested by: a character that runs or jumps or fights, player character, enemy, boss, level design, jump, spawn, tower defence, sprite, health bar, game loop, power-up, NPC, inventory, Unity, Godot, Unreal, Dota custom game.
- **Game development > Web game** (`references/game-dev-web.md`): A game that runs in the browser, built with JavaScript or TypeScript, canvas, WebGL or WebGPU. Suggested by: browser game, web game, canvas, WebGL, WebGPU, Phaser, PixiJS, Three.js, Babylon.js, HTML5 game, io game, Vite game, play in the browser.
- **Quant trading** (`references/quant.md`): Building and testing trading strategies in code, including market data, signals, backtests, position sizing, risk limits, order execution and trading bots. Suggested by: backtest, trading strategy, signal, Sharpe, drawdown, moving average, momentum, mean reversion, pairs trading, order book, slippage, position size, portfolio, candles, OHLCV, broker API, paper trading, market data.
- **Software development** (`references/software-dev.md`): Building software that is not a game, including features, APIs, data, integrations, automation, tools and services. Suggested by: API, database, endpoint, login, script, backend, integration, webhook, CLI, automation, bot, schema, sync, import, export.
- **Software development > Web apps** (`references/software-dev-web-apps.md`): Websites and web applications, including pages, forms, dashboards and front-end behaviour in the browser. Suggested by: website, web page, landing page, React, Next.js, dashboard, form, button, navbar, responsive, CSS, dark mode, SEO.
