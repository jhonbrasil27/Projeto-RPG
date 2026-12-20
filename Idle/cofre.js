// Regras comuns ao cofre da conta e à demonstração local. O servidor injeta o relógio e os sorteios.
const Cofre=(()=>{
 const paid=(v,now)=>!!v.pass&&now>=v.pass.start&&now<v.pass.end
 const band=p=>p<=10?0:p<=15?1:2
 const divisions=['Recrutas','Veteranos','Mestres']
 const tier=v=>band(ranked(v).reduce((a,b)=>a+b,0))
 const interval=15*60*1000,limit=6,capacity=60,day=86400000
 const names=['Iniciante','Incomum','Raro','Épico','Lendário']
 const sets=['do Viajante','da Vigília','da Maré','do Oráculo','do Eclipse']
 const slotNames=['Arma','Roupa','Anel','Colar','Capa']
 const rates=['Kit gratuito','81,5%','16%','2,3%','0,2%']
 const make=(slot,q,id)=>({slot,q,id,plus:0})
 const starter=(now,uid)=>{
  const items=slotNames.map((_,slot)=>make(slot,0,uid()))
  return {items,worn:items.map(t=>t.id),shards:8,last:now-interval,opened:0,dry:0,rareDry:0,
   trail:{at:now,total:0},account:'Guardião '+uid().slice(0,8).toUpperCase(),vip:0,presets:[],log:[]}
 }
 const find=(v,id)=>v.items.find(i=>i.id===id)
 const power=t=>t?2+2*t.q+t.plus:0
 const values=v=>v.worn.map((id,j)=>{const t=find(v,id);return t&&t.slot===j&&!t.price?power(t):0})
 const ranked=v=>values(v).map(n=>Math.min(4,Math.ceil(n/3)))
 const count=(v,now)=>Math.min(limit,Math.max(0,Math.floor((now-v.last)/interval)))
 const cost=t=>t.plus<5?3*2**t.plus:0
 const salvaged=t=>2*t.q+t.plus*2
 const onlinePrice=n=>Number.isInteger(n)&&n>=1&&n<=99999999
 const active=(v,now)=>v.vip>now||paid(v,now)
 function result(v,entry){
  v.log.unshift(entry);v.log.length=Math.min(8,v.log.length)
  return entry
 }
 function need(cond,error){
  if(!cond)throw new Error(error)
 }
 function take(v,slot,random,uid,boost){
  const roll=random()
  let q=boost?(roll<.052?4:roll<.125?3:roll<.335?2:1):(roll<.002?4:roll<.025?3:roll<.185?2:1)
  if(v.dry>=79)q=Math.max(q,3)
  if(v.rareDry>=11)q=Math.max(q,2)
  v.dry=q>=3?0:v.dry+1;v.rareDry=q>=2?0:v.rareDry+1
  const t=make(random()<.5?slot:Math.floor(random()*5),q,uid())
  v.items.push(t);v.shards+=2;v.opened++
  v.supply??={base:[0,0,0,0,0],vip:[0,0,0,0,0]}
  v.supply[boost?'vip':'base'][q]++
  return t
 }
 // Sorteio independente, inclusive de VIP e garantias. Rejeitar a sobra evita viés de módulo.
 const trailOdds=100000,word=2**32
 function hiddenDraw(random){
  let k
  do{k=Math.floor(random()*word)}while(k>=word-word%trailOdds)
  return k%trailOdds===0
 }
 const blessed=v=>(v.dawn||0)>(v.holds?.dawn?.qty||0)
 function change(v,cmd,now,random,uid){
  const {op,id,slot,price}=cmd,t=find(v,id),worn=v.worn.includes(id)
  if(op==='explore'){
   const r=v.trail??={at:now-28800000,total:0}
   // Limite físico de nove inimigos por turno de 900 ms. Janela máxima de 8 horas.
   const start=Math.max(r.at,now-28800000)
   need(id===r.total&&Number.isSafeInteger(cmd.qty)&&cmd.qty>0&&cmd.qty<=5000&&start+cmd.qty*1000<=now,'Aguardando a sincronização da trilha.')
   r.total+=cmd.qty;r.at=start+cmd.qty*1000
   for(let j=0;j<cmd.qty;j++)if(hiddenDraw(random)){
    const angle=random()*Math.PI*2
    ;(v.traces??=[]).push({id:uid(),x:Math.round(Math.cos(angle)*216),y:Math.round(Math.sin(angle)*216),at:now})
   }
   return ''
  }
  if(op==='discover'){
   const first=v.traces?.[0]
   need(first&&first.id===id&&now>=first.at+1800,'Vestígio indisponível.')
   v.traces.shift();v.dawn=(v.dawn||0)+1
   return result(v,'Estrela da Alvorada · +3% de ataque na campanha. Não acumula.')
  }
  if(op==='holdAsset'||op==='releaseAsset'){
   const {asset,qty}=cmd
   need(['shards','prism','dawn'].includes(asset),'Somente itens permanentes podem ser reservados.')
   v.holds??={}
   const saved=v.holds[asset]
   if(op==='releaseAsset'){
    need(saved,'Reserva ausente.')
    if(asset==='shards')v.shards+=saved.qty
    delete v.holds[asset]
    return result(v,'Reserva removida.')
   }
   need(onlinePrice(price),'Preço inválido.')
   if(saved)saved.price=price
   else{
    need(asset==='prism'?v.prism&&qty===1:Number.isSafeInteger(qty)&&qty>0&&qty<=(asset==='dawn'?(v.dawn||0):v.shards),'Quantidade indisponível.')
    if(asset==='shards')v.shards-=qty
    v.holds[asset]={qty,price}
   }
   return result(v,'Preço privado salvo.')
  }
  if(op==='previewVIP'){
   need(!v.pass,'Prévia do plano já usada.')
   v.pass={start:now,end:now+30*day,price:990,preview:true}
   return result(v,'VIP de 30 dias simulado · nenhuma cobrança.')
  }
  if(op==='vip'){
   need(!v.vip,'Teste VIP já utilizado.')
   v.vip=now+day*7
   return result(v,'VIP de teste ativado por 7 dias.')
  }
  if(op==='saveSet'||op==='loadSet'){
   need(active(v,now)&&[0,1].includes(slot),'Conjunto VIP indisponível.')
   if(op==='saveSet')v.presets[slot]=v.worn.slice()
   else{
    const list=v.presets[slot]
    need(list&&list.every((id,j)=>!id||find(v,id)?.slot===j&&!find(v,id).price),'Há peças ausentes ou reservadas neste conjunto.')
    v.worn=list.slice()
   }
   return result(v,'Conjunto '+(slot+1)+(op==='saveSet'?' salvo.':' equipado.'))
  }
  if(op==='open'||op==='multi'){
   need(Number.isInteger(slot)&&slot>=0&&slot<5,'Escolha um espaço.')
   const total=count(v,now),multi=op==='multi'
   need(!multi||active(v,now),'A abertura conjunta exige VIP.')
   need(total>0,'A próxima expedição ainda está em curso.')
   const n=Math.min(multi?total:1,capacity-v.items.length)
   need(n>0,'Cofre cheio. Recicle uma peça antes de abrir.')
   v.last=(total===limit?now-limit*interval:v.last)+n*interval
   const drops=Array.from({length:n},()=>take(v,slot,random,uid,paid(v,now)))
   return result(v,drops.map(x=>slotNames[x.slot]+' '+sets[x.q]).join(' · ')+' e '+n*2+' cristais.')
  }
  need(t,'Peça ausente.')
  need(!t.price||op==='cancel'||op==='list','Cancele a reserva antes de usar esta peça.')
  const name=slotNames[t.slot]+' '+sets[t.q]
  switch(op){
   case 'equip':v.worn[t.slot]=id;return result(v,name+' em uso.')
   case 'off':need(worn,'Esta peça não está equipada.');v.worn[t.slot]=null;return result(v,name+' guardado no cofre.')
   case 'upgrade':{
    const pay=cost(t)
    need(pay>0&&v.shards>=pay,'Faltam cristais ou a peça já está no máximo.')
    v.shards-=pay;t.plus++
    return result(v,name+' +'+t.plus+' · melhoria concluída.')
   }
   case 'salvage':
    need(t.q>0&&!worn,'Peças iniciais e equipadas estão protegidas.')
    v.items=v.items.filter(i=>i.id!==id);v.shards+=salvaged(t)
    return result(v,name+' reciclado · +'+salvaged(t)+' cristais.')
   case 'list':
    need(!worn&&onlinePrice(price),'Use uma peça guardada e um valor de R$ 0,01 a R$ 999.999,99.')
    t.price=price
    return result(v,name+' reservado para venda futura.')
   case 'cancel':
    need(t.price,'Reserva ausente.')
    delete t.price
    return result(v,'Reserva cancelada.')
   default:throw new Error('Ação inválida.')
  }
 }
 const tactics=['Escudo solar','Dupla flecha','Orbe arcano','Lâmina dupla','Prece de cura','Punhal oculto','Dreno','Fratura','Acorde vital']
 const stance=['Assalto','Muralha','Finta']
 function duel(a,b,random){
  const hp=x=>110+x.stats[1]
  const hit=(x,y,n)=>{
   const edge=(x.style-y.style+3)%3===1
   const prime=n%3===0
   const crit=random()<.12+x.stats[2]*.01
   const raw=Math.max(1,Math.round((12+Math.floor(random()*7)+x.stats[0]*.25+(edge?3:0)+(prime?4+x.stats[4]*.4:0)-y.stats[3]*.25)*(crit?1.5:1)))
   if(!prime)return [raw,0]
   const restore=[3,0,0,0,5,0,2,0,3][x.hero]
   const swing=[0,1,2,0,0,3,0,2,0][x.hero]
   return [raw-restore+(swing?(random()<.5?swing:-swing):0),restore]
  }
  const turns=[]
  let margin=0
  let left=hp(a),right=hp(b)
  for(let n=1;n<=12&&left&&right;n++){
   const [toB,healA]=hit(a,b,n),[toA,healB]=hit(b,a,n)
   left=Math.min(hp(a),left+healA);right=Math.min(hp(b),right+healB)
   margin=(left-toA)-(right-toB)
   left=Math.max(0,left-toA);right=Math.max(0,right-toB)
   turns.push([toB,toA,left,right,healA,healB])
  }
  return {turns,score:margin===0?1:margin>0?3:0,opponent:b.name,enemy:b.hero,hero:a.hero,style:a.style,enemyStyle:b.style}
 }
 return {hiddenDraw,blessed,tactics,paid,band,tier,divisions,interval,limit,capacity,names,sets,slotNames,rates,starter,find,power,values,ranked,count,cost,salvaged,active,change,stance,duel,result,need}
})()
