// Mesmas sementes e classes. Metade renasce na primeira oportunidade e metade espera o portal.
const areas=Array.from({length:16},()=>['Zona',[['A'],['B'],['C']]])
new Function('areas','pairs','manual','automatic',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
const rows=new Map()
for(let k=0;k<pairs;k++)for(let gate=0;gate<=1;gate++){
 s=fresh();s.seed=k*9811+9;s.hero=k%3;s.forgeAuto=true
 if(automatic){s.beginner=[true,true,true];assignFree()}
 const key=[classes[s.hero],gate?'Portal':'Antecipado'].join(',')
 const record=rows.get(key)||[0,0,0,0,0,0]
 record[0]++
 for(let t=0;t<1800;t++){
  if(t%20===0&&!s.boss&&!s.rest){
   const d=Array.from({length:6},(_,i)=>Math.floor((statusBudget()+5-i)/6))
   if(!automatic)applyStatus(d)
   claim()
   for(const i of [0,1,2,3])train(i)
  }
  if(s.boss&&s.charge===60){s.charge=0;s.boost=10}
  if(manual&&rupture())parry()
  tick()
  if(eligible()&&(!gate||gateClosed())){
   record[1]++;record[2]+=s.turn*.015;record[3]+=s.wins;record[4]+=inheritance()
   const next=cleared()+1
   ascend()
   if(stage()!==next||s.cycle!==1||s.g<0)throw Error('Falha no renascimento')
   break
  }
 }
 record[5]+=training().deaths
 rows.set(key,record)
}
console.log('classe,objetivo,sessoes,renascimentos,minutos_medios,guardioes_medios,pontos_medios,mortes_por_sessao')
for(const [key,[n,w,t,b,p,d]] of rows)console.log([key,n,w,...[t/w,b/w,p/w,d/n].map(x=>x.toFixed(2))].join(','))
`)(areas,Number(process.argv[2]||5000),process.argv.includes('--defesa'),process.argv.includes('--iniciante'))
