const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const areas=Array.from({length:16},(_,i)=>['Mapa '+i,[['A'],['B'],['C']]])
new Function('areas','assert',read('motor.js')+'\n'+read('reservas.js')+`
let signature=''
assert.equal(classes.length,9)
for(let i=0;i<9;i++){
 s=fresh();s.beginner=classes.map(()=>true);switchHero(i);assignFree()
 assert.equal(s.hero,i)
 assert.equal(spent(attributes()),statusBudget())
 assert.equal(slots.filter((_,j)=>allowed(j)).length,10)
 for(let k=0;k<20;k++)assert.ok(talent(k)?.[1])
 for(let path=0;path<2;path++){
  training().path=path
  for(let j=0;j<40;j++){tick();assert.ok(Number.isFinite(s.life)&&Number.isFinite(atk()))}
 }
 assert.ok(kills()>0)
 s.boss=0;s.rest=0;s.cycle=30
 const r=raidStart(0)
 for(let j=0;j<10&&!r.done;j++)raidStep(r)
 assert.ok(Number.isFinite(r.hp))
}
const exp=paid=>{
 s=fresh();s.smart=false;s.seed=49;s.run={kills:0,xp:0,gold:0}
 if(paid)s.pass={start:1,end:Date.now()+100000}
 for(let i=0;i<5;i++)reward(1,false)
 return s.run.xp
}
assert.equal(exp(false),40)
assert.equal(exp(true),48)
assert.ok(Math.abs(dropChance(.10)-.15)<1e-9)
s.tickTime=s.pass.end
assert.equal(dropChance(.10),.10)
s=fresh();s.assist=0;s.book[1]=3;s.party=[1];s.g=2000;awardCard(0);awardRelic(1);equipRelic(1)
archive().dust=4;guild().stock[2]=50;guild().rank[1]=3
training().xp=80;train(0);grantSeal(0,'teste')
const list=['card0','relic1','ally1','adena','keys','dust','rank1','stock2','aura1','school0']
for(const key of list)assert.ok(moveGood(key,1234),key)
assert.equal(s.party.length,0)
assert.equal(archive().stats[0],0)
assert.equal(guild().rank[1],0)
assert.equal(worn(1),false)
assert.equal(training().r[0],0)
assert.equal(moveGood('attributes',200),false)
assert.equal(moveGood('heritage',1000),false)
assert.equal(moveGood('legacyPoints',1000),false)
s.g+=fee();s.wins=4;s.lv=resetLevel();[rite().shards,rite().cores]=riteCost();ascend()
assert.equal(s.cycle,1)
for(const key of list)assert.ok(moveGood(key,0),key)
assert.equal(s.g,2000);assert.equal(archive().dust,4);assert.equal(guild().rank[1],3)
assert.equal(archive().stats[0],.5);assert.equal(training().r[0],1)
s=fresh();s.k[0]=req();huntToken().qty=tokenNeed();s.goal='prep'
challenge();assert.equal(s.boss,0)
for(let i=0;i<5;i++)reward(0,false)
s.life=1;challenge();assert.equal(s.boss,15);assert.equal(s.life,maxLife());assert.ok(s.ward)
console.log('OK · 9 classes, XP, drops, 10 tipos de reserva, exclusão dos status, renascimento e preparação')
`)(areas,assert)
