const hostedVault=location.origin===leagueURL,vaultKey='eclipse-arsenal-1'
let vaultState,sectionVault=0,focused=0,selectedId='',vaultBusy=false,vaultMessage='',serverDelta=0,vaultConfirm=null
let rivalStyle=0,trainingDuel=null
const nowVault=()=>Date.now()+serverDelta
const permaRanks=()=>vaultState?.v?Cofre.ranked(vaultState.v):[1,1,1,1,1]
const vaultColors=['#b1c6de','#73e2b7','#79bbff','#d195ff','#ffc36c']
const serial=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),a=>a.toString(16).padStart(2,'0')).join('')
const permaName=t=>itemName([0,1,2,3,10][t.slot])+ ' '+Cofre.sets[t.q]
const permaIcon=(j,h=s.hero)=>icon([0,1,2,3,10][j],h)
function initVault(){
 $('eternal').onclose=()=>{s.t=Date.now();commit()}
 refreshVault()
 setInterval(()=>{
  const v=vaultState?.v
  if(v&&!vaultBusy){
   const n=Cofre.count(v,nowVault())
   $('vaultOpen').dataset.badge=n||''
   if($('nextChest')){
    $('nextChest').textContent=chestClock(v)
    $('rollChest').disabled=n===0||v.items.length>=Cofre.capacity
    if($('multiChest'))$('multiChest').disabled=$('rollChest').disabled
   }
  }
 },1000)
}
function openVault(page=0){
 if(!$('eternal').open)$('eternal').showModal()
 changeVaultTab(page)
 refreshVault()
}
function changeVaultTab(page){
 sectionVault=page;vaultMessage='';vaultConfirm=null;showVault()
}
async function refreshVault(cmd){
 if(vaultBusy)return
 vaultBusy=true
 vaultConfirm=null
 if($('eternal').open){$('vaultMessage').textContent='Atualizando cofre…';$('vaultContent').inert=true}
 try{
  let data
  if(hostedVault){
   const opts=cmd?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...cmd,rev:vaultState.rev})}:{}
   const res=await fetch('/cofre',{...opts,cache:'no-store',signal:AbortSignal.timeout(12000)})
   data=await res.json()
   if(!res.ok)throw Error(data.login?'Entre na conta para abrir o arsenal.':data.error||'Atualize o cofre.')
   serverDelta=data.now-Date.now()
  }else{
   const saved=localStorage.getItem(vaultKey)
   const v=saved?JSON.parse(saved):Cofre.starter(Date.now(),serial)
   const message=cmd?Cofre.change(v,cmd,Date.now(),Math.random,serial):''
   localStorage.setItem(vaultKey,JSON.stringify(v))
   data={v,message,board:[],bounty:0}
  }
  vaultState=data
  s.blessing=Cofre.blessed(data.v)
  syncTrail(data.v)
  vaultMessage=data.message||''
  if(cmd?.op==='open'||cmd?.op==='multi'){
   const last=data.v.items.at(-1);focused=last.slot;selectedId=last.id;sectionVault=0
  }
  if(!Cofre.find(data.v,selectedId))selectedId=''
  s.pass=data.v.pass?{...data.v.pass,offset:serverDelta}:null
  const values=Cofre.values(data.v)
  if(values.some((k,i)=>permanent(i)!==k))setPermanent(values)
  if(cmd?.op==='fight')trainingDuel=null
  commit()
  return data
 }catch(e){vaultMessage=e.message||'Falha ao conectar. Atualize o cofre.'}
 finally{vaultBusy=false;$('vaultContent').inert=false;if($('eternal').open)showVault()}
}
function chestClock(v){
 const n=Cofre.count(v,nowVault())
 const wait=Math.ceil((Cofre.interval-(nowVault()-v.last)%Cofre.interval)/1000)
 return n+'/6 baús · '+(n===6?'reserva cheia':'próximo em '+Math.floor(wait/60)+'m '+String(wait%60).padStart(2,'0')+'s')
}
const permaStat=(j,p)=>['+'+p+'% ataque','+'+6*p+' PV','+'+brNumber(p/2)+'% crítico','+'+p+' defesa','+'+p+'% vs. chefes'][j]
const brNumber=n=>n.toLocaleString('pt-BR')
const compStat=(j,p)=>['+'+p+' pts por encontro vencido','+'+p+' PV','+'+p+' pts por resposta certa','+'+Math.floor(p/2)+' PV por poção','−'+Math.ceil(p/2)+' dano dos chefes'][j]
function pickSlot(j,id=''){
 focused=j;selectedId=id;vaultConfirm=null;showVault()
}
function vaultTile(t,on=false){
 return `<button style="--quality:${vaultColors[t.q]}" class="vaultTile ${on?'selected':''}" onclick="pickSlot(${t.slot},'${t.id}')">${permaIcon(t.slot)}<span>${permaName(t)} <b>+${t.plus}</b><small>${Cofre.names[t.q]} · ${t.price?'Reservado':vaultState.v.worn.includes(t.id)?'Equipado':permaStat(t.slot,Cofre.power(t))}</small></span></button>`
}
function askVault(op){
 const v=vaultState.v,t=Cofre.find(v,selectedId)
 let cmd={op,id:t?.id},msg=''
 if(op==='list'){
  const raw=$('offerPrice').value.trim()
  if(!/^\d{1,6}([.,]\d{1,2})?$/.test(raw)){ $('vaultMessage').textContent='Informe o preço, por exemplo 12,50.';return }
  cmd.price=Math.round(Number(raw.replace(',','.'))*100)
  if(cmd.price<1||cmd.price>99999999){$('vaultMessage').textContent='Use um preço entre R$ 0,01 e R$ 999.999,99.';return}
  msg='Salvar '+money(cmd.price)+' como preço pretendido de '+permaName(t)+' +'+t.plus+'? A reserva fica privada e bloqueia a peça até você cancelar.'
 }else if(op==='salvage')msg='Reciclar '+permaName(t)+' +'+t.plus+' por '+Cofre.salvaged(t)+' cristais? A peça será destruída.'
 vaultConfirm={cmd,msg};showVault()
}
function showVault(){
 const v=vaultState?.v
 $('vaultAccount').textContent=(hostedVault?'Conta online':'Treino local')+(v?' · '+v.account:'')
 $('vaultNav').innerHTML=['Equipamentos','PvP','Reservas RMT','VIP','Estoque'].map((name,i)=>`<button class="${sectionVault===i?'on':''}" onclick="changeVaultTab(${i})">${name}</button>`).join('')+'<button class="syncV" onclick="refreshVault()">↻ Atualizar</button>'
 $('vaultMessage').textContent=vaultMessage||(v?v.log[0]:'')||'Conjunto do Viajante equipado. Escolha uma peça e abra seu primeiro baú.'
 $('vaultFooter').innerHTML=hostedVault?'':'Treino neste navegador · Não transfere itens para a conta. <a target="_blank" rel="noopener" href="'+leagueURL+'">Ir para o jogo online ↗</a>'
 if(!v){$('vaultContent').textContent=vaultMessage?'Use Atualizar para tentar novamente.':'Conectando ao cofre…';return}
 if(vaultConfirm){
  $('vaultContent').innerHTML='<div class="askVault"><h3>Confirmar operação</h3><p></p><button onclick="vaultConfirm=null;showVault()">Voltar</button> <button class=cta onclick="completeVault()">Confirmar</button></div>'
  $('vaultContent').querySelector('p').textContent=vaultConfirm.msg
  return
 }
 $('vaultContent').innerHTML=[vaultGear,vaultPvp,vaultOffers,vaultVip,vaultSupply][sectionVault](v)
}
function vaultGear(v){
 const star=v.dawn?`<div class="vaultBox dawnInfo"><b>✦ Estrela da Alvorada ×${v.dawn}</b> · ${Cofre.blessed(v)?'+3% de ataque na campanha':'Em reserva'}<p>Bônus único para todas as classes desta conta. Sem efeito em duelos e na Liga.</p><button onclick="chosenGood='dawn';changeVaultTab(2)">Reservas RMT</button></div>`:''
 const j=focused,kit=Cofre.values(v),rank=permaRanks(),vip=Cofre.active(v,nowVault())
 const items=v.items.filter(t=>t.slot===j).sort((a,b)=>Cofre.power(b)-Cofre.power(a))
 const it=Cofre.find(v,selectedId)||Cofre.find(v,v.worn[j])||items[0]
 selectedId=it.id
 const worn=v.worn.includes(it.id),pay=Cofre.cost(it),p=Cofre.power(it),delta=p-kit[j]
 return star+`<div class="gearBanner">${face(s.hero)}<div><small>${classes[s.hero]} · Mantido ao renascer</small><strong>${v.worn.filter(Boolean).length}/5 peças equipadas</strong>
 <span>${kit.map((n,i)=>permaStat(i,n)).join(' · ')}</span></div><div><b>◆ ${v.shards} cristais</b><span>${rank.reduce((a,b)=>a+b,0)}/20 · PvP e Liga</span>${vaultState.bounty?`<button onclick="refreshVault({op:'claim'})">Receber +${vaultState.bounty*8} da Liga</button>`:''}</div></div>
 <div class=kitRow>${v.worn.map((id,k)=>{
  const t=Cofre.find(v,id)
  return `<button class="${k===j?'selected':''}" style="--quality:${vaultColors[t?.q||0]}" onclick="pickSlot(${k})">${permaIcon(k)}<span>${Cofre.slotNames[k]} ${t?'+'+t.plus:''}</span><small>${t?Cofre.names[t.q]:'Vazio'}</small></button>`
 }).join('')}</div>
 <div class=gearColumns>
 <div><div class=vaultBox><small>Expedição · ${Cofre.slotNames[j]}</small>
 <div class=row><strong id=nextChest>${chestClock(v)}</strong><button class=cta id=rollChest onclick="refreshVault({op:'open',slot:focused})" ${!Cofre.count(v,nowVault())||v.items.length>=60?'disabled':''}>Abrir baú</button></div>
 ${vip?`<button id=multiChest onclick="refreshVault({op:'multi',slot:focused})">Abrir todos · VIP</button>`:''}
 <div class=mini>60% de vir ${Cofre.slotNames[j].toLowerCase()} · +2 cristais por baú</div>
 <details><summary>Raridades e garantias</summary>${Cofre.names.slice(1).map((name,k)=>`<div class=row><span style="color:${vaultColors[k+1]}">${name}</span><b>${Cofre.paid(v,nowVault())?['66,5%','21%','7,3%','5,2%'][k]:Cofre.rates[k+1]}</b></div>`).join('')}
 <p>Um baú a cada 15 min, até 6. Raro ou melhor em até ${12-v.rareDry} aberturas. Épico ou melhor em até ${80-v.dry}. A garantia eleva a raridade mínima sem aumentar a chance de lendário.</p></details></div>
 <div class=row><strong>${Cofre.slotNames[j]} · ${items.length}</strong><span>Cofre ${v.items.length}/60</span></div>
 <div class=pieceList>${items.map(t=>vaultTile(t,t.id===it.id)).join('')}</div></div>
 <div class="vaultBox focusItem" style="--quality:${vaultColors[it.q]}"><div class=focusName>${permaIcon(j)}<div><small>${Cofre.names[it.q]} · ${worn?'Em uso':it.price?'Reserva':'Guardado'}</small>
 <strong>${permaName(it)} +${it.plus}</strong><span>${'✦'.repeat(it.plus)+'✧'.repeat(5-it.plus)}</span></div></div>
 <div class=statPair><span>Campanha</span><b>${permaStat(j,p)} ${worn?'':delta?'('+(delta>0?'+':'')+delta+' poder)':'(igual)'}</b></div>
 <div class=statPair><span>Liga</span><b>${compStat(j,Math.min(4,Math.ceil(p/3)))}</b></div>
 <div class=statPair><span>PvP · ${['dano','vida','crítico','bloqueio','especial'][j]}</span><b>${Math.min(4,Math.ceil(p/3))}/4</b></div>
 ${it.price?`<div class=offerControls><input id=offerPrice aria-label="Novo preço" value="${(it.price/100).toFixed(2).replace('.',',')}" inputmode=decimal maxlength=9><button onclick="askVault('list')">Alterar preço</button></div><button onclick="refreshVault({op:'cancel',id:selectedId})">Cancelar reserva · ${money(it.price)}</button>`:`
 <div class=gearButtons><button onclick="refreshVault({op:'${worn?'off':'equip'}',id:selectedId})">${worn?'Guardar':'Equipar'}</button>
 <button class=cta id=upgradeEternal ${!pay||v.shards<pay?'disabled':''} onclick="refreshVault({op:'upgrade',id:selectedId})">${pay?'Melhorar · ◆ '+pay:'Nível máximo'}</button></div>
 <div class=mini>${pay?'Próximo nível · '+permaStat(j,p+1)+' · 100% de sucesso':'Melhoria máxima alcançada.'}</div>
 ${worn?'<p>Guarde esta peça para reciclar ou reservar para venda futura.</p>':`<div class=offerControls><button ${it.q?'':'disabled'} onclick="askVault('salvage')">Reciclar · +${Cofre.salvaged(it)} ◆</button><input id=offerPrice aria-label="Preço pretendido em reais" placeholder="R$ 0,00" inputmode=decimal maxlength=9><button onclick="askVault('list')">Reservar</button></div><div class=mini>Preço privado para venda futura. Nenhuma transação será feita.</div>`}`}
 <div class=mini>Registro · ${it.id.slice(0,8).toUpperCase()}</div></div>
 </div><div class=mini>O arsenal é separado dos drops comuns. Na competição, cada 3 pontos de poder, arredondados para cima, valem 1 ponto por peça até 4. Cada ponto de defesa do colar soma 1% ao divisor do dano recebido na campanha.</div>`
}
function previewPass(){
 vaultConfirm={cmd:{op:'previewVIP'},msg:'Simular o VIP de R$ 9,90 por 30 dias? A prévia ativa os bônus nesta conta uma única vez, sem cobrança ou renovação.'}
 showVault()
}
function vaultVip(v){
 const live=Cofre.active(v,nowVault()),paid=Cofre.paid(v,nowVault())
 return `<div class="vipBox vaultBox"><small>Clube da Vigília · prévia de compra</small><h2>VIP · R$ 9,90 por 30 dias</h2>
 <div class="passPerks"><b>+20% XP na campanha</b><b>+5 pontos percentuais de drop</b></div>
 <p>100 XP viram 120 XP. A chance de fragmento vai de 10% para 15%. No baú, raros sobem a 21%, épicos a 7,3% e lendários a 5,2%. O restante é incomum. Os bônus não alteram dano, vida, pontos ou tentativas no PvP.</p>
 ${paid?`<b>Plano simulado ativo até ${new Date(v.pass.end).toLocaleString('pt-BR')}</b>`:v.pass?'A prévia de compra terminou.':`<button class=cta onclick="previewPass()">Simular compra · R$ 9,90</button>`}
 <p class=mini>Sem cobrança nem renovação. A prévia não se acumula com o teste de conveniência.</p>
 <h3>Conjuntos e abertura em lote</h3>
 ${live?`<p>Disponíveis até ${new Date(Math.max(v.vip||0,v.pass?.end||0)).toLocaleString('pt-BR')}.</p>${[0,1].map(i=>`<div class="row marketLine"><strong>Conjunto ${i+1}</strong><button onclick="refreshVault({op:'saveSet',slot:${i}})">Salvar atual</button><button ${!v.presets[i]?'disabled':''} onclick="refreshVault({op:'loadSet',slot:${i}})">Equipar</button></div>`).join('')}`:v.vip?'Teste de conveniência utilizado.':`<button onclick="refreshVault({op:'vip'})">Testar conveniência por 7 dias</button><p class=mini>Este teste inclui apenas conjuntos e abertura conjunta.</p>`}
 </div>`
}
function vaultSupply(v){
 const supply=v.supply||{base:[0,0,0,0,0],vip:[0,0,0,0,0]}
 return `<div class=vaultBox><h3>Oferta de itens nesta conta</h3><p>Baús abertos desde esta atualização, incluindo peças já recicladas. A coluna de estoque conta as peças ainda no cofre, inclusive as antigas.</p><div class=supplyGrid><b>Raridade</b><b>Normal</b><b>VIP</b><b>Estoque</b>
 ${Cofre.names.slice(1).map((name,k)=>`<span style="color:${vaultColors[k+1]}">${name}</span><span>${supply.base[k+1]}</span><span>${supply.vip[k+1]}</span><span>${v.items.filter(t=>t.q===k+1).length}</span>`).join('')}</div><p>Lendário por baú · 0,2% normal e 5,2% VIP. As garantias de raro e épico não aumentam a chance de lendário.</p></div>`
}
function vaultOffers(v){
 const mine=v.items.filter(t=>t.price)
 return `<div class="vaultBox"><h3>Reservas privadas</h3><p>Salve o preço pretendido de cada peça em reais. As reservas são privadas, sem anúncio, compra ou transferência. O item continua na sua conta com todas as melhorias, bloqueado para uso, forja e reciclagem.</p>
 <button onclick="changeVaultTab(0)">Escolher equipamento</button></div>
 ${mine.map(t=>`<div class="marketLine">${permaIcon(t.slot)}<strong>${permaName(t)} +${t.plus}<small>${Cofre.names[t.q]} · ${t.id.slice(0,8)}</small></strong><b>${money(t.price)}</b><button onclick="changeVaultTab(0);pickSlot(${t.slot},'${t.id}')">Alterar preço</button><button onclick="refreshVault({op:'cancel',id:'${t.id}'})">Cancelar</button></div>`).join('')||'<p>Guarde a peça em Equipamentos e informe o preço. O conjunto inicial também pode ser reservado.</p>'}${goodsView(v)}`
}
function trainDuel(){
 const x={hero:s.hero,style:rivalStyle,stats:permaRanks()}
 trainingDuel=Cofre.duel(x,{hero:(s.hero+1)%classes.length,style:Math.floor(Math.random()*3),stats:permaRanks(),name:'Sentinela de treino'},Math.random)
 vaultMessage='Treino local sem pontos de classificação.'
 showVault()
}
function vaultPvp(v){
 const d=v.duels||{score:0,targets:[]},fight=trainingDuel||v.lastDuel
 return `<div class="gearBanner">${face(s.hero)}<div><small>PvP assíncrono · ${Cofre.divisions[d.tier??Cofre.tier(v)]} · ${d.score} pontos</small><strong>${classes[s.hero]} · ${permaRanks().reduce((a,b)=>a+b,0)}/20 de poder</strong>
 Defesa · ${v.guard?classes[v.guard.hero]+' / '+Cofre.stance[v.guard.style]:'Ainda não registrada'}</div><button onclick="trainDuel()">Treinar agora</button></div>
 <div class="row pvpActions">${Cofre.stance.map((n,i)=>`<button class="${rivalStyle===i?'on':''}" onclick="rivalStyle=${i};showVault()">${n}</button>`).join('')}<button class=cta ${hostedVault?'':'disabled'} onclick="refreshVault({op:'guard',hero:s.hero,style:rivalStyle})">Registrar defesa</button></div>
 <p>A cada terceira rodada, você ativa <b>${Cofre.tactics[s.hero]}</b>. Assalto vence Finta. Muralha vence Assalto. Finta vence Muralha. O estilo favorável dá +3 de dano por rodada. Use a classe atual e as peças equipadas. Registre a defesa para disputar a semana. Se ambos caírem no mesmo turno, vence quem sofrer menos dano excedente.</p>
 ${fight?`<div class="vaultBox duelResult"><div class=row>${face(fight.hero)}<strong>${trainingDuel?'Treino · ':''}${fight.score===3?'Vitória':fight.score?'Empate':'Derrota'} vs. ${fight.opponent}<br>${Cofre.stance[fight.style]} × ${Cofre.stance[fight.enemyStyle]} · ${fight.turns.length} rodadas</strong>${face(fight.enemy)}</div>
 <details><summary>Ver golpes do duelo</summary>${fight.turns.map(([a,b,hp,enemy,healA,healB],i)=>`<div class=statPair>${i+1} · ${healA?'+'+healA+' PV · ':''}Você −${b} PV (${hp})<span>${healB?'+'+healB+' PV · ':''}Rival −${a} PV (${enemy})</span></div>`).join('')}</details></div>`:''}
 <h3>Placar PvP · ${3-d.targets.length}/3 desafios hoje</h3>
 <p class=mini>Recrutas até 10 de poder, Veteranos de 11 a 15 e Mestres de 16 a 20. A maior divisão atingida na semana é mantida. Ao subir, a nova disputa começa com zero pontos. Um ataque por rival ao dia. Vitória vale 3 pontos e empate vale 1. Só ataques pontuam. Semana de segunda a domingo em UTC. O placar da Liga tem premiação separada.</p>
 ${vaultState.board.map((x,i)=>`<div class="marketLine"><b>${i+1}º</b>${face(x.hero)}<strong>${x.alias===v.account?'Você':x.alias}</strong>${x.score} pts ${x.alias===v.account?'':`<button ${!v.guard||d.targets.length>=3||d.targets.includes(x.alias)?'disabled':''} onclick="refreshVault({op:'fight',target:'${x.alias}',hero:s.hero,style:rivalStyle})">Desafiar</button>`}</div>`).join('')}
 ${!vaultState.board.some(x=>x.alias!==v.account)?'<p>Nenhum rival inscrito nesta semana. Enquanto isso, use Treinar agora.</p>':''}`
}
