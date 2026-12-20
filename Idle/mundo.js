// Uma janela por vez. A barra e as ações urgentes continuam acessíveis sobre o mapa.
const paneNames={flask:'Poções automáticas',hero:'Personagem e forja',route:'Rotas de caça',hunt:'Caça e estratégia',book:'Inventário',more:'Menu do jogo'}
const bookNames=['Equipamentos','Mochila','Aliados','Legado','Expedições','Talentos','Acervo']
const bookButtons=['kitOpen','bagOpen','allyOpen','','','talentOpen','archiveOpen']
const landscapes=landArt.map(image)
let currentPane='',viewPoint=null
function closePane(){
 currentPane=''
 $('shade').hidden=true
 for(const e of $('ribbon').querySelectorAll('button.on'))e.classList.remove('on')
}
function togglePane(name,force=false){
 if(name===currentPane&&!force)return closePane()
 closePane()
 currentPane=name
 for(const n in paneNames)$(n+'Pane').hidden=n!==name
 $('paneTitle').textContent=name==='book'?bookNames[tab]:paneNames[name]
 $('drawer').dataset.open=name
 $(name==='book'?bookButtons[tab]||'moreOpen':name+'Open').classList.add('on')
 $('shade').hidden=false
 $('paneScroll').scrollTop=0
}
function bookPane(i,force=false){
 if(!force&&currentPane==='book'&&i===tab)return closePane()
 tab=i;signature='';render();togglePane('book',true)
}
function startWorld(){
 initShop()
 const art=[skillIcon(1),flaskIcon(0),token(0),skillIcon(11),icon(0,0),icon(10),skillIcon(10),face(10),icon(4),token(7),token(15),token(3),token(5),token(11),skillIcon(3)]
 const buttons=[...$('topTabs').children]
 buttons.forEach((b,i)=>{
  b.insertAdjacentHTML('afterbegin',art[i])
  b.setAttribute('aria-label',b.textContent)
  b.addEventListener('click',()=>{
   if(document.querySelector('dialog[open]'))closePane()
  })
 })
 $('fullMenu').innerHTML='<button onclick="togglePane(\'hero\')">'+icon(7)+'Herói e forja</button>'+
  buttons.map(b=>`<button data-original="${b.id}" onclick="$('${b.id}').click()">${b.innerHTML}</button>`).join('')+
  `<button onclick="bookPane(4)">${face(9)}Expedições</button><button onclick="bookPane(3)">${token(2)}Legado</button><button onclick="closePane();openVault(3)">${token(1)}VIP</button>`
 $('topTabs').onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX))$('topTabs').scrollLeft+=e.deltaY}
 const canvas=$('fight')
 canvas.addEventListener('click',e=>{
  if(!viewPoint)return
  walkTo(viewPoint.x+(e.offsetX/canvas.clientWidth-.5)*canvas.width/cameraScale(),viewPoint.y+(e.offsetY/canvas.clientHeight-.5)*canvas.height/cameraScale())
 })
 $('radar').onclick=e=>walkTo(landW*e.offsetX/e.target.clientWidth,landH*e.offsetY/e.target.clientHeight)
 document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.key==='Escape')return closePane()
  if(currentPane)return
  const k=e.key.toLowerCase(),dir={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]}[k]
  if(!dir)return
  e.preventDefault()
  const a=explorer()
  walkTo(a.x+dir[0]*150,a.y+dir[1]*150)
 })
 new ResizeObserver(fitWorld).observe(canvas)
 fitWorld()
}
function fitWorld(){
 const el=$('fight'),w=el.clientWidth,h=el.clientHeight
 if(!w||!h)return
 const scale=Math.max(w/1480,h/1040,Math.min(.93,w/635,h/500))
 el.width=Math.round(w/scale);el.height=Math.round(h/scale)
}
function travelStop(){
 return s.paused?'Pausado':s.camp?'Acampamento':s.rest?'Recuperação':guarded()?'Em postura defensiva':s.boss?'Guardião':s.rift?'Fenda':''
}
function walkTo(x,y){
 if(travelStop())return notice(travelStop()+' · marcha suspensa')
 destination(x,y);worldHud();save()
}
function followRoad(){
 const a=explorer()
 if(a.pin){delete a.pin;worldHud();save()}
 else notice('Toque no terreno ou no minimapa para caminhar. No teclado, use WASD ou as setas.')
}
function worldHud(){
 refreshShop()
 if($('headshot').dataset.hero!==String(s.hero)){
  $('headshot').innerHTML=face(s.hero)
  $('headshot').dataset.hero=s.hero
  $('hName').textContent=classes[s.hero]
 }
 $('hLevel').textContent='Nv. '+s.lv
 $('hXP').style.setProperty('--value',(s.x/need()*100)+'%')
 $('hXP').title=s.x+' / '+need()+' XP'
 $('advanceLabel').textContent=$('progress').textContent+(field().ambush&&!s.boss?'  ·  Emboscada':'')
 $('phaseBar').style.setProperty('--value',Math.min(100,s.boss?s.boss/15*100:s.k[s.a]/req()*100)+'%')
 $('challenge').hidden=$('boss').disabled||!!s.rift||!!s.camp||!!s.boss||gateClosed()
 $('challenge').textContent='⚔ Guardião'
 $('follow').textContent=travelStop()||(explorer().pin?'× Cancelar destino':'◆ Patrulha livre')
 $('bagOpen').dataset.badge=s.bag.length===48?'!':''
 $('huntOpen').dataset.badge=!$('claim').disabled||!$('enterRift').disabled?'!':''
 for(const b of $('fullMenu').querySelectorAll('[data-original]'))b.disabled=$(b.dataset.original).disabled
}
// O radar e a câmera usam a mesma transformação. A margem desenhada fora do espaço
// percorrível garante cobertura em paisagem e em retrato, inclusive nos cantos.
const scenes=[0,5,8,1,9,10,11,12,13,4,6,7,2,14,15,16]
function terrain(zone){
 const i=scenes[zone],im=landscapes[Math.ceil(i/4)],k=(i-1)%4
 const w=im.naturalWidth/(i?2:1),h=im.naturalHeight/(i?2:1)
 return [im,(i?k%2*w:0)+4,(i?(k>>1)*h:0)+4,w-8,h-8]
}
function paintWorld(d,mix,X,Y,now){
 const a=explorer(),x=mix(a.ox,a.x),y=mix(a.oy,a.y)
 const W=d.canvas.width,H=d.canvas.height,z=cameraScale(),land=terrain(region())
 const vw=W/z,vh=H/z
 const camX=Math.max(vw/2-750,Math.min(landW+750-vw/2,x))
 const camY=Math.max(vh/2-570,Math.min(landH+570-vh/2,y-vh*.04))
 const cx=vw*.5+x-camX,cy=vh*.5+y-camY
 viewPoint={x:camX,y:camY}
 if(land[0].naturalWidth){
  const [,lx,ly,lw,lh]=land,sx=lw/(landW+1500),sy=lh/(landH+1140)
  d.imageSmoothingEnabled=false
  d.drawImage(land[0],lx+(x+750-cx)*sx,ly+(y+570-cy)*sy,vw*sx,vh*sy,0,0,W,H)
  // Sombrear a periferia mantém os inimigos legíveis sobre as áreas claras.
  const glow=d.createRadialGradient(cx*z,cy*z,0,cx*z,cy*z,Math.hypot(W,H)*.54)
  glow.addColorStop(0,'#0e142312');glow.addColorStop(.67,'#08132c39');glow.addColorStop(1,'#060b20aa')
  d.fillStyle=glow;d.fillRect(0,0,W,H)
  const m=$('radar').getContext('2d')
  m.imageSmoothingEnabled=true
  m.drawImage(land[0],lx+750*sx,ly+570*sy,landW*sx,landH*sy,0,0,300,192)
  m.fillStyle='#08102852';m.fillRect(0,0,300,192)
  m.strokeStyle='#ffedb7';m.lineWidth=2
  m.strokeRect((x-cx)/12,(y-cy)/12,vw/12,vh/12)
  function dot(x,y,sz,color){
   m.fillStyle='#0a1328';m.fillRect(x/12-sz-2,y/12-sz-2,2*sz+4,2*sz+4)
   m.fillStyle=color;m.fillRect(x/12-sz,y/12-sz,2*sz,2*sz)
  }
  if(a.pin)dot(...a.pin,5,'#ffac58')
  dot(x,y,6,'#6dfff5')
 }
 d.scale(z,z)
 if(a.pin||a.star){
  const [px,py]=a.star?[a.star.x,a.star.y]:a.pin
  d.save();d.translate(px-x+cx,py-y+cy)
  d.shadowColor='#091225';d.shadowBlur=6;d.strokeStyle=a.star?'#ffce5c':'#c8fffa';d.lineWidth=3
  d.beginPath();d.ellipse(0,0,17+Math.sin(now/130)*3,9,0,0,Math.PI*2);d.stroke()
  d.translate(0,-16+Math.sin(now/130)*4)
  d.fillStyle=d.strokeStyle
  if(a.star){
   d.shadowColor='#ff9934';d.shadowBlur=26;d.fillRect(-4,-30,8,38);d.fillRect(-17,-15,34,8)
   d.fillStyle='#fffeea';d.fillRect(-2,-27,4,32);d.fillRect(-14,-13,28,4)
  }else{d.beginPath();d.moveTo(-8,-10);d.lineTo(8,-10);d.lineTo(0,0);d.fill()}
  d.restore()
 }
 return {cx,cy,dx:a.x-a.ox,dy:a.y-a.oy}
}

