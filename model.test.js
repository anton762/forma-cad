const test=require('node:test'),assert=require('node:assert/strict')
const {calculate}=require('./model')
for(const [k,v,n] of [[0,[10,450,1050],4725],[0,[12,450,1050],5670],[1,['5,0',80,92,500],7.36],[1,[8,80,92,500],11.776],[2,[120,10,55,90],6.97666666667],[2,[1,0,10,100],0.01162777778],[3,[30,'0,22',20,-10],198],[3,[30,1.2,20,-10],1080]])
 test('model '+k+' → '+n,()=>assert.ok(Math.abs(calculate(k,v)-n)<1e-8))
for(const [k,v] of [[0,[1.5,450,1050]],[0,['',1,1]],[0,[1,'NaN',1]],[1,[1,101,90,10]],[1,[1,80,90,0]],[1,[1,80,0,10]],[2,[120,60,55,90]],[2,[120,0,110,90]],[3,[1,-1,20,-2]],[3,[1,1,5,5]],[3,[1,1,-1,5]]])
 test('reject '+k+' '+v,()=>assert.throws(()=>calculate(k,v)))
for(const [k,v,n] of [
 [4,[60,5,365,'0,20'],21.90],[4,[9,5,365,0.2],3.285],[4,[1000,24,366,1],8784],
 [5,[6000,5000,50,0.2,0.05,50],6000/575],[5,[6000,5000,75,0.2,0.05,50],6000/762.5],
 [5,[1000,1000,100,0.2,0,0],5],[5,[5000,2000,0,0.2,0,0],Infinity],
 [5,[5000,1000,50,0.2,0,101],Infinity]])
 test('household '+v,()=>assert.ok(calculate(k,v)===n || Math.abs(calculate(k,v)-n)<1e-9))
for(const [k,v] of [[4,[60,25,30,1]],[4,[60,2,1.5,1]],[4,[60,2,367,1]],[5,[6000,5000,101,0.2,0,0]],[5,[6000,5000,50,0.2,0,-1]]])
 test('invalid household '+v,()=>assert.throws(()=>calculate(k,v)))

const {dailyModel,validatePlan}=require('./household')
const setup=(device={},tariff={})=>({day:.22,night:.14,fixed:6,from:88,to:24,
 items:[{name:'Device',w:1000,qty:1,start:72,duration:4,on:true,...device}],...tariff})
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b)
test('one hour plus monthly fixed fee',()=>close(dailyModel(setup()).year,152.3))
test('full day, two prices',()=>{
 const m=dailyModel(setup({duration:96}))
 close(m.variable,16*.22+8*.14);close(m.kwh,24);close(m.rows[0].saving,0)
})
test('midnight wrap',()=>{
 const m=dailyModel(setup({start:95,duration:3}))
 close(m.hours[23],.25);close(m.hours[0],.5);close(m.variable,.75*.14)
})
test('quarter hour at boundary',()=>close(dailyModel(setup({start:87,duration:2})).variable,.25*(.22+.14)))
test('rate 2 same start/end means base all day',()=>close(dailyModel(setup({start:0},{from:0,to:0})).variable,.22))
test('daytime discount',()=>close(dailyModel(setup({start:48},{from:40,to:52})).variable,.14))
test('off devices and fixed fees',()=>{
 const m=dailyModel(setup({on:false}));close(m.kwh,0);close(m.year,72);close(m.rows[0].saving,0)
})
test('annual savings from moving water heating',()=>{
 const r=dailyModel(setup({w:1600,duration:8})).rows[0]
 close(r.saving,93.44);assert.equal(r.best,88)
})
test('empty list',()=>close(dailyModel(setup({},{items:[]})).month,6))
test('quantity and partial hour',()=>close(dailyModel(setup({qty:8,w:9,duration:3})).kwh,.054))
test('optimizer agrees with brute force for varied rates and durations',()=>{
 for(const [from,to] of [[88,24],[13,50],[8,8]])for(const night of [0,.15,.38])for(const duration of [1,11,45,95,96]){
  const m=dailyModel(setup({duration},{from,to,night}))
  const prices=m.low.map(low=>low?night:.22)
  const costs=prices.map((_,i)=>prices.concat(prices).slice(i,i+duration).reduce((a,v)=>a+v/4,0))
  close(costs[m.rows[0].best],Math.min(...costs))
 }
})
for(const data of [{duration:97},{qty:0},{start:-1},{w:Infinity},{name:''},{on:1},{start:1.5}]){
 test('invalid device '+JSON.stringify(data),()=>assert.throws(()=>validatePlan(setup(data))))
}
