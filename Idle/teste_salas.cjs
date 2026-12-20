const {DatabaseSync}=require('node:sqlite'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const sql=new DatabaseSync(':memory:')
sql.exec(read('cofre.sql')+read('grupos.sql'))
const db={prepare:s=>({bind:(...args)=>{
 const x=sql.prepare(s)
 return {first:()=>x.get(...args),run:()=>({meta:x.run(...args)})}
}})}
const {partyRequest,Horda}=new Function(['cofre.js','contas.js','hordas.js','salas.js'].map(read).join('\n')+'\n'+read('worker.mjs').split('export default')[0]+';return {partyRequest,Horda}')()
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
 await send('A','create','',1,100,409)
 await send('A','join',code,1,100,409)
 await send('B','watch',code,4,100,403)
 await send('B','join',code,4,99,403)
 await send('B','join',code,1)
 await send('A','start',code,0,100,409)
 await send('B','leave',code)
 await send('B','join',code,4)
 await send('B','start',code,4,100,409)
 assert.equal((await send('A','start',code)).game.foes.length,16)
 await send('C','join',code,2,100,409)
 let g=(await send('B','watch')).game
 while(g.phase==='battle'){
  const [a,h]=g.party
  if(a.hp&&!a.cd&&a.mp>=30&&g.round%5===3)await send('A','block',code)
  if(h.hp&&!h.cd&&h.mp>=30&&g.party.some(p=>p.hp/p.cap<.74))await send('B','burst',code,4)
  now+=Horda.period
  const [r1,r2]=await Promise.all([send('A','watch',code),send('B','watch',code,4)])
  assert.deepEqual(r1.game,r2.game)
  g=r1.game
 }
 assert.equal(g.phase,'won')
 assert.equal(g.kills,68);assert.ok(g.party[1].heals>0)
 console.log('Vitória',g.turn,'turnos · cura',g.party[1].heals)
 await send('A','leave',code)
 await send('B','leave',code)
 const match=(await send('A','create')).code
 for(let n=1;n<5;n++)await send('join'+n,'join',match,n)
 await send('extra','join',match,3,100,409)
 await send('A','leave',match)
 assert.equal((await send('join1','start',match)).game.party.length,4)
 now+=1000000
 await send('join1','watch',match,1,100,404)
 console.log('OK · nível 99/100, conta única, limite de vagas, identidade, liderança, cura, concorrência e expiração')
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
module.exports={db,Horda,partyRequest}
