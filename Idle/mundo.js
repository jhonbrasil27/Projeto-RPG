// Uma janela por vez. A barra e as ações urgentes continuam acessíveis sobre o mapa.
const paneNames={fauna:'Bestiário',flask:'Poções automáticas',hero:'Personagem e forja',route:'Rotas de caça',hunt:'Caça e estratégia',book:'Inventário',more:'Menu do jogo'}
const bookNames=['Equipamentos','Mochila','Aliados','Legado','Expedições','Talentos','Acervo']
const bookButtons=['kitOpen','bagOpen','allyOpen','','','talentOpen','archiveOpen']
// Na web, só baixar o atlas quando a região entrar em cena ou a miniatura aparecer.
const landscapes=landArt.map((src,i)=>{
 if(!src.startsWith('/midia/'))return sheet('land'+i,src)
 document.documentElement.style.setProperty('--land'+i,'url('+src+')')
 return new Image()
})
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
 const art=[skillIcon(1),flaskIcon(0),token(6),token(0),skillIcon(11),icon(0,0),icon(10),skillIcon(10),face(10),icon(4),token(7),token(15),token(3),token(5),token(11),skillIcon(3)]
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
 $('radar').onclick=e=>walkTo(landW*e.offsetX/e.target.clientWidth,landH*e.offsetY/e.target.clientHeight,245)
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
function walkTo(x,y,radius=75){
 if(travelStop())return notice(travelStop()+' · marcha suspensa')
 const box=supplyCache()
 if(box&&Math.hypot(x-box.x,y-box.y)<radius)destination(box.x,box.y)
 else destination(x,y)
 worldHud();save()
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
  $('hName').textContent=avatar.name
  $('heroOpen').title=avatar.name+' · '+classes[s.hero]
 }
 $('hLevel').textContent='Nv. '+s.lv
 $('hXP').style.setProperty('--value',(s.x/need()*100)+'%')
 $('hXP').title=s.x+' / '+need()+' XP'
 $('advanceLabel').textContent=$('progress').textContent+(field().ambush&&!s.boss?'  ·  Emboscada':'')
 $('phaseBar').style.setProperty('--value',Math.min(100,s.boss?s.boss/15*100:s.k[s.a]/req()*100)+'%')
 $('challenge').hidden=$('boss').disabled||!!s.rift||!!s.camp||!!s.boss||gateClosed()
 $('challenge').textContent='⚔ Guardião'
 $('radar').title=supplyCache()?'Toque no losango dourado para buscar poções de vida e mana.':'Baú recolhido · toque para definir um destino'
 if(s.claimedBox===s.turn&&s.lastBoxNotice!==s.turn){
  s.lastBoxNotice=s.turn;notice('Baú encontrado · poções de vida e mana na mochila')
 }
 $('follow').textContent=travelStop()||(explorer().pin?'× Cancelar destino':'◆ Patrulha livre')
 $('bagOpen').dataset.badge=s.bag.length===48?'!':''
 $('huntOpen').dataset.badge=!$('claim').disabled||!$('enterRift').disabled?'!':''
 for(const b of $('fullMenu').querySelectorAll('[data-original]'))b.disabled=$(b.dataset.original).disabled
}
// O radar e a câmera usam a mesma transformação. A margem desenhada fora do espaço
// percorrível garante cobertura em paisagem e em retrato, inclusive nos cantos.
const scenes=[0,5,8,1,9,10,11,12,13,4,6,7,2,14,15,16,17,18,19,20,21,22,23,24]
function terrain(zone){
 const i=scenes[zone],im=landscapes[Math.ceil(i/4)],k=(i-1)%4
 if(!im.src)im.src=landArt[Math.ceil(i/4)]
 const w=im.naturalWidth/(i?2:1),h=im.naturalHeight/(i?2:1)
 return [im,(i?k%2*w:0)+4,(i?(k>>1)*h:0)+4,w-8,h-8]
}
function paintWorld(d,mix,X,Y,now){
 const a=explorer(),x=mix(a.ox,a.x),y=mix(a.oy,a.y)
 const W=d.canvas.width,H=d.canvas.height,z=cameraScale(),land=terrain(mapKind())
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
  if(a.pin||a.star)paintPath(m,a,x,y,true,now)
  const supply=supplyCache()
  if(supply){
   const u=supply.x/12,v=supply.y/12
   m.save();m.translate(u,v);m.rotate(Math.PI/4)
   m.fillStyle='#23152d';m.fillRect(-10,-10,20,20)
   m.fillStyle='#ffcb55';m.fillRect(-8,-8,16,16)
   m.fillStyle='#fff7d2';m.fillRect(-4,-4,8,8)
   m.restore()
  }
  if(a.pin)dot(...a.pin,5,'#ffac58')
  dot(x,y,6,'#6dfff5')
 }
 d.scale(z,z)
 d.save();d.translate(cx-x,cy-y);paintScenery(d,x,y,now)
 if(a.pin||a.star)paintPath(d,a,x,y,false,now)
 d.restore()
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
 return {cx,cy,x,y,dx:a.x-a.ox,dy:a.y-a.oy}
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
  const [x,y]=terrainGrid().snap(place(a.x,first.x,landW),place(a.y,first.y,landH))
  a.star={id:first.id,x,y}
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

