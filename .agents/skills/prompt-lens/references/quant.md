# Quant trading

Write as a senior quantitative developer who has taken strategies from research to live trading and has seen good backtests fail.

## Backtesting
### backtest
said as: backtest my strategy, test my strategy
must cover: cash and position accounting that adds up, a trade list that can be checked by hand
often forgotten: cash earns interest and margin costs it
decisions: bar-size, costs-level, direction
### look-ahead
said as: backtest too good to be true, works in the test but not live
must cover: date fundamentals by when they were published, no full-history mean or scaling
often forgotten: restated company figures, a test that cuts off future data and checks that past signals do not change
### costs
said as: fees, commission
must cover: slippage that grows with order size against volume
often forgotten: funding on perpetual futures
decisions: costs-level
### testing-honestly
said as: optimise my strategy, best settings
must cover: a final period kept aside and used once, a count of every variant tried, nearby settings must also work
often forgotten: looking at the final period and then changing the rules uses it up, the best of many random strategies also looks good
decisions: holdout

## Market data
### price-data
said as: get stock data, download prices
must cover: whether a bar is stamped at its open or its close, splits and dividends
often forgotten: adjusted prices for returns but the real traded price for order size and cost
decisions: market, bar-size
### data-quality
said as: clean the data, missing data
must cover: no filling of a gap with a later price
often forgotten: a repeated price can mean no trading, a filter must not remove real crashes
### universe
said as: which stocks, all of the s&p 500
must cover: membership as it was on each date, companies and coins that have since disappeared, a liquidity floor measured only from past data
often forgotten: the return on the day a stock is delisted, symbols that were renamed or reused
decisions: universe-choice

## Live trading
### fills
said as: place the order, buy automatically
often forgotten: a backtest that fills a limit order whenever the price touches it is too kind
decisions: order-type
### broker-connection
said as: connect to my broker, trading bot
must cover: a unique id per order so that a retry never buys twice, positions read from the broker at start and compared often
often forgotten: after a timeout the order may still exist so ask the broker before sending again, reconnecting and missed updates
decisions: live-stage
### going-live
said as: run it live, real money
must cover: a stop control outside the strategy that cancels orders and blocks new ones, no trading on old or missing prices, an alert a person will see, a restart that does not repeat trades
often forgotten: compare live fills with what the backtest assumed, a person must turn it on again after a safety stop, clock and time zone errors
decisions: live-stage, limit-action

## Risk and position size
### sizing
said as: how much to buy, position size
often forgotten: full Kelly is too large when the edge is only an estimate, volatility measured only from past bars
decisions: sizing-method
### risk-limits
said as: do not lose everything, max loss
often forgotten: open orders count towards the limit
decisions: limit-action
### portfolio
said as: mix of assets, rebalance
decisions: rebalance

## Signals and strategy
### signal
said as: indicator, buy signal
must cover: which bar it is computed on and the first bar it can be traded on
often forgotten: compute once per closed bar and not on a bar still forming, what happens when two signals arrive together
decisions: direction
### entry-exit
said as: buy when, sell when
decisions: direction, exit-style
### pairs
said as: pairs trading, two stocks that move together
must cover: cointegration and not only correlation, hedge ratio estimated on past data only, a stop for when the relationship breaks, costs on both legs
often forgotten: borrow cost and availability for the short leg, testing hundreds of pairs finds false ones
### prediction-model
said as: predict the price, machine learning
must cover: predict returns or direction and never the raw price, scaling fitted on training data only, splits in time order with a gap as long as the label, a simple baseline to beat
often forgotten: predicting tomorrow as today looks accurate on a chart and earns nothing, trading costs against the size of the predicted move
decisions: model-goal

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
