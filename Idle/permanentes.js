const hostedVault=location.origin===leagueURL
let vaultKey
let vaultState,sectionVault=0,focused=0,selectedId='',vaultBusy=false,vaultMessage='',serverDelta=0,vaultConfirm=null
let rivalStyle=0,trainingDuel=null
const nowVault=()=>Date.now()+serverDelta
const permaRanks=()=>vaultState?.v?Cofre.ranked(vaultState.v):[1,1,1,1,1]
const vaultColors=['#b1c6de','#73e2b7','#79bbff','#d195ff','#ffc36c']
const serial=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),a=>a.toString(16).padStart(2,'0')).join('')
const permaName=t=>t.relic!=null?Cofre.itemLabel(t):itemName([0,1,2,3,10][t.slot])+ ' '+Cofre.sets[t.q]
const permaIcon=(j,h=s.hero)=>icon([0,1,2,3,10][j],h)
function syncRebirth(){
 const v=vaultState?.v
 if(!v||vaultBusy)return
 const r=v.resets||0
 s.resetRecords=(s.resetRecords||[]).filter(x=>x.id>r)
 const cmd=v.resets==null&&s.legacyRites?{op:'legacyRites',id:s.legacyRites}:s.resetRecords[0]
 if(!cmd||v.trail?.total<4*cmd.id+cmd.id*(cmd.id-1)/2)return
 refreshVault(cmd)
}
function initVault(){
 s.legacyRites??=s.cycle
 $('eternal').onclose=()=>{commit()}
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
 sectionVault=page;vaultMessage='';vaultConfirm=null;showVault();if(page===5&&hostedVault)refreshVault()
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
   const res=await accountFetch(sectionVault===5?'/cofre?charts=1':'/cofre',{...opts,cache:'no-store',signal:AbortSignal.timeout(12000)})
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
  s.echo=!!Cofre.find(data.v,data.v.worn[0])?.q && Cofre.find(data.v,data.v.worn[0]).q===4
  s.ancients=data.v.worn.filter(id=>Cofre.find(data.v,id)?.q>=3).length
  s.enchants=Cofre.enchants(data.v)
  s.boosters=data.v.boosters?{...data.v.boosters,offset:serverDelta}:null
  capVitals()
  if(s.cycle>(data.v.resets||0))setTimeout(syncRebirth,60)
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
 finally{vaultBusy=false;$('vaultContent').inert=false;if($('eternal').open){showVault();if(cmd?.op==='fight'&&vaultState?.v.lastDuel)playLeague()}}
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
function describeAffix(t){
 const a=Cofre.affix(t)
 return a?'✦ '+traitText(...a)+(t.aspect===1?' · +6% ataque / −3 defesa':t.aspect===2?' · +6 defesa / −3% ataque':'')+(t.slot===0&&t.q===4?' · Tríplice eco a cada 25 turnos / −1 MP regenerado por turno na campanha':''):'Sem atributo especial'
}
function vaultTile(t,on=false){
 return `<button style="--quality:${vaultColors[t.q]}" class="vaultTile ${on?'selected':''}" onclick="pickSlot(${t.slot},'${t.id}')">${permaIcon(t.slot)}<span>${permaName(t)} <b>+${t.plus}</b><small>${Cofre.names[t.q]} · ${t.price?'Reservado':vaultState.v.worn.includes(t.id)?'Equipado':permaStat(t.slot,Cofre.power(t))}</small><small class=trait>${describeAffix(t)}</small></span></button>`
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
 $('eternalTitle').textContent=sectionVault===1?'Liga do Eclipse':'Arsenal permanente'
 $('vaultAccount').textContent=(hostedVault?'Conta online':'Treino local')+(v?' · '+v.account:'')
 $('vaultNav').innerHTML=['Equipamentos','Liga 1×1','Reservas RMT','VIP','Estoque','Rankings'].map((name,i)=>`<button class="${sectionVault===i?'on':''}" onclick="changeVaultTab(${i})">${name}</button>`).join('')+'<button class="syncV" onclick="refreshVault()">↻ Atualizar</button>'
 $('vaultMessage').textContent=vaultMessage||(v?v.log[0]:'')||'Conjunto do Viajante equipado. Escolha uma peça e abra seu primeiro baú.'
 $('vaultFooter').innerHTML=hostedVault?'':'Treino neste navegador · Não transfere itens para a conta. <a target="_blank" rel="noopener" href="'+leagueURL+'">Ir para o jogo online ↗</a>'
 if(!v){$('vaultContent').textContent=vaultMessage?'Use Atualizar para tentar novamente.':'Conectando ao cofre…';return}
 if(vaultConfirm){
  $('vaultContent').innerHTML='<div class="askVault"><h3>Confirmar operação</h3><p></p><button onclick="vaultConfirm=null;showVault()">Voltar</button> <button class=cta onclick="completeVault()">Confirmar</button></div>'
  $('vaultContent').querySelector('p').textContent=vaultConfirm.msg
  return
 }
 $('vaultContent').innerHTML=[vaultGear,vaultPvp,vaultOffers,vaultVip,vaultSupply,vaultCharts][sectionVault](v)
}
function vaultGear(v){
 const star=v.dawn?`<div class="vaultBox dawnInfo"><b>✦ Estrela da Alvorada ×${v.dawn}</b> · ${Cofre.blessed(v)?'+3% de ataque na campanha':'Em reserva'}<p>Bônus único para todas as classes desta conta. Sem efeito em duelos e na Liga.</p><button onclick="chosenGood='dawn';changeVaultTab(2)">Reservas RMT</button></div>`:''
 const j=focused,kit=Cofre.values(v),rank=permaRanks(),vip=Cofre.active(v,nowVault())
 const items=v.items.filter(t=>t.slot===j).sort((a,b)=>Cofre.power(b)-Cofre.power(a))
 const it=Cofre.find(v,selectedId)||Cofre.find(v,v.worn[j])||items[0]
 selectedId=it.id
 const worn=v.worn.includes(it.id),pay=Cofre.cost(it),p=Cofre.power(it),delta=p-kit[j]
 const delivery=v.inbox?.length?`<button onclick="refreshVault({op:'inbox'})">Resgatar equipamento pendente · ${v.inbox.length}</button>`:''
 return star+delivery+`<div class="gearBanner">${face(s.hero)}<div><small>${classes[s.hero]} · Mantido ao renascer</small><strong>${v.worn.filter(Boolean).length}/5 peças equipadas</strong>
 <span>${kit.map((n,i)=>permaStat(i,n)).join(' · ')}</span></div><div><b>◆ ${v.shards} cristais</b><span>${rank.reduce((a,b)=>a+b,0)}/20 · ${Cofre.fighter(v).power} força</span>${vaultState.bounty?`<button onclick="refreshVault({op:'claim'})">Receber +${vaultState.bounty*8} da Provação</button>`:''}</div></div>
 <div class=kitRow>${v.worn.map((id,k)=>{
  const t=Cofre.find(v,id)
  return `<button class="${k===j?'selected':''}" style="--quality:${vaultColors[t?.q||0]}" onclick="pickSlot(${k})">${permaIcon(k)}<span>${Cofre.slotNames[k]} ${t?'+'+t.plus:''}</span><small>${t?Cofre.names[t.q]:'Vazio'}</small></button>`
 }).join('')}</div>
 <div class=gearColumns>
 <div><div class=vaultBox><small>Expedição · ${Cofre.slotNames[j]}</small>
 <div class=row><strong id=nextChest>${chestClock(v)}</strong><button class=cta id=rollChest onclick="refreshVault({op:'open',slot:focused})" ${!Cofre.count(v,nowVault())||v.items.length>=60?'disabled':''}>Abrir baú</button></div>
 ${vip?`<button id=multiChest onclick="refreshVault({op:'multi',slot:focused})">Abrir todos · VIP</button>`:''}
 <div class=mini>60% de vir ${Cofre.slotNames[j].toLowerCase()} · +2 cristais por baú</div>
 <details><summary>Raridades e garantias</summary>${Cofre.names.slice(1).map((name,k)=>`<div class=row><span style="color:${vaultColors[k+1]}">${name}</span><b>${Cofre.rates[k+1]}</b></div>`).join('')}
 <p>Um baú a cada 15 min, até 6. Raro ou melhor em até ${12-v.rareDry} aberturas. Épico ou melhor em até ${80-v.dry}. A garantia eleva a raridade mínima sem aumentar a chance de lendário.</p></details></div>
 <div class=row><strong>${Cofre.slotNames[j]} · ${items.length}</strong><span>Cofre ${v.items.length}/60</span></div>
 <div class=pieceList>${items.map(t=>vaultTile(t,t.id===it.id)).join('')}</div></div>
 <div class="vaultBox focusItem" style="--quality:${vaultColors[it.q]}"><div class=focusName>${permaIcon(j)}<div><small>${Cofre.names[it.q]} · ${worn?'Em uso':it.price?'Reserva':'Guardado'}</small>
 <strong>${permaName(it)} +${it.plus}</strong><span>${'✦'.repeat(it.plus)+'✧'.repeat(5-it.plus)}</span></div></div>
 <div class=statPair><span>Campanha</span><b>${permaStat(j,p)} ${worn?'':delta?'('+(delta>0?'+':'')+delta+' poder)':'(igual)'}</b></div>
 <div class=statPair><span>Atributo extra</span><b class=trait>${describeAffix(it)}</b></div>
 ${it.q>=3&&!it.price?`<div class=fate><b>Afinidade · 6 cristais por troca</b><p>Ímpeto soma 6% de ataque e reduz a defesa em 3. Vigília soma 6 de defesa e reduz o ataque em 3%. Equilíbrio remove a troca.</p>${['Equilíbrio','Ímpeto','Vigília'].map((n,k)=>`<button class="${k===(it.aspect||0)?'on':''}" ${k===(it.aspect||0)||v.shards<6?'disabled':''} onclick="refreshVault({op:'aspect',id:selectedId,slot:${k}})">${n}</button>`).join('')}</div>`:''}
 <div class=statPair><span>Provação semanal</span><b>Kit igual para todos</b></div>
 <div class=statPair><span>PvP · ${['dano','vida','crítico','bloqueio','especial'][j]}</span><b>${Math.min(4,Math.ceil(p/3))}/4</b></div>
 ${it.price?`<div class=offerControls><input id=offerPrice aria-label="Novo preço" value="${(it.price/100).toFixed(2).replace('.',',')}" inputmode=decimal maxlength=9><button onclick="askVault('list')">Alterar preço</button></div><button onclick="refreshVault({op:'cancel',id:selectedId})">Cancelar reserva · ${money(it.price)}</button>`:`
 <div class=gearButtons><button onclick="refreshVault({op:'${worn?'off':'equip'}',id:selectedId})">${worn?'Guardar':'Equipar'}</button>
 <button class=cta id=upgradeEternal ${!pay||v.shards<pay?'disabled':''} onclick="refreshVault({op:'upgrade',id:selectedId})">${pay?'Melhorar · ◆ '+pay:'Nível máximo'}</button></div>
 <div class=mini>${pay?'Próximo nível · '+permaStat(j,p+1)+' · 100% de sucesso':'Melhoria máxima alcançada.'}</div>
 ${worn?'<p>Guarde esta peça para reciclar ou reservar para venda futura.</p>':`<div class=offerControls><button ${it.q?'':'disabled'} onclick="askVault('salvage')">Reciclar · +${Cofre.salvaged(it)} ◆</button><input id=offerPrice aria-label="Preço pretendido em reais" placeholder="R$ 0,00" inputmode=decimal maxlength=9><button onclick="askVault('list')">Reservar</button></div><div class=mini>Preço privado para venda futura. Nenhuma transação será feita.</div>`}`}
 <div class=mini>${it.source||'Arsenal'} · ${it.id.slice(0,8).toUpperCase()}</div></div>
 </div><div class=mini>O arsenal é separado dos drops comuns. Na competição, cada 3 pontos de poder, arredondados para cima, valem 1 ponto por peça até 4. Cada ponto de defesa do colar soma 1% ao divisor do dano recebido na campanha.</div>`
}
function previewPass(){
 vaultConfirm={cmd:{op:'previewVIP'},msg:'Simular o VIP de R$ 9,90 por 30 dias? A prévia ativa os bônus nesta conta uma única vez, sem cobrança ou renovação.'}
 showVault()
}
function vaultVip(v){
 const live=Cofre.active(v,nowVault()),paid=Cofre.paid(v,nowVault())
 return `<div class="vipBox vaultBox"><small>Clube da Vigília · prévia de compra</small><h2>VIP · R$ 9,90 por 30 dias</h2>
 <div class="passPerks"><b>+20% XP na campanha</b><b>+5 pontos percentuais nos drops da campanha</b></div>
 <p>100 XP viram 120 XP. A chance de fragmento vai de 10% para 15%. Vale para troféus, fragmentos e equipamento temporário. Cartas, selos, relíquias, baús e peças de grupo mantêm as chances normais. Lendário de baú continua em 0,2%. Os bônus não alteram dano, vida, pontos ou tentativas no PvP.</p>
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
 ${mine.map(t=>`<div class="marketLine">${permaIcon(t.slot)}<strong>${permaName(t)} +${t.plus}<small>${permaStat(t.slot,Cofre.power(t))} · ${describeAffix(t)} · ${t.id.slice(0,8)}</small></strong><b>${money(t.price)}</b><button onclick="changeVaultTab(0);pickSlot(${t.slot},'${t.id}')">Alterar preço</button><button onclick="refreshVault({op:'cancel',id:'${t.id}'})">Cancelar</button></div>`).join('')||'<p>Guarde a peça em Equipamentos e informe o preço. O conjunto inicial também pode ser reservado.</p>'}${goodsView(v)}`
}
function trainDuel(){
 const x={hero:s.hero,style:rivalStyle,...Cofre.fighter(vaultState.v)}
 trainingDuel=Cofre.duel(x,{hero:(s.hero+1)%classes.length,style:Math.floor(Math.random()*3),...Cofre.fighter(vaultState.v),name:'Sentinela de treino'},Math.random)
 vaultMessage='Treino local sem pontos de classificação.'
 showVault();playLeague()
}
function duelPower(fight){
 if(!fight.effective)return fight.power?.join(' × ')||'Registro anterior'
 return fight.effective.map((p,i)=>p===fight.power[i]?p:('('+fight.power[i]+' + '+(p-fight.power[i])+')')).join(' × ')
}
function vaultPvp(v){
 const d=v.duels||{score:0,targets:[]},fight=trainingDuel||v.lastDuel
 return `<div class="gearBanner">${face(s.hero)}<div><small>PvP assíncrono · ${Cofre.divisions[d.tier??Cofre.tier(v)]} · ${d.score} ${d.score===1?'ponto':'pontos'}</small><strong>${classes[s.hero]} · ${Cofre.fighter(v).power} de força · ${permaRanks().reduce((a,b)=>a+b,0)}/20</strong>
 Defesa · ${v.guard?classes[v.guard.hero]+' / '+Cofre.stance[v.guard.style]:'Ainda não registrada'}</div><button onclick="trainDuel()">Treinar agora</button></div>
 <div class="row pvpActions">${Cofre.stance.map((n,i)=>`<button class="${rivalStyle===i?'on':''}" onclick="rivalStyle=${i};showVault()">${n}</button>`).join('')}<button class=cta ${hostedVault?'':'disabled'} onclick="refreshVault({op:'guard',hero:s.hero,style:rivalStyle})">${v.guard?'Atualizar postura':'Entrar na Liga'}</button></div>
 <div class=row><b>Liga idle · 1 contra 1</b><button id=pveOpen onclick="$('eternal').close();openLeague()">Provação PvE ↗</button></div>
 <p><b>${Cofre.stance[rivalStyle]}</b> ganha +${Cofre.stanceBonus} de força contra ${Cofre.stance[(rivalStyle+2)%3]}. A defesa rival só aparece na luta. Os heróis lutam sozinhos, mesmo com o rival offline.</p>
 <details><summary>Como o arsenal e a postura decidem o duelo</summary><p>A força soma o poder das peças, 10 por ponto de divisão e o valor dos atributos especiais. Ataque, defesa, vida e velocidades valem 1 por ponto. Crítico vale 2, mana vale 0,5 e regeneração vale 4. O VIP e os níveis de campanha ficam fora do cálculo.</p><p>Muralha recebe o bônus contra Assalto, Assalto contra Finta e Finta contra Muralha. O bônus vale só no duelo. Se faltar exatamente ${Cofre.stanceBonus} de força, a postura certa garante empate. Com uma diferença maior, vence o arsenal mais forte. Posturas iguais deixam a força original de cada lado. A cada três rodadas, algumas classes convertem parte do ataque em cura.</p></details>
 ${fight?`<div class="vaultBox duelResult"><div class=arenaWatch><canvas width=800 height=238 id=duelStage hidden></canvas><div class=row><b id=roundLive>${duelPower(fight)} · ${Cofre.tactics[fight.hero]} × ${Cofre.tactics[fight.enemy]}</b><button onclick="playLeague()">Rever luta</button></div></div><div id=duelEnd class=row>${face(fight.hero)}<strong>${trainingDuel?'Treino · ':''}${fight.score===3?'Vitória':fight.score?'Empate':'Derrota'} vs. ${fight.opponent}<br>${Cofre.stance[fight.style]} × ${Cofre.stance[fight.enemyStyle]} · ${fight.turns.length} rodadas</strong>${face(fight.enemy)}</div>
 <details><summary>Ver golpes do duelo</summary>${fight.turns.map(([a,b,hp,enemy,healA,healB],i)=>`<div class=statPair>${i+1} · ${healA?'+'+healA+' PV · ':''}Você −${b} PV (${hp})<span>${healB?'+'+healB+' PV · ':''}Rival −${a} PV (${enemy})</span></div>`).join('')}</details></div>`:''}
 <h3>Placar PvP · ${3-d.targets.length}/3 desafios hoje</h3>
 <p class=mini>Recrutas até 10 de poder, Veteranos de 11 a 15 e Mestres de 16 a 20. A maior divisão atingida na semana é mantida. Ao subir, a nova disputa começa com zero pontos. Um ataque por rival ao dia. Vitória vale 3 pontos e 1 cristal, empate vale 1 ponto. Só ataques pontuam. Semana de segunda a domingo em UTC. A Provação PvE tem premiação separada.</p>
 ${vaultState.board.map((x,i)=>`<div class="marketLine"><b>${i+1}º</b>${face(x.hero)}<strong>${x.alias===v.account?'Você':x.alias}</strong>${x.score} pts · ${x.power||'—'} força ${x.alias===v.account?'':`<button ${!v.guard||d.targets.length>=3||d.targets.includes(x.alias)?'disabled':''} onclick="refreshVault({op:'fight',target:'${x.alias}',hero:s.hero,style:rivalStyle})">Desafiar</button>`}</div>`).join('')}
 ${!vaultState.board.some(x=>x.alias!==v.account)?'<p>Nenhum rival inscrito nesta semana. Enquanto isso, use Treinar agora.</p>':''}`
}

let duelFrame=0
function playLeague(){
 const c=$('duelStage'),battle=trainingDuel||vaultState?.v.lastDuel
 if(!battle||!c)return
 const d=c.getContext('2d'),start=performance.now(),caps=battle.caps||[114,114]
 cancelAnimationFrame(duelFrame)
 const status=$('vaultMessage')
 const message=()=>trainingDuel?'Treino sem classificação.':vaultState?.v.log[0]||''
 status.textContent='Combate automático · '+classes[battle.hero]+' × '+classes[battle.enemy]
 c.hidden=false;$('duelEnd').hidden=true
 const names=[classes[battle.hero],classes[battle.enemy]]
 const heroes=[battle.hero,battle.enemy],rounds=battle.turns
 function draw(now){
  if(!c.isConnected||!$('eternal').open)return
  const clock=Math.max(0,now-start)/1050,i=Math.min(Math.floor(clock),rounds.length-1),k=Math.min(1,clock-i)
  const [land,x,y,w,h]=terrain(21)
  d.fillStyle='#0d1628';d.fillRect(0,0,800,238)
  if(land.naturalWidth)d.drawImage(land,x,y+h*.28,w,h*.49,0,0,800,238)
  d.fillStyle='#06091b7a';d.fillRect(0,0,800,238)
  const row=rounds[i],prime=i%3===2
  const word=(txt,x,y,color,size=17)=>{
   d.textAlign='center';d.font='bold '+size+'px dm';d.lineWidth=4;d.strokeStyle='#060a18';d.strokeText(txt,x,y);d.fillStyle=color;d.fillText(txt,x,y)
  }
  const positions=[195+Math.sin(k*Math.PI)*64,605-Math.sin(k*Math.PI)*64]
  for(let j=0;j<2;j++){
   const hero=heroes[j],bx=37+460*j,t=unitTime(k*1.6-.54*j)
   const hp=t>.5?row[j+2]:i?rounds[i-1][j+2]:caps[j]
   d.fillStyle='#130f1d';d.fillRect(bx-3,33,272,16)
   d.fillStyle=j?'#fd796e':'#41dfaf';d.fillRect(bx,36,266*hp/caps[j],10)
   word(names[j]+'  '+hp+' / '+caps[j],bx+133,24,'#fff5db')
   if(hp||k<1)paintHero(d,hero,positions[j],204,138,!!j,t<.65?3:1)
   if(t>.5&&k<1)word('−'+row[j],positions[1-j],107-49*(t-.5),prime?'#ffe07c':'#fff',23)
   if(row[j+4]&&k<1)word('+'+row[j+4],positions[j],212,'#71ffaf')
  }
  for(let j=0;j<2;j++){
   const t=k*1.6-.54*j
   if(t>0&&t<1)attackFX(d,heroes[j],positions[j],153,positions[1-j],153,t,prime)
  }
  word('R '+(i+1),400,40,'#ffdc90',22)
  $('roundLive').textContent=(trainingDuel?'Treino · ':'')+(prime?heroes.map(h=>Cofre.tactics[h]).join(' × '):'Ataque básico')+' · '+duelPower(battle)
  if(clock<rounds.length)duelFrame=requestAnimationFrame(draw)
  else{$('duelEnd').hidden=false;status.textContent=message()}
 }
 duelFrame=requestAnimationFrame(draw)
}

function guildProgress(g,team){
 if(!g)return ''
 const ready=g.goals.filter(t=>t.ready&&!t.taken).reduce((a,t)=>a+t.prize,0)
 return `<section class=beacons><h3>Faróis da aliança</h3>
 <p>${g.points} pontos · ${g.active} contribuindo</p>
 ${g.goals.map((t,i)=>`<div class=beacon><div class=row><b>${['Vigília','Alvorada','Sol eterno'][i]}</b><span>${t.taken?'✓ Recebido':'+'+t.prize+' ◆'}</span></div>
 ${bar(g.points,t.points,'#6ce0c2')}
 <small>${Math.min(g.points,t.points)}/${t.points} pts · ${Math.min(g.active,t.active)}/${t.active} ativos · você ${Math.min(team.score,t.personal)}/${t.personal}</small></div>`).join('')}
 <button class=cta ${ready?'':'disabled'} onclick="refreshVault({op:'guildPrize'})">${ready?'Receber '+ready+' cristais':g.goals.every(t=>t.taken)?'Metas concluídas':'Metas pendentes'}</button>
 <button onclick="refreshVault()">Atualizar</button><p>Resgate antes de segunda, 00h UTC. Cada membro precisa atingir sua meta pessoal.</p></section>`
}
function vaultCharts(v){
 const charts=vaultState.charts
 const list=rows=>rows?.length?rows.map((r,i)=>`<p class=row><b>${i+1} · ${String(r.alias).replace(/[<>&]/g,'')}${r.members?' · '+r.members+' membros':''}</b><span>${num(r.points)} pts</span></p>`).join(''):'<p>Aguardando resultados.</p>'
 return `<div class=fate><b>Estratégia semanal</b><p>Veja o placar na Provação. São 3 tentativas diárias com equipamento padronizado e sem VIP.</p>
 <button onclick="$('eternal').close();openLeague()">Abrir Provação</button></div>
 <div class=gearColumns><div class=vaultBox><h3>Poder permanente</h3><p>Registre a defesa na Liga 1×1 para participar.</p>${list(charts?.power)}</div>
 <div class=vaultBox><h3>Guildas da semana</h3><p>Combine uma sigla com os amigos. A adesão é aberta e vale até segunda às 00h UTC. Cada integrante soma 1 ponto por novo andar, 5 no décimo e 25 por chefe diário.</p>
 ${!hostedVault?'Disponível no servidor privado.':!charts?'Atualize para consultar o placar.':v.team?.week===charts.week?`<b>${v.team.tag} · sua contribuição ${v.team.score}</b>`:`<label>Sigla semanal <input id="teamTag" placeholder="SOL" maxlength="10"></label><button onclick="const tag=$('teamTag').value.trim().toUpperCase();if(confirm('Entrar em '+tag+' até o final da semana?'))refreshVault({op:'guild',target:tag})">Participar</button>`}
 ${guildProgress(charts?.project,v.team)}${list(charts?.guilds)}</div></div>`
}
