// Distribuição de status. Só o botão Aplicar altera o personagem.
let draft=[]
const labelsStatus=['Força','Vitalidade','Destreza','Defesa','Foco']
function statusView(){
 const left=statusBudget()-spent(draft)
 $('statTitle').textContent=classes[s.hero]+' · Nv. '+s.lv
 $('budget').textContent=left+' / '+statusBudget()+' pontos livres'
 const orig=s.attributes[s.hero]
 const values=()=>{
  return [atk(),maxLife(),critical(),100*reduction(),100*focusBonus()]
 }
 const before=values()
 s.attributes[s.hero]=draft
 const after=values(),desc=['+'+num(Math.round(1000*powerBonus())/10)+'% de ataque','+'+4*draft[1]+' PV máximos','+'+num(draft[2]*.3)+' p.p. de crítico • limite 75%','−'+num(Math.round(after[3]*10)/10)+'% de dano recebido','+'+num(Math.round(after[4]*10)/10)+'% de dano de domínio']
 s.attributes[s.hero]=orig
 labelsStatus.forEach((name,i)=>{
  $('number'+i).textContent=draft[i];$('desc'+i).textContent=desc[i]
  $('minus'+i).disabled=!draft[i];$('plus'+i).disabled=!left
 })
 $('previewStats').innerHTML=['ATQ','PV','Crítico','Redução','Domínio'].map((label,i)=>{
  const val=x=>num(Math.round(x*100)/100)+(i>1?'%':'')
  return `<div>${label}<br>${val(before[i])} → <b>${val(after[i])}</b></div>`
 }).join('')
}
$('statOpen').onclick=()=>{
 if(s.boss||s.rest||s.rift)return
 draft=attributes().slice()
 $('rows').innerHTML=labelsStatus.map((name,i)=>`<div class=row><div><b>${name}</b><div class=mini id=desc${i}></div></div><div class=row><button id=minus${i} aria-label="Diminuir ${name}">−</button><strong id=number${i}></strong><button id=plus${i} aria-label="Aumentar ${name}">+</button></div></div>`).join('')
 labelsStatus.forEach((name,i)=>{
  $('minus'+i).onclick=()=>{draft[i]=Math.max(0,draft[i]-Number($('amount').value));statusView()}
  $('plus'+i).onclick=()=>{draft[i]+=Math.min(statusBudget()-spent(draft),Number($('amount').value));statusView()}
 })
 statusView();$('statsDialog').showModal()
}
$('clearStats').onclick=()=>{draft.fill(0);statusView()}
$('setStats').onclick=()=>{if(applyStatus(draft))$('statsDialog').close()}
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
  if(playing&&living&&t<.72){
   const u=t/.72
   d.fillStyle=['#ffdd7b','#fdf9d8','#4de1f8','#bc91ff','#8bffad'][i]
   d.beginPath();d.arc(a+(640-a)*u,b-45+(255-b)*u-45*Math.sin(Math.PI*u),7,0,7);d.fill()
  }
 }
 if(playing&&r.hit)label('−'+num(r.hit),640,204-50*t,'#ffdb91',32)
 if(playing&&stage===0&&r.round)label(r.missed?'Impacto!':'Desvio!',x,390,'#fff',28)
 if(r.done){d.fillStyle='#0b1429c9';d.fillRect(0,280,1280,130);label(r.won?'Vitória do grupo':'Fim do combate',640,360,'#ffe099',45)}
 raidAnimation=requestAnimationFrame(paintRaid)
}
