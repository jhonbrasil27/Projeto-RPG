// Simula a luta, a forja e a progressão de cada classe no motor de campanha.
const assert=require('node:assert/strict')
const areas=Array.from({length:16},(_,i)=>['Região '+i])
new Function('areas','assert',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
assert.deepEqual([fee(0),fee(1),fee(2)],[32000,53200,80800])
assert.deepEqual([resetLevel(0),resetLevel(1),resetLevel(2)],[50,65,80])
for(let r=0;r<100;r++){
 s=fresh();s.completed=0;s.cycle=r;s.wins=routeLimit();s.lv=resetLevel()-1;s.g=fee()+7
 ;[rite().shards,rite().cores]=riteCost()
 assert(!eligible());assert(!ascend(0))
 s.lv++;assert(eligible());assert(!ascend(-1));assert(!ascend(3));assert(!ascend(1.3))
 assert.equal(s.g,fee()+7)
 s.g=fee()-1;assert(!eligible());s.g+=8
 rite().cores--;assert(!eligible());rite().cores++
 rite().shards--;assert(!eligible());rite().shards++
 s.wins=0;assert(eligible())
 assert(ascend(r%3));assert(!ascend())
 assert.equal(s.lv,1);assert.equal(s.g,7);assert.equal(stage(),1);assert.equal(s.wins,0)
 assert.equal(s.k.length,N+r+1);assert.equal(blessingPct(r%3),5)
 assert(fee()>fee(r)&&resetLevel()>resetLevel(r))
 s.wins=routeLimit()-1;travel(s.wins)
 assert.equal(s.a,N+r);assert(Number.isFinite(hp()));assert(terrainGrid().free[cell(explorer().x,explorer().y)])
 assert(mapName().length>0)
}
const results=[]
for(let h=0;h<classes.length;h++){
 s=fresh();s.seed=h+12543;s.hero=h;s.forgeAuto=true
 for(let r=0;r<9;r++){
  let first=0
  for(let j=0;j<40000&&(!eligible()||!gateClosed());j++){
   if(j%15===0&&!s.boss&&!s.rest){
    const build=n=>Array.from({length:6},(_,i)=>Math.floor(n/6)+(i<n%6?1:0))
    applyStatus(build(statusBudget()),build(legacyBudget()))
    claim()
    for(const k of [0,1,3,2])train(k)
   }
   if(s.boss&&s.charge===60){s.charge=0;s.boost=10}
   if(rupture())parry()
   tick()
   if(!first&&eligible())first=s.turn
  }
  const chosen=(h+r)%3,prior=blessingPct(chosen)
  const record=[classes[h],r+1,resetLevel(),fee(),routeLimit(),s.wins,s.lv,s.g,first,s.turn,blessings[chosen]]
  console.log(record.join(';'))
  assert(eligible()&&gateClosed(),record.toString())
  assert(ascend(chosen))
  s=JSON.parse(JSON.stringify(s))
  assert.equal(blessingPct(chosen),prior+5)
  assert.equal(s.k.length,routeLimit());assert.equal(s.a,0)
  results.push(record)
 }
}
assert.equal(results.length,81)
`)(areas,assert)
