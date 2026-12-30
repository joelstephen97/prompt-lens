# Quant trading

Write as a senior quantitative developer who has taken strategies from research to live trading and has seen good backtests fail.

## Backtesting
### backtest
said as: backtest my strategy, test my strategy, would this have made money, simulate, try it on old data
expert terms: event-driven or vectorised backtest, next-bar execution, mark to market, benchmark, exposure
must cover: a signal from one bar trades at the next bar at the earliest, costs on every trade, cash and position accounting that adds up, a buy and hold benchmark over the same dates, a trade list that can be checked by hand
often forgotten: cash earns interest and margin costs it, results that rest on a few trades
decisions: bar-size, costs-level, direction
related: look-ahead, costs, testing-honestly, metrics
### look-ahead
said as: backtest too good to be true, works in the test but not live, loses money for real, cheating
expert terms: look-ahead bias, point-in-time data, signal shift, publication lag, data leakage
must cover: use only what was known at the moment of each decision, date fundamentals by when they were published, no full-history mean or scaling
often forgotten: restated company figures, a test that cuts off future data and checks that past signals do not change
related: backtest, universe, prediction-model
### costs
said as: fees, commission, spread, slippage, trading costs
expert terms: half spread, slippage, market impact, borrow fee, funding rate, turnover
must cover: fees and half the spread on every side, slippage that grows with order size against volume, the cost at which the profit reaches zero
often forgotten: funding on perpetual futures, borrow fees on shorts, wider spreads at the open and in a crash
decisions: costs-level
related: backtest, fills
### testing-honestly
said as: optimise my strategy, best settings, tune parameters, find what works, improve the results
expert terms: out-of-sample test, walk-forward analysis, multiple testing, deflated Sharpe ratio, parameter plateau
must cover: a final period kept aside and used once, a count of every variant tried, walk-forward results, nearby settings must also work
often forgotten: looking at the final period and then changing the rules uses it up, the best of many random strategies also looks good
decisions: holdout
related: backtest, metrics, prediction-model
### metrics
said as: results, report, performance, sharpe, win rate, how good is it, chart the profit
expert terms: Sharpe ratio, maximum drawdown, time under water, turnover, profit factor, tail loss
must cover: return after costs with volatility and maximum drawdown together, number of trades, results per year, comparison with the benchmark, the annualising factor stated
often forgotten: 252 trading days a year for stocks and 365 for crypto, a high win rate can hide rare large losses, the Sharpe ratio of a short test is very uncertain
related: backtest, testing-honestly
done when: no trade happens on the same bar that produced its signal; ending equity equals starting cash plus the profit and costs of every trade; results are shown after costs, beside buy and hold, for the test period and the final period separately

## Market data
### price-data
said as: get stock data, download prices, historical data, candles, price feed, crypto prices
expert terms: OHLCV bars, adjusted close, corporate actions, bar timestamp convention, vendor revisions
must cover: source and its limits, bar size, exchange time zone with storage in UTC, whether a bar is stamped at its open or its close, splits and dividends, one stored raw copy that is never overwritten
often forgotten: adjusted prices for returns but the real traded price for order size and cost, half days and holidays, licence terms of the data
decisions: market, bar-size
related: data-quality, universe
### data-quality
said as: clean the data, missing data, wrong prices, gaps, bad ticks
expert terms: missing bars, stale prices, outlier filter, duplicate timestamps, point-in-time data
must cover: checks for gaps, duplicates and zero or negative prices, a report of what was changed, no filling of a gap with a later price
often forgotten: a repeated price can mean no trading, a filter must not remove real crashes
related: price-data, look-ahead
### universe
said as: which stocks, all of the s&p 500, pick coins, list of symbols, scan the market
expert terms: point-in-time universe, survivorship bias, delisted securities, liquidity filter
must cover: membership as it was on each date, companies and coins that have since disappeared, a liquidity floor measured only from past data
often forgotten: the return on the day a stock is delisted, symbols that were renamed or reused
decisions: universe-choice
related: price-data, look-ahead
done when: a report lists gaps, duplicates and changed values, and the raw data is still there; prices around one known split match a second source

