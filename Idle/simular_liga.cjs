// Cada grupo de 15 combina cinco estratégias e três classes na mesma semana.
const fs=require('node:fs')
const game=new Function(fs.readFileSync(__dirname+'/torneio.js','utf8')+';return League')()
const profiles=['Impulsivo','Muralha','Caçador de pontos','Leitor de golpes','Adaptável']
const stats=profiles.map(()=>Array.from({length:3},()=>[]))
for(let i=0;i<Number(process.argv[2]||10000);i++){
 const hero=Math.floor(i/5)%3,p=i%5,week=20458+7*Math.floor(i/15)
 const r=game.start(hero)
 let seed=(i*13007+week)>>>0
 while(!r.done){
  const opts=[0,1,2].map(m=>({...game.odds(r,week,m),m}))
  const correct=opts.find(o=>o.correct)
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const safest=opts.reduce((a,b)=>a.loss<b.loss?a:b)
  const best=opts.reduce((a,b)=>a.points>b.points?a:b)
  const budget=(r.hp+32*r.flasks-1)/(13-r.stage)
  const safeBurst=opts.filter(o=>o.loss<=budget*.93&&o.loss<r.hp).sort((a,b)=>b.points-a.points)[0]||safest
  const choice=[opts[seed%3],opts[1],best,correct,safeBurst][p]
  if(r.flasks&&r.hp<game.maxHP[hero]&&(choice.loss>=r.hp||r.hp<22)&&p!==0)game.act(r,week,3)
  game.act(r,week,choice.m)
 }
 stats[p][hero].push(r)
}
console.log('perfil,classe,entradas,vitoria_pct,aura_pct,media_pontos,recorde')
stats.forEach((rows,p)=>rows.forEach((list,h)=>{
 const pc=f=>+(100*list.filter(f).length/list.length).toFixed(1)
 console.log([profiles[p],['Paladino','Arqueira','Feiticeira'][h],list.length,pc(r=>r.hp>0),pc(r=>r.score>=1200),Math.round(list.reduce((n,r)=>n+r.score,0)/list.length),Math.max(...list.map(r=>r.score))].join(','))
}))
