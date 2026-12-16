const $=id=>document.getElementById(id)
const show=(id,text)=>$(id).textContent=text
const fmt=n=>n.toFixed(1)
const clock=h=>String(h).padStart(2,'0')+':00'
let result
function update(){
 const options={weather:$('weather').value,panels:+$('panels').value,capacity:+$('capacity').value,demand:$('demand').value/100,outage:$('outage').checked}
 const plan=simulate(options),auto=simulate({...options,policy:'auto'})
 const planning=$('policy').value==='plan'
 result=planning?plan:auto
 show('pv',options.panels+' kW')
 show('storage',options.capacity+' kWh')
 show('use',$('demand').value+'%')
 show('sun',fmt(result.solar))
 show('cost','$'+result.cost.toFixed(2))
 show('loss',fmt(result.missing))
 $('loss').style.color=result.missing>.05?'#ae3e22':'#167659'
 $('shade').hidden=!options.outage
 show('strategy',planning?'Reserve energy for outages, then reduce grid cost.':'Discharge as soon as demand exceeds solar output.')
 const gap=auto.missing-plan.missing,delta=auto.cost-plan.cost
 const headline=result.missing<1e-6?'All demand served.':fmt(result.missing)+' kWh of demand went unmet.'
 $('insight').innerHTML='<b>'+headline+'</b> Planning ahead '+(gap>.05?'avoids '+fmt(gap)+' kWh of unmet load':'serves the same amount of energy')+' and '+(Math.abs(delta)<.005?'costs the same as':(delta>0?'saves $':'costs $')+Math.abs(delta).toFixed(2)+(delta>0?' compared with':' more than'))+' using the battery first.'
 plot()
}
function plot(){
 const rows=result.rows,h=+$('hour').value,r=rows[h]
 const X=i=>48+i*31,Y=v=>224-v*190/max
 const max=Math.max(4,Math.ceil(Math.max(...rows.map(d=>Math.max(d.pv,d.load)))/4)*4)
 let svg='<defs><linearGradient id="glow" x2="0" y2="1"><stop stop-color="#ffd760" stop-opacity=".45"/><stop offset="1" stop-color="#ffd760" stop-opacity=".02"/></linearGradient></defs>'
 const text=(x,y,s,color='#aed0c5')=>'<text x="'+x+'" y="'+y+'" font-size="15" fill="'+color+'">'+s+'</text>'
 for(let j=0;j<=4;j++){
  let k=max*j/4
  svg+=text(10,Y(k)+4,k)+'<path stroke="#346056" d="M48 '+Y(k)+'H792"/>'
 }
 svg+=text(10,19,'kW')
 for(let i=0;i<24;i+=3)svg+=text(X(i)-5,250,clock(i))
 if(rows[19].off)svg+='<rect x="637" y="24" width="93" height="200" fill="#ff8a70" opacity=".17"/>'
 for(const [key,color] of [['pv','#ffd760'],['grid','#57d6b0'],['load','#eaf8f4']]){
  const line=rows.map((d,i)=>(i?'L':'M')+X(i)+' '+Y(d[key])+'H'+X(i+1)).join('')
  if(key==='pv')svg+='<path d="'+line+'V224H48Z" fill="url(#glow)"/>'
  svg+='<path d="'+line+'" stroke="'+color+'" stroke-width="3" fill="none" stroke-linejoin="round"/><circle cx="'+X(h+.5)+'" cy="'+Y(r[key])+'" r="4" fill="'+color+'"/>'
 }
 svg+='<path stroke="#fff" stroke-dasharray="4 5" d="M'+X(h+.5)+' 24V224"/>'
 $('chart').innerHTML=svg
 show('time',clock(h))
 show('detail','Solar '+fmt(r.pv)+' kW  ·  Load '+fmt(r.load)+' kW  ·  Grid '+fmt(r.grid)+' kW  ·  Battery '+r.start+' → '+r.end+' kWh  ·  Unmet '+fmt(r.missing)+' kWh')
}
$('controls').oninput=update
$('hour').oninput=plot
$('chart').onpointerdown=e=>{
 const box=$('chart').getBoundingClientRect()
 $('hour').value=Math.floor(((e.clientX-box.left)*800/box.width-48)/31)
 plot()
}
$('reset').onclick=()=>{
 for(const el of document.querySelectorAll('input,select')){
  if(el.tagName==='SELECT')el.selectedIndex=0
  else if(el.type==='checkbox')el.checked=el.defaultChecked
  else el.value=el.defaultValue
 }
 update()
}
$('export').onclick=()=>{
 const keys=['h','pv','load','grid','start','end','charge','discharge','missing','spill','rate','cost','off']
 const lines=result.rows.map(r=>keys.map(k=>typeof r[k]==='number'?+r[k].toFixed(6):r[k]).join(','))
 const a=document.createElement('a')
 const header='hour,solar_kwh,demand_kwh,grid_kwh,start_kwh,end_kwh,stored_kwh,withdrawn_kwh,unmet_kwh,unused_kwh,usd_per_kwh,cost_usd,outage'
 a.href=URL.createObjectURL(new Blob([[header,...lines].join('\r\n')],{type:'text/csv'}))
 a.download='solarshift.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
update()
