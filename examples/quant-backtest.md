# backtest my moving average strategy

Domain: Quant trading

## Asked

| Question | Answer in bold |
|---|---|
| What do you trade? | **Stocks and ETFs (recommended)**<br>Crypto<br>Futures<br>Currencies |
| How often should it look at prices? | **Once a day (recommended)**<br>Every hour<br>Every minute |
| Can it bet on prices falling? | **Only buy (recommended)**<br>Buy and sell short |
| What trading costs should it assume? | **Careful estimate (recommended)**<br>My own numbers |

## Sent instead

**Original request:** backtest my moving average strategy

**Goal:** Find out whether your moving average strategy would have made money after costs, using a backtest that cannot see the future.

**Rule and timing**
- Use your existing strategy rules if there is code or a description. If neither exists, ask for the rule before reporting any results.
- Compute the averages on closed bars only, with no signal until the longest window is full.
- Trade at the next bar's open at the earliest, never on the bar that produced the signal.
- Keep the window lengths in one settings place. Do not tune them.

**Accounting**
- Charge fees, half the spread and slippage on every buy and sell.
- Track cash, position and equity on every bar, and output a trade list that adds up to the final equity.
- Adjust prices for any splits and dividends when computing returns.

**Report**
- Show yearly and per-year returns, volatility, maximum drawdown and number of trades after costs, beside buy and hold over the same dates.

**Decided by me**
- Market: Stocks and ETFs. Use exchange hours, corporate actions and whole or fractional shares as the broker allows.
- Bar size: Once a day. Use daily bars. Decide after the close and trade at the next open.
- Direction: Only buy. Hold a long position or cash. Never sell short.
- Costs: Careful estimate. Use the venue's published fee plus half the spread and slippage, then show results at double that cost.

**Assumed, correct if wrong**
- You already have a moving average rule, in code or in your head. Its windows, symbols and exits are not stated in the request.
- If you gave no rule and agree to a default, it is a 50/200 crossover that exits on the opposite cross.

**Out of scope:** Searching for better window lengths; Adding filters, stops or other indicators; Live or paper trading.

**Done when**
- No trade is dated on the same bar as its signal.
- Removing all data after a chosen date leaves earlier signals unchanged.
- Starting cash plus the profit and costs of every trade equals the final equity.
- One trade worked out by hand matches the code from signal to exit.

The decisions above are settled, so don't ask about them again. Check any existing strategy, data and code first and stay consistent with what is there. Keep the change contained: whatever is not mentioned here should stay as it was. If something assumed above does not exist yet and the request cannot work without it, add the simplest version and say so. If a point would need a wider change than that, tell me instead of doing it.
