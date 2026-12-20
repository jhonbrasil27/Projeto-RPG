const {DatabaseSync}=require('node:sqlite'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const sql=new DatabaseSync(':memory:')
sql.exec(read('liga.sql'))
const db={prepare:s=>({bind:(...v)=>{
 const x=sql.prepare(s)
 return {first:()=>x.get(...v),run:()=>({meta:x.run(...v)}),all:()=>({results:x.all(...v)})}
}})}
const {online,League}=new Function(read('torneio.js')+'\n'+read('worker.mjs').split('export default')[0]+';return {online,League}')()
let now=Date.UTC(2026,11,14,5),base='https://game.example'
async function request(id,b,code=200,origin=base){
 const headers={origin,'Content-Type':'application/json'}
 if(id)headers['oai-authenticated-user-id']=id
 const res=await online(new Request(base+'/liga',{headers,method:b?'POST':'GET',body:JSON.stringify(b)}),db,now++)
 const data=await res.json()
 assert.equal(res.status,code,JSON.stringify(data).slice(0,150))
 return data
}
const packet=(r,op,choice)=>({rev:r.rev,week:r.week,op,choice})
async function run(id,h){
 let a=await request(id)
 const cmd=packet(a,'start',h)
 await request(id,{...cmd,score:999999},400)
 await request(id,cmd,403,'https://external.example')
 a=await request(id,cmd)
 await request(id,cmd,409)
 await request(id,packet(a,'start',h),409)
 while(!a.run.done){
  const m=League.counters[League.foe(a.run,a.week).type]
  a=await request(id,packet(a,'act',a.run.hp<=32&&a.run.flasks?3:m))
 }
 assert.ok(a.run.hp&&a.best>1200&&a.prism)
 assert.deepEqual((await request(id)).run,a.run)
 return a
}
;(async()=>{
 assert.equal((await request(null,undefined,401)).login,true)
 for(const [i,user] of ['p1','p2','p3','p4'].entries())await run(user,i%3)
 let a=await run('p1',1)
 a=await run('p1',2)
 assert.equal(a.left,0)
 assert.equal(a.top.length,4)
 assert.equal(a.top[0].player,undefined)
 assert.equal(a.top[0].best,Math.max(...a.top.map(x=>x.best)))
 await request('p1',packet(a,'start',0),409)
 now+=86400000
 assert.equal((await request('p1')).left,3)
 const ranks=await Promise.all(['p1','p2','p3','p4'].map(id=>request(id)))
 assert.deepEqual(ranks.map(x=>x.rank).sort(),[1,2,3,4])
 now+=6*86400000
 for(const [i,r] of ranks.entries()){
  const next=await request('p'+(i+1))
  assert.equal(next.crown,League.titles[r.rank-1]||null)
  assert.equal(next.prism,true)
  assert.equal(next.best,0)
  assert.equal(next.run,null)
  assert.equal(next.left,3)
 }
 await request('p1',packet(a,'start',1),409)
 console.log('Liga OK · 4 usuários, pontuação, bloqueios, ranking, troca de dia e semana, prêmios.')
})().catch(err=>{console.error(err);process.exitCode=1})
