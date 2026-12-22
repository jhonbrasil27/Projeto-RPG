const {DatabaseSync}=require('node:sqlite'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const sql=new DatabaseSync(':memory:')
sql.exec(read('liga.sql')+read('cofre.sql')+read('grupos.sql'))
const db={prepare:s=>({bind:(...args)=>{
 const x=sql.prepare(s)
 return {first:()=>x.get(...args),run:()=>({meta:x.run(...args)}),all:()=>({results:x.all(...args)})}
}})}
const {partyRequest,vaultRequest,Horda}=new Function(['cofre.js','torneio.js','contas.js','hordas.js','salas.js'].map(read).join('\n')+'\n'+read('worker.mjs').split('export default')[0]+';return {partyRequest,vaultRequest,Horda}')()
let now=Date.now()
const base='https://coop.example'
async function send(id,op,code='',hero=0,level=100,status=200,extra={}){
 const headers={'content-type':'application/json',origin:base}
 if(id)headers['oai-authenticated-user-id']=id
 const req=new Request(base+'/grupo',{method:'POST',headers,body:JSON.stringify({code,level,hero,op,...extra})})
 const r=await partyRequest(req,db,now)
 const data=await r.json()
 assert.equal(r.status,status,JSON.stringify(data).slice(0,165))
 return data
}
async function run(){
 await send(null,'create','',1,100,401)
 await send('A','create','',4,99,403)
 await send('A','create','',4,100,400,{damage:5000})
 const {code}=await send('A','create')
 const w=new Function(read('torneio.js')+';return League.clock')()(now).week
 sql.prepare("UPDATE vaults SET data=json_set(data,'$.team',json(?)) WHERE player='A'").run(JSON.stringify({week:w,tag:'SOL',score:0}))
 await send('A','create','',1,100,409)
 await send('A','join',code,1,100,409)
 await send('B','watch',code,4,100,403)
 await send('B','join',code,4,99,403)
 await send('B','join',code,1)
 assert.equal(Horda.reason((await send('A','watch')).game),'')
 await send('B','leave',code)
 await send('B','join',code,4)
 await send('B','start',code,4,100,409)
 assert.equal((await send('A','start',code)).game.foes.length,16)
 await send('C','join',code,2,100,409)
 let g=(await send('B','watch')).game
 while(g.phase==='battle'){
  now+=Horda.period
  const [r1,r2]=await Promise.all([send('A','watch',code),send('B','watch',code,4)])
  assert.deepEqual(r1.game,r2.game)
  g=r1.game
 }
 assert.equal(g.phase,'won')
 assert.equal(g.kills,68);assert.ok(g.party[1].heals>0)
 console.log('Vitória',g.turn,'turnos · cura',g.party[1].heals)
 const get=id=>JSON.parse(sql.prepare('SELECT data FROM vaults WHERE player=?').get(id).data)
 const set=(id,props)=>sql.prepare('UPDATE vaults SET data=? WHERE player=?').run(JSON.stringify({...get(id),...props}),id)
 assert.equal(get('A').tower,1);assert.equal(get('B').tower,1)
 const credit=get('A').shards
 await send('A','watch',code)
 assert.equal(get('A').shards,credit);assert.equal(get('A').team.score,1)
 now+=7200
 const next=await send('B','watch',code,4)
 assert.equal(next.game.floor,1);assert.equal(next.game.phase,'battle')
 assert.equal((await send('A','toggle',code)).game.auto,false)
 await send('A','leave',code)
 await send('B','leave',code)
 set('A',{resets:29})
 await send('A','create','',0,100,409,{mode:'boss'})
 set('A',{resets:30})
 const raid=(await send('A','create','',0,100,200,{mode:'boss'})).code
 set('B',{resets:29})
 await send('B','join',raid,4,100,409)
 set('B',{resets:30})
 await send('B','join',raid,4)
 await send('B','leave',raid,4);await send('A','leave',raid)
 set('A',{tower:99});set('B',{tower:99})
 const stair=(await send('A','create','',1)).code
 await send('C','join',stair,4,100,409)
 await send('B','join',stair,3)
 await send('A','start',stair,1)
 now+=180000
 const finish=(await send('B','watch',stair,3)).game
 assert.equal(finish.phase,'won')
 assert.equal(get('B').tower,100)
 assert.equal(get('B').boosters.gold,get('B').boosters.xp)
 assert.equal(get('B').boosters.gold,now+900000)
 now+=7000
 const normal=(await send('A','watch',stair,1)).game
 assert.equal(Horda.title(normal.floor),'Normal · andar 1/100')
 assert.equal(normal.phase,'battle')
 await send('A','leave',stair);await send('B','leave',stair)
 // A peça garantida precisa ser única até com duas consultas e cofre cheio.
 const top=id=>{
  const items=get(id).items.slice(0,5).map(t=>({...t,q:4,plus:5}))
  set(id,{items,worn:items.map(t=>t.id),resets:30})
 }
 top('A');top('B');top('C')
 const bossRoom=(await send('A','create','',0,100,200,{mode:'boss',kit:[3,3]})).code
 await send('B','join',bossRoom,4,100,200,{kit:[3,3]})
 await send('A','start',bossRoom,0,100,409)
 await send('C','join',bossRoom,1,100,200,{kit:[3,3]})
 await send('B','class',bossRoom,8)
 await send('A','start',bossRoom,0,100,409)
 await send('B','class',bossRoom,4)
 const fill=get('B').items.slice()
 while(fill.length<60)fill.push({...fill[0],id:'spare'+fill.length})
 set('B',{items:fill})
 const before=get('A').shards
 await send('A','start',bossRoom)
 now+=180000
 const [result]=await Promise.all([send('A','watch',bossRoom),send('B','watch',bossRoom,4)])
 assert.equal(result.game.phase,'won')
 assert.equal(get('A').items.length,6);assert.ok(get('A').items.at(-1).q>=2)
 assert.equal(get('B').inbox.length,1)
 assert.equal(get('A').shards,before+12)
 assert.equal(get('A').boosters.xp,get('B').boosters.gold)
 await send('A','watch',bossRoom)
 assert.equal(get('A').shards,before+12)
 await send('A','leave',bossRoom);await send('B','leave',bossRoom);await send('C','leave',bossRoom)
 const match=(await send('C','create')).code
 for(let n=1;n<5;n++)await send('join'+n,'join',match,n)
 await send('extra','join',match,3,100,409)
 await send('C','leave',match)
 assert.equal((await send('join1','start',match)).game.party.length,4)
 now+=1000000
 await send('join1','watch',match,1,100,404)
 // Ao mudar as regras, a subida preserva o grupo na sala e espera a nova formação.
 for(const floor of [399,599]){
  for(const id of ['A','B','C'])set(id,{tower:floor})
  const edge=(await send('A','create','',7)).code
  await send('B','join',edge,8)
  if(floor===599)await send('C','join',edge,3)
  await send('A','start',edge,7)
  now+=180000
  assert.equal((await send('B','watch',edge,8)).game.phase,'won')
  now+=6900
  const waiting=(await send('A','watch',edge,7)).game
  assert.equal(waiting.floor,floor+1);assert.equal(waiting.phase,'wait')
  assert(Horda.reason(waiting))
  await send('A','start',edge,7,100,409)
  if(floor===399){set('C',{tower:400});await send('C','join',edge,3)}
  else{
   await send('A','class',edge,0)
   await send('B','class',edge,4)
  }
  assert.equal((await send('A','start',edge)).game.phase,'battle')
  for(const id of ['A','B','C'])await send(id,'leave',edge)
 }
 console.log('OK · nível 99/100, conta única, limite de vagas, identidade, liderança, cura, concorrência e expiração')
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
module.exports={db,Horda,partyRequest,vaultRequest}
