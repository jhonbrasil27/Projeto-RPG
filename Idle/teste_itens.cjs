const assert=require('node:assert/strict')
const areas=Array.from({length:16},()=>['Zona',[['A'],['B'],['C']]])
eval(require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
s.seed=77
for(let i=0;i<3;i++){s.k[0]=i;for(let n=0;n<60;n++)loot()}
assert(s.gear.length===12&&s.gear.every((g,i)=>allowed(i)?g.j===i&&g.v>0:!g))
for(const item of [...s.bag]){equip(item.uid);assert.equal(s.gear[item.j].uid,item.uid)}
const old=s.gear.slice(0,3);s.gear=old.slice();migrateGear()
assert.deepEqual(old,s.gear.slice(0,3));assert.equal(s.gear.length,12)
for(let i=0;i<20;i++){
 s.g=fee()+77;ascend();assert.equal(s.cycle,i)
 s.wins=16;s.lv=resetLevel();[rite().shards,rite().cores]=riteCost();s.g=fee()-1;ascend();assert.equal(s.cycle,i)
 assert.equal(s.g,31999+18000*i+3200*i*i)
 s.g+=78;ascend();assert.equal(s.cycle,i+1);assert.equal(s.g,77)
}
console.log('OK')
`)
new Function("areas","assert",require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
s=fresh()
s.seed=173
s.gear=baseGear.map((v,j)=>({v,j,uid:++s.uid,q:0}))
s.k.length=8;s.book.length=24;s.wins=8
delete s.version
migrateGear()
assert.equal(s.k.length,16);assert.equal(s.book.length,48)
assert.equal(s.gear.filter(Boolean).length,10)
assert(!s.gear[5]&&!s.gear[6]);assert(s.lockers[1][5]&&s.lockers[2][6])
const blade=s.gear[0]
training().xp=80;train(0);slot(0)
for(const h of [1,2,0]){
 switchHero(h)
 if(h!==0)assert.equal(loadout().length,0)
 for(let n=0;n<40;n++){s.k[0]=n;loot()}
 assert.equal(s.gear.filter(Boolean).length,10)
 assert(s.gear.every(o=>!o||compatible(o)))
}
assert.deepEqual(loadout(),[0])
s=fresh()
s.bag=[{...blade,lock:true,owner:1}]
equip(blade.uid);sell(blade.uid);assert.equal(s.bag.length,1)
s.gear[0]={owner:0,j:0,q:3,v:999,uid:80}
s.sale=2
for(let i=0;i<200;i++)loot()
assert(s.sold>0&&s.g>0);assert(s.bag.some(it=>it.lock))
s.book[0]=8;s.book[2]=40;s.book[1]=100;s.book[11]=45
s.assist=2;selectParty();assert.deepEqual(s.party,[1,11])
s.assist=1;selectParty();assert.deepEqual(s.party,[2,0])
s=fresh();const base=hp();s.cycle=10;assert(hp()>base*3)
s.g=fee()+cost();s.forgeAuto=true;for(let i=0;i<10;i++)tick()
assert.equal(s.w,1);assert(s.g>=fee())
console.log('Migração, troca de classe, venda, aliados, dificuldade e forja OK')
`)(areas,assert)
