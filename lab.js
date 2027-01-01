const $=q=>document.querySelector(q)
const labels=[
 ['Fotovoltika|Ročná výroba|Počet panelov|Výkon jedného panela (Wp)|Merný ročný výnos (kWh/kWp)|Použi miestny výnos po stratách. Ukážkový výnos nie je predpoveď pre konkrétnu strechu.',
 'Solar PV|Annual generation|Panel count|Panel rating (Wp)|Annual specific yield (kWh/kWp)|Use local yield after losses. The example is not a forecast for a specific roof.'],
 ['Batéria|Čas prevádzky|Menovitá kapacita (kWh)|Hĺbka vybitia (%)|Účinnosť vybíjania s meničom (%)|Stály odber (W)|Model počíta s plne nabitou batériou bez dobíjania. Neoveruje výkonové limity meniča.',
 'Battery|Runtime|Rated capacity (kWh)|Depth of discharge (%)|Discharge efficiency including inverter (%)|Constant load (W)|Assumes a full battery without charging. Inverter power limits are not checked.'],
 ['Ohrev vody|Dodaná energia|Objem (l)|Začiatočná teplota (°C)|Cieľová teplota (°C)|Účinnosť ohrevu (%)|Cieľová teplota musí byť vyššia. Predpokladáme 1 kg/l a 4,186 kJ/(kg·K), bez varu a strát pri skladovaní.',
 'Water heating|Energy input|Volume (L)|Initial temperature (°C)|Target temperature (°C)|Heating efficiency (%)|Target must exceed initial temperature. Assumes 1 kg/L and 4.186 kJ/(kg·K), no boiling or storage losses.'],
 ['Tepelná strata|Strata prestupom|Plocha konštrukcie (m²)|Súčiniteľ U (W/m²K)|Vnútorná teplota (°C)|Vonkajšia teplota (°C)|Vnútri musí byť teplejšie. Výpočet jednej konštrukcie nezahŕňa vetranie ani tepelné mosty.',
 'Heat loss|Transmission loss|Surface area (m²)|U-value (W/m²K)|Indoor temperature (°C)|Outdoor temperature (°C)|Indoor temperature must be higher. One surface only, excluding ventilation and thermal bridges.'],
 ['Spotrebiče|Cena za zvolené obdobie|Príkon (W)|Hodín denne|Počet dní (1 – 366)|Cena elektriny (€/kWh)|Príklad porovnáva 60 W žiarovku a 9 W LED. Zadaj priemerný príkon počas chodu. Fixné poplatky sa nezapočítavajú.',
 'Appliances|Cost for the selected period|Power (W)|Hours per day|Days (1–366)|Electricity price (€/kWh)|Compare a 60 W bulb and a 9 W LED. Use average power while running. Fixed fees are excluded.'],
 ['Návratnosť FV|Jednoduchá návratnosť|Investícia po dotácii (€)|Ročná výroba (kWh)|Vlastná spotreba z výroby (%)|Cena ušetrenej elektriny (€/kWh)|Výkup prebytkov (€/kWh)|Ročné náklady (€)|Príklad ukazuje vplyv vyššej vlastnej spotreby. Pre bezplatné odovzdanie prebytkov zadaj výkup 0. Ceny a výroba sú stále. Model nezohľadňuje úroky, degradáciu ani výmeny zariadení.',
 'Solar payback|Simple payback|Net installation cost (€)|Annual generation (kWh)|Self-consumption share (%)|Avoided electricity price (€/kWh)|Export rate (€/kWh)|Yearly expenses (€)|Compare two self-consumption rates. Set export rate to 0 for unpaid exports. Prices and production remain constant. Excludes interest, degradation and equipment replacements.']
]
const keys=['pv','battery','water','heat','cost','payback']
const params=new URLSearchParams(location.search)
let lang=Number(params.get('lang')==='en'),k=Math.max(0,keys.indexOf(params.get('tool')))
const defaults=m=>[[...m.a],[...m.b]]
const data=energyModels.map(defaults)
const t=(sk,en)=>lang?en:sk
function restore(){
 const hash=new URLSearchParams(location.hash.slice(1))
 const rows=['a','b'].map(n=>(hash.get(n)||'').split(';'))
 if(rows.every(r=>r.length===energyModels[k].a.length && r.every(v=>v.length<=18))){
  try{rows.forEach(r=>calculate(k,r));data[k]=rows}catch{}
 }
}
restore()
function render(){
 document.documentElement.lang=t('sk','en')
 const [,title,...fields]=labels[k][lang].split('|')
 $('p').textContent=fields.pop()+t(' Výučbový odhad. Rozdiel sa počíta z nezaokrúhlených hodnôt.',' Educational estimate. Differences use unrounded values.')
 $('code').textContent=energyModels[k].formula
 $('h1').textContent=t('Porovnanie variantov','Compare scenarios')
 $('strong').textContent=title
 document.title=title+' · FORMA CAD'
 $('#copy').textContent=t('Kopírovať odkaz','Copy link')
 $('#feedback').textContent=t('Nahlásiť chybu na GitHube ↗','Report an issue on GitHub ↗')
 $('#note').textContent=t('Odkaz zahrnie čísla oboch variantov.','The link includes both sets of numbers.')
 $('#same').textContent=t('Kopírovať A do B','Copy A to B')
 $('#lang').textContent=t('EN','SK')
 $('#homePlan').textContent=t('Domácnosť','Household')
 $('#homePlan').href=t('domov.html','domov.html?lang=en')
 $('#print').textContent=t('Tlačiť / PDF','Print / PDF')
 $('#reset').textContent=t('Obnoviť vzorové hodnoty','Reset example')
 $('nav').replaceChildren(...labels.map((l,i)=>{
   const b=document.createElement('button')
   b.textContent=l[lang].split('|')[0];b.setAttribute('aria-pressed',i===k)
   b.onclick=()=>{k=i;render();$('nav [aria-pressed=true]').focus()};return b
 }))
 $('.grid').replaceChildren(...data[k].map((row,i)=>{
   const box=document.createElement('article')
   box.innerHTML='<b>'+t('Variant ','Scenario ')+'AB'[i]+'</b>'
   fields.forEach((f,j)=>{
     const l=document.createElement('label'),x=document.createElement('input')
     l.textContent=f;x.value=row[j];x.inputMode=k===3&&j>=2?'text':'decimal'
     x.maxLength=18
     x.setAttribute('aria-label','AB'[i]+' · '+f)
     x.oninput=()=>{row[j]=x.value;update()}
     l.append(x);box.append(l)
   })
   return box
 }))
 update()
}
function update(){
 const m=energyModels[k], chart=$('#chart')

 $('#message').textContent=''
 $('#detail').textContent=''
 $('#fallback').hidden=true
 chart.replaceChildren();$('#delta').textContent=''
 document.querySelectorAll('input').forEach(x=>x.removeAttribute('aria-invalid'))
 const results=data[k].map((r,i)=>{
   try{return calculate(k,r)}catch(e){
     const j=Number(e.message)
     const input=document.querySelectorAll('article')[i].querySelectorAll('input')[j]
     input.setAttribute('aria-invalid','true')
     let hint=(minimum(k,j)===0.000001?' > 0':' ≥ '+minimum(k,j))+' … '+m.max[j]
     if(k===3&&j===3)hint=t(' musí byť nižšia ako vnútorná.',' must be below indoor temperature.')
     if(k===2&&j===2)hint=t(' musí byť vyššia ako začiatočná a najviac 100 °C.',' must exceed the initial value and be at most 100 °C.')
     if((k===0&&j===0)||(k===4&&j===2))hint=t(' celé číslo 1 – ',' whole number 1–')+m.max[j]
     chart.append(document.createElement('br'),input.getAttribute('aria-label')+hint)
     return null
   }
 })
 $('#print').disabled=results.includes(null)
 $('#copy').disabled=results.includes(null)
 if(results.includes(null))return
 const fmt=n=>n.toLocaleString(t('sk-SK','en-GB'),{maximumSignificantDigits:6})
 const cash=n=>n.toLocaleString(t('sk-SK','en-GB'),{style:'currency',currency:'EUR'})
 const value=n=>!Number.isFinite(n)?t('Nevráti sa','No payback'):k===4?cash(n):k===5?fmt(+n.toPrecision(4))+t(' r.',' yr'):fmt(n)+' '+m.unit
 const finite=results.every(Number.isFinite)
 results.forEach((n,i)=>{
   const d=document.createElement('div')
   const width=finite?100*n/Math.max(...results):0
   d.innerHTML='<b>'+'AB'[i]+'</b><i><em style="width:'+width+'%"></em></i><b>'+value(n)+'</b>'
   chart.append(d)
 })
 const diff=results[1]-results[0]
 if(finite)$('#delta').textContent='B − A = '+value(diff)+' ('+fmt(diff/results[0]*100)+' %)'
 const rows=data[k].map(r=>r.map(v=>Number(String(v).trim().replace(',','.'))))
 if(k===4)$('#detail').textContent=rows.map(([p,h,d],i)=>'AB'[i]+' · '+fmt(p*h*d/1000)+' kWh').join('    /    ')
 if(k===5)$('#detail').textContent=t('Čistý ročný prínos','Annual net benefit')+' · '+rows.map((r,i)=>'AB'[i]+' '+cash(netBenefit(r))).join(' / ')
}
$('#same').onclick=()=>{data[k][1]=[...data[k][0]];render()}
$('#copy').onclick=async()=>{
 const url=new URL(location.href)
 url.search=new URLSearchParams({tool:keys[k],lang:t('sk','en')})
 url.hash=new URLSearchParams({a:data[k][0].join(';'),b:data[k][1].join(';')})
 try{
  await navigator.clipboard.writeText(url.href)
  $('#message').textContent=t('Odkaz je v schránke.','Link copied.')
 }catch{
  const x=$('#fallback');x.hidden=false;x.value=url.href;x.select()
  $('#message').textContent=t('Skopíruj označený odkaz.','Copy the selected link.')
 }
}
if(location.protocol==='https:' && 'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').catch(()=>{})
}
$('#lang').onclick=()=>{lang=1-lang;render()}
$('#reset').onclick=()=>{data[k]=defaults(energyModels[k]);render()}
$('#print').onclick=()=>window.print()
render()
