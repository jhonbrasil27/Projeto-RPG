// A vitória é confirmada na sala antes de gravar prêmios. Cada conta recebe
// no máximo uma vez por andar ou por chefe diário, mesmo com consultas concorrentes.
function partyBuild(v){
 return {power:Cofre.fighter(v).power,tower:v.tower||0,resets:v.resets||0}
}
async function settleParty(db,game,code,now){
 const boss=game.mode==='boss',floor=game.floor
 for(const p of game.party.filter(p=>!p.left)){
  for(let i=0;i<5;i++){
   const row=await db.prepare('SELECT player,rev,data FROM vaults WHERE alias=?').bind(p.name).first()
   if(!row)throw Error('Conta indisponível.')
   const v=JSON.parse(row.data),key=code+'-'+game.mode+'-'+floor
   if(v.receipt?.key===key|| (boss?(v.raidDay??-1)>=game.day:(v.tower||0)>floor))break
   if(boss)v.raidDay=game.day
   else v.tower=floor+1
   const checkpoint=(floor+1)%10===0,mins=boss?30:checkpoint?15:2
   const shards=boss?12:checkpoint?5:1
   if(v.team?.week===League.clock(now).week)v.team.score+=boss?25:checkpoint?5:1
   v.shards+=shards
   const b=v.boosters??={start:now}
   if(Math.max(b.xp||0,b.gold||0)<=now)b.start=now
   for(const k of ['xp','gold'])b[k]=Math.max(now,b[k]||0)+mins*60000
   let loot='+'+shards+' ◆ · +25% XP e +30% adena por '+mins+' min'
   if(boss||checkpoint||roll()<.03){
    const chance=roll(),q=boss?(chance<.08?4:chance<.42?3:2):chance<.005?4:chance<.06?3:chance<.35?2:1
    const item=boss?Cofre.makeRelic(game.day,q,uid()):Cofre.make(Math.floor(roll()*5),q,uid())
    if(!boss)item.source=Horda.title(floor)
    if(v.items.length>=Cofre.capacity){
     ;(v.inbox??=[]).push(item)
     loot+=' · na entrega'
    }else v.items.push(item)
    loot+=' · '+Cofre.itemLabel(item)+(boss?' · '+Cofre.names[q]:'')
   }
   v.receipt={key,loot}
   Cofre.result(v,loot)
   const ack=await db.prepare('UPDATE vaults SET rev=rev+1,data=? WHERE player=? AND rev=?').bind(JSON.stringify(v),row.player,row.rev).run()
   if(ack.meta.changes)break
   if(i===4)throw Error('Atualize a sala para concluir a entrega.')
  }
 }
}

