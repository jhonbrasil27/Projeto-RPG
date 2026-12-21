function showHuntGoal(){
 $('campPanel').hidden=!s.camp
 if(s.camp){
  $('returnCamp').disabled=!!s.rest||s.g<cost()
  $('returnCamp').textContent='Forjar e voltar · '+num(cost())+' adena'
 }
 const locked=!onFront()||s.boss
 $('risk').hidden=!!locked
 $('sealTrack').classList.toggle('hard',false)
 if(locked){
  $('sealTarget').textContent=s.boss?'♛ '+bosses[region()]:s.rift?'Fenda aberta':gateClosed()?'Portal selado':'✓ Região conquistada'
  $('sealDesc').textContent=s.boss?'Vença em até '+s.boss+' golpes · use Fúria':s.rift?'Volte à caça para reunir troféus.':gateClosed()?'Renasça para abrir o próximo ciclo.':'Volte à fronteira para caçar troféus.'
  return
 }
 const h=huntToken(),hard=huntingHard()
 $('sealTarget').textContent=(hasKey()?'✓ ':'◇ ')+trophies[region()]+' · '+h.qty+'/'+tokenNeed()
 $('sealDesc').textContent=hasKey()?'Troféus reunidos · falta vencer o guardião':pct(dropChance(hard ? .14:.07))+' por abate · garantido em até '+(18-h.dry)+' abates'
 $('risk').disabled=!!(s.rest||incoming()||s.recover)
 $('risk').textContent=hard?'Voltar à caça normal':'Caça de risco · +7 p.p.'
 $('risk').title='Receba 40% mais dano e emboscadas mais fortes para aumentar a chance de troféus.'
 $('risk').setAttribute('aria-pressed',String(hard))
 $('sealTrack').classList.toggle('hard',hard)
 if(hard)$('sealDesc').textContent+=' · +40% de dano recebido'
}
function openLosses(){
 const box=$('lossRows')
 box.textContent=s.losses?.length?'':'Nenhuma morte registrada nesta versão.'
 for(const l of s.losses||[]){
  const row=document.createElement('div')
  row.textContent='Fase '+l.stage+' · '+(l.stage>N?mapName(l.stage-1):areas[l.zone]?.[0])+' · '+classes[l.hero]+' · '+l.cause+' · '+l.mob+' (−'+l.d+' PV)'
  box.append(row)
 }
 $('lossDialog').showModal()
}
for(const id of ['league','lossDialog'])$(id).onclose=()=>{s.t=Date.now();commit()}
const leagueURL='https://eclipse-idle-liga.nearbyflour8.chatgpt.site'
let ranked=true,ladder=null,trainingRun=null,leagueBusy=false,leagueError='',leagueHit=0
const playing=()=>ranked?ladder?.run:trainingRun
let drillClock=League.clock(Date.now())
function openLeague(){
 if(!$('league').open)$('league').showModal()
 if(!ladder&&location.origin!==leagueURL)ranked=false
 syncLeague()
}
function setLeagueMode(v){
 if(leagueBusy)return
 ranked=v
 if(!ranked&&drillClock.week!==League.clock(Date.now()).week){trainingRun=null;drillClock=League.clock(Date.now())}
 if(ranked&&!ladder)syncLeague()
 else leaguePanel()
}
async function syncLeague(op,choice){
 if(leagueBusy)return
 leagueError=''
 if(op&&!ranked){
  if(op==='start')trainingRun=League.start(choice,permaRanks())
  else if(League.act(trainingRun,drillClock.week,choice)&&choice<3)leagueHit=performance.now()
  leaguePanel()
  return
 }
 if(location.origin!==leagueURL){leaguePanel();return}
 leagueBusy=true
 leaguePanel()
 try{
  const options=op?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,choice,rev:ladder.rev,week:ladder.week})}:{}
  const res=await accountFetch('/liga',{...options,cache:'no-store',signal:AbortSignal.timeout(12000)})
  const data=await res.json()
  if(!res.ok&&!data.login)throw Error(data.error||'Não foi possível entrar na liga.')
  ladder=data
  if(op==='act'&&choice<3)leagueHit=performance.now()
 }catch(e){leagueError=e.message+' · Atualize a liga para conferir a partida.'}
 finally{leagueBusy=false;leaguePanel()}
}
function leaguePanel(){
 const r=playing(),online=ladder&&!ladder.login
 const day=ranked&&ladder?ladder:drillClock
 $('leagueDates').textContent='Até '+new Date(day.end).toLocaleDateString('pt-BR',{day:'2-digit',month:'short',timeZone:'UTC'})+' · 00h UTC'
 $('rankMode').className=ranked?'on':''
 $('drillMode').className=ranked?'':'on'
 $('syncLeague').hidden=location.origin!==leagueURL
 $('leagueStatus').textContent=leagueBusy?'Sincronizando com a liga…':leagueError||(!ranked?'Treino local · entradas ilimitadas, sem classificação ou prêmios.':online?'Ranqueada · '+ladder.left+'/3 entradas disponíveis hoje · sua melhor partida vale.':'')
 if(location.origin!==leagueURL)$('leagueStatus').innerHTML+=' <a target="_blank" rel="noopener" href="'+leagueURL+'">Abrir liga online ↗</a>'
 if(ladder?.login&&ranked)$('leagueStatus').innerHTML='<a href="/signin-with-chatgpt?return_to=/" target="_top">Entrar com ChatGPT para disputar a liga</a>'
 $('leagueMe').textContent=online?((ladder.nick||'Novo desafiante')+' · '+(ladder.rank?'#'+ladder.rank+' · '+num(ladder.best)+' pts':'Sem pontuação')+(ladder.crown?' · ♛ '+ladder.crown:'')+(ladder.prism?' · ✧ Aura prismática':'')):'Placar online'
 $('standing').replaceChildren()
 for(const [i,e] of (ladder?.top||[]).entries()){
  const row=document.createElement('div')
  row.className='standingRow'+(e.nick===ladder.nick?' mine':'')
  row.innerHTML=`<b>${i+1}</b>${face(e.hero)}<span></span><b>${num(e.best)}</b>`
  row.querySelector('span').textContent=e.nick
  $('standing').append(row)
 }
 if(!ladder?.top?.length)$('standing').textContent=online?'Nenhum resultado nesta semana. Vença um encontro e finalize a partida para abrir o placar.':'Entre na versão online para ver as 20 melhores pontuações.'
 const h=r?.hero??s.hero,preview=r||League.start(h,permaRanks()),cap=League.cap(preview)
 $('leagueHud').innerHTML=`<div class=row><b>${classes[h]} · ♥ ${r?.hp??cap}/${cap}</b><strong>${num(r?.score||0)} pts</strong></div>${bar(r?.hp??cap,cap,'#64dbaf')}<div class=mini>✦ Permanentes · ${(preview.gear||[]).reduce((a,b)=>a+b,0)}/20 de poder · ${r&&!r.done?'conjunto fixo da partida':'ajuste antes de entrar'}</div>`
 $('leagueHistory').textContent=''
 if(r?.record.length){
  const last=r.record.at(-1)
  $('leagueHistory').textContent='Último golpe · '+League.arts[last.move]+'   −'+last.loss+' PV   +'+last.points+' pts   ·   Sequência ×'+r.chain
 }
 const area=$('duelActions')
 if(!r||r.done){
  $('foeTitle').textContent=r?(r.hp?'Vitória · 12/12':'Derrota · encontro '+r.stage):'12 encontros   ◆   3 chefes   ◆   2 poções'
  const lock=ranked&&(!online||!ladder.left)
  const title=r?(r.hp?'Conquistou a arena!':'Caiu no encontro '+r.stage)+' · '+num(r.score)+' pontos':'Escolha sua classe'
  area.innerHTML=`<h3>${title}</h3><p>${lock?(online?'Suas entradas voltam às 00h UTC. Treine enquanto espera.':'Entre para competir ou escolha o treino livre.'):(ranked?'Uma entrada será usada ao escolher a classe.':'Escolha uma classe para treinar.')} Cada herói tem uma técnica favorita.</p>
   <div class=moves>${classes.map((n,i)=>`<button ${lock?'disabled':''} onclick="syncLeague('start',${i})">${face(i)}<strong>${n}</strong><span>♥ ${League.cap(League.start(i,permaRanks()))} · ${League.arts[League.favorite[i]]}</span></button>`).join('')}</div>`
 }else{
  const e=League.foe(r,day.week)
  const who=e.boss?['Náuria','Varkor','Orryx'][e.idx]:nameOf(e.idx)
  $('foeTitle').textContent=r.stage+'/12 · '+who+' · '+League.threats[e.type]
  area.innerHTML=`<div class=row><div><b>${League.threats[e.type]}</b> · ${['Bloqueie a carga.','Rompa o cerco.','Interrompa o feitiço.'][e.type]}</div>
   <button id=potion ${!r.flasks||r.hp>=cap?'disabled':''} onclick="syncLeague('act',3)">Poção ×${r.flasks} · +${League.heal(r)} PV</button></div>
   <div class=moves>${League.arts.map((n,i)=>{
    const o=League.odds(r,day.week,i),dead=o.loss>=r.hp
    return `<button data-move="${i}" class="${dead?'fatal':o.correct?'counter':''}" onclick="syncLeague('act',${i})">${skillIcon([2,0,5][i])}<strong>${o.marked?'★ ':''}${n}</strong><span>−${o.loss} PV</span><b>${dead?'Mortal':'+'+o.points+' pts'}</b></button>`
   }).join('')}</div><div class=mini>Verde mantém a sequência. ★ +48 pontos · Repetição −10 PV. Valores já incluídos.</div>`
 }
 if(leagueBusy||leagueError&&ranked)area.querySelectorAll('button').forEach(b=>b.disabled=true)
 for(const n of ['syncLeague','rankMode','drillMode'])$(n).disabled=leagueBusy
}
function drawLeague(){
 const r=playing(),h=r?.hero??s.hero,now=performance.now()
 const e=r?League.foe(r,ranked?ladder.week:drillClock.week):{boss:true,idx:2}
 const d=$('duel').getContext('2d'),bg=lands[r?Math.floor((r.stage-1)/4):2]
 const fr=Math.floor(now/135)%8,im=big[e.idx],z=e.boss?192:64
 const t=(now-leagueHit)/710,hit=leagueHit&&t>=0&&t<1
 d.imageSmoothingEnabled=false
 d.clearRect(0,0,600,224)
 if(bg.naturalWidth)d.drawImage(bg,0,0,600,224)
 d.fillStyle='#0a102744';d.fillRect(0,0,600,224)
 if(ladder?.prism){
  d.beginPath();d.ellipse(130,178,71,18,0,0,2*Math.PI);d.strokeStyle='hsl('+now/17%360+' 100% 75%)';d.lineWidth=4;d.stroke()
 }
 if(heroes[h].naturalWidth)d.drawImage(heroes[h],fr*80,(r&&!r.hp?12:hit?(caster(h)?10:9):0)*80,80,80,52,44,156,156)
 if(!e.boss)paintFoe(d,e.idx,451,191,132,true,fr)
 else if(im.naturalWidth)d.drawImage(im,fr%(e.boss?6:8)*z,0,z,z,e.boss?353:371,e.boss?8:42,e.boss?198:154,e.boss?198:154)
 if(hit)attackFX(d,h,130,123,446,119,t,true)
}
