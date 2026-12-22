const fs=require('node:fs'),assert=require('node:assert/strict')
const areas=Array.from({length:16},()=>['Região'])
new Function('areas','assert',fs.readFileSync(__dirname+'/motor.js','utf8')+`
const all=new Set()
const coast=terrainGrid(0)
for(const [x,y] of [[122,120],[70,105],[317,210],[266,77],[220,175]])assert.equal(coast.free[cell(...worldXY(0,x,y))],0)
for(const [x,y] of [[194,128],[254,144],[158,143]])assert.equal(coast.free[cell(...worldXY(0,x,y))],1)
let crossed=0,detours=0,segments=0,travelled=0
for(let z=0;z<N+newLands.length;z++){
 s=fresh();s.cycle=8;s.completed=0;migrateGear();s.a=s.wins=z;s.hero=1;s.auto=false
 const g=terrainGrid(),a=explorer()
 assert(g.tiles.length>1000&&g.tiles.length<cols*rows)
 assert(g.free[cell(a.x,a.y)])
 for(let i=0;i<36;i++){
  const kind=creatureID(region(),i)
  assert(speciesZone(kind,region()))
  all.add(kind)
  reward(3*region()+i%3,false,i)
  assert(census()[kind]>0)
 }
 const cache=supplyCache()
 destination(cache.x,cache.y)
 for(let i=0;i<80&&a.pin;i++)moveExplorer(true)
 findSupplies(a);findSupplies(a)
 assert(!supplyCache())
 assert(supplies().every(v=>v.qty===2))
 for(let trial=0;trial<100;trial++){
  const u=trial<4?landW*(trial%2):(2939*trial+z*97)%landW
  const v=trial<4?landH*(trial>>1):(1787*trial+z*53)%landH
  destination(u,v)
  if(!g.free[cell(u,v)]){assert.notDeepEqual(a.pin,[u,v]);crossed++}
  const target=a.pin
  if(routeOf(a).length>1)detours++
  for(let i=0;i<190&&a.pin;i++){
   moveExplorer(true)
   assert(g.clear(a.ox,a.oy,a.x,a.y))
   for(let j=0;j<=20;j++)assert(g.free[cell(a.ox+(a.x-a.ox)*j/20,a.oy+(a.y-a.oy)*j/20)],'colisão em '+z)
   segments++
  }
  assert.deepEqual([a.x,a.y],target,'rota incompleta em '+z+' no destino '+trial)
 }
 for(let i=0;i<1000;i++)if(moveExplorer(true)){
  assert(g.clear(a.ox,a.oy,a.x,a.y),'barreira automática em '+z)
  for(let j=0;j<=20;j++)assert(g.free[cell(a.ox+(a.x-a.ox)*j/20,a.oy+(a.y-a.oy)*j/20)],'colisão automática em '+z)
  travelled++
 }
 assert(a.step>5)
}
const hunted=new Set()
for(let z=0;z<N;z++){
 s=fresh();s.wins=s.a=z;s.w=100;s.lv=100;s.auto=false;s.seed=123
 for(let i=0;i<150;i++)tick()
 census().forEach((count,k)=>{if(count)hunted.add(k)})
}
assert.deepEqual(hunted,all)
assert.equal(all.size,55)
assert.equal(new Set(speciesNames).size,55)
assert(detours>100&&crossed>200&&travelled>23000)
console.log({especies:all.size,rotas:(N+newLands.length)*100,desvios:detours,cliquesBloqueados:crossed,segmentos:segments,passosAutomaticos:travelled})
`)(areas,assert)
