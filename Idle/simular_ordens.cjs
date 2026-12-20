// Uso: node simular_ordens.cjs [campanhas] [turnos] [motor salvo antes das mudanças]
const fs=require('node:fs')
const engine=fs.readFileSync(process.argv[4]||__dirname+'/motor.js','utf8')
const areas=Array.from({length:16},(_,i)=>['Mapa '+i,[['A'],['B'],['C']]])
new Function('areas','count','limit',engine+`
const profiles=['Desatento','Iniciante','Ferreiro','Agressivo','Defensivo','Estrategista']
const totals=Array.from({length:classes.length*2},()=>[])
for(let n=0;n<count;n++){
 const p=[1,2,3,4,5][Math.floor(n/18)%5],k=Math.floor(n/90)*classes.length+Math.floor(n/2)%classes.length
 s=fresh();s.seed=(104729*k+307)>>>0;s.hero=k%classes.length
 if(n%2)s.pass={start:1,end:Date.now()+86400000};s.forgeAuto=p>=2;s.beginner=Array(classes.length).fill(p>0);assignFree()
 const shields=[0,0,0,0,1,.86][p],delta=[0,90,36,24,24,12][p]
 let waiting=0,maxStall=0,last=0,first=0,deathsEarly=0,ready=0,locks=0
 for(let t=0;t<limit&&!gateClosed();t++){
  if(delta&&t%delta===0&&!s.rest&&!s.boss){
   claim()
   if(p===1&&s.camp&&typeof returnCamp==="function")returnCamp()
   if(p>=3){
    for(const i of (p===4?[3,1,0,2]:[0,2,3,1]))train(i)
    for(const j of (p===4?[3,2]:[1,5]))if(!loadout().includes(j))slot(j)
    if(p===5)for(let i=0;i<3;i++)upgrade(i)
    if(typeof changeHunt==='function'&&!!s.risky!==(p===3||(p===5&&s.life>maxLife()*.62&&s.a<6)))changeHunt()
   }
  }
  if(p>=2&&s.boss&&s.charge===60){s.charge=0;s.boost=10}
  if(rupture()===2&&((k*41+t*17)%100)/100<shields)parry()
  const old=s.wins
  if(typeof huntToken==='function'&&s.a===s.wins&&s.k[s.a]>=req()&&!hasKey()){waiting++;locks|=1<<s.a}
  tick()
  if(old<4&&s.rest===12)deathsEarly++
  if(!ready&&eligible())ready=s.turn
  if(old<s.wins){if(!old)first=s.turn;maxStall=Math.max(maxStall,s.turn-last);last=s.turn}
 }
 totals[s.hero*2+n%2].push([s.wins,training().deaths,deathsEarly,first,s.turn,waiting,Math.max(maxStall,s.turn-last),Number(gateClosed()),Number(!!ready),Number(!!locks),Number(s.camp||false),Number(training().deaths>0)])
}
const mean=(a,j)=>+(a.reduce((n,r)=>n+r[j],0)/a.length).toFixed(3)
const pct=(a,j,q)=>a.map(r=>r[j]).sort((a,b)=>a-b)[Math.floor(q*a.length)]
console.log('classe,vip,n,chefes,mortes,mortes_antes_4,primeiro_chefe_s,tempo_medio_min,espera_drop_s,p90_estagnação_s,portal_pct,renascer_pct,travou_por_item_pct,acampou_pct,sofreu_morte_pct')
totals.forEach((a,i)=>{if(a.length)console.log([classes[i>>1],i%2,a.length,mean(a,0),mean(a,1),mean(a,2),mean(a,3)*.9,mean(a,4)*.015,mean(a,5)*.9,pct(a,6,.90)*.9,...[7,8,9,10,11].map(j=>mean(a,j)*100)].map(v=>typeof v==='number'?+v.toFixed(2):v).join(','))})
`)(areas,Number(process.argv[2]||10800),Number(process.argv[3]||1800))
