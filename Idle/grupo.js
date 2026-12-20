// As duas reservas são confirmadas juntas. Fechar cancela a prévia.
let drafts=[],pool=0
const labelsStatus=['Força','Vitalidade','Destreza','Defesa','Inteligência','Agilidade']
const signs=['⚔','♥','◎','⛨','✦','➤']
const statIcon=i=>`<i class="glyph g${i}" aria-hidden=true>${signs[i]}</i>`
const remaining=p=>(p?legacyBudget():statusBudget())-spent(attributes(p))
function statSummary(){
 const available=remaining(0)+remaining(1)
 $('statOpen').textContent='Atributos'+(available?' +'+available:'')
 $('statOpen').classList.toggle('hasPoints',available>0)
 $('quickStats').innerHTML=labelsStatus.map((name,i)=>`<span>${statIcon(i)}${name}<b>${stat(i)}</b></span>`).join('')
 $('distribute').textContent=available?'Distribuir pontos · '+available:s.beginner?.[s.hero]?'Iniciante · automático':'Redistribuir pontos'
 $('distribute').disabled=$('statOpen').disabled
 $('distribute').onclick=()=>$('statOpen').click()
}
function statusView(){
 const draft=drafts[pool],budget=pool?legacyBudget():statusBudget(),left=budget-spent(draft)
 $('beginDesc').textContent=['Paladino • prioriza defesa, força e vida','Arqueira • prioriza crítico e agilidade','Feiticeira • prioriza inteligência'][s.hero]
 $('statTitle').textContent=classes[s.hero]+' · Nv. '+s.lv
 $('budget').textContent=left+' / '+budget+' livres'
 for(const [i,id] of ['normalPool','permaPool'].entries()){
  $(id).classList.toggle('on',i===pool)
  $(id).textContent=(i?'Permanentes':'De nível')+' · '+((i?legacyBudget():statusBudget())-spent(drafts[i]))
 }
 $('statNote').textContent=pool?'Estes pontos passam para os próximos ciclos. Renasça para ganhar mais 6 a 10 por classe.':'Comece com 5 pontos e ganhe 3 por nível. Estes pontos reiniciam ao renascer.'
 const orig=attributes(),perm=attributes(true)
 const values=()=>[atk(),maxLife(),critical(),100*reduction(),100*focusBonus(),100*agility()]
 const before=values()
 const round=x=>num(Math.round(x*100)/100)
 let after,desc
 try{
  s.attributes[s.hero]=drafts[0];s.heritage[s.hero]=drafts[1]
  after=values()
  desc=['+'+round(100*powerBonus())+'% de ataque','+'+4*stat(1)+' PV base','+'+round(.3*stat(2))+' p.p. de crítico · teto 75%','−'+round(after[3])+'% de dano recebido','+'+round(after[4])+'% de domínio'+(s.hero===2?' · +'+round(after[4]/2)+'% de ataque':''),'+'+round(after[5])+'% de esquiva e movimento']
 }finally{s.attributes[s.hero]=orig;s.heritage[s.hero]=perm}
 labelsStatus.forEach((name,i)=>{
  $('number'+i).textContent=draft[i];$('desc'+i).textContent=desc[i]
  $('minus'+i).disabled=!draft[i];$('plus'+i).disabled=!left
 })
 $('suggest').disabled=!left
 $('previewStats').innerHTML=['Ataque','PV','Crítico','Redução','Domínio','Esquiva'].map((label,i)=>{
  const val=x=>round(x)+(i>1?'%':'')
  return `<div>${label}<br>${val(before[i])} → <b>${val(after[i])}</b></div>`
 }).join('')
}
$('statOpen').onclick=()=>{
 if(s.boss||s.rest||s.rift)return
 $('beginner').checked=!!s.beginner?.[s.hero]
 drafts=[attributes().slice(),attributes(true).slice()];pool=remaining(1)>0?1:0
 $('rows').innerHTML=labelsStatus.map((name,i)=>`<div class=row><div><b>${statIcon(i)}${name}</b><div class=mini id=desc${i}></div></div><div class=row><button id=minus${i} aria-label="Diminuir ${name}">−</button><strong id=number${i}></strong><button id=plus${i} aria-label="Aumentar ${name}">+</button></div></div>`).join('')
 labelsStatus.forEach((name,i)=>{
  $('minus'+i).onclick=()=>{$('beginner').checked=false;const d=drafts[pool];d[i]=Math.max(0,d[i]-Number($('amount').value));statusView()}
  $('plus'+i).onclick=()=>{$('beginner').checked=false;const d=drafts[pool];d[i]+=Math.min((pool?legacyBudget():statusBudget())-spent(d),Number($('amount').value));statusView()}
 })
 statusView();$('statsDialog').showModal();$('statsDialog').scrollTop=0
}
$('normalPool').onclick=()=>{pool=0;statusView()}
$('permaPool').onclick=()=>{pool=1;statusView()}
$('clearStats').onclick=()=>{$('beginner').checked=false;drafts[pool].fill(0);statusView()}
$('suggest').onclick=()=>{drafts[pool]=suggested(drafts[pool],pool?legacyBudget():statusBudget());statusView()}
$('beginner').onchange=()=>{
 if($('beginner').checked)drafts=[suggested(drafts[0],statusBudget()),suggested(drafts[1],legacyBudget())]
 statusView()
}
$('setStats').onclick=()=>{
 if(!applyStatus(...drafts))return
 s.beginner??=[];s.beginner[s.hero]=$('beginner').checked
 $('statsDialog').close()
}
$('statsDialog').onclose=()=>{s.t=Date.now();commit()}