// Credenciais, relógio, posições de combate, cura e dano nunca vêm de outro jogador.
async function partyRequest(req,db,now){
 const id=req.headers.get('oai-authenticated-user-id')
 if(!id)return reply({error:'Entre com sua conta para jogar em grupo.'},401)
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('origin')!==new URL(req.url).origin)return reply({error:'Pedido não permitido.'},403)
 const raw=await req.text()
 if(raw.length>512)return reply({error:'Pedido muito grande.'},413)
 let cmd
 try{cmd=JSON.parse(raw)}catch{}
 if(!cmd||!['create','join','watch','start','leave','toggle','next','class'].includes(cmd.op)||Object.keys(cmd).some(k=>!['op','code','level','hero','kit','turn','mode'].includes(k)))return reply({error:'Comando inválido.'},400)
 // A campanha é local. O servidor valida o requisito declarado, não um histórico de XP.
 if(cmd.op!=='leave'&&(!Number.isSafeInteger(cmd.level)||cmd.level<Horda.entry))return reply({error:'Acesso a partir do nível 100.'},403)
 const vault=JSON.parse((await loadVault(db,id,now)).data),me=vault.account,build=partyBuild(vault)
 const day=Math.floor(now/86400000)
 const mode=cmd.mode??'tower'
 if(!['tower','boss'].includes(mode))return reply({error:'Modo inválido.'},400)
 const q=(sql,...args)=>db.prepare(sql).bind(...args)
 const dto=(code,game)=>reply({code,game,me,now})
 const noOther=`NOT EXISTS (SELECT 1 FROM parties AS p, json_each(p.body,'$.party') AS member
    WHERE p.expires>? AND json_extract(member.value,'$.name')=? AND json_extract(member.value,'$.left') IS NULL)`
 const {op,hero,level,kit}=cmd
 const error=message=>reply({error:message},409)
 if(op==='create'){
  const code=crypto.randomUUID().slice(0,8).toUpperCase()
  let game
  try{
   game=Horda.create(me,hero,level,kit,build,mode)
   game.day=day
  }catch(e){return error(e.message)}
  await q('DELETE FROM parties WHERE expires<=?',now).run()
  const row=await q('INSERT OR IGNORE INTO parties(code,rev,expires,body) SELECT ?,1,?,? WHERE '+noOther,code,now+900000,JSON.stringify(game),now,me).run()
  if(!row.meta.changes)return error('Você já tem uma sala. Retome a partida ou saia dela.')
  return dto(code,game)
 }
 let code=cmd.code
 if(!code&&op==='watch'){
  const found=await q(`SELECT p.code FROM parties AS p,json_each(p.body,'$.party') AS m
   WHERE p.expires>? AND json_extract(m.value,'$.name')=? AND json_extract(m.value,'$.left') IS NULL LIMIT 1`,now,me).first()
  if(!found)return dto('',null)
  code=found.code
 }
 if(typeof code!=='string'||!(/^[A-F0-9]{8}$/).test(code))return error('Use os 8 caracteres do código da sala.')
 for(let i=0;i<4;i++){
  const row=await q('SELECT rev,body,expires FROM parties WHERE code=? AND expires>?',code,now).first()
  if(!row)return reply({error:'Sala ausente ou expirada.'},404)
  const game=JSON.parse(row.body)
  const p=game.party.find(p=>p.name===me&&!p.left)
  if(!p&&op!=='join')return reply({error:'Sua conta não faz parte dessa sala.'},403)
  game.floor??=0;game.mode??='tower';game.zone??=0
  for(const entry of game.party)entry.mult??=1
  const alreadyWon=game.phase==='won'
  if(alreadyWon)await settleParty(db,game,code,now)
  Horda.advance(game,now)
  try{
   if(op==='join')Horda.add(game,me,hero,level,kit,build)
   if(op==='class'){
    if(game.phase!=='wait')return error('Mude a classe antes da partida.')
    const tmp={...game,party:[]}
    Horda.add(tmp,me,hero,level,p.kit,build)
    Object.assign(p,tmp.party[0])
   }
   if(op==='toggle'){
    if(game.party[0]!==p||game.mode!=='tower')return error('Somente o líder controla a subida.')
    game.auto=!game.auto
   }
   const automatic=alreadyWon&&op==='watch'&&game.auto&&game.nextAt&&now>=game.nextAt&&game.floor+1<Horda.limit
   if(op==='next'||automatic){
    const team=game.party.filter(x=>!x.left)
    if(!alreadyWon||(!automatic&&team[0]!==p)||game.mode!=='tower'||game.floor+1>=Horda.limit)return error('O líder pode avançar após a vitória.')
    const next={auto:game.auto,floor:game.floor+1,mode:'tower',zone:(game.floor+1)%24,party:[],phase:'wait',wave:0,round:0,turn:0,kills:0,foes:[],day}
    for(const member of team){
     const account=JSON.parse((await q('SELECT data FROM vaults WHERE alias=?',member.name).first()).data)
     Horda.add(next,member.name,member.hero,Horda.entry,member.kit.map((n,i)=>n-member.used[i]),partyBuild(account))
     next.party.at(-1).spent=member.used.map((n,i)=>n+(member.spent?.[i]||0))
    }
    game.barrier=0
    Object.assign(game,next)
    delete game.nextAt
    if(automatic&&!Horda.reason(game))Horda.start(game,team[0].name,now)
   }
   if(op==='start')Horda.start(game,me,now)
   if(op==='leave'){
    if(game.phase==='wait'||alreadyWon)game.party=game.party.filter(x=>x!==p)
    else if(game.phase!=='won'){p.left=true;p.hp=0}
   }
   if(!alreadyWon&&game.phase==='won')game.nextAt=now+6500
  }catch(e){return error(e.message)}
  const body=JSON.stringify(game)
  if(body===row.body)return dto(code,game)
  const expires=!game.party.some(p=>!p.left)?now:op==='start'||op==='next'||game.phase==='battle'?now+600000:row.expires
  const args=op==='join'?[now,me]:[]
  const res=await q('UPDATE parties SET rev=rev+1,expires=?,body=? WHERE code=? AND rev=?'+(op==='join'?' AND '+noOther:''),expires,body,code,row.rev,...args).run()
  if(res.meta.changes){
   if(game.phase==='won'&&!alreadyWon){
    await settleParty(db,game,code,now)
    if(op==='leave')continue
   }
   return op==='leave'?dto('',null):dto(code,game)
  }
 }
 return error('Sala alterada. Retome a sua sala ou tente novamente.')
}
