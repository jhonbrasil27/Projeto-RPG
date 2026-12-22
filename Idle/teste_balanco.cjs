const fs=require('node:fs'),assert=require('node:assert/strict')
new Function('areas','assert',fs.readFileSync(__dirname+'/motor.js','utf8')+`
s=fresh()
for(let h=0;h<classes.length;h++){
 s.hero=h
 assert.equal(campaignGuard(),[0,.14,0,.14,0,.20,0,.16,0][h])
 s.rift={};assert.equal(campaignGuard(),0);s.rift=null
}
s=fresh();s.tickTime=99;s.pass={start:100,end:200}
assert.equal(dropChance(.10),.10)
s.tickTime=100;assert(Math.abs(dropChance(.10)-.15)<1e-9);assert.equal(dropChance(.99),1)
s.tickTime=200;assert.equal(dropChance(.10),.10)
s=fresh();s.g=50000;s.seed=71234;s.life=maxLife()
assert.equal(goalKind(),-1)
for(const i of [null,-1,6,1.5,'1'])assert(!planAura(i))
assert(planAura(0));assert.equal(s.g,50000)
const initial=s.g
reward(0,false)
assert.equal(auraReserve(),Math.floor((s.g-initial)/5))
market().savedFifths=500000
assert.equal(auraReserve(),8000)
s.lv=resetLevel();s.g=fee()+1400
assert.equal(auraReserve(),1400)
assert.equal(forgeReserve(),s.g)
s.g=fee()+8000
s.forgeAuto=true;s.turn=9;tick()
assert.equal(s.w,0)
s.g=fee()+8000;s.lv=resetLevel();[rite().shards,rite().cores]=riteCost()
assert(ascend());s=JSON.parse(JSON.stringify(s))
assert.equal(goalKind(),0);assert.equal(s.g,8000)
assert(planAura(1));assert.equal(auraReserve(),0)
assert(!negotiate('buy',1));assert.equal(goalKind(),1)
assert(planAura(1));assert.equal(goalKind(),-1)
assert(planAura(0));assert(negotiate('buy',0))
assert.equal(s.g,0);assert.equal(goalKind(),-1)
console.log('OK · classes, fenda, VIP, meta da loja, forja, renascimento e compra')
`)(Array.from({length:16},()=>['Área']),assert)
