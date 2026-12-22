const {DatabaseSync}=require('node:sqlite'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const sql=new DatabaseSync(':memory:')
sql.exec(read('liga.sql')+read('cofre.sql'))
const db={prepare:s=>({bind:(...v)=>{
 const x=sql.prepare(s)
 return {first:()=>x.get(...v),run:()=>({meta:x.run(...v)}),all:()=>({results:x.all(...v)})}
}})}
const {online,League,Cofre,vaultRequest}=new Function(read('cofre.js')+'\n'+read('contas.js')+'\n'+read('torneio.js')+'\n'+read('worker.mjs').split('export default')[0]+';return {online,League,Cofre,vaultRequest}')()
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
async function account(id,body,status=200){
 const headers={origin:base,'content-type':'application/json'}
 if(id)headers['oai-authenticated-user-id']=id
 const res=await vaultRequest(new Request(base+'/cofre',{method:body?'POST':'GET',headers,body:JSON.stringify(body)}),db,now++)
 const data=await res.json()
 assert.equal(res.status,status,JSON.stringify(data).slice(0,160))
 return data
}
async function proveAccounts(){
 await account(null,undefined,401)
 let a=await account('new')
 const act=async(op,args={},status=200)=>{
  const result=await account('new',{op,rev:a.rev,...args},status)
  if(status===200)a=result
  return result
 }
 assert.deepEqual(Cofre.values(a.v),[2,2,2,2,2])
 await act('list',{id:a.v.worn[0],price:100},400)
 await act('upgrade',{id:a.v.worn[0],plus:5},400)
 const initialRev=a.rev
 await act('open',{slot:1})
 await account('new',{rev:initialRev,op:'open',slot:0},409)
 await act('open',{slot:2},400)
 const t=a.v.items.at(-1),id=t.id
 await act('upgrade',{id})
 assert.equal(a.v.items.at(-1).plus,1)
 await act('equip',{id})
 const power=Cofre.ranked(a.v)
 assert.ok(power[t.slot]>1)
 const r=await request('new')
 const start=await request('new',packet(r,'start',1))
 assert.deepEqual(start.run.gear,[2,2,2,2,2])
 await act('list',{id,price:1899},400)
 await act('off',{id})
 await act('list',{id,price:-1},400)
 await act('list',{id,price:1899})
 await act('list',{id,price:4295})
 assert.equal((await account('new')).v.items.at(-1).price,4295)
 for(const op of ['salvage','equip','upgrade','buy'])await act(op,{id},400)
 await act('guard',{hero:1,style:2})
 const b=await account('rival')
 const other=await account('rival',{op:'guard',rev:b.rev,hero:0,style:0})
 assert.ok(!JSON.stringify(other).includes(id)&&!JSON.stringify(other.board).includes('price'))
 await account('rival',{op:'cancel',rev:other.rev,id},400)
 assert.deepEqual((await request('new')).run.gear,[2,2,2,2,2])
 const challenge={target:b.v.account,hero:2,style:1}
 await act('fight',challenge)
 assert.ok(a.v.lastDuel.turns.length)
 await act('fight',challenge,400)
 await act('cancel',{id})
 await act('equip',{id})
 const starterId=a.v.items[(t.slot+1)%5].id
 if(a.v.worn.includes(starterId))await act('off',{id:starterId})
 await act('list',{id:starterId,price:999})
 await act('cancel',{id:starterId})
 await act('holdAsset',{asset:'status',qty:1,price:1000},400)
 const stock=a.v.shards
 await act('holdAsset',{asset:'shards',qty:stock,price:495})
 assert.equal(a.v.shards,0)
 await act('releaseAsset',{asset:'shards'})
 assert.equal(a.v.shards,stock)
 await act('vip')
 await act('vip',{},400)
 await act('saveSet',{slot:1})
 await act('off',{id})
 await act('loadSet',{slot:1})
 assert.equal(a.v.worn[t.slot],id)
 await act('off',{id})
 await act('salvage',{id})
 assert.equal(a.v.items.length,5)
 await act('loadSet',{slot:1},400)
 now+=6*Cofre.interval
 await act('multi',{slot:4})
 assert.equal(a.v.items.length,11)
 now+=8*86400000
 await act('saveSet',{slot:0},400)
 await act('multi',{slot:1},400)
 await act('previewVIP')
 assert.equal(a.v.pass.price,990)
 assert.equal(a.v.pass.end-a.v.pass.start,30*86400000)
 await act('previewVIP',{},400)

 now+=35*86400000
 assert.ok(!Cofre.paid(a.v,now))
 for(let hero=0;hero<9;hero++){
  const id='class-'+hero,v=await account(id)
  await account(id,{rev:v.rev,op:'guard',hero,style:0})
  const r=await request(id)
  const started=await request(id,packet(r,'start',hero))
  assert.equal(started.run.hero,hero)
 }
 const veteran=await account('veteran')
 veteran.v.items.forEach(t=>t.plus=5)
 sql.prepare('UPDATE vaults SET data=? WHERE player=?').run(JSON.stringify(veteran.v),'veteran')
 const reg=await account('veteran',{op:'guard',hero:3,style:1,rev:veteran.rev})
 assert.equal(reg.v.duels.tier,1)
 const rookie=await account('class-0')
 assert.ok(!rookie.board.some(x=>x.alias===reg.v.account))
 await account('class-0',{rev:rookie.rev,op:'fight',hero:0,style:1,target:reg.v.account},400)
 now=Date.UTC(2026,11,14,5)
 console.log('Cofre OK · posse, preço privado, revogação, bloqueios, VIP, duelo, conjunto congelado.')
}

;(async()=>{
 await proveAccounts()
 assert.equal((await request(null,undefined,401)).login,true)
 for(const [i,user] of ['p1','p2','p3','p4'].entries())await run(user,i%3)
 let a=await run('p1',1)
 a=await run('p1',2)
 const u=await account('p1')
 assert.equal(u.bounty,3)
 const bonus=await account('p1',{op:'claim',rev:u.rev})
 assert.equal(bonus.v.shards,u.v.shards+24)
 const prism=await account('p1',{op:'holdAsset',asset:'prism',qty:1,price:400,rev:bonus.rev})
 assert.equal((await request('p1')).prism,false)
 const released=await account('p1',{op:'releaseAsset',asset:'prism',rev:prism.rev})
 assert.equal((await request('p1')).prism,true)
 await account('p1',{op:'claim',rev:released.rev},400)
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
