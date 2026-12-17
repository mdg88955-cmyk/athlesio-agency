# Finance · Unit economics

Choose one currency, time period and unit. Separate acquisition, recurring fixed costs, per-unit costs, payment fees and internal labor. State whether taxes are excluded. Never silently mix monthly and annual inputs. Show sources and assumptions separately.

Run `node <skill>/scripts/agency.mjs economics 2900 900 60000 40` for price, variable cost and period fixed cost in integer cents followed by integer volume. Contribution is net price less variable cost. Period result is volume times contribution less fixed costs. For positive contribution round fixed costs divided by contribution up to whole units. A null break-even means there is no profitable volume at that contribution.

For a target margin m on sales, divide unit cost including allocated overhead by (1 − m) and round the price up to cents. Never double-count allocated overhead in the period result. For a fixed quote vary actual labor at a constant sales price. For a subscription vary customer count, churn or acquisition cost. Show downside, base and upside with a common time basis.

Keep business projections separate from actual tool spend. Report known charges, unknown usage and the remaining approved cap separately. Unknown external cost blocks execution until bounded and approved.
