const assert=require('node:assert/strict')
const areas=Array.from({length:8},()=>['Zona',[['A'],['B'],['C']]])
eval(require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
s.seed=77
for(let i=0;i<3;i++){s.k[0]=i;for(let n=0;n<60;n++)loot()}
assert(s.gear.length===12&&s.gear.every((g,i)=>g.j===i&&g.v>0))
for(const item of [...s.bag]){equip(item.uid);assert.equal(s.gear[item.j].uid,item.uid)}
const old=s.gear.slice(0,3);s.gear=old.slice();migrateGear()
assert.deepEqual(old,s.gear.slice(0,3));assert.equal(s.gear.length,12)
for(let i=0;i<20;i++){
 s.g=fee()+77;ascend();assert.equal(s.cycle,i)
 s.wins=8;s.g=fee()-1;ascend();assert.equal(s.cycle,i)
 assert.equal(s.g,2499+i*1250)
 s.g+=78;ascend();assert.equal(s.cycle,i+1);assert.equal(s.g,77)
}
console.log('OK')
`)
