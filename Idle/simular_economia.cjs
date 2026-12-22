const fs=require('node:fs'),assert=require('node:assert/strict')
const C=new Function(fs.readFileSync(__dirname+'/cofre.js','utf8')+';return Cofre')()
const names=['Paladino','Arqueira','Feiticeira','Duelista','Mago de Cura','Assassina','Necromante','Berserker','Barda']
let serial=0
const uid=()=>String(++serial)
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
let baseline
for(const vip of [false,true]){
 const sequence=[],counts=[0,0,0,0,0],random=rng(5521)
 for(let i=0;i<1000;i++){
  const v=C.starter(0,uid)
  if(vip)C.change(v,{op:'previewVIP'},0,random,uid)
  for(let j=0;j<100;j++){
   const now=C.interval*j
   C.change(v,{op:'open',slot:i%5},now,random,uid)
   assert.equal(C.paid(v,now),vip)
   const t=v.items.at(-1)
   counts[t.q]++
   sequence.push(t.q*10+t.slot)
   C.change(v,{op:'salvage',id:t.id},now,random,uid)
  }
 }
 console.log(vip?'VIP':'Normal',counts.slice(1))
 assert.ok(Math.abs(counts[4]-200)<65)
 if(!vip)baseline=sequence
 else assert.deepEqual(sequence,baseline,'VIP alterou raridade ou espaço de equipamento permanente')
}
const random=rng(152991)
const stats=names.map(()=>[0,0,0,0])
for(let i=0;i<9;i++)for(let j=0;j<9;j++)for(let n=0;n<3000;n++){
 const build=(hero,style)=>({hero,style,stats:Array(5).fill(1+(n%4))})
 const r=C.duel(build(i,n%3),build(j,(n/3|0)%3),random)
 stats[i][r.score]++
}
console.log('Classe | Vitórias | Empates | Derrotas | % vitórias em 27.000 duelos')
for(const [i,[loss,tie,,win]] of stats.entries()){
 console.log(names[i],win,tie,loss,(win/270).toFixed(2))
 assert.equal(win+tie+loss,27000)
 for(const n of [win,tie,loss])assert.ok(Math.abs(n-9000)<=18)
}
