const assert=require('node:assert/strict')
const areas=Array.from({length:16},(_,i)=>['Região '+i])
new Function('areas','assert',require('node:fs').readFileSync(__dirname+'/motor.js','utf8')+`
s=fresh()
for(let c=0;c<=100;c++){
 for(let level=1;level<=15;level++)assert.equal(xpToLevel(level,c),level*50)
 assert(xpToLevel(50,c)>50*50)
 assert(xpToLevel(51,c)>xpToLevel(50,c))
 s.cycle=c;s.wins=s.a=routeLimit()-1
 assert.equal(routeXP(),0)
 s.wins++
 assert.equal(routeXP(),Math.min(100,15*c))
 s.a--;assert.equal(routeXP(),0)
 s.a++;s.rift={};assert.equal(routeXP(),0);assert.equal(threat(),0)
 s.rift=null
}
s=fresh();s.a=0;assert.equal(threat(),0)
s.a=4;const first=threat()
s.a=12;assert(threat()>first)
const before=hp()
for(let i=0;i<10;i++)learn()
assert(hp()<before)
s=fresh();s.walk={stage:stage(),mapped:true,x:0,y:0}
const a=explorer()
assert.equal(a.terrainVersion,2);assert(terrainGrid().free[cell(a.x,a.y)])
assert.strictEqual(explorer(),a)
console.log('OK • curva de XP, bônus da rota, pressão, recuperação e migração do mapa')
`)(areas,assert)
