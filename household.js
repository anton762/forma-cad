// MIT — LICENSE-MODEL. A repeating day consists of 96 quarter-hour slots.
function validatePlan(p){
 const inRange=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max
 const integer=(v,min,max)=>Number.isInteger(v)&&inRange(v,min,max)
 if(!p||!inRange(p.day,0,100)||!inRange(p.night,0,100)||!inRange(p.fixed,0,10000)||
   !integer(p.from,0,95)||!integer(p.to,0,95)||!Array.isArray(p.items)||p.items.length>80)throw Error('plan')
 for(const d of p.items){
  if(!d||typeof d.name!=='string'||!d.name.trim()||d.name.length>48||
     !inRange(d.w,0.01,100000)||!integer(d.qty,1,100)||!integer(d.start,0,95)||
     !integer(d.duration,1,96)||typeof d.on!=='boolean')throw Error('device')
 }
 return p
}
function dailyModel(plan){
 validatePlan(plan)
 const {day,night,fixed,from,to}=plan
 const low=Array.from({length:96},(_,i)=>(i-from+96)%96<(to-from+96)%96)
 const rates=low.map(b=>b?night:day)
 const slots=Array(96).fill(0)
 const rows=plan.items.map(d=>{
  const portion=d.w*d.qty/4000
  let kwh=0,cost=0
  if(d.on)for(let i=0;i<d.duration;i++){
   const j=(i+d.start)%96
   slots[j]+=portion
   kwh+=portion
   cost+=portion*rates[j]
  }
  let best=d.start,min=cost
  if(d.on&&d.duration<96&&day!==night){
   let total=cost
   for(let j=1;j<96;j++){
    const offset=d.start+j-1
    total+=portion*(rates[(offset+d.duration)%96]-rates[offset%96])
    if(total<min-1e-10){min=total;best=(offset+1)%96}
   }
  }
  return {kwh,cost,best,saving:(cost-min)*365}
 })
 const hours=Array.from({length:24},(_,i)=>slots.slice(4*i,4*i+4).reduce((a,b)=>a+b,0))
 const kwh=hours.reduce((a,b)=>a+b,0)
 const variable=rows.reduce((a,r)=>a+r.cost,0)
 const year=variable*365+fixed*12
 return {rows,slots,low,hours,kwh,variable,year,month:year/12}
}
if(typeof module!=='undefined')module.exports={dailyModel,validatePlan}
