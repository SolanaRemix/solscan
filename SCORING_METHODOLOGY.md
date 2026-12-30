# Scoring methodology

Version: quantum-1

SOLSCAN does not publish one opaque score. Five gauges are computed from the same scan. Missing evidence stays unknown and lowers confidence. It does not raise the score.

| Gauge | Inputs | Withheld when |
| --- | --- | --- |
| Portfolio health | Existing value-weighted portfolio score | The priced book is too thin or the rollup is incomplete |
| Token security | Value-weighted token scores, excluding native SOL | Scored tokens cover under half of priced value |
| Market liquidity | Value-weighted liquidity category already on each asset | That category covers under half of priced value |
| Wallet exposure | Embedded denylist hit, otherwise priced-value concentration | No prices. A denylist miss is capped at 35% confidence |
| Account hygiene | Count of zero-balance token accounts | The scan failed. Rent is not simulated here |

Price levels, separate from security scores:

- VERIFIED: Jupiter and the deepest DexScreener Solana pool agree within 2%, and reported liquidity is at least $250,000.
- CROSS-CHECKED: the two prices agree within 5%.
- LOW CONFIDENCE: one source, thin liquidity, a stale quote, or a disagreement above 5%.
- UNPRICED: no Jupiter price. No number is invented.

A single fresh Jupiter quote is never VERIFIED.

NFT labels:

- NO MEANINGFUL MARKET when no price exists.
- UNVERIFIED when a quote exists but no completed sale was checked.
- SPAM / PROMOTIONAL only when a critical finding is already attached.

Displayed wealth is not the five gauges. `splitWealth` keeps three books apart:

- Confirmed token value is only VERIFIED or CROSS-CHECKED fungible prices.
- Estimated token value is every other fungible price, including a single Jupiter quote.
- NFT quotes are shown separately and are never added to the headline token total.

A 24-hour change is shown only when fresh fungible quotes cover at least 80% of priced token value. NFT quotes do not move that percentage.

This is not an investment recommendation.

## Buy and sell pressure

`buyPressure = buyVolume / (buyVolume + sellVolume) * 100`

Windows that Jupiter Token API V2 actually returns: 5 minutes, 1 hour, 6 hours, 24 hours. Fifteen minutes and four hours are not in that payload and are not shown.

When both `buyOrganicVolume` and `sellOrganicVolume` are valid numbers, those are used together. Otherwise both total volumes are used. One organic side is never paired with the other side's total.

| Result | Display |
| --- | --- |
| Both volumes missing, invalid, or negative | NO SIGNAL. The marker is not placed at 50. |
| Both volumes are zero | NO ACTIVITY |
| Provider `updatedAt` older than 15 minutes | STALE, last percent kept, marker does not animate |
| 1–20 | Strong sell |
| 21–40 | Sell |
| 41–60 | Neutral |
| 61–80 | Buy |
| 81–100 | Strong buy |

The percentage is an observation of the selected window. It is not a forecast.
