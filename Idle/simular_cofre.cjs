const fs=require('node:fs')
const {Cofre,League}=new Function(fs.readFileSync(__dirname+'/cofre.js','utf8')+'\n'+fs.readFileSync(__dirname+'/torneio.js','utf8')+';return {Cofre,League}')()
let seed=714154,serial=0
const uid=()=>String(++serial),rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const drops=[0,0,0,0,0]
let focus=0,rare=0,epic=0
for(let i=0;i<1000;i++){
 const v=Cofre.starter(0,uid)
 for(let j=0;j<100;j++){
  const ms=j*Cofre.interval
  Cofre.change(v,{op:'open',slot:i%5},ms,rand,uid)
  const t=v.items.at(-1)
  drops[t.q]++
  if(t.slot===i%5)focus++
  rare=Math.max(rare,v.rareDry);epic=Math.max(epic,v.dry)
  Cofre.change(v,{op:'salvage',id:t.id},ms,rand,uid)
 }
}
console.log('Baús',drops,'Alvo',focus,'Maior seca',rare,epic)
for(const [a,b] of [[1,1],[1,4],[2,4],[3,4],[4,4]]){
 const sum=[0,0,0,0]
 let score=0,finish=0
 for(let i=0;i<10000;i++){
  const x={hero:i%3,style:Math.floor(rand()*3),stats:Array(5).fill(a)}
  const y={hero:(i+1)%3,style:Math.floor(rand()*3),stats:Array(5).fill(b)}
  sum[Cofre.duel(x,y,rand).score]++
  const r=League.start(i%3,x.stats),w=20458+7*(i%666)
  while(!r.done){
   if(r.hp<=32&&r.flasks)League.act(r,w,3)
   League.act(r,w,League.counters[League.foe(r,w).type])
  }
  if(r.hp)finish++
  score+=r.score
 }
 console.log(a+'×'+b,'Vitórias',sum[3],'Empates',sum[1],'Derrotas',sum[0],'Liga',finish,'Pontos médios',Math.round(score/10000))
}
