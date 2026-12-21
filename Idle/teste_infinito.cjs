const assert=require('node:assert/strict')
const areas=Array.from({length:16},(_,i)=>['Zona '+i,[['A'],['B'],['C']]])
new Function('areas','assert',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
for(const defend of [true,false]){
 s=fresh();s.seed=42;s.lv=100;s.a=s.wins=GATE-1;s.k[s.a]=req();huntToken().qty=tokenNeed()
 assert(!parry())
 challenge();assert.equal(rupture(),3)
 if(defend){assert(parry());assert(!parry())}
 for(let j=0;j<3;j++)tick()
 assert.equal(s.boss,12)
 assert.equal(rupture(),0)
 const dust=archive().dust
 s.left=1;tick()
 assert.equal(s.parried,defend);assert.equal(archive().dust,dust+(defend?3:0))
 assert.equal(s.wins,GATE)
 assert(defend?s.hit<40:s.hit>200)
}
s=fresh();s.g=fee();s.lv=11;s.wins=3
assert(!eligible())
s.lv=resetLevel();assert(!eligible());[rite().shards,rite().cores]=riteCost();assert(eligible());s.boss=12;assert(!eligible());s.boss=0
s.g--;assert(!eligible());s.g++
s.rift={};assert(!eligible());s.rift=null
ascend();assert.equal(stage(),1);assert.equal(legacyBudget(),6)
s.lv=1;s.g=fee();s.wins=4;[rite().shards,rite().cores]=riteCost()
assert(!eligible());s.lv=resetLevel();assert(eligible());assert(!applyStatus([0,0,0,0,0,0],[7,0,0,0,0,0]))
assert(applyStatus([1,1,0,0,0,3],[1,1,1,1,1,1]))
assert(agility()>0)
ascend();assert.equal(stage(),1);assert.equal(legacyBudget(),12)
assert.deepEqual(attributes(true),[1,1,1,1,1,1]);assert.equal(spent(attributes()),0)
switchHero(1);assert.equal(spent(attributes(true)),0);switchHero(0);assert.equal(stat(5),1)
s=fresh();s.cycle=2;s.attributes=[[0,0,1,0,4]];s.wins=13;[rite().shards,rite().cores]=riteCost();s.a=13;s.g=fee();s.lv=resetLevel()
assert.equal(stat(4),4);assert.equal(stat(5),0)
assert.equal(legacyBudget(),20);assert.equal(stage(),46)
ascend();assert.equal(stage(),1);assert.equal(legacyBudget(),30)
for(let n=0;n<1500;n++){
 s.lv=resetLevel();s.wins=routeLimit();[rite().shards,rite().cores]=riteCost();s.a=7;s.g=fee();s.k[7]=req();huntToken().qty=tokenNeed()
 const next=1
 challenge();assert(!s.boss)
 travel(routeLimit());assert.equal(s.a,7)
 assert(eligible());ascend()
 assert.equal(stage(),next);assert(region()>=0&&region()<16)
 assert(Number.isFinite(hp())&&hp()>0)
}
console.log('OK • fase',stage(),'• 1500 ciclos e migração')
for(let h=0;h<3;h++){
 s=fresh();s.seed=h+456;s.hero=h;s.forgeAuto=true
 for(let run=0;run<6;run++){
  let first=0
  for(let j=0;j<18000&&(!gateClosed()||!eligible());j++){
   if(j%15===0&&!s.boss&&!s.rest){
    const distribute=n=>Array.from({length:6},(_,i)=>Math.floor(n/6)+(i<n%6?1:0))
    applyStatus(distribute(statusBudget()),distribute(legacyBudget()))
    claim()
    for(const k of [0,1,3,2])train(k)
   }
   if(s.boss&&s.charge===60){s.charge=0;s.boost=10}
   tick()
   if(!first&&eligible())first=s.turn
  }
  console.log(classes[h],run+1,stage(),s.wins,s.lv,s.g,first,s.turn)
  assert.equal(s.wins,routeLimit());assert(eligible());assert(first)
  const wins=s.wins,here=s.a
  for(let j=0;j<100;j++)tick()
  assert.equal(s.wins,wins);assert(s.a<=here)
  ascend();assert.equal(stage(),1);assert.equal(region(),0)
  s=JSON.parse(JSON.stringify(s))
 }
}
`)(areas,assert)
