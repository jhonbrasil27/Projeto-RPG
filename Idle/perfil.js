// Transição única do protótipo para a primeira temporada. Cada exclusão verifica
// o marco na própria transação, inclusive se duas instâncias iniciarem juntas.
const seasonID='teste-01'
async function startSeason(db){
 const done='SELECT 1 FROM seasons WHERE id=?'
 if(await db.prepare(done).bind(seasonID).first())return
 await db.batch([
  ...['parties','standings','vaults'].map(table=>db.prepare('DELETE FROM '+table+' WHERE NOT EXISTS ('+done+')').bind(seasonID)),
  db.prepare('INSERT OR IGNORE INTO seasons(id,started) VALUES(?,?)').bind(seasonID,Date.now())
 ])
}
const profileFor=(db,id)=>db.prepare('SELECT uid,name,hero FROM profiles WHERE player=?').bind(id).first()
async function profileRequest(req,db,id,profile){
 if(req.method==='GET')return reply({profile:profile||null})
 if(req.method!=='POST')return reply({error:'Método inválido'},405)
 if(req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('content-type')?.split(';')[0]!=='application/json')return reply({error:'Origem inválida'},403)
 if(profile)return reply({error:'Você já criou um personagem. Volte à tela de entrada.'},409)
 if(Number(req.headers.get('content-length'))>512)return reply({error:'Pedido muito grande'},413)
 const body=await req.text()
 let data
 try{if(body.length<=512)data=JSON.parse(body)}catch{}
 const name=typeof data?.name==='string'?data.name.normalize('NFC').trim().replace(/ +/g,' '):''
 const hero=data?.hero
 if(!/^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ0-9 ]{2,15}$/.test(name)||!Number.isInteger(hero)||hero<0||hero>8||Object.keys(data).length!==2)
  return reply({error:'Escolha uma classe e um nome de 3 a 16 caracteres, começando por uma letra.'},400)
 const now=Date.now(),key=name.toLowerCase(),freshID=uid(),v=Cofre.starter(now,uid)
 v.account=name
 const result=await db.batch([
  db.prepare('INSERT OR IGNORE INTO profiles(player,uid,name,name_key,hero,created) VALUES(?,?,?,?,?,?)').bind(id,freshID,name,key,hero,now),
  db.prepare('INSERT INTO vaults(player,alias,rev,data) SELECT player,name,1,? FROM profiles WHERE player=? AND uid=?').bind(JSON.stringify(v),id,freshID)
 ])
 if(!result[0].meta.changes)return reply({error:'Nome ou conta já em uso. Tente outro nome ou entre novamente.'},409)
 return reply({profile:{uid:freshID,name,hero}},201)
}
