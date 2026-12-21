// Teste local determinístico. Cada equipe enfrenta um chefe uma vez.
// Todos desviam automaticamente. O perfil muda a forja.
const areas=Array.from({length:16},()=>['Zona',[['A'],['B'],['C']]])
new Function('areas',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
const results=new Map()
for(let n=0;n<10000;n++){
 const profile=n%4,assigned=Math.floor(n/4)%2,i=Math.floor(n/8)%3
 s=fresh();s.hero=Math.floor(n/24)%3;s.seed=123+Math.floor(n/8)*9709;s.lv=[2,16,37][i];s.cycle=30;s.w=[0,9,20][i]+3*profile
 const plan=Array(5).fill(0)
 for(let j=0;j<statusBudget();j++)plan[[0,1,3,2,4,0,3,1][j%8]]++
 if(assigned)applyStatus(plan)
 const raid=raidStart(i)
 while(!raid.done)raidStep(raid)
 const key=[profile*3,assigned?'distribuídos':'livres'].join(',')
 const result=results.get(key)||[0,0,0]
 result[0]++;result[1]+=+raid.won;result[2]+=raid.round
 results.set(key,result)
}
console.log('forja_extra,pontos,lutas,vitorias,taxa_percentual,turnos_medios')
for(const [key,[n,w,t]] of [...results].sort())console.log([key,n,w,(100*w/n).toFixed(1),(t/n).toFixed(1)].join(','))
`)(areas)
