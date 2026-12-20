// Campanhas sem intervenção nas Fendas e sem aprimorar o álbum.
const areas=Array.from({length:16},()=>['Região',[['A'],['B'],['C']]])
new Function('areas',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
console.log('classe,partidas,conclusoes,cartas_media,reliquias_media,sem_reliquia,minutos_medios')
for(let hero=0;hero<3;hero++){
 let wins=0,cards=0,r=0,none=0,time=0
 const n=40
 for(let k=0;k<n;k++){
  s=fresh();s.hero=hero;s.seed=805+k*73123
  for(let i=0;i<5200&&!eligible();i++){
   if(i%30===0){
    claim();while(s.g>=cost())forge()
    for(let j=0;j<3;j++)upgrade(j)
    for(let j of [0,2,1,3])train(j)
    for(let j of [1,5])if(!loadout().includes(j))slot(j)
   }
   if(s.boss&&s.charge===60){s.charge=0;s.boost=10}
   tick()
  }
  wins+=Number(eligible());cards+=archive().cards.filter(Boolean).length;r+=archive().owned.length;none+=Number(!archive().owned.length);time+=s.turn*.015
 }
 console.log([classes[hero],n,wins,(cards/n).toFixed(2),(r/n).toFixed(2),none,(time/n).toFixed(2)].join(','))
}
`)(areas)
