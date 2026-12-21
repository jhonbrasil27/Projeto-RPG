function setPlan(name){
 if(s.boss||s.rest||s.rift||incoming()||!onFront())return
 s.goal=name;s.risky=name==='risk'
 if(!allowed(s.targetSlot??0))s.targetSlot=0
 s.targetSlot??=0
 commit()
}
function planView(){
 const plan=$('huntPlan'),slot=$('huntSlot')
 plan.disabled=slot.disabled=!!(s.boss||s.rest||s.rift||incoming()||!onFront())
 plan.value=s.risky?'risk':s.goal||'normal'
 if(slot.dataset.h!==String(s.hero)){
  slot.dataset.h=s.hero
  slot.innerHTML=slots.map((_,j)=>allowed(j)?`<option value="${j}">${itemName(j)}</option>`:'').join('')
 }
 if(!allowed(s.targetSlot??0))s.targetSlot=0
 slot.value=s.targetSlot??0;slot.hidden=plan.value!=='focus'
 $('planTip').textContent=!onFront()?'Volte à fronteira para escolher.':s.boss?'Guardião em combate.':plan.value==='focus'?'Prioridade de 60% em '+nameOf(3*region()+(s.targetSlot??0)%3):plan.value==='prep'?'5 abates extras · vida cheia e escudo':plan.value==='risk'?'+40% dano recebido · +7 p.p. de troféu':'Escolha o objetivo desta caça.'
}
// As reservas de campanha pertencem ao save local. O catálogo contém apenas bens elegíveis.
function localGoods(){
 const a=archive(),g=guild(),goods=[]
 const add=(key,label,max=1,move)=>{if(max>0||s.holds?.[key])goods.push({key,label,max,move})}
 const stack=(key,label,obj,k)=>add(key,label,obj[k],(qty,reserve)=>{obj[k]+=reserve?-qty:qty})
 stack('dust','Pó de relíquia',a,'dust');stack('keys','Chave de fenda',a,'keys');stack('adena','Adena',s,'g')
 for(let i=0;i<3;i++){
  stack('stock'+i,['Minério','Seiva','Cristal da guilda'][i],g.stock,i)
  add('rank'+i,'Melhoria da guilda · '+['Ruptura','Colheita','Ímpeto'][i],+!!g.rank[i],(_,hold,r)=>{
   if(hold){r.level=g.rank[i];g.rank[i]=0}else g.rank[i]=r.level
  })
 }
 for(let i=0;i<a.cards.length;i++){
  add('card'+i,'Carta · '+nameOf(i),+!!a.cards[i],(_,hold,r)=>{
   if(hold)r.level=a.cards[i]
   a.cards[i]=hold?0:r.level
   a.stats[i%6]+=cardPower[i%6]*r.level*(hold?-1:1)
  })
  add('ally'+i,'Aliado · '+nameOf(i)+' · '+traitText(allyType(i),allyPower(i)),+(s.book[i]>=3),(_,hold)=>{
   if(hold)s.party=s.party.filter(j=>j!==i)
  })
 }
 for(let i=0;i<relics.length;i++)add('relic'+i,'Relíquia · '+relics[i][0],+a.owned.includes(i),(_,hold)=>{
  if(hold){a.owned=a.owned.filter(j=>j!==i);a.sockets=a.sockets.filter(j=>j!==i)}
  else a.owned.push(i)
 })
 for(const it of market().stored){
  if(it.price&&!s.holds?.['aura'+it.serial])continue
  add('aura'+it.serial,'Aura · '+sealsTrade[it.kind][0]+' #'+it.serial+' · '+auraText(it.kind,it.rank),1,(_,reserve,r)=>{
   if(reserve&&market().aura===it.serial)market().aura=0
   it.price=reserve?r.price:0
  })
 }
 for(let i=0;i<classes.length;i++){
  const t=i===s.hero?training():s.builds?.[i]
  const invested=t=>t?t.xp+t.r.reduce((sum,k)=>sum+5*k*(k+1)/2,0):0
  add('school'+i,'Especialização · '+classes[i],+(invested(t)>0),(_,hold,r)=>{
   // O progresso ganho durante a reserva volta em essência, sem reembolsar pontos de status.
   if(hold)r.study={...t,effects:{},next:{},sun:0}
   const next=hold?{r:[0,0,0,0],xp:0,kite:true,deaths:t.deaths}:{...r.study,xp:r.study.xp+invested(t),deaths:t?.deaths??r.study.deaths}
   if(i===s.hero){s.training=next;s.meter=0;s.ward=false}
   else{ s.builds??=[];s.builds[i]=next }
  })
 }
 return goods
}
function moveGood(key,price,qty=1){
 if(s.boss||s.rest||s.rift||s.raid)return false
 const entry=localGoods().find(x=>x.key===key)
 if(!entry)return false
 const holds=s.holds??={},old=holds[key]
 if(price!==0&&(!Number.isSafeInteger(price)||price<1||price>99999999))return false
 if(price===0&&!old)return false
 if(!old&&(!Number.isSafeInteger(qty)||qty<1||qty>entry.max))return false
 if(old&&price){
  old.price=price
  if(key.startsWith('aura'))entry.move(1,true,old)
 }else if(old){entry.move(old.qty,false,old);delete holds[key]}
 else{
  const record=holds[key]={price,qty}
  entry.move(qty,true,record)
 }
 archive().rev++;signature=''
 if(s.life!=null)s.life=Math.min(s.life,maxLife())
 selectParty();capVitals();return true
}
function goodsList(v){
 const shared=[{key:'dawn',label:'Estrela da Alvorada · +3% ATQ na campanha',max:v.dawn||0},{key:'shards',label:'Cristais do arsenal',max:v.shards},{key:'prism',label:'Aura prismática da Liga',max:+!!v.prism}]
 return [...shared.filter(o=>o.max||v.holds?.[o.key]).map(o=>({...o,account:true,hold:v.holds?.[o.key]})),...localGoods().map(o=>({...o,hold:s.holds?.[o.key]}))]
}
let chosenGood=''
function changeGood(val){
 chosenGood=val
 const e=goodsList(vaultState.v).find(t=>t.key===chosenGood)
 if(!e)return
 $('goodsQty').value=e.hold?.qty||1
 $('goodsQty').max=e.max
 $('goodsQty').disabled=!!e.hold||e.max===1
 $('goodsPrice').value=e.hold?(e.hold.price/100).toFixed(2).replace('.',','):''
 $('goodsSave').textContent=e.hold?'Salvar preço':'Reservar'
}
function confirmGood(key,remove=false){
 const e=goodsList(vaultState.v).find(g=>g.key===key)
 if(!e)return
 const raw=$('goodsPrice').value.trim(),qty=e.hold?.qty||Number($('goodsQty').value),price=remove?0:Math.round(Number(raw.replace(',','.'))*100)
 if(!remove&&(!/^\d{1,6}([.,]\d{1,2})?$/.test(raw)||!price||!Number.isSafeInteger(qty)||qty<1||(!e.hold&&qty>e.max))){
  $('vaultMessage').textContent='Confira a quantidade e use um preço de R$ 0,01 a R$ 999.999,99.';return
 }
 const cmd={op:e.account?(remove?'releaseAsset':'holdAsset'):'localHold',asset:key,qty,price}
 vaultConfirm={cmd,msg:(remove?'Cancelar a reserva de ':'Reservar ')+qty+' × '+e.label+(remove?'?':' por '+money(price)+' no total? O bem fica indisponível até cancelar a reserva.')}
 showVault()
}
function goodsView(v){
 const items=goodsList(v),e=items.find(t=>t.key===chosenGood)||items[0]
 if(!e)return ''
 chosenGood=e.key
 return `<div class=vaultBox><h3>Outros bens permanentes</h3>
 <p>Reservas privadas por lote. Pontos de status não podem ser vendidos. Os bens da campanha ficam neste navegador. Especializações incluem talentos e essência. Ao cancelar, o novo treino volta como essência.</p>
 <select aria-label="Bem permanente" id=goods oninput="changeGood(this.value)">${items.map(t=>`<option value="${t.key}" ${t.key===e.key?'selected':''}>${t.account?'Arsenal':'Campanha'} · ${t.label} ${t.hold?'· reservado':'× '+t.max}</option>`).join('')}</select>
 <div class=offerControls><input aria-label="Quantidade" type=number id=goodsQty min=1 max="${e.max}" value="${e.hold?.qty||1}" ${e.hold||e.max===1?'disabled':''}>
 <input aria-label="Preço do lote" placeholder="Preço em R$" id=goodsPrice inputmode=decimal value="${e.hold?(e.hold.price/100).toFixed(2).replace('.',','):''}">
 <button id=goodsSave class=cta onclick="confirmGood(chosenGood)">${e.hold?'Salvar preço':'Reservar'}</button></div>
 ${items.filter(t=>t.hold).map(t=>`<div class=marketLine><strong>${t.hold.qty} × ${t.label} ${t.hold.level?' · grau '+t.hold.level:''}</strong><b>${money(t.hold.price)}</b><button onclick="$('goods').value='${t.key}';changeGood('${t.key}');$('goodsPrice').focus()">Editar</button><button onclick="confirmGood('${t.key}',true)">Cancelar</button></div>`).join('')}
 <button onclick="$('eternal').close();openStore(2)">Ver reservas antigas de auras</button></div>`
}
function completeVault(){
 const cmd=vaultConfirm.cmd
 if(cmd.op!=='localHold')return refreshVault(cmd)
 vaultConfirm=null
 vaultMessage=moveGood(cmd.asset,cmd.price,cmd.qty)?(cmd.price?'Reserva privada salva na campanha.':'Bem devolvido à campanha.'):'Conclua a luta ou a recuperação e confira a disponibilidade.'
 commit();showVault()
}
