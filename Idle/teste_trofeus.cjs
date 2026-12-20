const assert=require('node:assert/strict')
const areas=Array.from({length:16},()=>['Região',[['A'],['B'],['C']]])
new Function('assert','areas',require('node:fs').readFileSync(__dirname+'/motor.js','utf8')+`
s=fresh();s.seed=345;s.auto=false;s.k[0]=req()
challenge();assert.equal(s.boss,0)
for(let i=0;i<16;i++){
 s=fresh();s.completed=i;s.seed=71
 const m=huntToken()
 for(let j=0;j<tokenNeed();j++){
  const q=m.qty
  for(let k=0;k<18&&m.qty===q;k++)mapDrop()
  assert.equal(m.qty,q+1)
 }
 challenge();assert.equal(s.boss,0)
 s.k[0]=req();challenge();assert.equal(s.boss,15)
}
s=fresh();s.wins=1;s.a=1;s.life=1;huntToken().qty=1
field().age=15;tick();assert.equal(s.rest,12)
assert.equal(s.losses[0].cause,'Emboscada')
assert.equal(huntToken().qty,1)
travel(0);travel(1);assert.equal(huntToken().qty,1)
for(let j=0;j<12;j++)tick()
assert.equal(s.rest,0)
field().age=15;assert.equal(parry(),true);tick();assert.ok(s.life>0)
s.camp=true;s.g=0;assert.equal(returnCamp(),false)
s.g=cost();assert.equal(returnCamp(),true);assert.equal(s.g,0)
assert.equal(returnCamp(),false)
console.log('OK · 16 troféus, bloqueios, proteção contra azar, morte, recuo e resgate')
`)(assert,areas)
