const models=actorsArt.map(image)
const cameraScale=()=>[.55,.7,.87,1][s.zoom??1]
function alterZoom(change){
 s.zoom=bound((s.zoom??1)+change,3);save();refreshShop()
}
function modelAt(d,slot,x,y,w,flip,frame){
 const im=models[slot>>2]
 if(!im?.naturalWidth)return false
 const sw=im.naturalWidth/4,sh=im.naturalHeight/4
 d.save()
 d.translate(Math.round(x),Math.round(y))
 d.fillStyle='#080d2188';d.beginPath();d.ellipse(0,0,w*.31,w*.099,0,0,Math.PI*2);d.fill()
 if(flip)d.scale(-1,1)
 d.imageSmoothingEnabled=true;d.imageSmoothingQuality='low'
 d.drawImage(im,sw*(frame%4)+1,(slot%4)*sh+2,sw-2,sh-4,-w/2,-w*.88,w,w)
 d.restore()
 return true
}
function paintHero(d,hero,...args){return modelAt(d,[0,1,2,4,3,5,6,7,8][hero],...args)}
const flaskIcon=i=>`<i class="flaskArt bottle${i}" aria-hidden=true><svg width="100%" height="100%" viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#a0aac5" d="M11 4h10v4h-1v4l6 6v8l-4 3H10l-4-3v-8l6-6V8h-1z"/><path fill="#263450" d="M14 8h4v6l6 5v6l-3 2H11l-3-2v-6l6-5z"/><path fill="currentColor" d="M10 19h5v-2h7v2h2v6l-3 2H11l-3-2v-4h2z"/><path fill="#d49957" d="M12 2h8v4h-8z"/><path fill="#fff" d="M11 18h3v3h-3zM9 21h2v3H9zM14 10h2v4h-2z"/></svg></i>`
function initShop(){
 $('flaskCards').innerHTML=vialTypes.map(([label,price,gain,delay],i)=>`<article>
 <div class=row>${flaskIcon(i)}<strong>Poção de ${label}</strong><b id="stock${i}"></b></div>
 <p>Recupera ${gain}% · intervalo de ${(delay*.9).toLocaleString('pt-BR')} s</p>
 <label>Usar com até <select id="trigger${i}" onchange="supplies()[${i}].trigger=+this.value;commit()">${[0,10,20,30,40,50,60,70,80,90].map(n=>`<option value=${n}>${n?n+'%':'Desligado'}</option>`).join('')}</select></label>
 <div class=buyRow>${[1,10,50].map(q=>`<button id=buy${i}_${q} onclick="buyVials(${i},${q});commit()">×${q} <b>◈ ${q*price}</b></button>`).join('')}</div></article>`).join('')
 $('levelPicker').innerHTML=levelsOfHunt.map(([name],i)=>`<button onclick="if(chooseDegree(${i}))commit()">${name}</button>`).join('')
}
function refreshShop(){
 $('refillRate').value=s.refillRate||0
 $('spent').textContent='Gasto automático neste ciclo · '+num(s.refillSpent||0)+' adena'
 $('shopGold').textContent=num(s.g)+' adena'
 $('smallFlasks').innerHTML=supplies().map((v,j)=>flaskIcon(j)+'<b>'+v.qty+'</b>').join('')+'<small>MP '+(s.mp??manaMax())+'/'+manaMax()+'</small>'
 for(const [j,v] of supplies().entries()){
  $('stock'+j).textContent='× '+v.qty
  $('trigger'+j).value=v.trigger
  for(const q of [1,10,50])$('buy'+j+'_'+q).disabled=s.g<q*vialTypes[j][1]||v.qty+q>9999
 }
 for(const [i,b] of [...$('levelPicker').children].entries()){
  b.classList.toggle('on',i===(s.difficulty??1))
  b.disabled=!!(s.boss||s.rift||s.rest||incoming())
 }
 const pct=n=>Math.round(n*100)+'%'
 const [,life,damage,xp,coins,extra]=degree()
 $('levelNote').textContent=`Vida inimiga ${pct(life)} · dano ${pct(damage)} · XP ${pct(xp)} · adena ${pct(coins)} · até ${9+extra} inimigos. ${$('levelPicker').firstChild.disabled?'Aguarde o fim do perigo para mudar.':'A troca restaura a vida dos monstros em combate.'}`
 $('zoomKeys').firstChild.disabled=s.zoom===3;$('zoomKeys').lastChild.disabled=s.zoom===0
}

