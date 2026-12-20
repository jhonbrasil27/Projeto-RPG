const areas=Array.from({length:16},()=>['Teste',[['A'],['B'],['C']]])
new Function('areas',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
console.log('classe,perfil,sessoes,minutos_medios,mortes_medias,vitorias')
for(let hero=0;hero<3;hero++)for(let build=0;build<3;build++){
 let minutes=0,deaths=0,wins=0
 for(let i=0;i<10;i++){
  s=fresh();s.seed=i*98767+8043;s.hero=hero
  const h=training()
  if(build===0)h.nodes=[]
  if(build===2)stance(true)
  for(let t=0;t<6000&&!eligible();t++){
   if(t%30===0&&s.wins<N){
    claim();while(s.g>=cost())forge()
    for(let j=0;j<3;j++)upgrade(j)
    for(let j of [0,2,1,3])train(j)
    for(let j of [1,5])if(!loadout().includes(j))slot(j)
    if(build===2)for(const j of [[1,3,6,8,10,12,14,15],[6,8,2,4,15,17,19,10],[2,4,6,8,15,16,18,10]][s.hero])unlock(j)
   }
   if(s.boss&&s.charge===60){s.charge=0;s.boost=10}
   tick()
  }
  minutes+=s.turn*.015;deaths+=h.deaths;wins+=Number(eligible())
 }
 console.log([classes[hero],['sem_nos','iniciais','especialista'][build],10,(minutes/10).toFixed(2),deaths/10,wins].join(','))
}
`)(areas)
