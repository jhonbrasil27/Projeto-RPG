// Node 24. Uma rodada = 4.000 turnos de 900 ms por conta. Nenhuma chamada ao servidor.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const dir=path.resolve(process.argv[2]||'../dados-vigia')
fs.mkdirSync(dir,{recursive:true})
const file=path.join(dir,'estado.json')
const old=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):null
const round=(old?.round||0)+1
const engine=fs.readFileSync(path.join(__dirname,'motor.js'),'utf8')
const play=new Function('areas','state','round','assert',engine+`
{
const saved=[],rows=[]
if(state)assert.equal(state.length,classes.length)
for(let group=0;group<2;group++)for(let h=0;h<classes.length;h++){
 const prev=group?null:state?.[h]
 if(prev){s=prev.game;assert.equal(s.hero,h);assert.equal(prev.name,classes[h])}
 else{
  s=fresh();s.seed=12543+9811*(h+(group?round*classes.length:0));s.hero=h
  s.forgeAuto=true;s.beginner=classes.map(()=>true);assignFree()
 }
 let best=s.a+1,first=0,idle=0,longest=0
 const initial=s.cycle,d=training().deaths,level=s.lv
 for(let t=1;t<=4000;t++){
  if(t%15===1&&!s.boss&&!s.rest){claim();for(const k of [0,1,3,2])train(k)}
  const before=s.k[s.a],map=s.a
  tick()
  idle=s.a===map&&s.k[s.a]===before?idle+1:0
  longest=Math.max(longest,idle)
  best=Math.max(best,s.a+1)
  if(eligible()){
   first||=t
   assert(ascend((h+s.cycle)%3))
   assert.equal(s.lv,1);assert.equal(s.a,0)
  }
  if(!Number.isFinite(s.g+s.lv+(s.life??(s.turn===0?0:NaN))+s.x)||s.g<0||s.a<0||s.a>=routeLimit())throw Error('Estado inválido '+classes[h]+' turno '+t+JSON.stringify([s.g,s.lv,s.life,s.x,s.a,routeLimit()]))
 }
 const causes={}
 for(const hit of (s.losses||[]).slice(0,training().deaths-d)){
  causes[hit.cause]=(causes[hit.cause]||0)+1
 }
 const [sh,co]=riteCost()
 const pending=[s.lv<resetLevel()&&'nível',s.g<fee()&&'adena',rite().shards<sh&&'fragmentos',rite().cores<co&&'núcleos'].filter(Boolean)
 rows.push({causes,pending,name:classes[h],newAccount:!!group,level,lv:s.lv,map:s.a+1,best,deaths:training().deaths-d,resets:s.cycle-initial,total:s.cycle,first:first?+(first*.015).toFixed(1):null,stall:Math.floor(longest*.9)})
 if(!group)saved.push({name:classes[h],game:s})
}
return {rows,saved}
}
`)
const {rows,saved}=play(Array.from({length:16},(_,i)=>['Mapa '+(i+1)]),old?.saved,round,assert)
const checks=['expedicoes','balanco','jornada','ritmo','terreno','grupo','mercado','permanentes','itens','hunt','acervo']
const failures=[]
for(const name of checks){
 const proc=spawnSync(process.execPath,['teste_'+name+'.cjs'],{cwd:__dirname,timeout:45000,encoding:'utf8'})
 if(proc.status!==0){failures.push(name);console.error(name,(proc.error?.message||proc.stderr||'falha').slice(-900))}
}
const freshRows=rows.filter(x=>x.newAccount),times=freshRows.map(x=>x.first).filter(Boolean).sort((a,b)=>a-b)
const median=times.length?(times[Math.floor(times.length/2)]+times[Math.floor((times.length-1)/2)])/2:null
const alerts=[]
for(const r of rows){
 const who=r.name+(r.newAccount?' (nova)':' (campanha)')
 if(r.resets>=2||r.newAccount&&r.first&&r.first<25)alerts.push(who+' avançou rápido demais')
 if(r.stall>=300)alerts.push(who+' ficou '+r.stall+' s sem abate ou troca de fase')
 if(r.deaths>=10)alerts.push(who+' morreu '+r.deaths+' vezes')
 if(r.newAccount&&!r.resets)alerts.push(who+' não renasceu em 60 min')
}
const worst=[...freshRows].sort((a,b)=>b.deaths-a.deaths)[0]
const campaign=rows.filter(r=>!r.newAccount)
const pending={},causes={}
for(const r of campaign){
 for(const goal of r.pending)pending[goal]=(pending[goal]||0)+1
 for(const [cause,n] of Object.entries(r.causes))causes[cause]=(causes[cause]||0)+n
}
const tally=obj=>Object.entries(obj).sort((a,b)=>b[1]-a[1]).map(([key,n])=>key+' ('+n+')').join(', ')||'nenhum registro'
const stamp=new Date().toISOString()
let md=['# Eclipse · rodada '+round,'',stamp+' · '+(process.env.VERSION||'local')+' · 60 min simulados por conta','',
 'Testes aprovados: '+(checks.length-failures.length)+'/'+checks.length+(failures.length?' · Falhas: '+failures.join(', '):''),
 '', 'Contas novas com reset: '+times.length+'/'+freshRows.length+' · Mediana entre as que renasceram: '+(median===null?'—':median.toFixed(1)+' min')+(old?.median!=null?' · Anterior: '+old.median.toFixed(1)+' min':''),
 '', 'Mais mortes entre contas novas: '+worst.name+' ('+worst.deaths+').',
 '', 'Requisitos pendentes no fim da hora, campanha (podem se sobrepor) · '+tally(pending),
 '', 'Causas de morte na campanha (até 12 últimas por conta nesta hora) · '+tally(causes),
 '',...alerts.map(a=>'- '+a),'',
 '| Perfil | Classe | Nível inicial → final | Fase final | Maior fase | Mortes | Resets na hora | Total | 1º reset na hora (min) |',
 '|---|---|---|---|---|---|---|---|---|',
 ...rows.map(r=>['',r.newAccount?'Nova':'Campanha',r.name,r.level+' → '+r.lv,r.map,r.best,r.deaths,r.resets,r.total,r.first??'—',''].join(' | ')),
 '', 'Simulação local do motor de campanha. Sem jogadores reais. O nível volta a 1 após cada reset.'].join('\n')
console.log(md)
function write(f,body){fs.writeFileSync(f+'.tmp',body);fs.renameSync(f+'.tmp',f)}
write(path.join(dir,'relatorio.md'),md)
write(path.join(dir,'rodada-'+round+'.json'),JSON.stringify({round,stamp,median,rows,alerts,failures}))
if(failures.length)process.exitCode=1
else write(file,JSON.stringify({round,saved,median}))
