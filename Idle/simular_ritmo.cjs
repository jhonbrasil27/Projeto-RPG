// Duas horas de jogo por conta. Sem injetar nível, equipamentos, adena ou materiais.
// SEMENTE altera a amostra. REPOSICAO=0/1/2/5 ativa o resgate real e fixa o teto de poções.
const fs=require('node:fs')
const areas=Array.from({length:16},(_,i)=>['Mapa '+i])
new Function('areas','count','hours','seed','rate',fs.readFileSync(process.argv[2]||__dirname+'/motor.js','utf8')+`
console.log('conta;classe;minutos;renascimentos;primeiro_min;melhor_fase;mortes;nivel;fragmentos;nucleos')
for(let i=0;i<count;i++){
 s=fresh();s.seed=seed+9811*i;if(rate!==null){s.autoQuest=true;s.refillRate=rate}s.hero=i%classes.length;s.forgeAuto=true;s.beginner=classes.map(()=>true);assignFree()
 let first=0,best=1
 for(let t=1;t<=4000*hours;t++){
  if(t%15===1&&!s.boss&&!s.rest){
   if(rate===null)claim()
   for(const k of [0,1,3,2])train(k)
  }
  tick()
  best=Math.max(best,s.a+1)
  if(eligible()){
   first||=t
   if(!ascend((i+s.cycle)%3))throw Error('ritual')
  }
  if(t%2000===0)console.log([i,classes[s.hero],t*.015,s.cycle,Number((first*.015).toFixed(3)),best,training().deaths,s.lv,rite().shards,rite().cores].join(';'))
 }
}
`)(areas,Number(process.argv[3]||9),Number(process.argv[4]||2),Number(process.env.SEMENTE||12543),process.env.REPOSICAO==null?null:Number(process.env.REPOSICAO))
