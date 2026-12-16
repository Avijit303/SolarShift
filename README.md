# SolarShift

![SolarShift dashboard showing an evening outage](preview.png)

Explore a single day of solar production, battery dispatch and household demand. Open index.html in a browser. No dependencies, accounts or network requests.

## Download or install

[Download SolarShift for offline use](https://github.com/Avijit303/SolarShift/releases/latest/download/SolarShift-offline.zip). Extract the ZIP and open SolarShift.html in a modern browser.

### JavaScript package

Install the simulation engine directly from the release without a registry login.

~~~sh
npm install https://github.com/Avijit303/SolarShift/releases/download/v1.0.0/avijit303-solarshift-1.0.0.tgz
~~~

~~~js
const simulate = require('@avijit303/solarshift')
const day = simulate({ weather: 'cloud', panels: 8, capacity: 16, demand: 1, outage: true, policy: 'plan' })
console.log(day.cost, day.missing, day.rows.length)
~~~

Use clear, cloud or rain for weather. Panels are rated in kW (0 to 16), capacity is an integer from 0 to 32 kWh, and demand is a multiplier from 0.5 to 1.8. Use plan for optimized dispatch or auto for battery-first operation. Each call returns 24 hourly rows and totals for cost, missing energy, load, solar and grid imports.


## Try an experiment

1. Keep clear skies, 8 kW of solar, 16 kWh of storage and the evening outage.
2. Switch between Plan ahead and Use battery first. Inspect the stored energy at 19:00.
3. Select Rain all day. Can a larger battery alone eliminate the shortfall?
4. Click the chart or drag the hour slider. Export CSV saves all 24 rows of the current strategy.

## Model

The planner uses backward dynamic programming across 24 hours and integer battery states. It assumes perfect knowledge of the synthetic day. Its objective is grid cost plus a penalty of 1,000 per kWh of unmet demand. The comparison policy discharges as soon as solar falls short.

Both start at 25% capacity rounded down and charge only from surplus solar. Each direction has 95% efficiency. Hourly input and stored energy withdrawals are limited to 5 kWh apiece. One-kWh storage increments can discard fractional excess energy. The battery has no end-of-day reserve target. Unused power is discarded without export credits.

The chart shows hourly average power in kW. CSV energy values are kWh over each one-hour interval. Prices are synthetic USD per kWh. This is an educational simulation with illustrative inputs, unsuitable for equipment sizing or estimating real bills.

## Verification

Run node test.js to check the energy balance, battery limits, grid availability and planner objective across 360 scenarios. The browser app itself requires no Node installation.

## Reproduce the battery experiment

Run `node experiment.js > results.csv` with Node.js. The script writes one row per scenario and prints summary counts to standard error. Compare the output with [the published results](scenarios.csv).

The experiment crosses three weather patterns, four solar capacities, five battery sizes, three demand levels and two grid conditions. Every combination has equal weight. The planner and battery-first policy start each pair with the same stored energy.

| Simulated day | Result across 180 cases |
| --- | --- |
| Outage from 19:00 to 22:00 | Planning reduced unmet demand in 111 cases. In 14 of those cases it removed the entire shortfall. |
| Uninterrupted grid | Planning reduced average grid cost by $0.62 per day. |

The trade-off is visible with clear skies, an 8 kW array, 16 kWh battery and baseline demand. Planning covered 2.9 kWh that would have gone unserved during the outage, while grid cost rose from $1.13 to $1.89.

These are model comparisons under perfect foresight. The grid includes zero-capacity controls and does not represent a population of real households.
