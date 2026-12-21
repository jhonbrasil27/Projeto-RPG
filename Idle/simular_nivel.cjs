const fs=require('node:fs')
const areas=Array.from({length:16},(_,i)=>['Mapa '+i,[['A'],['B'],['C']]])
new Function('areas',fs.readFileSync(__dirname+'/motor.js','utf8')+`
console.log("Classe;Modo;Semente;Fase;Nível;Mortes;Minutos;PV usados;Mana usada")
for(const mode of [0,1,2,3])for(const hero of [4,0,1,2,3,5,6,7,8]){
 for(let n=0;n<3;n++){
 s=fresh();s.seed=217+n;s.hero=hero;s.difficulty=mode;s.beginner=classes.map(()=>true);assignFree()
 s.forgeAuto=true
 let bottles=[0,0]
 while(s.turn<16000&&s.lv<100){
  if(s.turn%15===0){
   claim()
   if(s.camp)returnCamp()
   for(const k of [1,3,0,2])train(k)
   for(const j of [0,1])if(s.g>fee()+500&&supplies()[j].qty<3&&buyVials(j,10))bottles[j]+=10
  }
  if(s.boss&&s.charge===60){s.boost=10;s.charge=0}
  tick()
  if(s.claimedBox===s.turn)bottles=bottles.map(n=>n+2)
 }
 console.log([classes[hero],degree()[0],n,stage(),s.lv,training().deaths,(s.turn*.015).toFixed(1),...bottles.map((v,i)=>v-supplies()[i].qty)].join(';'))
 }
}
`)(areas)
