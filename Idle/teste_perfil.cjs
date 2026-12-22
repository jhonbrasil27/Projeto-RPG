// Verifica a temporada em um banco em memória. Nenhuma requisição externa.
const fs=require('node:fs'),{DatabaseSync}=require('node:sqlite'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
function fixture(game){
 const sql=new DatabaseSync(':memory:')
 for(const f of ['liga','cofre','grupos','perfis','trocas'])sql.exec(read(f+'.sql'))
 const db={
  prepare(stmt){
   const st=sql.prepare(stmt)
   function bind(...args){
    return {bind,first:()=>st.get(...args),run:()=>({meta:st.run(...args)}),all:()=>({results:st.all(...args)})}
   }
   return bind()
  },
  batch(q){
   sql.exec('BEGIN')
   try{const out=q.map(x=>x.run());sql.exec('COMMIT');return out}
   catch(e){sql.exec('ROLLBACK');throw e}
  }
 }
 const worker=new Function('GAME',['cofre.js','torneio.js','contas.js','trocas.js','hordas.js','salas.js','perfil.js','worker.mjs'].map(read).join('\n').replace('export default','return '))(game)
 return {sql,fetch:r=>worker.fetch(r,{DB:db})}
}
const base='https://local.example'
async function test(){
 const {sql,fetch}=fixture('teste')
 const counts=()=>['standings','vaults','parties','profiles','seasons'].map(t=>sql.prepare('SELECT count(*) AS n FROM '+t).get().n)
 const req=async(path,id,code,data,uid,origin=base)=>{
  const headers={origin,'Content-Type':'application/json'}
  if(id)headers['oai-authenticated-user-id']=id
  if(uid)headers['X-Eclipse-Profile']=uid
  const r=await fetch(new Request(base+path,{headers,method:data?'POST':'GET',body:data?JSON.stringify(data):undefined}))
  assert.equal(r.status,code,path+' · '+r.status)
  return path==='/'?r.text():r.json()
 }
 sql.exec(`INSERT INTO vaults VALUES('a','Antes',1,'{}');
 INSERT INTO standings VALUES(1,'a','Antes',1,1,1,1,1,1,'{}');
 INSERT INTO parties VALUES('EX',1,10000,'{}');`)
 assert.deepEqual(counts(),[1,1,1,0,0])
 await Promise.all([req('/','a',200),req('/','a',200)])
 assert.deepEqual(counts(),[0,0,0,0,1])
 await req('/perfil',null,401)
 assert.equal((await req('/perfil','a',200)).profile,null)
 for(const path of ['/cofre','/liga','/grupo'])await req(path,'a',403)
 const data={name:'Ágatha',hero:4}
 await req('/perfil','a',403,data,null,'https://example.org')
 for(const d of [{...data,hero:9},{...data,hero:1.5},{...data,lv:99},{...data,name:'A<b>'}])await req('/perfil','a',400,d)
 const {profile}=await req('/perfil','a',201,data)
 assert.equal(profile.name,'Ágatha');assert.equal(profile.hero,4)
 await req('/perfil','a',409,data)
 await req('/perfil','b',409,{...data,name:'ÁGATHA'})
 await req('/cofre','a',403)
 const charts=cmd=>req('/cofre?charts=1','a',200,cmd,profile.uid)
 const baseVault=await charts(null)
 const signed=await charts({op:'guild',target:'sol',rev:baseVault.rev})
 assert.deepEqual(signed.charts.guilds,[{alias:'SOL',members:1,points:0}])
 await req('/cofre','a',400,{op:'guild',target:'LUA',rev:signed.rev},profile.uid)
 const defense=await charts({op:'guard',hero:4,style:0,rev:signed.rev})
 assert.equal(defense.charts.power[0].alias,profile.name)
 assert.equal(defense.charts.power[0].points,60)
 await req('/liga','a',200,null,profile.uid)
 await req('/perfil','b',201,{name:'Novato',hero:8})
 await req('/cofre','b',403,null,profile.uid)
 await req('/','a',200)
 assert.deepEqual((await req('/perfil','a',200)).profile,profile)
 assert.deepEqual(counts(),[0,2,0,2,1])
 console.log('OK · reset único, primeira entrada, conta persistente, identidade e isolamento de jogadores')
}
if(require.main===module)test()
module.exports={fixture}
