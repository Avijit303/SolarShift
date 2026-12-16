# SolarShift

![SolarShift dashboard showing an evening outage](preview.png)

Explore a single day of solar production, battery dispatch and household demand. Open index.html in a browser. No dependencies, accounts or network requests.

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
