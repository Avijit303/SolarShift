// Run with node experiment.js. Each case uses identical inputs for both policies.
const simulate = require('./model')
const assert = require('node:assert/strict')
console.log('weather,panels_kw,battery_kwh,demand_multiplier,outage,plan_unmet_kwh,auto_unmet_kwh,plan_usd,auto_usd')
let total = 0, improved = 0, eliminated = 0, noOutage = 0, savings = 0
for (const weather of ['clear', 'cloud', 'rain'])
for (const panels of [0, 4, 8, 16])
for (const capacity of [0, 1, 4, 16, 32])
for (const demand of [0.5, 1, 1.8])
for (const outage of [false, true]) {
  const options = { weather, panels, capacity, demand, outage }
  const plan = simulate(options)
  const auto = simulate({ ...options, policy: 'auto' })
  const metrics = [plan.missing, auto.missing, plan.cost, auto.cost]
  console.log([weather, panels, capacity, demand, outage, ...metrics.map(v => v.toFixed(6))].join(','))
  if (outage) {
    total++
    if (auto.missing - plan.missing > 1e-6) improved++
    if (auto.missing > 1e-6 && plan.missing < 1e-6) eliminated++
  } else {
    noOutage++
    savings += auto.cost - plan.cost
    assert(plan.cost <= auto.cost + 1e-6)
  }
}
console.error({ total, improved, eliminated, noOutage, meanSavings: savings / noOutage })
