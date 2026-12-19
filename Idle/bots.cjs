// Execute com node bots.cjs [amostras por grupo] [turnos]
const areas=Array.from({length:16},()=>['Zona',[['A'],['B'],['C']]])
const fs=require('fs')
const size=Number(process.argv[2]||20),limit=Number(process.argv[3]||4800)
new Function("areas","size","limit",fs.readFileSync(__dirname+'/motor.js','utf8')+`
function simulate(seed,hero,profile,cycle){
 s=fresh();s.hero=hero;s.seed=seed;s.cycle=cycle
 if(cycle){guild().rank=[6,6,6];training().xp=350;s.book.fill(20);selectParty()}
 const delta=[30,180,30,60][profile]
 let stall=0,prev=0,last=0,first=0
 const h=training()
 h.path=profile===0?1:0
 for(let t=0;t<limit;t++){
  if(t%delta===0&&profile!==3){
   if(s.wins<N){
    claim();while(s.g>=cost())forge()
    for(let j=0;j<3;j++)upgrade(j)
    for(let j of (profile===2?[1,3,2,0]:[0,2,1,3]))train(j)
    for(let j of (profile===2?[3,2]:[1,5]))if(!loadout().includes(j))slot(j)
   }
  }
  if(s.boss&&s.charge===60&&profile===0){s.charge=0;s.boost=10}
  tick()
  if(s.wins>prev){if(prev===0)first=t;stall=Math.max(stall,t-last);last=t;prev=s.wins}
  if(eligible())break
 }
 if(!Number.isFinite(s.g+s.life+s.lv)||s.party.length>2||s.gear.some(it=>it&&!compatible(it)))throw Error('estado inválido')
 return [s.wins,h.deaths,s.turn*.015,Math.max(stall,s.turn-last)*.015,+eligible(),first*.9]
}
console.log('perfil,classe,renascimentos,n,guardioes,mortes,minutos,maior_intervalo_min,conclusao,primeiro_chefe_s')
for(const [p,c] of [[0,0],[1,0],[2,0],[3,0],[0,5],[0,10]])for(let h=0;h<3;h++){
 const data=Array.from({length:size},(_,i)=>simulate(i*98767+8043,h,p,c))
 console.log([['ativo','casual','defesa','inativo'][p],classes[h],c,size,...data[0].map((_,j)=>(data.reduce((a,b)=>a+b[j],0)/size).toFixed(3))].join(','))
}
`)(areas,size,limit)
