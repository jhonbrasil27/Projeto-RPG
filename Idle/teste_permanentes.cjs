const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const areas=Array.from({length:16},()=>['Zona',[['A'],['B'],['C']]])
new Function('assert','areas',read('cofre.js')+'\n'+read('motor.js')+`
let serial=1
const uid=()=>String(serial++)
const v=Cofre.starter(0,uid)
const initial=Cofre.values(v)
assert.deepEqual(initial,[2,2,2,2,2])
for(let i=0;i<3;i++){
 s=fresh();switchHero(i)
 s.lv=20
 const before=[atk(),maxLife(),critical(),reduction()]
 setPermanent([14,14,14,14,14])
 ;[atk(),maxLife(),critical(),reduction()].forEach((x,j)=>assert.ok(x>before[j]))
 s.wins=4;s.g=fee();s.lv=resetLevel();[rite().shards,rite().cores]=riteCost()
 ascend()
 assert.equal(s.cycle,1)
 assert.deepEqual(s.permaBonus,[14,14,14,14,14])
 assert.equal(s.gear.filter(Boolean).length,0)
}
for(let j=0;j<80;j++){
 Cofre.change(v,{op:'open',slot:2},j*Cofre.interval,()=>.999,uid)
 const item=v.items.at(-1)
 if(j===11)assert.equal(item.q,2)
 if(j===79)assert.equal(item.q,3)
 Cofre.change(v,{op:'salvage',id:item.id},j*Cofre.interval,()=>0,uid)
}
assert.equal(v.items.length,5)
Cofre.change(v,{op:'open',slot:2},80*Cofre.interval,()=>0,uid)
const t=v.items.at(-1)
assert.equal(t.slot,2);assert.equal(t.q,4)
for(let i=0;i<5;i++)Cofre.change(v,{op:'upgrade',id:t.id})
assert.throws(()=>Cofre.change(v,{op:'upgrade',id:t.id}))
Cofre.change(v,{op:'equip',id:t.id})
assert.equal(Cofre.ranked(v)[2],4)
assert.equal(Cofre.values(v)[2],15)
for(const age of [13,14,15]){
 s=fresh();s.a=s.wins=3;s.turn=24;s.lastBlock=10
 field().age=age
 assert.equal(rupture(),16-age);tick();assert.equal(s.lastBlock,age===15?s.turn:10)
}
console.log('OK · 3 classes, renascimento, garantias, limite +5, PvP, bloqueios')
`)(assert,areas)