// O progresso pendente sobrevive à desconexão. A sequência é confirmada no cofre
// antes de retirar o lote da fila, inclusive se uma resposta se perder.
let nextSync=0
function syncTrail(v){
 const r=v.trail,first=v.traces?.[0],a=explorer()
 if(s.submission&&r&&r.total>=s.submission.id+s.submission.qty){
  s.waitingHunts=Math.max(0,(s.waitingHunts||0)-s.submission.qty)
  delete s.submission
 }
 if(!first){delete a.star;return}
 if(a.star?.id!==first.id){
  const place=(n,delta,limit)=>n+delta<0||n+delta>limit?n-delta:n+delta
  a.star={id:first.id,x:place(a.x,first.x,landW),y:place(a.y,first.y,landH)}
 }
}
async function checkTrail(){
 if(vaultBusy||document.querySelector('dialog[open]'))return
 const v=vaultState?.v,now=nowVault()
 if(!v){
  if(Date.now()>=nextSync){nextSync=Date.now()+30000;await refreshVault()}
  return
 }
 const first=v.traces?.[0]
 if(first){
  const a=explorer()
  if(!a.star)syncTrail(v)
  if(travelStop()||Math.hypot(a.star.x-a.ox,a.star.y-a.oy)>12||first.at+1800>now)return
  const ok=await refreshVault({op:'discover',id:first.id})
  if(ok)$('discovered').hidden=false
  else await refreshVault()
  return
 }
 if(!s.waitingHunts||Date.now()<nextSync)return
 const qty=Math.min(5000,s.waitingHunts,Math.floor((now-(v.trail?.at??now-28800000))/1000))
 if(qty<1)return
 nextSync=Date.now()+60000
 s.submission??={id:v.trail?.total||0,qty}
 save()
 const ok=await refreshVault({op:'explore',...s.submission})
 if(!ok)await refreshVault()
}
