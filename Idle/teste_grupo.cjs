const assert=require('node:assert/strict')
const areas=Array.from({length:16},()=>['Zona',[['A'],['B'],['C']]])
new Function('areas','assert',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
s=fresh();s.lv=6
assert.equal(statusBudget(),20)
const start=atk(),life=maxLife(),crit=critical()
assert(!applyStatus([21,0,0,0,0]))
assert(!applyStatus([-1,0,0,0,0]))
assert(!applyStatus([.25,0,0,0,0]))
s.life=50
assert(applyStatus([5,6,3,4,2]))
assert(atk()>start&&maxLife()>life&&critical()>crit&&reduction()>0&&focusBonus()>0)
assert(s.life/maxLife()<=50/life)
switchHero(1);assert.equal(spent(attributes()),0)
switchHero(0);assert.equal(spent(attributes()),20)
s=JSON.parse(JSON.stringify(s));assert.equal(spent(attributes()),20)
s.wins=N;s.lv=resetLevel();[rite().shards,rite().cores]=riteCost();s.g=fee();ascend();assert.equal(spent(attributes()),0)
for(let i=0;i<3;i++){
 s=fresh()
 assert.equal(raidStart(i),null);s.cycle=30;s.lv=[2,16,37][i];s.w=[5,14,25][i]
 let r=raidStart(i)
 assert.equal(r.members.length,5)
 while(!r.done)raidStep(r)
 console.log(raidNames[i],r.round,r.won,r.prize)
 assert(r.won)
 const balance=archive().dust
 assert.equal(balance,2+2*i)
 r=raidStart(i);while(!r.done)raidStep(r)
 assert.equal(archive().dust,balance)
 assert.ok(r.dodged>0);assert.equal(r.missed,false)
}
console.log('OK')
`)(areas,assert)