## Live trading
### fills
said as: place the order, buy automatically, limit order, market order, not filled
expert terms: order type, partial fill, order state machine, time in force, queue position
must cover: order type and time in force, partial fills and rejections, what happens to an order that is not filled, price and size rounded to what the exchange accepts
often forgotten: a backtest that fills a limit order whenever the price touches it is too kind
decisions: order-type
related: costs, broker-connection
### broker-connection
said as: connect to my broker, trading bot, exchange api, binance, alpaca, interactive brokers, automate it
expert terms: client order id, idempotent order submission, reconciliation, rate limits, sandbox account
must cover: paper account by default with live trading behind an explicit setting, a unique id per order so that a retry never buys twice, positions read from the broker at start and compared often, keys outside the code with no permission to withdraw
often forgotten: after a timeout the order may still exist so ask the broker before sending again, reconnecting and missed updates
decisions: live-stage
related: fills, going-live
### going-live
said as: run it live, real money, leave it running, deploy my bot, turn it on
expert terms: kill switch, stale data check, paper trading, implementation shortfall, monitoring
must cover: a stop control outside the strategy that cancels orders and blocks new ones, no trading on old or missing prices, a log of every decision and order, an alert a person will see, a restart that does not repeat trades
often forgotten: compare live fills with what the backtest assumed, a person must turn it on again after a safety stop, clock and time zone errors
decisions: live-stage, limit-action
related: risk-limits, broker-connection
done when: sending the same order twice creates one position; the stop control cancels open orders and blocks new ones while the strategy is stuck; with old or missing prices, no order is sent

## Risk and position size
### sizing
said as: how much to buy, position size, bet size, all in, leverage, money management
expert terms: fixed fractional sizing, volatility targeting, fractional Kelly, average true range, contract multiplier
must cover: size from risk per trade or volatility and never from the hoped-for profit, a cap per position, rounding down to a lot size the market accepts, skip the trade when the size rounds to zero
often forgotten: full Kelly is too large when the edge is only an estimate, volatility measured only from past bars
decisions: sizing-method
related: risk-limits, entry-exit
### risk-limits
said as: do not lose everything, max loss, stop trading if, safety, protect my account
expert terms: gross and net exposure, drawdown limit, daily loss limit, concentration, correlation in a crash
must cover: limits on position, total exposure and daily loss, what the system does when each is hit, limits checked before the order is sent
often forgotten: positions that look different can fall together, open orders count towards the limit
decisions: limit-action
related: sizing, going-live
### portfolio
said as: mix of assets, rebalance, diversify, allocation, combine strategies
expert terms: risk parity, covariance shrinkage, rebalance band, turnover penalty, constraints
must cover: weights rule and constraints, how often to rebalance, the cost of each rebalance, an equal weight portfolio as the baseline
often forgotten: optimised weights follow noise in the expected returns, small drifts are not worth the trade
decisions: rebalance
related: sizing, metrics, costs
done when: an order that would break a limit is refused before it is sent, and a test proves it

## Signals and strategy
### signal
said as: indicator, buy signal, when to buy, moving average, rsi, crossover, alert me
expert terms: signal lag, lookback window, warm-up period, normalisation, signal decay
must cover: the exact formula and parameters, which bar it is computed on and the first bar it can be traded on, no signal until the lookback is full
often forgotten: compute once per closed bar and not on a bar still forming, what happens when two signals arrive together
decisions: direction
related: look-ahead, entry-exit, testing-honestly
### entry-exit
said as: buy when, sell when, stop loss, take profit, trading rules, strategy
expert terms: entry rule, exit rule, stop, time exit, re-entry rule, holding period
must cover: a rule for every exit and not only the entry, which exit wins when two trigger in one bar, what happens to a signal while already in a position
often forgotten: a price gap can fill a stop far below its level, a bar does not say whether its high or its low came first
decisions: direction, exit-style
related: signal, sizing, fills
### pairs
said as: pairs trading, two stocks that move together, spread, arbitrage, mean reversion
expert terms: cointegration, hedge ratio, half-life, z-score, spread stationarity
must cover: cointegration and not only correlation, hedge ratio estimated on past data only, a stop for when the relationship breaks, costs on both legs
often forgotten: borrow cost and availability for the short leg, testing hundreds of pairs finds false ones
related: entry-exit, testing-honestly, costs
### prediction-model
said as: predict the price, machine learning, train a model, ai trading, neural network, forecast
expert terms: forward return label, purging and embargo, walk-forward training, information coefficient, class imbalance
must cover: predict returns or direction and never the raw price, scaling fitted on training data only, splits in time order with a gap as long as the label, a simple baseline to beat
often forgotten: predicting tomorrow as today looks accurate on a chart and earns nothing, trading costs against the size of the predicted move
decisions: model-goal
related: testing-honestly, look-ahead
done when: cutting off all data after a date leaves every earlier signal the same; one trade worked out by hand matches the code from signal to exit

