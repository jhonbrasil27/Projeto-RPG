const assert=require('node:assert/strict')
const {fixture}=require('./teste_perfil.cjs')
const {sql,fetch}=fixture('teste')
const origin='https://local.example'
async function request(id,path,body,status=200){
 const uid=sql.prepare('SELECT uid FROM profiles WHERE player=?').get(id)?.uid
 const headers={origin,'oai-authenticated-user-id':id,'X-Eclipse-Profile':uid||'', 'Content-Type':'application/json'}
 const r=await fetch(new Request(origin+path,{headers,method:body?'POST':'GET',body:body?JSON.stringify(body):undefined}))
 const data=await r.json()
 assert.equal(r.status,status,JSON.stringify(data).slice(0,250))
 return data
}
const guild=(id,cmd,status)=>request(id,'/cofre?charts=1',cmd,status)
const score=(id,n)=>sql.prepare("UPDATE vaults SET data=json_set(data,'$.team.score',?),rev=rev+1 WHERE player=?").run(n,id)
async function run(){
 for(const name of ['Sol','Lua','Mar','Rio']){
  await request(name,'/perfil',{name,hero:0},201)
  const state=await guild(name)
  await guild(name,{op:'guild',rev:state.rev,target:name==='Rio'?'RIO':'SOL'})
 }
 const claim=async(id,status=200)=>guild(id,{op:'guildPrize',rev:(await guild(id)).rev},status)
 score('Sol',150);score('Rio',99)
 await claim('Sol',400)
 score('Lua',1)
 const start=await guild('Sol')
 assert.equal(start.charts.project.points,151)
 assert.equal(start.charts.project.active,2)
 const res=await claim('Sol')
 assert.equal(res.v.shards,start.v.shards+6)
 await guild('Sol',{op:'guildPrize',rev:start.rev},409)
 await claim('Sol',400)
 await claim('Mar',400)
 assert.equal((await claim('Lua')).v.team.paid,1)
 score('Mar',10)
 assert.equal((await claim('Sol')).v.shards,start.v.shards+12)
 assert.equal((await claim('Mar')).v.team.paid,3)
 await claim('Mar',400)
 await claim('Rio',400)
 sql.exec("UPDATE vaults SET data=json_set(data,'$.team.week',0)")
 await claim('Sol',400)
 assert.equal((await guild('Sol')).charts.project,null)
 console.log('OK · guildas, metas, participantes, prêmios, duplicatas e troca de semana')
}
run()
