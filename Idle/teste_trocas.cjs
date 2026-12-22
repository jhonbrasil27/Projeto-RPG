const {DatabaseSync}=require('node:sqlite'),assert=require('node:assert/strict')
const read=f=>require('node:fs').readFileSync(__dirname+'/'+f,'utf8')
const sql=new DatabaseSync(':memory:')
sql.exec(read('cofre.sql')+read('trocas.sql'))
let race
const db={
 prepare(s){
  const stmt=sql.prepare(s)
  return {bind:(...a)=>({first:()=>stmt.get(...a),run:()=>({meta:stmt.run(...a)})})}
 },
 batch(stmts){
  if(race){race();race=null}
  sql.exec('BEGIN')
  try{const rs=stmts.map(s=>s.run());sql.exec('COMMIT');return rs}
  catch(e){sql.exec('ROLLBACK');throw e}
 }
}
const {Cofre,barterRequest}=new Function('reply',['cofre.js','contas.js','trocas.js'].map(read).join('\n')+'\nreturn {Cofre,barterRequest}')((body,status=200)=>({status,...body}))
let now=1
const origin='https://local.example'
function call(player,data,source=origin){
 const headers={origin:source,'Content-Type':'application/json','oai-authenticated-user-id':player}
 return barterRequest(new Request(origin+'/trocas',{method:data?'POST':'GET',headers,body:JSON.stringify(data)}),db,now)
}
const vault=p=>JSON.parse(sql.prepare('SELECT data FROM vaults WHERE player=?').get(p).data)
async function test(){
 for(const p of ['a','b','c']){
  const v=Cofre.starter(now,()=>crypto.randomUUID())
  v.account=p
  v.items.push({...(p==='a'?Cofre.makeRelic(1,3,p):Cofre.make(1,3,p)),plus:2,aspect:1},Cofre.make(1,1,'low'+p),{...Cofre.make(1,4,'hold'+p),price:1},Cofre.make(2,4,'worn'+p))
  v.worn[2]='worn'+p
  while(v.items.length<Cofre.capacity)v.items.push(Cofre.make(3,1,crypto.randomUUID()))
  sql.prepare('INSERT INTO vaults VALUES(?,?,1,?)').run(p,p,JSON.stringify(v))
 }
 const original=Cofre.find(vault('a'),'a')
 const create={op:'create',rev:1,id:'a',slot:1,min:2}
 assert.equal((await call('',create)).status,401)
 assert.equal((await call('a',create,'https://other.example')).status,403)
 for(const id of ['worna','holda',vault('a').items[0].id,'b'])assert.equal((await call('a',{...create,id})).status,400)
 let {code}=await call('a',create)
 assert.equal((await call('a',create)).status,409)
 assert.equal((await call('a',{op:'inspect',code})).status,404)
 assert.equal((await call('b',{op:'cancel',code})).status,409)
 assert.equal((await call('a',{op:'cancel',code})).status,200)
 assert.equal((await call('b',{op:'inspect',code})).status,404)
 code=(await call('a',create)).code
 now+=86400000
 assert.equal((await call('b',{op:'inspect',code})).status,404)
 code=(await call('a',create)).code
 assert.equal((await call('a')).mine.code,code)
 assert.deepEqual((await call('b',{op:'inspect',code})).items.map(x=>x.id),['b'])
 const accept={op:'accept',code,rev:1,id:'b'}
 for(const id of ['lowb','holdb','wornb',vault('b').items.at(-1).id])assert.equal((await call('b',{...accept,id})).status,400)
 for(const p of ['a','b']){
  race=()=>sql.prepare('UPDATE vaults SET rev=rev+1 WHERE player=?').run(p)
  assert.equal((await call('b',accept)).status,409)
  assert(Cofre.find(vault('a'),'a')&&Cofre.find(vault('b'),'b'))
 }
 assert.equal((await call('b',accept)).status,409)
 accept.rev=2
 sql.exec("CREATE TRIGGER abort_trade BEFORE DELETE ON barter BEGIN SELECT RAISE(ABORT,'falha'); END")
 await assert.rejects(call('b',accept),/falha/)
 sql.exec('DROP TRIGGER abort_trade')
 assert(Cofre.find(vault('a'),'a')&&Cofre.find(vault('b'),'b'))
 for(const p of ['b','c'])assert.equal((await call(p,{...create,id:p,slot:0,rev:p==='b'?2:1})).status,201)
 const results=await Promise.all([call('b',accept),call('c',{...accept,id:'c',rev:1})])
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
 const winner=results[0].status===200?'b':'c'
 assert.deepEqual(Cofre.find(vault(winner),'a'),original)
 assert(Cofre.find(vault('a'),winner))
 assert.equal((await call(winner)).mine,null)
 assert((await call(winner==='b'?'c':'b')).mine)
 assert.equal((await call('b',{op:'inspect',code})).status,404)
 const ids=['a','b','c'].flatMap(p=>vault(p).items.map(t=>t.id))
 assert.equal(new Set(ids).size,3*Cofre.capacity)
 assert.equal(ids.length,3*Cofre.capacity)
 console.log('Trocas OK · validação, cancelamento, prazo, revisões, rollback e disputa simultânea.')
}
test().catch(e=>{console.error(e);process.exitCode=1})
