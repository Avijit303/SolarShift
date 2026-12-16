/* A one-day, discrete storage dispatch model. All flows are kWh per hour. */
function simulate({weather='clear',panels=8,capacity=16,demand=1,outage=true,policy='plan'}={}){
 const events=Array.from({length:24},(_,h)=>{
  const shape=h>6&&h<18?Math.sin((h-6)*Math.PI/12):0
  const sky=weather==='rain'?.27:weather==='cloud'&&h>=10&&h<=14?.33:.89
  const pv=panels*sky*shape
  const load=demand*[.8,.7,.6,.6,.6,.9,1.6,2.6,2.1,1.5,1.4,1.6,2,1.8,1.4,1.6,2,3.1,4,4.5,3.6,2.9,1.9,1.1][h]
  return {h,pv,load,rate:h>=17&&h<22?.38:h<7?.11:.21,off:outage&&h>=19&&h<22}
 })
 const initial=Math.floor(capacity*.25)
 const table=Array.from({length:25},()=>Array.from({length:capacity+1},()=>({score:0})))
 for(let h=23;h>=0;h--){
  const {pv,load,rate,off}=events[h]
  for(let s=0;s<=capacity;s++){
   const charge=Math.min(capacity-s,Math.floor(Math.min(5,Math.max(0,pv-load))*.95))
   const limit=Math.min(5,s,Math.ceil(Math.max(0,load-pv)/.95))
   let best={score:Infinity}
   for(let discharge=policy==='auto'?limit:0;discharge<=limit;discharge++){
    const end=s+charge-discharge
    const balance=load-pv+charge/.95-discharge*.95
    const grid=off?0:Math.max(0,balance),missing=off?Math.max(0,balance):0
    const cost=grid*rate
    const score=cost+missing*1000+table[h+1][end].score
    if(score<best.score)best={score,end,grid,missing,cost,charge,discharge,spill:Math.max(0,-balance)}
   }
   table[h][s]=best
  }
 }
 let state=initial
 const rows=events.map(e=>{
  const move=table[e.h][state]
  const row={...e,start:state,...move}
  state=move.end
  return row
 })
 const sum=k=>rows.reduce((a,r)=>a+r[k],0)
 return {rows,cost:sum('cost'),missing:sum('missing'),load:sum('load'),solar:sum('pv'),grid:sum('grid')}
}
if(typeof module!=='undefined')module.exports=simulate

