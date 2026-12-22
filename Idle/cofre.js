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
 // Mesma rotação UTC do Conselho das Sombras. O atributo exclusivo substitui o sorteio.
 const relics=[
  {boss:'Náuria',name:'Capa de Espinhos',slot:4,trait:3},
  {boss:'Varkor',name:'Lâmina da Caldeira',slot:0,trait:0},
  {boss:'Orryx',name:'Anel do Eclipse Radial',slot:2,trait:4}
 ]
 const relicFor=day=>relics[day%relics.length]
 function makeRelic(day,q,id){
  const relic=relicFor(day)
  return {...make(relic.slot,q,id),relic:day%relics.length,source:'Chefe diário · '+relic.boss}
 }
 const itemLabel=t=>relics[t.relic]?.name||slotNames[t.slot]+' '+sets[t.q]
 // O identificador da peça fixa o atributo, inclusive nos equipamentos dos saves antigos.
 function affix(t){
  if(!t||!t.q)return null
  const relic=relics[t.relic]
  if(relic)return [relic.trait,2+t.q+Math.floor(t.plus/3)]
  let x=0
  for(const c of t.id)x=(Math.imul(x,31)+c.charCodeAt(0))>>>0
  const k=[0,2,3,4,5,6,7,8,9][x%9]
  const size=1+t.q+((x>>>8)%3)+Math.floor(t.plus/3)
  return [k,k>=8?1:k===2?Math.ceil(size/2):k===7?size*2:size]
 }
 function enchants(v){
  const out=Array(10).fill(0)
  v.worn.forEach((id,i)=>{
   const t=find(v,id),a=affix(t)
   if(a&&i===t.slot&&!t.price){
    out[a[0]]+=a[1]
    if(t.aspect===1){out[0]+=6;out[3]-=3}
    if(t.aspect===2){out[3]+=6;out[0]-=3}
   }
  })
  return out
 }
 function fighter(v){
  const stats=ranked(v),runes=enchants(v)
  const essence=runes.reduce((n,x,i)=>n+x*[1,0,2,1,1,1,1,.5,4,4][i],0)
  const gear=values(v).reduce((a,b)=>a+b,0)
  return {stats,runes,power:stats.reduce((a,b)=>a+b,0)*10+gear+essence}
 }
 const starter=(now,uid)=>{
  const items=slotNames.map((_,slot)=>make(slot,0,uid()))
  return {resets:0,items,worn:items.map(t=>t.id),shards:8,last:now-interval,opened:0,dry:0,rareDry:0,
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
  let q=(roll<.002?4:roll<.025?3:roll<.185?2:1)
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
  if(op==='inbox'){
   need(v.inbox?.length&&v.items.length<capacity,'Libere espaço no cofre.')
   v.items.push(v.inbox.shift())
   return result(v,'Entrega recebida no arsenal.')
  }
  if(op==='rebirth'){
   const r=v.resets||0
   need([id,cmd.level,cmd.gold,cmd.fragments,cmd.cores].every(Number.isSafeInteger)&&id===r+1&&cmd.level>=50+15*r&&cmd.gold>=32000+18000*r+3200*r*r&&cmd.fragments>=16+2*r&&cmd.cores>=1+Math.floor(id/2),'O registro não atende ao ritual.')
   need((v.trail?.total||0)>=4*id+id*r/2,'Aguardando a sincronização das caçadas.')
   v.resets=id
   return result(v,'Renascimento '+id+' registrado para a torre.')
  }
  if(op==='legacyRites'){
   need(v.resets==null&&Number.isSafeInteger(id)&&id>0&&id<=10000&&(v.trail?.total||0)>=4*id+id*(id-1)/2,'Histórico de caçadas insuficiente.')
   v.resets=id
   return result(v,'Histórico local vinculado · '+id+' renascimentos.')
  }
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
  const name=itemLabel(t)
  switch(op){
   case 'equip':v.worn[t.slot]=id;return result(v,name+' em uso.')
   case 'off':need(worn,'Esta peça não está equipada.');v.worn[t.slot]=null;return result(v,name+' guardado no cofre.')
   case 'aspect':
    need(t.q>=3&&[0,1,2].includes(slot)&&slot!==(t.aspect||0)&&v.shards>=6,'Escolha outra afinidade e reserve 6 cristais.')
    v.shards-=6;t.aspect=slot
    return result(v,name+' · '+['Equilíbrio','Ímpeto','Vigília'][slot])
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
 // Uma contra-postura equivale a um ponto de divisão só durante o combate.
 const stanceBonus=10
 function duel(a,b){
  const rating=x=>x.power??x.stats.reduce((p,q)=>p+10*q,0)
  const power=[rating(a),rating(b)]
  const matchup=(a.style-b.style+3)%3
  const effective=power.map((p,i)=>p+(matchup===i+1?stanceBonus:0))
  const caps=effective.map(p=>140+Math.floor(p/10)),turns=[]
  let left=caps[0],right=caps[1],margin=0
  for(let n=1;n<=12&&left&&right;n++){
   function hit(x,i){
    const spec=n%3===0
    const heal=spec?[3,0,0,0,6,0,3,0,4][x.hero]:0
    const lead=effective[i]-effective[1-i]
    const total=16+Math.min(9,Math.ceil(Math.abs(lead)*.10))*Math.sign(lead)+(spec?8:0)
    // Mesmo impacto para equipamentos equivalentes. Cura substitui dano.
    return [Math.max(1,total-heal),heal]
   }
   const [toB,healA]=hit(a,0),[toA,healB]=hit(b,1)
   left=Math.min(caps[0],left+healA);right=Math.min(caps[1],right+healB)
   margin=(left-toA)/caps[0]-(right-toB)/caps[1]
   left=Math.max(0,left-toA);right=Math.max(0,right-toB)
   turns.push([toB,toA,left,right,healA,healB])
  }
  return {turns,caps,power,effective,score:Math.abs(margin)<.001?1:margin>0?3:0,opponent:b.name,enemy:b.hero,hero:a.hero,style:a.style,enemyStyle:b.style}
 }
 return {makeRelic,relicFor,itemLabel,make,affix,enchants,fighter,hiddenDraw,blessed,tactics,paid,band,tier,divisions,interval,limit,capacity,names,sets,slotNames,rates,starter,find,power,values,ranked,count,cost,salvaged,active,change,stance,stanceBonus,duel,result,need}
})()
