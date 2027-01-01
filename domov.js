// MIT — LICENSE-MODEL
const $=id=>document.getElementById(id)
const storageKey='forma.household.1'
function preferences(){
 try{localStorage.setItem(storageKey+'.view',JSON.stringify({en,active}))}catch{}
}
let en=new URLSearchParams(location.search).get('lang')==='en'
const t=(sk,english)=>en?english:sk
const num=(n,d=2)=>n.toLocaleString(en?'en-IE':'sk-SK',{maximumFractionDigits:d})
const euro=n=>n.toLocaleString(en?'en-IE':'sk-SK',{style:'currency',currency:'EUR'})
const clock=i=>String(Math.floor(i/4)%24).padStart(2,'0')+':'+String(i%4*15).padStart(2,'0')
const presets=[
 ['Chladnička','Fridge',35,1,0,96],['LED osvetlenie','LED lighting',9,8,72,20],
 ['Notebook','Laptop',55,1,60,24],['Televízor','TV',85,1,76,12],
 ['Ohrev vody','Water heater',1600,1,72,8],['Router','Router',10,1,0,96],
 ['Práčka','Washer',500,1,40,6],['Umývačka riadu','Dishwasher',700,1,80,6],
 ['Herný počítač','Gaming PC',300,1,64,16],['Klimatizácia','Air conditioner',900,1,48,20],
 ['Nabíjanie auta','EV charging',2300,1,68,16],['Vlastný spotrebič','Custom appliance',100,1,32,4]
]
function localName(d){
 const pair=presets.find(([sk,english])=>sk===d.name||english===d.name)
 return pair?pair[Number(en)]:d.name
}
function preset(i){
 const [sk,eng,w,qty,start,duration]=presets[i]
 return {name:t(sk,eng),w,qty,start,duration,on:true}
}
const initial={day:0.22,night:0.14,fixed:6,from:88,to:24,items:[0,1,2,3,4,5].map(preset)}
let plans=[initial,structuredClone(initial)],active=0,selected=null,undo=null,saved=false
function read(raw){
 const value=JSON.parse(raw)
 if(value?.version!==1||!Array.isArray(value.plans)||value.plans.length!==2)throw Error('version')
 return value.plans.map(validatePlan)
}
try{
 const view=JSON.parse(localStorage.getItem(storageKey+'.view')||'{}')
 active=view?.active===1?1:0
 if(!new URLSearchParams(location.search).has('lang')&&typeof view?.en==='boolean')en=view.en
 const raw=localStorage.getItem(storageKey)
 if(raw){plans=read(raw);saved=true}
}catch{}
const serialize=()=>JSON.stringify({version:1,plans})
function change(fn){
 undo={plans:structuredClone(plans),active}
 fn()
 selected=null
 persist()
}
function persist(){
 try{localStorage.setItem(storageKey,serialize());saved=true}catch{saved=false}
 render()
 $('saved').textContent=saved?t('Uložené v zariadení','Saved on this device'):t('Uloženie zlyhalo. Exportuj JSON.','Save failed. Export JSON.')
}
function el(tag,txt='',cls=''){
 const e=document.createElement(tag);e.textContent=txt;e.className=cls;return e
}
function action(txt,fn){
 const b=el('button',txt);b.type='button';b.onclick=fn;return b
}
function render(){
 preferences()
 document.documentElement.lang=en?'en':'sk'
 const p=plans[active],m=dailyModel(p),diff=dailyModel(plans[0]).year-dailyModel(plans[1]).year
 const labels={
 lab:t('Kalkulačky','Calculators'),lang:t('EN','SK'),kicker:t('FORMA  /  Domácnosť','FORMA  /  Household'),
 files:t('Projekt','Project'),a:t('Plán A','Plan A'),b:t('Plán B','Plan B'),clone:t('Kopírovať ','Copy ')+(active?'B → A':'A → B'),
 period:t('Priemer za mesiac','Monthly average'),usage:t('Spotreba za deň','Daily use'),annual:t('Cena za rok','Yearly cost'),
 devices:t('Spotrebiče','Appliances')+' · '+p.items.length,add:t('+ Pridať','+ Add'),tariff:t('Tarifa','Tariff'),rates:t('Upraviť','Edit'),
 potential:t('Čo sa dá presunúť?','What could you shift?'),profile:t('Spotreba po hodinách','Hourly use')+' · kWh',
 price:euro(m.month),energy:num(m.kwh,3)+' kWh',year:euro(m.year),
 delta:Math.abs(diff)<0.005?t('Oba plány stoja rovnako. Skús upraviť plán B.','Both plans cost the same. Try editing B.'):
 (diff>0?t('Plán B ušetrí ','Plan B saves '):t('Plán A ušetrí ','Plan A saves '))+euro(Math.abs(diff))+t(' ročne oproti druhému plánu.',' a year compared with the other plan.'),
 method:t('Ako sa počíta odhad?','How is this estimated?'),
 notes:t('Vzorové ceny a príkony si nahraď údajmi zo svojej faktúry a merania. Pri cyklických zariadeniach zadaj priemerný príkon vrátane prestávok. Každý deň roka opakujeme rovnaký rozvrh. Za štvrťhodinu rátame W × počet kusov / 4 000 v kWh. Ročná cena je súčet dennej ceny × 365 a 12 paušálov. Graf ukazuje energiu za hodinu, nie okamžitý výkon. Tyrkysová označuje hodiny celé v druhej tarife, žltá výber. Odhad presunu mení čas jedného zariadenia bez zmeny spotreby. Neovláda zariadenia.','Replace sample values with your bill and measurements. Use average power including pauses for cycling appliances. The same schedule repeats daily. Each quarter hour consumes W × quantity / 4,000 kWh. Annual cost is daily cost × 365 plus 12 monthly fees. Bars show hourly energy, not peak power. Teal marks full hours at rate 2, yellow the selected hour. The scenario shifts one appliance without changing its usage. No hardware is controlled.'),
 privacy:t('Plány ostávajú v tomto prehliadači. Zálohuj ich cez Projekt.','Plans stay in this browser. Use Project to back up.'),
 issue:t('Spätná väzba ↗','Feedback ↗'),
 saved:saved?t('Lokálna kópia','Local copy'):t('Vzorové údaje','Example data')
 }
 for(const [id,value] of Object.entries(labels))$(id).textContent=value
 $('quick').textContent=t('Tarifa a úspory ↓','Rates and savings ↓')
 $('top').textContent=t('Späť na graf ↑','Back to chart ↑')
 $('lab').href='energia.html'+(en?'?lang=en':'')
 document.title=document.querySelector('h1').textContent=t('Spotreba domácnosti','Home energy use')
 $('a').setAttribute('aria-pressed',active===0);$('b').setAttribute('aria-pressed',active===1)
 const max=Math.max(...m.hours),peak=m.hours.indexOf(max)
 $('peak').textContent=max?t('Najviac ','Highest ')+clock(peak*4)+' · '+num(max,3)+' kWh':'—'
 function show(i){
  selected=i
  Array.from($('bars').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  const cost=m.slots.slice(i*4,i*4+4).reduce((a,v,j)=>a+v*(m.low[i*4+j]?p.night:p.day),0)
  $('hour').textContent=clock(i*4)+' – '+clock((i+1)*4)+'   ·   '+num(m.hours[i],3)+' kWh   ·   '+num(cost,4)+' €'
 }
 $('bars').replaceChildren(...m.hours.map((v,i)=>{
  const b=action('',()=>show(i)),bar=el('span')
  bar.style.height=(max?v?Math.max(1,v/max*100):0:0)+'%'
  if(m.low.slice(i*4,i*4+4).every(Boolean))b.className='low'
  b.setAttribute('aria-label',clock(i*4)+' · '+num(v,3)+' kWh')
  b.append(bar);return b
 }))
 $('times').replaceChildren(...Array.from({length:6},(_,i)=>el('span',clock(i*16))))
 show(selected??peak)
 $('list').replaceChildren(...p.items.map((d,i)=>{
  const item=el('div','','device'),toggle=el('input'),body=el('div'),r=m.rows[i]
  toggle.type='checkbox';toggle.checked=d.on;toggle.className='toggle'
  toggle.setAttribute('aria-label',localName(d));toggle.onchange=()=>{change(()=>d.on=toggle.checked);document.querySelectorAll('.toggle')[i].focus()}
  const title=el('div','','row')
  title.append(el('span',localName(d),'name'),el('b',euro(r.cost*365/12)+t(' / mes.',' / mo.'),'number'))
  title.style.justifyContent='space-between'
  const track=el('div','','track'),fill=el('div')
  fill.style.width=(m.variable?r.cost/m.variable*100:0)+'%';track.append(fill)
  const when=d.duration===96?t('celý deň','all day'):clock(d.start)+'–'+clock(d.start+d.duration)
  body.append(title,el('div',d.qty+' × '+num(d.w)+' W · '+when+' · '+num(r.kwh,3)+' kWh','muted'),track)
  const edit=action(t('Upraviť','Edit'),()=>editor(i))
  edit.setAttribute('aria-label',edit.textContent+' '+localName(d))
  item.append(toggle,body,edit);return item
 }))
 if(!p.items.length)$('list').append(el('p',t('Pridaj prvý spotrebič.','Add your first appliance.')))
 const terms=[[t('Základná cena','Base rate'),num(p.day,5)+' €/kWh']]
 if(p.from!==p.to)terms.push([clock(p.from)+'–'+clock(p.to),num(p.night,5)+' €/kWh'])
 terms.push([t('Mesačný paušál','Monthly fee'),euro(p.fixed)],[t('Spotreba za rok','Annual use'),num(m.kwh*365)+' kWh'])
 $('terms').replaceChildren(...terms.map(([label,value])=>{const row=el('div',label);row.append(el('b',value));return row}))
 const best=m.rows.reduce((a,r,i)=>r.saving>(m.rows[a]?.saving||0)?i:a,0)
 const r=m.rows[best],d=p.items[best]
 $('advice').replaceChildren()
 if(r?.saving>=0.005){
  $('advice').append(el('strong',euro(r.saving)+t(' / rok',' / year')),
   el('p',localName(d)+' · '+clock(d.start)+' → '+clock(r.best)),
   el('p',t('Modelový presun pri rovnakej dĺžke chodu. Zvoľ len čas, ktorý ti vyhovuje.','Same duration, different start. Only choose a convenient time.')),
   action(t('Vyskúšať v pláne ','Try in plan ')+'AB'[active],()=>change(()=>d.start=r.best)))
 }else $('advice').append(el('p',t('Pri tejto tarife a rozvrhu ďalší posun začiatku neprinesie úsporu. Skús upraviť príkon alebo dĺžku chodu.','Shifting start times would not reduce cost. Try changing power or duration.')))
 $('add').disabled=p.items.length>=80
 $('undo').hidden=!undo;$('undo').textContent=t('Späť','Undo')
}
const dlg=document.querySelector('dialog')
function modal(title,submit){
 $('caption').textContent=title;$('fields').replaceChildren();$('error').textContent=''
 $('save').hidden=!submit;$('delete').hidden=true
 $('save').textContent=t('Uložiť','Save')
 $('form').onsubmit=e=>{
  e.preventDefault()
  try{if(submit)submit();dlg.close()}catch{$('error').textContent=t('Skontroluj hodnoty a povolené rozsahy.','Check values and allowed ranges.')}
 }
}
function field(label,key,v,choices=null,limits=null,wide=false){
 const l=el('label',label,wide?'wide':''),x=el(choices?'select':'input');x.id='in-'+key
 if(choices)choices.forEach((s,i)=>x.add(new Option(s,i)))
 else if(limits){
  x.type='number';x.min=limits[0];x.max=limits[1];x.step=limits[2]||'any';x.inputMode='decimal'
 }else x.maxLength=48
 x.value=v;x.required=true;l.append(x);$('fields').append(l);return x
}
const val=k=>$('in-'+k).value
const times=Array.from({length:96},(_,i)=>clock(i))
function editor(i){
 const items=plans[active].items
 modal(i==null?t('Nový spotrebič','New appliance'):t('Upraviť spotrebič','Edit appliance'),()=>{
  const d={name:val('name').trim(),w:+val('w'),qty:+val('qty'),start:+val('start'),duration:+val('dur')+1,on:items[i]?.on??true}
  if(!d.name||i==null&&items.length>=80)throw Error()
  change(()=>items[i??items.length]=d)
 })
 function populate(d){
  field(t('Názov','Name'),'name',localName(d),null,null,true)
  field(t('Príkon (W)','Power (W)'),'w',d.w,null,[0.01,100000])
  field(t('Počet kusov','Quantity'),'qty',d.qty,null,[1,100,1])
  field(t('Začiatok','Start'),'start',d.start,times)
  field(t('Denne','Daily use'),'dur',d.duration-1,times.map((_,j)=>num((j+1)/4)+' h'))
 }
 if(i==null){
  const x=field(t('Predvoľba','Preset'),'preset',0,presets.map(a=>a[Number(en)]),null,true)
  x.onchange=()=>{const l=x.parentNode;$('fields').replaceChildren(l);populate(preset(+x.value))}
  populate(preset(0))
 }else{
  populate(items[i]);$('delete').hidden=false;$('delete').textContent=t('Odstrániť','Remove')
  $('delete').onclick=()=>{change(()=>items.splice(i,1));dlg.close()}
 }
 dlg.showModal()
}
$('rates').onclick=()=>{
 const p=plans[active]
 modal(t('Ceny elektriny','Electricity rates'),()=>change(()=>{
  for(const key of ['day','night','fixed','from','to'])p[key]=+val(key)
 }))
 field(t('Základ (€/kWh)','Base (€/kWh)'),'day',p.day,null,[0,100])
 field(t('Tarifa 2 (€/kWh)','Rate 2 (€/kWh)'),'night',p.night,null,[0,100])
 field(t('Tarifa 2 od','Rate 2 from'),'from',p.from,times)
 field(t('Tarifa 2 do','Rate 2 to'),'to',p.to,times)
 field(t('Mesačný paušál (€)','Monthly fee (€)'),'fixed',p.fixed,null,[0,10000],true)
 $('fields').append(el('p',t('Pre jednotnú cenu nastav oba časy rovnako.','Set both times equal for a single base rate.'),'wide muted'))
 dlg.showModal()
}
function download(name,data,type){
 const a=el('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('files').onclick=()=>{
 modal(t('Oba plány','Both plans'),null)
 const file=el('input');file.type='file';file.accept='.json';file.hidden=true
 file.onchange=async()=>{
  try{
   if(!file.files[0]||file.files[0].size>200000)throw Error()
   const imported=read(await file.files[0].text())
   if(confirm(t('Nahradiť oba plány zo zálohy?','Replace both plans with backup?'))){change(()=>plans=imported);dlg.close()}
  }catch{$('error').textContent=t('Neplatná záloha FORMA.','Invalid FORMA backup.')}
 }
 $('fields').append(action(t('Stiahnuť JSON','Save JSON'),()=>download('FORMA.json',serialize(),'application/json')),
 action(t('Načítať JSON','Load JSON'),()=>file.click()),file,
 action(t('Prázdny plán ','Clear plan ')+'AB'[active],()=>{
 if(confirm(t('Vymazať spotrebiče z vybraného plánu? Tarifa ostane.','Remove all appliances from this plan? Rates will stay.'))){change(()=>plans[active].items=[]);dlg.close()}
 }),
 action(t('Obnoviť príklad','Reset demo'),()=>{
 if(confirm(t('Obnoviť vzorové údaje v oboch plánoch?','Reset both plans?'))){change(()=>plans=[structuredClone(template),structuredClone(template)]);dlg.close()}
 }))
 dlg.showModal()
}
$('csv').onclick=()=>{
 const p=plans[active],m=dailyModel(p)
 const rows=[['Plan','Device','On','W','Qty','Start','Hours','kWh/day','EUR/year']]
 p.items.forEach((d,i)=>rows.push(['AB'[active],"'"+d.name.replace(/[\r\n]/g,' '),+d.on,d.w,d.qty,clock(d.start),d.duration/4,m.rows[i].kwh.toFixed(5),(m.rows[i].cost*365).toFixed(2)]))
 rows.push(['','Fixed','','','','','','',(p.fixed*12).toFixed(2)],['','Total','','','','','',m.kwh.toFixed(5),m.year.toFixed(2)])
 download('FORMA-'+ 'AB'[active]+'.csv','\uFEFF'+rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv')
}
const template=structuredClone(initial)
$('close').onclick=()=>dlg.close()
$('print').onclick=()=>window.print()
$('clone').onclick=()=>{if(confirm(t('Prepísať druhý plán kópiou aktuálneho?','Overwrite the other plan with this one?')))change(()=>{plans[1-active]=structuredClone(plans[active]);active=1-active})}
$('add').onclick=()=>editor(null)
$('a').onclick=()=>{active=0;selected=null;render()}
$('b').onclick=()=>{active=1;selected=null;render()}
$('lang').onclick=()=>{en=!en;render()}
$('undo').onclick=()=>{if(undo){plans=undo.plans;active=undo.active;undo=null;selected=null;persist()}}
render()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})
