// O provedor de hospedagem valida o login e injeta a identidade no servidor.
const reply=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'private, no-store'}})
const sort=' ORDER BY best DESC, achieved, nick'
async function online(req,db,ms,profile){
 const id=req.headers.get('oai-authenticated-user-id')
 const {week,day,end}=League.clock(ms)
 if(!id)return reply({login:true,week,end},401)
 if(!db)return reply({error:'Banco indisponível'},503)
 const sql=(statement,...args)=>db.prepare(statement).bind(...args)
 let row=await sql('SELECT * FROM standings WHERE week=? AND player=?',week,id).first()
 const used=row?.played_day===day?row.attempts:0
 if(req.method==='POST'){
  if(!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('origin')!==new URL(req.url).origin)
   return reply({error:'Origem inválida'},403)
  if(+(req.headers.get('content-length')||0)>1024)return reply({error:'Pedido inválido'},413)
  const b=await req.json().catch(()=>null)
  if(!b||!['start','act'].includes(b.op)||!Number.isInteger(b.choice)||b.choice<0||b.choice>(b.op==='act'?3:League.maxHP.length-1)||Object.keys(b).some(k=>!['week','rev','choice','op'].includes(k)))return reply({error:'Jogada inválida'},400)
  if(b.week!==week||b.rev!==(row?.rev||0))return reply({error:'Placar atualizado em outra janela. Atualize para continuar.'},409)
  let run=row?JSON.parse(row.run):null,attempts=used
  if(b.op==='start'){
   if(used>=3||run&&!run.done)return reply({error:'Partida indisponível'},409)
   run=League.start(b.choice,League.standard());attempts++
  }else if(!League.act(run,week,b.choice))return reply({error:'Ação indisponível'},409)
  const improved=run.done&&run.score>(row?.best||0)
  const nick=row?.nick||profile?.name||'Caçador '+crypto.randomUUID().slice(0,8).toUpperCase()
  const params=[week,id,nick,day,attempts,b.rev+1,improved?run.score:(row?.best||0),improved?run.hero:(row?.hero??run.hero),improved?ms:(row?.achieved||ms),JSON.stringify(run)]
  const changed=await sql(`INSERT INTO standings (week,player,nick,played_day,attempts,rev,best,hero,achieved,run)
   VALUES (?,?,?,?,?,?,?,?,?,?)
   ON CONFLICT(week,player) DO UPDATE SET played_day=excluded.played_day,attempts=excluded.attempts,rev=excluded.rev,
   best=excluded.best,hero=excluded.hero,achieved=excluded.achieved,run=excluded.run WHERE standings.rev=excluded.rev-1`,...params).run()
  if(!changed.meta.changes)return reply({error:'Ação já processada. Atualize a partida.'},409)
  row=await sql('SELECT * FROM standings WHERE week=? AND player=?',week,id).first()
 }else if(req.method!=='GET')return reply({error:'Método inválido'},405)
 const board=await sql('SELECT nick,best,hero FROM standings WHERE week=? AND best>0'+sort+' LIMIT 20',week).all()
 const rank=async(w)=>sql('SELECT pos FROM (SELECT player,ROW_NUMBER() OVER ('+sort+') AS pos FROM standings WHERE week=? AND best>0) WHERE player=?',w,id).first()
 const [pos,prior,prize,vault]=await Promise.all([row?.best?rank(week):null,rank(week-7),sql('SELECT MAX(best) AS peak FROM standings WHERE player=?',id).first(),vaultRow(db,id)])
 return reply({week,end,rev:row?.rev||0,nick:row?.nick||null,left:3-(row?.played_day===day?row.attempts:0),
  run:row?JSON.parse(row.run):null,best:row?.best||0,rank:pos?.pos||null,top:board.results,
  crown:League.titles[(prior?.pos||0)-1]||null,prism:(prize?.peak||0)>=1200&&!(vault&&JSON.parse(vault.data).holds?.prism)})
}
export default {
 async fetch(req,env){
  const path=new URL(req.url).pathname
  if(path.startsWith('/midia/')&&typeof MEDIA!=='undefined'&&Object.hasOwn(MEDIA,path)){
   const [type,body]=MEDIA[path]
   return new Response(Uint8Array.from(atob(body),x=>x.charCodeAt(0)),{headers:{'Content-Type':type,'Cache-Control':'private, max-age=31536000, immutable'}})
  }
  const api=['/perfil' ,'/grupo','/liga','/cofre','/trocas'].includes(path)
  const id=req.headers.get('oai-authenticated-user-id')
  if(api&&!id)return reply({login:true},401)
  let profile
  if(api||['/','/idle/','/idle','/index.html'].includes(path)){
   try{
    await startSeason(env.DB)
    if(api){
     profile=await profileFor(env.DB,id)
     if(path==='/perfil')return await profileRequest(req,env.DB,id,profile)
     if(!profile||profile.uid!==req.headers.get('X-Eclipse-Profile'))return reply({error:'Entre pelo menu inicial desta temporada.'},403)
    }
   }catch{return reply({error:'Não foi possível consultar o perfil. Tente novamente.'},503)}
  }
  if(path==='/grupo'){
   try{return await partyRequest(req,env.DB,Date.now())}catch{return reply({error:'Falha ao consultar a sala. Tente reconectar.'},503)}
  }
  if(path==='/trocas'){
   try{return await barterRequest(req,env.DB,Date.now())}catch{return reply({error:'Troca indisponível. Consulte a oferta antes de repetir.'},503)}
  }
  if(path==='/cofre'){
   try{return await vaultRequest(req,env.DB,Date.now())}catch{return reply({error:'Cofre indisponível. Atualize antes de repetir a ação.'},503)}
  }
  if(path==='/liga'){
   try{return await online(req,env.DB,Date.now(),profile)}catch{return reply({error:'Falha ao consultar a liga. Tente atualizar.'},503)}
  }
  if(!['/','/idle/','/idle','/index.html'].includes(path))return new Response('Página ausente',{status:404})
  return new Response(GAME,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}})
 }
}