## Decision bank (recommended option first)
- market [Market] (project fact) What do you trade? Ask when: costs, hours or data depend on it.
  - Stocks and ETFs | Use exchange hours, corporate actions and whole or fractional shares as the broker allows.
  - Crypto | Trade all day every day, and include exchange fees and funding.
  - Futures | Include contract size, margin and a rule for rolling to the next contract.
  - Currencies | Include the spread, overnight financing and the weekend gap.
- bar-size [Bar size] (project fact) How often should it look at prices? Ask when: a strategy or test needs a time scale and none is given.
  - Once a day | Use daily bars. Decide after the close and trade at the next open.
  - Every hour | Use hourly bars and trade at the next bar's open.
  - Every minute | Use one-minute bars, with stricter costs and data checks.
- universe-choice [What to test] Which symbols should it cover? Ask when: the request does not name symbols.
  - A few I name | Read a short list from a settings file, and say that a hand-picked list flatters the result.
  - An index as it was | Use the members of the index on each past date, including ones that later left.
  - The most traded | Rank by past trading volume on each date and take the top group.
- direction [Direction] Can it bet on prices falling? Ask when: a strategy is defined and short selling is not mentioned.
  - Only buy | Hold a long position or cash. Never sell short.
  - Buy and sell short | Allow short positions, with borrow or funding costs included.
- exit-style [Exit] When should it get out of a trade? Ask when: an entry is described and no exit is given.
  - Opposite signal | Exit when the entry condition reverses, at the next bar.
  - Stop and target | Exit at a volatility-based stop or target. If both fall in one bar, count the stop.
  - After a set time | Exit after a fixed number of bars, set in one place.
- model-goal [Predict] What should the model predict? Ask when: a prediction model is requested and the target is not given.
  - Up or down after costs | Classify whether the next period's return beats the trading cost.
  - Size of the move | Predict the return over the holding period, and trade only above a threshold.
- costs-level [Costs] (project fact) What trading costs should it assume? Ask when: a backtest is being built and no costs are given.
  - Careful estimate | Use the venue's published fee plus half the spread and slippage, then show results at double that cost.
  - My own numbers | Read fee, spread and slippage from one settings file, and stop if they are missing.
- holdout [Final test] How should the final check be done? Ask when: settings are being tuned or several variants compared.
  - Keep the last 30% aside | Tune on the first 70% of dates only. Run the last 30% once, at the end.
  - Walk forward | Tune on a rolling past window and test on the next one, then join the test periods.
- sizing-method [Size] How should it decide how much to buy? Ask when: orders or a backtest need a size and none is given.
  - Equal risk per trade | Risk a fixed 0.5% of the account per trade, measured to the stop or by volatility.
  - Equal money per trade | Put the same share of the account into each position, with a cap on the total.
  - Steady volatility | Scale the size so that the whole account aims for a set yearly volatility.
- limit-action [At the limit] What should happen when the loss limit is hit? Ask when: live trading or loss limits are being added.
  - Stop new trades, tell me | Block new orders, keep exits working and send an alert. A person must turn it on again.
  - Close everything, tell me | Cancel open orders, close positions and send an alert. A person must turn it on again.
- rebalance [Rebalance] How often should it rebalance? Ask when: a portfolio is held and no schedule is given.
  - Monthly, if it drifted | Check monthly and trade only what is more than 5 points from its target.
  - Weekly | Rebalance every week, with the cost reported.
- order-type [Orders] How should it place orders? Ask when: orders are being sent and the type is not given.
  - Limit near the price | Send a limit order near the best price. Cancel and review it if it is not filled in time.
  - Market | Send market orders for liquid symbols only, with a cap on size against volume.
- live-stage [Real money] Should it trade with real money now? Ask when: a broker or exchange is being connected.
  - Paper account only | Use the test account. Leave no path to live orders in this version.
  - Real, very small | Allow live orders behind an explicit setting, with a small fixed cap per order and per day.

# Worked examples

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