// Encontro na arena. O relógio e a vida são independentes da caça.
const lands=arenaImages.map(image),specials=attacks.map(image)
const raidCtx=$('raidCanvas').getContext('2d')
let raid=null,raidTime=0,raidAnimation=0,travelStart=0
const formation=[[-5,0],[-99,-58],[99,-58],[-113,72],[113,72]]
const partyNames=['Você','Borin','Lyra','Gorun','Kael']
function raidUI(){
 const r=raid,live=r.live&&!r.done
 $('raidTitle').textContent=raidNames[r.i]+' · '+raidSkills[r.i]
 $('raidPick').innerHTML=raidNames.map((name,i)=>`<button ${live?'disabled':''} class="${r.i===i?'on':''}" onclick="setArena(${i})">${name} · ${['Recruta','Elite','Lenda'][i]}</button>`).join('')
 const turns=5-r.round%5
 $('raidInfo').textContent=r.done?(r.won?'Vitória em '+r.round+' turnos! '+(r.prize?'+'+r.prize+' de pó.':'Prêmio já coletado neste ciclo.'):'Derrota • tente novamente sem perder itens.')+' Desvios • '+r.dodged:
 live?'Turno '+r.round+'/40 · '+(turns<=3?'Vá para '+routes[r.safe]+' • impacto em '+turns+'!':'Ataque automático • aguarde o sinal.') :
 'Você e 4 bots · 40 turnos. Mova o grupo para a faixa verde antes do impacto. '+(s.raidWins?.[r.i]?'Prêmio já coletado.':'Primeira vitória no ciclo • +'+(2+r.i*2)+' de pó.')
 $('begin').textContent=r.done?'Jogar de novo':live?'Recuar':'Iniciar combate'
 for(const b of document.querySelectorAll('[data-lane]')){
  b.disabled=!live;b.classList.toggle('on',+b.dataset.lane===r.lane)
 }
}
function setArena(i){
 if(raid?.live&&!raid.done)return
 raid=raidStart(i);raidUI()
}
$('groupOpen').onclick=()=>{
 if(s.boss||s.rest||s.rift)return
 raid=null;setArena(0)
 $('raids').showModal();raidAnimation=requestAnimationFrame(paintRaid)
}
$('leave').onclick=()=>$('raids').close()
$('raids').onclose=()=>{cancelAnimationFrame(raidAnimation);raid=null;s.t=Date.now();commit()}
$('begin').onclick=()=>{
 const retreat=raid.live&&!raid.done
 raid=raidStart(raid.i);raid.live=!retreat
 raidTime=performance.now();raidUI()
}
function moveParty(n){
 if(!raid?.live||raid.done||raid.lane===n)return
 raid.prev=raid.lane;raid.lane=n;travelStart=performance.now();raidUI()
}
$('raids').addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();moveParty(Math.max(0,Math.min(2,raid.lane+(e.key==='ArrowLeft'?-1:1))))
 }
})
for(const b of document.querySelectorAll('[data-lane]'))b.onclick=()=>moveParty(+b.dataset.lane)
$('raidCanvas').onclick=e=>{
 const box=e.currentTarget.getBoundingClientRect()
 const x=(e.clientX-box.left)*1280/box.width
 moveParty(Math.max(0,Math.min(2,Math.round((x-270)/370))))
}
function paintRaid(now){
 const r=raid
 if(!r||!$('raids').open)return
 const d=raidCtx
 if(r.live&&!r.done&&now-raidTime>=900){
  raidTime=now;raidStep(r);raidUI()
  if(r.done)save()
 }
 const playing=r.live&&!r.done,stage=r.round%5,t=playing?(now-raidTime)/900:0
 const danger=playing&&stage>=2,charge=playing&&(stage===4||stage===0&&r.round>0)
 const sprite=(im,x,y,z,w,k,line)=>{
  if(!im.naturalWidth)return
  d.fillStyle='#04101ca6';d.beginPath();d.ellipse(x,y,w*.23,w*.055,0,0,7);d.fill()
  d.drawImage(im,k*z,line*z,z,z,x-w/2,y-w*.79,w,w)
 }
 function label(str,x,y,col='#fff',size=22){
  d.font='bold '+size+'px dm';d.textAlign='center';d.lineWidth=5;d.strokeStyle='#080e19';d.strokeText(str,x,y);d.fillStyle=col;d.fillText(str,x,y)
 }
 function meter(x,y,w,fraction,color){
  d.fillStyle='#101625';d.fillRect(x-w/2-2,y-2,w+4,14);d.fillStyle=color;d.fillRect(x-w/2,y,w*fraction,10)
 }
 d.imageSmoothingEnabled=false
 if(lands[r.i].naturalWidth)d.drawImage(lands[r.i],0,0,1280,720)
 for(let i=0;i<3;i++){
  const x=90+i*370
  const safe=i===r.safe
  d.fillStyle=danger?safe?'#20eba039':'#ff423d52':'#667c9824'
  d.strokeStyle=danger?safe?'#75ffc1':'#ff6f66':r.lane===i?'#ffc872':'#abb9de66'
  d.lineWidth=3;d.fillRect(x,341,360,289);d.strokeRect(x,341,360,289)
  label(danger?(safe?'✓ SEGURO':'! PERIGO'):routes[i],x+180,666,danger&&safe?'#a3ffcc':'#ffdc91',26)
 }
 const f=charge?Math.min(23,Math.floor((stage===4?t:1+t)*12)):Math.floor(now/95)%24
 sprite(charge?specials[r.i]:big[r.i],640,315,192,350,f%6,Math.floor(f/6))
 label(raidNames[r.i]+'  '+num(r.hp)+' / '+num(r.max)+' PV',640,39,'#ffe6c1',24)
 meter(640,53,538,r.hp/r.max,'#ff6776')
 const x=270+370*(r.prev+(r.lane-r.prev)*Math.min(1,(now-travelStart)/260))
 for(const [i,[dx,dy]] of formation.entries()){
  const a=x+dx,b=484+dy,living=r.members[i]>0
  const frame=Math.floor(now/105)%8
  sprite(heroes[[s.hero,3,4,5,(s.hero+1)%3][i]],a,b,80,115,living?frame:7,living?(playing?i===3?10:9:4):12)
  meter(a,b+3,83,r.members[i]/r.cap,i?'#6fffc7':'#ffca60')
  label(partyNames[i],a,b+38,i?'#f1ffff':'#ffd071',21)
  if(playing&&living){
   if(!i)attackFX(d,s.hero,a,b-36,640,208,t,r.round%4===0)
   else{
    const u=unitTime((t-i*.045)/.51),tx=a+(640-a)*u,ty=b-44+(249-b)*u-52*Math.sin(Math.PI*u)
    const hue=['','#ffbc56','#78ffee','#b4ff66','#e6acff'][i]
    if(u>0&&u<1){
     lineFX(d,[tx-(640-a)*.07,ty-(249-b)*.07,tx,ty],hue,4)
     glow(d,tx,ty,21,hue);starFX(d,tx,ty,14,hue,t*7)
    }else if(u===1)starFX(d,640+dx*.45,206+dy*.6,12,hue,t*6)
   }
  }
 }
 if(playing&&r.hit)label('−'+num(r.hit),640,204-50*t,'#ffdb91',32)
 if(playing&&stage===0&&r.round)label(r.missed?'Impacto!':'Desvio!',x,390,'#fff',28)
 if(r.done){d.fillStyle='#0b1429c9';d.fillRect(0,280,1280,130);label(r.won?'Vitória do grupo':'Fim do combate',640,360,'#ffe099',45)}
 raidAnimation=requestAnimationFrame(paintRaid)
}
