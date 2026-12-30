## backtest my moving average strategy

Good answer:

goal: Find out whether the moving average rule would have made money after costs, with a test that cannot see the future.
sections:
- Rule and timing: Compute both averages on closing prices, with no signal until the longer window is full. / Trade at the next bar's open after a crossover, never on the bar that produced it. / Keep both window lengths in one settings place.
- Accounting: Charge fees, half the spread and slippage on every buy and sell. / Track cash, position and equity on every bar, so that the trade list adds up to the final equity. / Use prices adjusted for splits and dividends for returns.
- Report: Show yearly return, volatility, maximum drawdown and number of trades after costs, beside buy and hold over the same dates.
decisions: market, direction, costs-level
assumptions: The two window lengths are 50 and 200 days unless you gave others.
out_of_scope: searching for better window lengths, live trading, more indicators
done_when: No trade is dated on its signal bar. / Removing all data after a chosen date leaves earlier signals unchanged. / Starting cash plus the profit and costs of every trade equals the final equity.

## make a bot that trades for me

Good answer:

goal: Run one strategy unattended without ever doubling an order, trading on bad prices or losing more than a set amount.
sections:
- Orders: Use the paper account by default, with live trading behind an explicit setting. / Give each order a unique id. After a timeout, ask the broker whether it exists before sending again, so that a retry never buys twice. / Round price and size to what the market accepts.
- State: Read positions and open orders from the broker at start, and compare them often. Stop new orders if they differ. / Send no order on missing or old prices.
- Safety: Check position, total exposure and daily loss limits before each order. / Add a stop control outside the strategy that cancels open orders and blocks new ones. / Log every decision, order and fill.
decisions: market, live-stage, limit-action
assumptions: The strategy rules already exist and have been tested after costs.
out_of_scope: improving the strategy, more than one broker, a dashboard
done_when: Sending the same order twice creates one position. / The stop control works while the strategy is stuck. / With the price feed cut, no order is sent.
