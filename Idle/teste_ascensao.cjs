const fs=require('node:fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const areas=Array.from({length:16},()=>['Mapa'])
new Function('areas','assert',read('motor.js')+'\n'+read('cofre.js')+`
let seq=0
const uid=()=>String(++seq)
s=fresh()
assert(!changeFate('specialty',0))
for(let hero=0;hero<9;hero++)for(let path=0;path<3;path++){
 s=fresh();s.hero=hero;s.seed=43;s.cycle=100;s.g=1e7
 assert(changeFate('specialty',path))
 assert.equal(vocation(),hero*3+path)
 assert(changeFate('rune',1))
 training().slots=[1,3]
 assert(changeFate('page'));assert(!loadout().length)
 assert(changeFate('page'));assert.deepEqual(loadout(),[1,3])
 const old=atk();assert(changeFate('polish'));assert(atk()>old)
 for(let n=0;n<160;n++)tick()
 assert(Number.isFinite(s.life)&&Number.isFinite(s.damage))
}
s=fresh()
const v=Cofre.starter(1,uid),p=Cofre.make(2,3,uid())
v.items.push(p)
Cofre.change(v,{op:'aspect',id:p.id,slot:1},1,Math.random,uid)
assert.equal(v.shards,2)
Cofre.change(v,{op:'equip',id:p.id},1,Math.random,uid)
assert(Cofre.enchants(v)[0]>=6)
for(let i=0;i<1000;i++){
 const q=[]
 for(const vip of [false,true]){
  const x=Cofre.starter(1,uid)
  if(vip)Cofre.change(x,{op:'previewVIP'},1,Math.random,uid)
  Cofre.change(x,{op:'open',slot:1},1000000,()=>i/1000,uid)
  q.push(x.items.at(-1).q)
 }
 assert.equal(q[0],q[1])
}
const plain=cardRate(2)
s.tickTime=100;s.pass={start:1,end:200}
assert.equal(cardRate(2),plain);assert.equal(nextVaultRate(),.2)
for(let i=0;i<5;i++){
 s=fresh();s.a=11+i;s.boss=15;s.lv=120;s.mp=100;s.damage=5000
 assert.equal(rivalKind(),i)
 let loss=0
 for(;s.boss;s.boss--)loss+=rivalHit()
 assert(i===0?s.mp===40:loss>0)
}
console.log('OK • 27 vocações, páginas, refino, afinidade, 5 guardiões e 1.000 pares de baús')
`)(areas,assert)
