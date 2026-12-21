const areas=Array.from({length:16},()=>['Zona',[['A'],['B'],['C']]])
const assert=require('node:assert/strict')
new Function('areas','assert',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
s=fresh();s.seed=45;s.lv=40
let before=atk()
for(let i=0;i<48;i++)awardCard(i)
assert(atk()>before)
for(let i=0;i<10;i++)awardCard(0)
improve(0);improve(0);improve(0)
assert.equal(archive().cards[0],3);assert.equal(archive().dust,0)
for(let i=0;i<N;i++)awardRelic(i)
equipRelic(0);equipRelic(1);equipRelic(2)
assert.deepEqual(archive().sockets,[0,1])
switchHero(2);s.wins=N;s.lv=resetLevel();[rite().shards,rite().cores]=riteCost();s.g=fee();ascend();s=JSON.parse(JSON.stringify(s))
assert.equal(archive().owned.length,16);assert.equal(archive().cards.filter(Boolean).length,48)
assert.equal(archive().stats[0],5);assert(worn(1));assert.equal(s.cycle,1)
s=fresh();s.seed=142;s.w=35
assert(openRift(0));assert(!openRift(0));s.wins=2;travel(2);switchHero(2)
assert.equal(s.a,0);assert.equal(s.hero,0);s.wins=0
seal(s.rift.symbol);for(let j=0;j<11;j++)tick()
assert(sealWindow());seal(s.rift.symbol);tick()
assert(!s.rift);assert.equal(archive().clears,1);assert(archive().cards.some(Boolean))
archive().keys=2;openRift(1);seal((s.rift.symbol+1)%3);assert.equal(archive().losses,1)
openRift(0);catchup(s.t+14000);assert.equal(archive().clears,2);assert(!s.rift)
s=fresh();s.seed=2143
for(let j=0;j<40;j++)rollArchive(j%3,false)
assert.equal(archive().keys,2)
console.log('OK • álbum, duplicatas, relíquias, classe, renascimento, Fendas, falhas e chaves')
`)(areas,assert)
new Function('areas','assert',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
s=fresh();s.seed=791
for(let i=0;i<4;i++){
 archive().keys=1;openRift(1)
 s.seed=1000;endRift()
 assert.equal(archive().dry,i+1)
}
s.wins=N;s.lv=resetLevel();[rite().shards,rite().cores]=riteCost();s.g=fee();ascend()
assert.equal(nextVaultRate(),1)
archive().keys=1;openRift(1);s.seed=1000;endRift()
assert(archive().owned.includes(0))
assert.equal(nextVaultRate(),.2)
console.log('OK • quinto cofre garantido após renascer')
`)(areas,assert)
