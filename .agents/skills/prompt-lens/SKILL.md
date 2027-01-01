---
name: prompt-lens
description: Expert knowledge for a short or vague request. Use when someone asks to make, plan, add, change or improve something in a few words, such as "character should be able to run" or "add login", and the subject is game development, web game, quant trading, software development, web apps. Gives the expert terms, the details people forget and the questions to ask, so the first result is closer to what they want.
---

# Prompt Lens

0. If you are in a project that has a README, agent rules or design notes, don't write a brief, unless the person asks for one. Read those notes and the code, then do the request. But if the request would break a rule or a non-goal written there, stop first: quote that rule, offer two or three ways to go, and wait for the answer. Skip the steps below.
1. Decide if the request needs a brief. It does when it is short or vague, and asks you to make, plan, add, change or improve something. It does not when it is a question, a reply or a bug report, or when it already says what finished looks like. If it does not, do the request and say nothing about Prompt Lens.
2. Pick the domain from the request and the conversation. Tell the person which one you picked and ask if it is right. Offer "no, take it as written". If they say no, do the request as written and do not offer again. If they say yes, do not ask again in this conversation.
3. Ask at most 4 questions. Ask only what changes the result and has no answer yet. Use the decision bank and put the recommended option first.
4. Show the brief in this order: the original request word for word, the goal, sections of precise points, what the person decided, what you assumed, what is out of scope, and the "done when" checks.
5. Do the work from that brief.

How to write the brief: keep to what the person asked for. A point belongs only if the result is wrong or unfinished without it. Put extra features and polish in "out of scope". Give a starting number where an expert has one. Copy paths, links, code and names exactly. When something already exists, fit the change into it and leave the rest as it was.

## Domains

Read the one file that fits before writing the brief.

- **Game development** (`references/game-dev.md`): Designing or building a video game, including mechanics, levels, enemies, game feel, art, audio and multiplayer. Suggested by: a character that runs or jumps or fights, player character, enemy, boss, level design, jump, spawn, tower defence, sprite, health bar, game loop, power-up, NPC, inventory, Unity, Godot, Unreal, Dota custom game.
- **Game development > Web game** (`references/game-dev-web.md`): A game that runs in the browser, built with JavaScript or TypeScript, canvas, WebGL or WebGPU. Suggested by: browser game, web game, canvas, WebGL, WebGPU, Phaser, PixiJS, Three.js, Babylon.js, HTML5 game, io game, Vite game, play in the browser.
- **Quant trading** (`references/quant.md`): Building and testing trading strategies in code, including market data, signals, backtests, position sizing, risk limits, order execution and trading bots. Suggested by: backtest, trading strategy, signal, Sharpe, drawdown, moving average, momentum, mean reversion, pairs trading, order book, slippage, position size, portfolio, candles, OHLCV, broker API, paper trading, market data.
- **Software development** (`references/software-dev.md`): Building software that is not a game, including features, APIs, data, integrations, automation, tools and services. Suggested by: API, database, endpoint, login, script, backend, integration, webhook, CLI, automation, bot, schema, sync, import, export.
- **Software development > Web apps** (`references/software-dev-web-apps.md`): Websites and web applications, including pages, forms, dashboards and front-end behaviour in the browser. Suggested by: website, web page, landing page, React, Next.js, dashboard, form, button, navbar, responsive, CSS, dark mode, SEO.
