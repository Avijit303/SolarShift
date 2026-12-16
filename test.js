const simulate=require('./model'),assert=require('node:assert/strict')
let tests=0
for(const weather of ['clear','cloud','rain'])
for(const capacity of [0,1,4,16,32])
for(const panels of [0,4,8,16])
for(const demand of [.5,1,1.8])
for(const outage of [false,true]){
 const o={weather,capacity,panels,demand,outage}
 const a=simulate(o),b=simulate({...o,policy:'auto'})
 assert(a.missing*1000+a.cost<=b.missing*1000+b.cost+1e-8)
 for(const plan of [a,b]){
  assert.equal(plan.rows.length,24)
  for(const r of plan.rows){
   assert(r.end>=0&&r.end<=capacity)
   assert.equal(r.start+r.charge-r.discharge,r.end)
   assert(Math.abs(r.pv+r.grid+r.discharge*.95+r.missing-r.load-r.charge/.95-r.spill)<1e-8)
   assert(r.off?r.grid===0:r.missing===0)
  }
 }
 tests++
}
console.log(tests+' scenarios passed')
