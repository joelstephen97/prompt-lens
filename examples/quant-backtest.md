# backtest my moving average strategy

Domain: Quant trading

## Asked

| Question | Answer in bold |
|---|---|
| Quant trading: how far should this go? To change the area, type its name. | Quick: small, with the usual mistakes avoided<br>**Solid: cover what an expert would insist on**<br>As typed |
| What do you trade with this strategy? | **Stocks and ETFs (recommended)**<br>Crypto<br>Futures<br>Currencies |
| When the average signals a fall, what should the strategy do? | **Sell and hold cash (recommended)**<br>Bet on the fall (short) |

## Sent instead

**Original request:** backtest my moving average strategy

**Get these right**
- Compute the signal on a bar's close and fill no earlier than the next bar's open; never earn the return of the bar that produced the signal.
- Use the user's own moving average rules: type, lengths, entry and exit. Look for their code first; if none is available, ask rather than invent a crossover.
- Charge fees, half-spread and slippage on every position change, starting near 0.05–0.1% per side for liquid stocks, and also show results at double that.
- Use split- and dividend-adjusted prices, and start trading only after the longest average has enough history, without backfilling gaps.
- Compare against buy-and-hold over the identical dates and costs, reporting return, maximum drawdown and trade count, with a trade list checkable by hand.
- Run the stated lengths as given without tuning them; if variants are compared, keep the last 30% of dates untouched and report how many were tried.

**Decided by me**
- Market: Stocks and ETFs. Use exchange hours, split and dividend adjustments, and stock trading costs.
- Direction: Sell and hold cash. Hold a long position or cash. Never sell short.

**Assumed, correct if wrong**
- The user already has specific moving average rules, in code or in their head, that the backtest must reproduce.
- Daily bars are intended unless the user's rules or data say otherwise.

The decisions above are settled, so don't ask about them again. Build the smallest thing that does this well. Handle the points above inside it, and add nothing else: no extra features, options, files or tests. If something exists already, fit into it and leave the rest as it was. Tell me in a line or two what you left out.
