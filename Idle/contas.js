// O servidor é a única autoridade para ganho, reserva, equipamento e luta entre contas.
const uid=()=>crypto.randomUUID()
const roll=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296
const vaultRow=(db,id)=>db.prepare('SELECT player,rev,data FROM vaults WHERE player=?').bind(id).first()
async function loadVault(db,id,now){
 let row=await vaultRow(db,id)
 if(!row){
  const v=Cofre.starter(now,uid)
  await db.prepare('INSERT OR IGNORE INTO vaults(player,alias,rev,data) VALUES(?,?,1,?)').bind(id,v.account,JSON.stringify(v)).run()
  row=await vaultRow(db,id)
 }
 return row
}
const duelist=v=>({hero:v.guard.hero,style:v.guard.style,...Cofre.fighter(v),name:v.account})
const updateDivision=(v,d)=>{
 const next=Math.max(d.tier||0,Cofre.tier(v))
 if(d.tier!=null&&next>d.tier){d.score=0;d.played=0}
 d.tier=next
}
const duelSeason=(v,week,day)=>{
 if(v.duels?.week!==week)v.duels={week,score:0,played:0}
 if(v.duels.day!==day)Object.assign(v.duels,{day,targets:[]})
 updateDivision(v,v.duels)
 return v.duels
}
async function vaultRequest(req,db,now){
 const id=req.headers.get('oai-authenticated-user-id')
 if(!id)return reply({login:true},401)
 if(!['GET','POST'].includes(req.method))return reply({error:'Método inválido.'},405)
 const {week,day}=League.clock(now)
 let cmd=null
 if(req.method==='POST'){
  if(req.headers.get('origin')!==new URL(req.url).origin||!req.headers.get('content-type')?.startsWith('application/json'))return reply({error:'Origem inválida.'},403)
  const raw=await req.text()
  if(raw.length>1024)return reply({error:'Pedido muito grande.'},413)
  try{cmd=JSON.parse(raw)}catch{}
  if(!cmd||typeof cmd.op!=='string'||Object.keys(cmd).some(k=>!['op','rev','id','slot','price','hero','style','target','asset','qty','level','gold','fragments','cores'].includes(k)))return reply({error:'Pedido inválido.'},400)
 }
 let row=await loadVault(db,id,now),v=JSON.parse(row.data)
 const q=(s,...a)=>db.prepare(s).bind(...a)
 const league=await q('SELECT best FROM standings WHERE player=? AND week=?',id,week).first()
 v.prism=!!(await q('SELECT 1 FROM standings WHERE player=? AND best>=1200 LIMIT 1',id).first())
 const bounty=()=>[400,1100,1800].filter(n=>n<=league?.best).length-(v.reward?.week===week?v.reward.count:0)
 const d=duelSeason(v,week,day)
 // A meta inclui todos os membros, mesmo quando a guilda não está no top 20.
 const project=async()=>{
  if(v.team?.week!==week)return null
  const totals=await q(`SELECT SUM(json_extract(data,'$.team.score')) AS points,
   SUM(CASE WHEN json_extract(data,'$.team.score')>0 THEN 1 ELSE 0 END) AS active
   FROM vaults WHERE json_extract(data,'$.team.week')=? AND json_extract(data,'$.team.tag')=?`,week,v.team.tag).first()
  const goals=[[10,2,1,2],[50,2,5,4],[150,3,10,6]].map(([points,active,personal,prize],i)=>({
   points,active,personal,prize,taken:i<(v.team.paid||0),
   ready:totals.points>=points&&totals.active>=active&&v.team.score>=personal
  }))
  return {...totals,goals}
 }
 let message=''
 if(cmd){
  if(cmd.rev!==row.rev)return reply({error:'O cofre mudou. Atualize para continuar.'},409)
  const {op,hero,style,target}=cmd
  const validIndex=n=>[0,1,2].includes(n)
  let changed
  try{
   if(op==='guild'){
    const tag=String(target||'').trim().toUpperCase()
    Cofre.need(/^[A-Z0-9]{3,10}$/.test(tag)&&v.team?.week!==week,'Escolha uma sigla de 3 a 10 letras ou números, apenas uma vez na semana.')
    v.team={week,tag,score:0}
    message=Cofre.result(v,'Guilda semanal · '+tag)
   }else if(op==='guildPrize'){
    const g=await project()
    const ready=g?.goals.filter(t=>t.ready&&!t.taken)||[]
    Cofre.need(ready.length,'Nenhuma meta de guilda disponível.')
    const n=ready.reduce((a,t)=>a+t.prize,0)
    v.team.paid=(v.team.paid||0)+ready.length
    v.shards+=n
    message=Cofre.result(v,'Guilda · +'+n+' cristais.')
   }else if(op==='claim'){
    const n=bounty()
    Cofre.need(n>0,'Sem prêmio de liga pendente.')
    v.reward={week,count:n+(v.reward?.week===week?v.reward.count:0)}
    v.shards+=n*8;message=Cofre.result(v,'Liga · +'+n*8+' cristais.')
   }else if(op==='guard'){
    Cofre.need((Number.isInteger(hero)&&hero>=0&&hero<League.maxHP.length)&&validIndex(style),'Selecione classe e estratégia.')
    v.guard={hero,style}
    message=Cofre.result(v,'Defesa registrada no PvP.')
   }else if(op==='fight'){
    Cofre.need(v.guard&&(Number.isInteger(hero)&&hero>=0&&hero<League.maxHP.length)&&validIndex(style)&&typeof target==='string'&&target!==v.account&&d.targets.length<3&&!d.targets.includes(target),'Desafio indisponível.')
    const foe=await q('SELECT data FROM vaults WHERE alias=?',target).first()
    const rival=foe&&JSON.parse(foe.data)
    Cofre.need(rival?.guard&&rival.duels?.week===week,'Defensor ausente.')
    Cofre.need((rival.duels.tier??Cofre.tier(rival))===d.tier,'Escolha um rival da mesma divisão.')
    const fight=Cofre.duel({...duelist(v),hero,style},duelist(rival),roll)
    if(fight.score===3)v.shards++
    v.lastDuel=fight;d.targets.push(target);d.score+=fight.score;d.played++
    message=Cofre.result(v,(fight.score===3?'Vitória':fight.score?'Empate':'Derrota')+' · '+target+' · +'+fight.score+' pts')
   }else message=Cofre.change(v,cmd,now,roll,uid)
   if(v.guard)v.guard.power=Cofre.fighter(v).power
  }catch(e){return reply({error:e.message},400)}
  updateDivision(v,d)
  changed=await q('UPDATE vaults SET rev=rev+1,data=? WHERE player=? AND rev=?',JSON.stringify(v),id,row.rev).run()
  if(changed.meta.changes!==1)return reply({error:'Dados alterados em outra janela. Atualize o cofre.'},409)
  row.rev++
 }
 const board=await q(`SELECT alias,json_extract(data,'$.guard.hero') AS hero,json_extract(data,'$.guard.power') AS power,
   json_extract(data,'$.duels.score') AS score,json_extract(data,'$.duels.played') AS played
   FROM vaults WHERE json_extract(data,'$.duels.week')=? AND json_extract(data,'$.guard.hero') IS NOT NULL AND json_extract(data,'$.duels.tier')=?
   ORDER BY score DESC,played,alias LIMIT 40`,week,d.tier).all()
 let charts
 if(new URL(req.url).searchParams.get('charts')==='1'){
  const power=await q(`SELECT alias,json_extract(data,'$.guard.power') AS points FROM vaults
   WHERE json_extract(data,'$.guard.power')>0 ORDER BY points DESC, alias LIMIT 20`).all()
  const guilds=await q(`SELECT json_extract(data,'$.team.tag') AS alias, SUM(json_extract(data,'$.team.score')) AS points,COUNT(*) AS members
   FROM vaults WHERE json_extract(data,'$.team.week')=? GROUP BY json_extract(data,'$.team.tag') ORDER BY points DESC,1 LIMIT 20`,week).all()
  charts={power:power.results,guilds:guilds.results,week,project:await project()}
 }
 return reply({v,rev:row.rev,now,message,bounty:bounty(),board:board.results,charts})
}