// O combate usa um raio em torno do jogador. Aproxima os inimigos pelo lado
// visível da barreira sem mudar a distância de ataque na simulação tática.
function alignPack(foes,X,Y,{x,y}){
 const g=terrainGrid()
 for(const m of foes){
  let u=m.x-X,v=m.y-Y
  const r=Math.hypot(u,v)||1
  const min=s.boss?118:83,l=Math.max(min,r)
  u*=l/r;v*=l/r
  if(!g.clear(x,y,x+u,y+v)){
   const a=Math.atan2(v,u)
   let best=-Infinity
   for(let j=0;j<16;j++){
    const angle=a+Math.ceil(j/2)*(j%2?1:-1)*Math.PI/8
    const dx=Math.cos(angle),dy=Math.sin(angle)
    let d=l
    while(d>=min&&!g.clear(x,y,x+d*dx,y+d*dy))d-=Math.min(44,d-min||44)
    if(d<min)continue
    const score=d/l-j*.075
    if(score>best){u=dx*d;v=dy*d;best=score}
    if(best>=1-(j+1)*.075)break
   }
   if(best===-Infinity)[u,v]=[0,0]
  }
  m.x=X+u;m.y=Y+v
 }
}
function paintPath(d,a,x,y,mini,t){
 d.save()
 if(mini)d.scale(300/landW,192/landH)
 const line=routeOf(a)
 d.beginPath();d.moveTo(x,y)
 for(const [u,v] of line)d.lineTo(u,v)
 d.strokeStyle='#0b213b99';d.lineWidth=mini?36:7;d.stroke()
 d.strokeStyle=a.star?'#ffd57d':'#acfff9';d.lineWidth=mini?18:3
 d.setLineDash(mini?[40,32]:[10,14]);d.lineDashOffset=-t/32;d.stroke();d.restore()
}
const coastMotion=window.matchMedia('(prefers-reduced-motion: reduce)')
const beacon=worldXY(0,122,83)
const ripples=[[83,100],[74,95],[87,85],[38,94],[50,136],[70,143],[66,151],[39,158],[58,80],[290,207],[304,220],[319,230],[363,200],[338,237]].map(([u,v])=>worldXY(0,u,v))
function paintCoast(d,t){
 const [bx,by]=beacon,angle=t/2300
 d.save()
 d.translate(bx,by)
 d.rotate(.36*Math.sin(angle))
 const ray=d.createLinearGradient(0,0,-1150,0)
 ray.addColorStop(0,'#fff5ad70');ray.addColorStop(1,'#ffe09800')
 d.fillStyle=ray;d.beginPath();d.moveTo(0,-13);d.lineTo(-1150,-160);d.lineTo(-1150,160);d.lineTo(0,13);d.fill()
 const halo=d.createRadialGradient(0,0,0,0,0,155+22*Math.cos(angle*3))
 halo.addColorStop(0,'#fff5b3cc');halo.addColorStop(1,'#ffa34c00')
 d.fillStyle=halo;d.fillRect(-180,-180,360,360)
 d.restore()
 d.save();d.fillStyle='#ceffff'
 ripples.forEach(([x,y],i)=>{
  const phase=t/630+i*4.7
  d.globalAlpha=.36+.32*Math.sin(phase)
  const u=x+18*Math.cos(phase),v=y+6*Math.sin(phase)
  d.fillRect(u,v,32,4);d.fillRect(u+24,v-5,18,5);d.fillRect(u-18,v+14,16,4)
 })
 d.restore()
}
function paintScenery(d,x,y,t){
 if(mapKind()===0&&!coastMotion.matches)paintCoast(d,t)
 const box=supplyCache()
 if(box){
  d.save();d.translate(box.x,box.y)
  d.fillStyle='#0b142977';d.beginPath();d.ellipse(0,0,44,14,0,0,Math.PI*2);d.fill()
  d.fillStyle='#21162a';d.fillRect(-35,-42,70,42);d.fillRect(-30,-49,60,8)
  d.fillStyle='#954629';d.fillRect(-30,-39,60,34)
  d.fillStyle='#c86b31';d.fillRect(-26,-44,52,15)
  d.fillStyle='#422036';d.fillRect(-26,-24,52,5)
  for(const i of [-26,20]){d.fillStyle='#ffc855';d.fillRect(i,-42,6,35);d.fillStyle='#ffe89a';d.fillRect(i,-42,6,5)}
  d.fillStyle='#ffbf4d';d.fillRect(-30,-28,60,4);d.fillRect(-7,-28,14,14)
  d.fillStyle='#412438';d.fillRect(-2,-24,4,6)
  d.translate(0,-74+Math.sin(t/260)*5);d.rotate(Math.PI/4)
  d.shadowColor='#e69317';d.shadowBlur=10;d.fillStyle='#391f37';d.fillRect(-12,-12,24,24)
  d.fillStyle='#ffd35b';d.fillRect(-10,-10,20,20);d.fillStyle='#fff7da';d.fillRect(-5,-5,10,10)
  d.restore()
 }
 const z=mapKind()
 for(const place of towers[z]||[]){
  const [u,v]=worldXY(z,...place)
  d.save();d.translate(u,v)
  d.fillStyle='#080a2070';d.beginPath();d.ellipse(0,2,62,23,0,0,7);d.fill()
  for(const [off,w,h] of [[0,98,14],[13,84,13],[25,55,68],[90,72,11],[100,84,12]]){
   d.fillStyle='#161427';d.fillRect(-w/2-2,-off-h-2,w+4,h+4)
   d.fillStyle='#565479';d.fillRect(-w/2,-off-h,w,h)
   d.fillStyle='#8482a0';d.fillRect(-w/2,-off-h,w*.2,h)
   d.fillStyle='#292746';d.fillRect(w*.22,-off-h,w*.28,h)
   d.fillStyle='#e4b875';d.fillRect(-w/2,-off-h,w,4)
  }
  d.fillStyle='#ffe6a6';d.fillRect(-3,-82,6,42)
  d.shadowBlur=16;d.shadowColor='#54d5fb'
  d.translate(0,-137+5*Math.sin(t/430+u));d.rotate(Math.PI/4)
  d.fillStyle='#43d5f2';d.fillRect(-13,-13,26,26);d.fillStyle='#e5ffff';d.fillRect(-10,-10,12,12)
  d.restore()
 }
 d.fillStyle=[10,7].includes(z)?'#f7fdffaf':[3,6,14].includes(z)?'#ffb356db':'#fff8acb5'
 for(let j=0;j<135;j++){
  const u=(j*2339+z*311)%3600,v=(j*3317+z*997)%2300
  if(Math.abs(u-x)>1460||Math.abs(v-y)>1040)continue
  d.globalAlpha=.43+.38*Math.sin(t/530+j*14)
  d.fillRect(u+32*Math.cos(t/1450+j),v+21*Math.sin(t/1150+j*2),5,5)
 }
 d.globalAlpha=1
}
