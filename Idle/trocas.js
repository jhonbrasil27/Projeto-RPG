// Uma proposta por conta. A peça permanece no cofre e deve estar livre e
// idêntica à cópia da proposta quando a outra conta confirmar.
async function barterRequest(req,db,now){
 const player=req.headers.get('oai-authenticated-user-id')
 const error=(msg,status=400)=>reply({error:msg},status)
 if(!player)return reply({login:true},401)
 const q=(s,...a)=>db.prepare(s).bind(...a)
 const conflict=()=>error('O cofre ou a proposta mudou. Atualize para continuar.',409)
 const available=(v,t)=>t&&t.q>=1&&!t.price&&!v.worn.includes(t.id)
 const valid=(v,o)=>{
  const t=Cofre.find(v,JSON.parse(o.item).id)
  return available(v,t)&&JSON.stringify(t)===o.item
 }
 const view=o=>({code:o.code,item:JSON.parse(o.item),slot:o.slot,min:o.minimum,expires:o.expires})
 let b={op:'list'}
 if(req.method==='POST'){
  if(req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('content-type')?.split(';')[0]!=='application/json')return error('Origem inválida.',403)
  const raw=await req.text()
  if(raw.length>512)return error('Pedido muito grande.',413)
  try{b=JSON.parse(raw)}catch{return error('Pedido inválido.')}
  const fields={create:'id,min,op,rev,slot',inspect:'code,op',accept:'code,id,op,rev',cancel:'code,op'}
  if(typeof b?.op!=='string'||!Object.hasOwn(fields,b.op)||Object.keys(b).sort().join(',')!==fields[b.op])return error('Pedido inválido.')
  if(b.op!=='create'&&(typeof b.code!=='string'||!/^[A-F0-9]{16}$/.test(b.code)))return error('Código inválido.')
  if(b.op==='cancel'){
   const r=await q('DELETE FROM barter WHERE player=? AND code=?',player,b.code).run()
   return r.meta.changes?reply({message:'Proposta cancelada.'}):conflict()
  }
 }else if(req.method!=='GET')return error('Método inválido.',405)
 const own=await vaultRow(db,player)
 if(!own)return error('Abra o cofre antes de trocar.',409)
 const v=JSON.parse(own.data),rev=own.rev
 const items=v.items.filter(t=>available(v,t))
 if(b.op==='list'){
  const o=await q('SELECT * FROM barter WHERE player=? AND expires>?',player,now).first()
  return reply({rev,items,mine:o?{...view(o),active:!!valid(v,o)}:null})
 }
 const t=items.find(x=>x.id===b.id)
 if(b.op!=='inspect'){
  if(rev!==b.rev)return conflict()
  if(!t)return error('Escolha uma peça livre e fora do kit inicial.')
 }
 if(b.op==='create'){
  if(![0,1,2,3,4].includes(b.slot)||![1,2,3,4].includes(b.min))return error('Escolha o tipo e a raridade mínima.')
  const code=uid().replaceAll('-','').slice(-16).toUpperCase()
  const r=await q(`INSERT INTO barter(player,code,item,slot,minimum,expires)
   SELECT player,?,?,?,?,? FROM vaults WHERE player=? AND rev=?
   ON CONFLICT(player) DO UPDATE SET code=excluded.code,item=excluded.item,slot=excluded.slot,
   minimum=excluded.minimum,expires=excluded.expires WHERE barter.expires<=?`,
   code,JSON.stringify(t),b.slot,b.min,now+86400000,player,rev,now).run()
  return r.meta.changes?reply({code},201):conflict()
 }
 const o=await q('SELECT * FROM barter WHERE code=? AND expires>?',b.code,now).first()
 if(!o||o.player===player)return error('Proposta indisponível. Use o código de outra pessoa.',404)
 const other=await vaultRow(db,o.player),w=other&&JSON.parse(other.data)
 if(!w||!valid(w,o))return conflict()
 const matches=x=>x.slot===o.slot&&x.q>=o.minimum
 if(b.op==='inspect')return reply({rev,items:items.filter(matches),offer:{...view(o),name:w.account}})
 if(!matches(t))return error('A peça não atende ao pedido.')
 const offered=Cofre.find(w,JSON.parse(o.item).id)
 if(Cofre.find(v,offered.id)||Cofre.find(w,t.id))return conflict()
 function exchange(v,out,incoming,partner){
  v.items[v.items.indexOf(out)]=incoming
  const label=x=>Cofre.itemLabel(x)+' +'+x.plus
  return Cofre.result(v,'Troca com '+partner+' · entregou '+label(out)+' e recebeu '+label(incoming)+'.')
 }
 const message=exchange(v,t,offered,w.account)
 exchange(w,offered,t,v.account)
 // D1 executa o lote em uma transação. Uma tentativa só pode gravar se
 // conquistou o código com ambas as revisões válidas. Cada lote tem chave única.
 const token=uid()
 const result=await db.batch([
  q(`UPDATE barter SET claim=? WHERE code=? AND player=? AND claim IS NULL AND expires>?
    AND EXISTS(SELECT 1 FROM vaults WHERE player=? AND rev=?)
    AND EXISTS(SELECT 1 FROM vaults WHERE player=? AND rev=?)`,token,b.code,o.player,now,player,rev,o.player,other.rev),
  q(`UPDATE vaults SET rev=rev+1,data=CASE WHEN player=? THEN ? ELSE ? END
    WHERE player IN (?,?) AND EXISTS(SELECT 1 FROM barter WHERE code=? AND claim=?)`,
    player,JSON.stringify(v),JSON.stringify(w),player,o.player,b.code,token),
  q(`DELETE FROM barter WHERE player=? AND json_extract(item,'$.id')=?
    AND EXISTS(SELECT 1 FROM barter WHERE code=? AND claim=?)`,player,t.id,b.code,token),
  q('DELETE FROM barter WHERE code=? AND claim=?',b.code,token)
 ])
 return result[0].meta.changes?reply({message}):conflict()
}
