// Credenciais, relógio, posições de combate, cura e dano nunca vêm de outro jogador.
async function partyRequest(req,db,now){
 const id=req.headers.get('oai-authenticated-user-id')
 if(!id)return reply({error:'Entre com sua conta para jogar em grupo.'},401)
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('origin')!==new URL(req.url).origin)return reply({error:'Pedido não permitido.'},403)
 const raw=await req.text()
 if(raw.length>512)return reply({error:'Pedido muito grande.'},413)
 let cmd
 try{cmd=JSON.parse(raw)}catch{}
 if(!cmd||!['create','join','watch','start','leave','burst','block'].includes(cmd.op)||Object.keys(cmd).some(k=>!['op','code','level','hero','kit','turn'].includes(k)))return reply({error:'Comando inválido.'},400)
 // A campanha é local. O servidor valida o requisito declarado, não um histórico de XP.
 if(cmd.op!=='leave'&&(!Number.isSafeInteger(cmd.level)||cmd.level<Horda.entry))return reply({error:'Acesso a partir do nível 100.'},403)
 const me=JSON.parse((await loadVault(db,id,now)).data).account
 const q=(sql,...args)=>db.prepare(sql).bind(...args)
 const dto=(code,game)=>reply({code,game,me,now})
 const noOther=`NOT EXISTS (SELECT 1 FROM parties AS p, json_each(p.body,'$.party') AS member
    WHERE p.expires>? AND json_extract(member.value,'$.name')=? AND json_extract(member.value,'$.left') IS NULL)`
 const {op,hero,level,kit}=cmd
 const error=message=>reply({error:message},409)
 if(op==='create'){
  const code=crypto.randomUUID().slice(0,8).toUpperCase()
  let game
  try{game=Horda.create(me,hero,level,kit)}catch(e){return error(e.message)}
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
  Horda.advance(game,now)
  try{
   if(op==='join')Horda.add(game,me,hero,level,kit)
   if(op==='start')Horda.start(game,me,now)
   if(op==='leave'){
    if(game.phase==='wait')game.party=game.party.filter(x=>x!==p)
    else{p.left=true;p.hp=0}
   }
   if(op==='burst'||op==='block')Horda.order(game,me,op)
  }catch(e){return error(e.message)}
  const body=JSON.stringify(game)
  if(body===row.body)return dto(code,game)
  const expires=!game.party.some(p=>!p.left)?now:op==='start'?now+600000:row.expires
  const args=op==='join'?[now,me]:[]
  const res=await q('UPDATE parties SET rev=rev+1,expires=?,body=? WHERE code=? AND rev=?'+(op==='join'?' AND '+noOther:''),expires,body,code,row.rev,...args).run()
  if(res.meta.changes)return op==='leave'?dto('',null):dto(code,game)
 }
 return error('Sala alterada. Retome a sua sala ou tente novamente.')
}
