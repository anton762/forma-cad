const $=q=>document.querySelector(q)
const labels=[
 ['Fotovoltika|Ročná výroba|Počet panelov|Výkon jedného panela (Wp)|Merný ročný výnos (kWh/kWp)|Použi miestny výnos po stratách. Ukážkový výnos nie je predpoveď pre konkrétnu strechu.',
 'Solar PV|Annual generation|Panel count|Panel rating (Wp)|Annual specific yield (kWh/kWp)|Use local yield after losses. The example is not a forecast for a specific roof.'],
 ['Batéria|Čas prevádzky|Menovitá kapacita (kWh)|Hĺbka vybitia (%)|Účinnosť vybíjania s meničom (%)|Stály odber (W)|Model počíta s plne nabitou batériou bez dobíjania. Neoveruje výkonové limity meniča.',
 'Battery|Runtime|Rated capacity (kWh)|Depth of discharge (%)|Discharge efficiency including inverter (%)|Constant load (W)|Assumes a full battery without charging. Inverter power limits are not checked.'],
 ['Ohrev vody|Dodaná energia|Objem (l)|Začiatočná teplota (°C)|Cieľová teplota (°C)|Účinnosť ohrevu (%)|Cieľová teplota musí byť vyššia. Predpokladáme 1 kg/l a 4,186 kJ/(kg·K), bez varu a strát pri skladovaní.',
 'Water heating|Energy input|Volume (L)|Initial temperature (°C)|Target temperature (°C)|Heating efficiency (%)|Target must exceed initial temperature. Assumes 1 kg/L and 4.186 kJ/(kg·K), no boiling or storage losses.'],
 ['Tepelná strata|Strata prestupom|Plocha konštrukcie (m²)|Súčiniteľ U (W/m²K)|Vnútorná teplota (°C)|Vonkajšia teplota (°C)|Vnútri musí byť teplejšie. Výpočet jednej konštrukcie nezahŕňa vetranie ani tepelné mosty.',
 'Heat loss|Transmission loss|Surface area (m²)|U-value (W/m²K)|Indoor temperature (°C)|Outdoor temperature (°C)|Indoor temperature must be higher. One surface only, excluding ventilation and thermal bridges.']
]
let lang=0,k=0
const defaults=m=>[[...m.a],[...m.b]]
const data=energyModels.map(defaults)
const t=(sk,en)=>lang?en:sk
function render(){
 document.documentElement.lang=t('sk','en')
 const [,title,...fields]=labels[k][lang].split('|')
 $('p').textContent=fields.pop()+t(' Výučbový odhad. Rozdiel sa počíta z nezaokrúhlených hodnôt.',' Educational estimate. Differences use unrounded values.')
 $('code').textContent=energyModels[k].formula
 $('h1').textContent=t('Porovnanie variantov','Compare scenarios')
 $('strong').textContent=title
 $('#lang').textContent=t('EN','SK')
 $('#print').textContent=t('Tlačiť / PDF','Print / PDF')
 $('#reset').textContent=t('Obnoviť vzorové hodnoty','Reset example')
 $('nav').replaceChildren(...labels.map((l,i)=>{
   const b=document.createElement('button')
   b.textContent=l[lang].split('|')[0];b.setAttribute('aria-pressed',i===k)
   b.onclick=()=>{k=i;render()};return b
 }))
 $('.grid').replaceChildren(...data[k].map((row,i)=>{
   const box=document.createElement('article')
   box.innerHTML='<b>'+t('Variant ','Scenario ')+'AB'[i]+'</b>'
   fields.forEach((f,j)=>{
     const l=document.createElement('label'),x=document.createElement('input')
     l.textContent=f;x.value=row[j];x.inputMode=k===3&&j>=2?'text':'decimal'
     x.oninput=()=>{row[j]=x.value;update()}
     l.append(x);box.append(l)
   })
   return box
 }))
 update()
}
function update(){
 const m=energyModels[k], chart=$('#chart')
 chart.replaceChildren();$('#delta').textContent=''
 document.querySelectorAll('input').forEach(x=>x.removeAttribute('aria-invalid'))
 const results=data[k].map((r,i)=>{
   try{return calculate(k,r)}catch(e){
     document.querySelectorAll('article')[i].querySelectorAll('input')[+e.message].setAttribute('aria-invalid','true')
     return null
   }
 })
 $('#print').disabled=results.includes(null)
 if($('#print').disabled){
   chart.textContent=t('Skontroluj označené polia. Percentá musia byť nad 0 a najviac 100. Počet panelov musí byť celé kladné číslo.','Check highlighted fields. Percentages must be above 0 and at most 100. Panel count must be a positive integer.')
   return
 }
 const fmt=n=>n.toLocaleString(t('sk-SK','en-GB'),{maximumSignificantDigits:6})
 results.forEach((n,i)=>{
   const d=document.createElement('div')
   d.innerHTML='<b>'+'AB'[i]+'</b><i><em style="width:'+100*n/Math.max(...results)+'%"></em></i><b>'+fmt(n)+' '+m.unit+'</b>'
   chart.append(d)
 })
 const diff=results[1]-results[0]
 $('#delta').textContent='B − A = '+fmt(diff)+' '+m.unit+' ('+fmt(diff/results[0]*100)+' %)'
}
$('#lang').onclick=()=>{lang=1-lang;render()}
$('#reset').onclick=()=>{data[k]=defaults(energyModels[k]);render()}
$('#print').onclick=()=>window.print()
render()
