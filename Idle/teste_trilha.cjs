const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const areas=Array.from({length:16},()=>['Zona',[['A'],['B'],['C']]])
new Function('assert','areas',read('cofre.js')+'\n'+read('motor.js')+`
let serial=0
const uid=()=>String(++serial)
const v=Cofre.starter(0,uid)
const begin={op:'explore',qty:1,id:0},hold={op:'holdAsset',asset:'dawn',qty:1,price:990}
assert.throws(()=>Cofre.change(v,hold,0,()=>0,uid))
assert.throws(()=>Cofre.change(v,begin,0,()=>0,uid))
v.vip=1e9
Cofre.change(v,begin,1000,()=>.001,uid)
assert.ok(!v.traces)
assert.throws(()=>Cofre.change(v,begin,2000,()=>0,uid))
Cofre.change(v,{...begin,id:1},2000,()=>0,uid)
assert.equal(v.traces.length,1)
assert.equal(v.trail.total,2)
const found={op:'discover',id:v.traces[0].id}
assert.throws(()=>Cofre.change(v,found,2000,()=>0,uid))
Cofre.change(v,found,4000,()=>0,uid)
assert.throws(()=>Cofre.change(v,found,6000,()=>0,uid))
assert.ok(Cofre.blessed(v))
s.blessing=true;s.g=fee();s.wins=4;s.lv=resetLevel();[rite().shards,rite().cores]=riteCost();ascend()
assert.ok(s.blessing);assert.equal(s.cycle,1)
const rank=Cofre.ranked(v)
Cofre.change(v,hold,4500,()=>0,uid)
assert.ok(!Cofre.blessed(v))
assert.deepEqual(Cofre.ranked(v),rank)
Cofre.change(v,{op:'releaseAsset',asset:'dawn'},4700,()=>0,uid)
assert.ok(Cofre.blessed(v))
let hits=0
for(let i=0;i<100000;i++)if(Cofre.hiddenDraw(()=>i/2**32))hits++
assert.equal(hits,1)
s=fresh();s.w=60;s.auto=false
destination(0,0);for(let j=0;j<10;j++)tick()
assert.equal(s.waitingHunts,1);assert.equal(s.k[0],10+s.pathKills)
assert.ok(explorer().x<1615)
const oldX=explorer().x
s.paused=true;catchup(s.t+90000)
assert.equal(s.waitingHunts,1);assert.equal(explorer().x,oldX)
s.paused=false;s.rest=12;tick()
assert.equal(explorer().x,oldX)
console.log('OK · combate, pausa, sorteio, repetição, VIP, renascimento, RMT e PvP')
`)(assert,areas)
