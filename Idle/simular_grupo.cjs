// Teste local determinístico. Cada equipe enfrenta um chefe uma vez.
// O perfil usa um sorteio independente por impacto para seguir ou ignorar o sinal.
const areas=Array.from({length:16},()=>['Zona',[['A'],['B'],['C']]])
new Function('areas',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
const results=new Map()
for(let n=0;n<10000;n++){
 const profile=n%4,assigned=Math.floor(n/4)%2,i=Math.floor(n/8)%3
 s=fresh();s.hero=Math.floor(n/24)%3;s.seed=123+Math.floor(n/8)*9709;s.lv=[2,16,37][i];s.w=[0,9,20][i]
 const plan=Array(5).fill(0)
 for(let j=0;j<statusBudget();j++)plan[[0,1,3,2,4,0,3,1][j%8]]++
 if(assigned)applyStatus(plan)
 const raid=raidStart(i),chance=[0,.5,.75,1][profile]
 while(!raid.done){
  if(raid.round%5===4)raid.lane=random()<chance?raid.safe:(raid.safe+1)%3
  raidStep(raid)
 }
 const key=[chance*100,assigned?'distribuídos':'livres'].join(',')
 const result=results.get(key)||[0,0,0]
 result[0]++;result[1]+=+raid.won;result[2]+=raid.round
 results.set(key,result)
}
console.log('esquiva_percentual,pontos,lutas,vitorias,taxa_percentual,turnos_medios')
for(const [key,[n,w,t]] of [...results].sort())console.log([key,n,w,(100*w/n).toFixed(1),(t/n).toFixed(1)].join(','))
`)(areas)
