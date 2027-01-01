// MIT — see LICENSE-MODEL. Inputs are in the units printed next to each field.
const energyModels = [
 {unit:'kWh',a:[10,450,1050],b:[12,450,1050], max:[100000,5000,3500],
 formula:'E = n × P × Y / 1000', run:([n,p,y])=>n*p*y/1000},
 {unit:'h',a:[5,80,92,500],b:[8,80,92,500],max:[100000,100,100,1e8],
 formula:'t = 1000 × C × (DoD / 100) × (η / 100) / P',run:([c,d,e,p])=>1000*c*(d/100)*(e/100)/p},
 {unit:'kWh',a:[120,10,55,90],b:[120,10,50,90],max:[1e6,99,100,100],
 formula:'E = V × 4.186 × (T₂ − T₁) / (3600 × η / 100)',run:([v,t,u,e])=>v*4.186*(u-t)/(3600*e/100)},
 {unit:'W',a:[30,1.2,20,-10],b:[30,0.22,20,-10],max:[1e6,100,80,80],
 formula:'Φ = A × U × (Tᵢ − Tₑ)',run:([a,u,i,e])=>a*u*(i-e)}, 
 {unit:'€',a:[60,5,365,0.2],b:[9,5,365,0.2],max:[1e7,24,366,1000],
 formula:'E = P × h × d / 1000 · C = E × c',run:([p,h,d,c])=>p*h*d/1000*c},
 {unit:'years',a:[6000,5000,50,0.2,0.05,50],b:[6000,5000,75,0.2,0.05,50],
 max:[1e9,1e9,100,1000,1000,1e9],
 formula:'t = I / (E × (s/100 × c + (1 − s/100) × r) − M)',
 run:v=>netBenefit(v)>0?v[0]/netBenefit(v):Infinity}
]
function netBenefit([,energy,share,price,credit,maintenance]){
 return energy*(share*price+(100-share)*credit)/100-maintenance
}
function minimum(k,j){
 if(k===3&&j>=2)return -100
 if((k===2&&j===1)||(k===5&&[2,4,5].includes(j)))return 0
 return 0.000001
}
function calculate(k,values){
 const m=energyModels[k]
 if(!m||values.length!==m.max.length)throw Error('fields')
 const v=values.map((entry,j)=>{
   const s=String(entry).trim(), n=Number(s.replace(',','.'))
   const min=minimum(k,j)
   if(!/^-?\d+(?:[.,]\d+)?$/.test(s)||n<min||n>m.max[j]||(((k===0&&j===0)||(k===4&&j===2))&&!Number.isInteger(n)))throw Error(String(j))
   return n
 })
 if(k===2&&v[2]<=v[1])throw Error('2')
 if(k===3&&v[2]<=v[3])throw Error('3')
 return m.run(v)
}
if(typeof module!=='undefined')module.exports={calculate,energyModels}