// Salas online usam apenas a conta autenticada pelo provedor. O treino nunca envia requisições.
let hallMode='tower'
function chooseHall(mode){hallMode=mode;hallView()}
function groupBonus(){
 const mins=Math.ceil(boostTime('xp')/60000)
 return mins?'Bônus de grupo · +25% XP e +30% adena · '+mins+' min restantes':''
}
let room=null,roomBusy=false,pollParty=0,hallFrame=0,queuedParty='',hallSession=0
const roomActor=()=>room?.game.party.find(p=>p.name===room.me)
function partyKit(){return supplies().map(v=>v.trigger?Math.min(v.qty,3):0)}
function applyRoomLoot(){
 const p=roomActor()
 if(!p||room.local)return
 const receipts=s.partyReceipts??=[]
 let check=receipts.find(v=>v.code===room.code)
 if(!check){check={code:room.code,used:[0,0]};receipts.unshift(check);if(receipts.length>20)receipts.pop()}
 p.used.forEach((n,j)=>{
  const v=supplies()[j];v.qty=Math.max(0,v.qty-Math.max(0,n+(p.spent?.[j]||0)-check.used[j]));check.used[j]=n+(p.spent?.[j]||0)
 })
 const stage=room.game.floor
 if((room.game.phase==='won'&&check.floor!==stage)||(stage>0&&stage!==check.seen)){
  check.seen=stage
  if(room.game.phase==='won')check.floor=stage
  refreshVault().then(()=>{if($('hall').open)hallView()})
 }
 save()
}
$('groupOpen').onclick=()=>{
 if(s.rest||s.boss||s.rift)return
 hallMode='tower';hallSession++;queuedParty='';room=null;$('roomError').textContent=''
 $('hall').showModal();hallView();hallFrame=requestAnimationFrame(paintParty)
 if(hostedVault&&s.lv>=Horda.entry)roomSend('watch',true)
}
$('hall').onclose=()=>{
 hallSession++;queuedParty='';roomBusy=false;clearTimeout(pollParty);cancelAnimationFrame(hallFrame)
 room=null;commit()
}
function trainHorde(){
 if(s.lv<Horda.entry||roomBusy)return
 const v=vaultState?.v,floor=s.drillFloor||0
 if(hallMode==='boss'&&s.cycle<30||hallMode==='tower'&&floor>=Horda.limit)return
 const build={tower:floor,resets:s.cycle,power:v?Cofre.fighter(v).power:60}
 const game=Horda.create('Você',s.hero,s.lv,partyKit(),build,hallMode)
 const botHeroes=[0,4,1].filter(h=>h!==s.hero)
 if(botHeroes.length===3)botHeroes.pop()
 botHeroes.forEach((h,j)=>Horda.add(game,j?'Lyra · bot':'Bran · bot',h,100,[3,3],build))
 room={game,me:'Você',local:true,delta:0}
 $('roomError').textContent='';hallView()
}
async function copyPartyCode(){
 try{await navigator.clipboard.writeText(room.code);$('roomError').textContent='Código copiado.'}
 catch{$('roomError').textContent='Código para copiar · '+room.code}
}
async function roomSend(op,quiet=false){
 if(!$('hall').open)return
 if(roomBusy){
  if(!quiet)queuedParty=op
  return
 }
 const session=hallSession
 if(room?.local){
  const {game:g,me}=room
  if(op==='next'&&g.phase==='won'){trainHorde();room.game.auto=false;hallView();return}
  if(op==='leave')room=null
  else if(op==='start')Horda.start(g,me,Date.now())
  else if(op==='toggle')g.auto=!g.auto
  hallView()
  return
 }
 if(!hostedVault||s.lv<Horda.entry)return
 clearTimeout(pollParty);roomBusy=true
 if(!quiet)$('roomError').textContent=''
 const code=op==='join'?$('joinCode').value.trim().toUpperCase():room?.code
 const payload={op,mode:hallMode,level:s.lv,code,hero:op==='class'?+$('roomClass').value:s.hero,kit:partyKit()}
 const now=Date.now()
 try{
  const response=await accountFetch('/grupo',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify(payload),signal:AbortSignal.timeout(9000)})
  const data=await response.json()
  if(!$('hall').open||session!==hallSession)return
  if(!response.ok){
   if(response.status===404||response.status===403)room=null
   throw Error(data.error||'Não foi possível consultar a sala.')
  }
  room=data.game?{...data,delta:data.now-(Date.now()+now)/2}:null
  if(!room&&op==='watch'&&!quiet)$('roomError').textContent='Nenhuma sala vinculada à conta.'
  if(room){
   if($('roomError').textContent.startsWith('Aguardando conexão'))$('roomError').textContent=''
   applyRoomLoot()
  }
 }catch(e){
  if(session!==hallSession)return
  if(!quiet||!room)$('roomError').textContent=e.message
  else $('roomError').textContent='Aguardando conexão com a sala…'
 }finally{
  if(session!==hallSession)return
  roomBusy=false
  if($('hall').open){
   hallView()
   if(queuedParty){
    const next=queuedParty;queuedParty=''
    if(room?['leave','next','start','toggle','class'].includes(next):['create','join'].includes(next))return roomSend(next)
   }
   if(room&&(['wait','battle'].includes(room.game.phase)||room.game.phase==='won'&&room.game.mode==='tower'&&room.game.floor<699&&(room.game.auto||roomActor()!==room.game.party[0])))pollParty=setTimeout(()=>roomSend('watch',true),room.game.phase==='battle'?950:2500)
  }
 }
}
function hallView(){
 const g=room?.game,live=g?.phase==='battle',wait=g?.phase==='wait',me=roomActor()
 const v=vaultState?.v,raid=(g?.mode||hallMode)==='boss',floor=g?.floor??v?.tower??0
 const raidDay=g?.day??Math.floor(nowVault()/86400000)
 const relic=raid?Cofre.relicFor(raidDay):null
 $('partyTitle').textContent=raid&&g?relic.boss+' · Chefe diário':raid?'Conselho das Sombras':g?Horda.title(floor)+' · '+mapName(g.zone):'Torre da Vigília'
 $('partyStart').hidden=!!g;$('partyLive').hidden=!g
 $('roomTag').textContent=(room?.local?'TREINO COM BOTS':'GRUPO ONLINE')+' · '+classes[s.hero]+' · Nv. '+s.lv
 if(!g){
  const low=s.lv<Horda.entry
  $('roomGoal').textContent=low?'Faltam '+(Horda.entry-s.lv)+' níveis para entrar':'Acesso liberado'
  $('accessNote').textContent=low?'Continue na campanha. O Mago de Cura também pode evoluir sozinho.':hostedVault?'Crie uma sala e compartilhe o código com quem já tem acesso ao jogo.':'O jogo online requer uma conta. Use o treino local nesta cópia.'
  for(const id of ['createHall','joinHall','joinCode','restoreHall'])$(id).disabled=low||!hostedVault
  const resets=hostedVault?(v?.resets||0):s.cycle
  const locked=raid?resets<30:floor>=700
  $('towerPick').classList.toggle('on',!raid)
  $('bossPick').classList.toggle('on',raid)
  $('tierStrip').innerHTML=raid?`<span class="on">${relic.name} · ${Cofre.slotNames[relic.slot]} · +4 a 6% de ${talents[relic.trait]}</span><span>58% rara · 34% épica · 8% lendária</span>`:Horda.tiers.map((t,j)=>`<span class="${floor>=100*(j+1)?'clear':floor>=100*j?'on':''}">${t}${floor>=100*(j+1)?' ✓':''}</span>`).join('')
  $('towerFloor').textContent=raid?relic.boss+' · Chefe diário':Horda.title(floor)
  $('groupMap').textContent=raid?resets+' renascimentos registrados · 30 por integrante':floor+'/700 superados · '+mapName(floor%24)+' · 3 ondas'
  $('partyDesc').textContent=raid?'Nível 100 e 30 renascimentos por integrante. A primeira vitória online do dia (UTC) garante a peça exclusiva deste chefe, 12 cristais e 30 min de bônus.':'Cada 100 andares abre outra dificuldade. Primeiro triunfo por andar dá 1 cristal, 2 min de bônus e 3% de chance de peça permanente. A cada 10 andares, 5 cristais, 15 min e peça garantida.'
  $('partyDesc').textContent+=' Bônus de +25% XP e +30% adena na campanha. O tempo acumula. Peças aceitam reserva RMT.'
  if(!locked&&!low)$('roomGoal').textContent=Horda.requirements({floor,mode:hallMode})
  $('formationNote').textContent=raid?'Formação obrigatória · Paladino + Mago de Cura + atacante.':'Inferno + e ++ exigem tanque, cura e dano. No Inferno +++, leve Paladino, Mago de Cura e atacante.'
  if(locked)$('roomGoal').textContent=raid?'Faltam '+(30-resets)+' renascimentos registrados.':'Todos os andares vencidos.'
  if(raid&&v?.raidDay===raidDay)$('roomGoal').textContent='Prêmio de hoje já recebido. Você pode ajudar outros grupos.'
  $('groupBoost').textContent=(groupBonus()?groupBonus()+' · ':'')+'Treino privado com bots · progresso separado, sem custos ou prêmios online.'
  $('createHall').disabled=low||!hostedVault||locked
  $('soloRaid').disabled=s.cycle<30||resets<30
  $('soloRaid').textContent='Arena de esquiva · 30 resets'
  $('practiceHall').disabled=low||(raid?s.cycle<30||resets<30:s.drillFloor>=700)
  $('practiceHall').textContent=raid?'Treinar chefe · bots':'Treinar · '+Horda.title(s.drillFloor||0)
  return
 }
 const formation=Horda.roles(g)
 $('partyRoles').textContent=Horda.requirements(g)+(Horda.rule(g)?' · Força média '+Math.round(g.party.reduce((n,p)=>n+(p.power||60),0)/g.party.length)+' · sugerida '+(raid?290:floor>=600?265:floor>=500?215:185):'')
 $('roomClass').hidden=!wait||room.local
 if(wait&&$('roomClass').dataset.last!==String(me.hero)){
  $('roomClass').innerHTML=classes.map((name,i)=>`<option value="${i}" ${me.hero===i?'selected':''}>${name}</option>`).join('')
  $('roomClass').dataset.last=me.hero
 }
 $('roomNumber').textContent=room.local?'Treino · sem custos ou prêmios':'Sala '+room.code
 $('copyCode').hidden=room.local||!wait
 $('waveCount').textContent=wait?g.party.length+' / 5 participantes':'Onda '+(g.wave+1)+'/3 · '+g.kills+(raid?'/54 abates':'/68 abates')
 $('roster').innerHTML=g.party.map((p,i)=>`<div class="member ${p===me?'myRole':''} ${p.hp?'':'fallen'}">
 ${face(p.hero)}<div><b>${p===me?'Você':p.name}${i?'':' ♛'}</b><span>${p.left?'Saiu':classes[p.hero]} · ${p.hp} PV</span>${bar(p.hp,p.cap,'#60e4a5')}${bar(p.mp,100,'#60b8ff')}<small>${wait?(p===formation.tank?'Tanque':p===formation.medic?'Cura':'Ataque')+' · '+p.power+' força':(p===formation.medic?'Cura '+num(p.heals):'Dano '+num(p.damage))}</small></div></div>`).join('')
 const key=room.code+'-'+g.mode+'-'+floor
 const prize=v?.receipt?.key===key?v.receipt.loot:'Sem novo prêmio ou entrega pendente. Confira o arsenal.'
 const host=g.party[0]===me,remaining=5-g.round%5
 $('partyTip').className=live&&remaining<=2?'alert':''
 $('partyTip').textContent=wait?(Horda.reason(g)||(host?'Grupo pronto. Inicie quando todos estiverem na sala.':'Aguardando o líder iniciar.')):live?
 (g.event|| (g.barrier?'Pulso bloqueado':'Guarda automática · pulso em '+remaining))+' · Autocura '+(me.recovery?'em '+me.recovery:'pronta')+(g.auto?' · Subida automática':''):
 g.phase==='won'?'Vitória! '+(room.local?'Treino concluído.':prize)+(g.auto&&floor<699?' · Subindo em instantes…':''):'Derrota · '+(g.cause||'Reforce o arsenal permanente')+'. Progresso mantido.'
 $('pulseTime').hidden=!live
 $('nextFloor').hidden=g.phase!=='won'||!host||raid||floor>=699||g.auto
 $('nextFloor').textContent='Subir · '+Horda.title(floor+1)
 $('beginWave').hidden=!wait||!host;$('beginWave').disabled=!!Horda.reason(g)
 $('autoClimb').hidden=!host||raid||floor>=699||g.phase==='lost'
 $('autoClimb').textContent=g.auto?'Parar após este andar':'Ativar subida automática'
 $('leaveHall').textContent=live?'Abandonar combate':'Sair do grupo'
}
function paintParty(now){
 if(!$('hall').open)return
 hallFrame=requestAnimationFrame(paintParty)
 if(!room)return
 const g=room.game,time=Date.now()+room.delta
 if(room.local&&g.phase==='battle'&&time>=g.due){
  Horda.advance(g,time)
  if(g.phase==='won'&&g.mode==='tower'){g.nextAt=time+6500;s.drillFloor=g.floor+1;save()}
  hallView()
 }
 if(room.local&&g.auto&&g.phase==='won'&&time>=g.nextAt&&g.floor+1<Horda.limit){
  trainHorde();Horda.start(room.game,room.me,time);hallView();return
 }
 const d=$('swarm').getContext('2d'),land=terrain(g.zone)
 if(!land[0].naturalWidth)return
 d.imageSmoothingEnabled=false
 d.drawImage(land[0],land[1]+18,land[2]+50,land[3]-36,land[4]-72,0,0,1280,620)
 d.fillStyle='#06112552';d.fillRect(0,0,1280,620)
 const live=g.phase==='battle',k=live?unitTime(1-(g.due-time)/Horda.period):0
 const t=now/1000,step=Math.floor(t*7)%4
 if(live){
  const left=(5-g.round%5-k)/5,clock=$('pulseTime')
  clock.style.setProperty('--left',Math.round(left*100)+'%')
  clock.style.setProperty('--tint',left<.41?'#ff996a':'#71c8ff')
 }
 const people=g.party.map((p,i)=>({x:640+Math.sin(2*Math.PI*i/g.party.length)*112+(g.party.length===2?(i?58:-58):0),y:342-Math.cos(2*Math.PI*i/g.party.length)*65}))
 const sprites=[]
 const ink=(str,x,y,col)=>{
  d.textAlign='center';d.font='bold 19px dm';d.lineWidth=5;d.strokeStyle='#090715';d.fillStyle=col;d.strokeText(str,x,y);d.fillText(str,x,y)
 }
 if(live&&(g.barrier||g.round%5>=3)){
  d.beginPath();d.ellipse(640,330,235,139,0,0,Math.PI*2);d.fillStyle=g.barrier?'#3abfff35':'#ef334334';d.fill()
  d.strokeStyle=g.barrier?'#70e9ff':'#ff6351';d.lineWidth=4;d.stroke()
 }
 const mobs=g.foes.map(m=>{
  const a=m.id*Math.PI*2/Horda.count(g)+g.wave*.61
  const r=1-unitTime((g.round+k)/(4+m.id%4))*.58+.032*Math.sin(t*2+a)+.065*(m.id%3)
  const x=640+520*r*Math.cos(a),y=330+244*r*Math.sin(a)
  sprites.push([y,()=>{
   if(!m.id&&g.mode==='boss'){
    const im=big[(g.day??Math.floor(nowVault()/86400000))%3],f=Math.floor(t*7)%24
    if(im.naturalWidth)d.drawImage(im,f%6*192,Math.floor(f/6)*192,192,192,x-120,y-192,240,240)
   }else{
    const species=g.zone<16?g.zone*3+(m.id?m.kind%3:2):48+(g.zone-16+m.kind)%7
    paintFoe(d,species,x,y,m.id?84:142,x>640,step+m.id)
   }
   if(!m.id||m.hp<m.cap){
    d.fillStyle='#141221';d.fillRect(x-26,y+5,52,7);d.fillStyle='#ff7860';d.fillRect(x-25,y+6,50*m.hp/m.cap,5)
   }
  }])
  return {x,y}
 })
 g.party.forEach((p,i)=>{
  const {x,y}=people[i],phase=(t+i*.14)%1
  const target=mobs.at(-1)
  sprites.push([y,()=>{
   if(!p.hp){ink('×',x,y,'#ff7763');return}
   if(p===roomActor()){
    d.strokeStyle='#fff3a4';d.lineWidth=3;d.beginPath();d.ellipse(x,y,29,10,0,0,7);d.stroke()
   }
   paintHero(d,p.hero,x,y,76,(target?.x??780)<x,live&&phase<.4?3:1)
   if(live&&phase<.39&&target)attackFX(d,p.hero,x,y-24,target.x,target.y-21,phase/.39,p.cast==='burst')
   if(k<.48&&p.green){glow(d,x,y-30,53,'#4ef5a4',.55);ink('+'+p.green,x,y-82-47*k,'#7fffc9')}
   if(k>=.48&&p.red)ink('−'+p.red,x,y-68-40*(k-.48),'#ff9385')
  }])
 })
 sprites.sort((a,b)=>a[0]-b[0]).forEach(x=>x[1]())
 if(!live)ink(g.phase==='wait'?'Ponto de encontro':g.phase==='won'?'Área conquistada':'A horda venceu',640,86,'#ffdb89')
}
