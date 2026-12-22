const deferredImages=[]
const $=k=>document.getElementById(k), num=n=>n.toLocaleString('pt-BR'),image=url=>{let a=new Image();if(url.startsWith("/midia/")&&url!==gateArt)deferredImages.push(()=>{a.src=url});else a.src=url;return a};
function sheet(name,data){
 const url=data.startsWith("/")?data:URL.createObjectURL(new Blob([Uint8Array.from(atob(data.split(',')[1]),v=>v.charCodeAt(0))],{type:data.slice(5,data.indexOf(';'))}))
 document.documentElement.style.setProperty('--'+name,'url('+url+')')
 return image(url)
}
const grounds=[sheet('atlas',atlas),sheet('front',front)]
const atlasPeople=sheet('portraits',portraits),atlasOrders=sheet('orders',orders)
sheet('gear',gearArt);sheet('skills',skillArt);sheet('relics',relicArt)
const heroes=chars.map(image),big=giants.map(image);
const bar=(n,m,color='#f7bf66')=>'<div class="bar"><div style="width:'+Math.min(100,100*n/m)+'%;background:'+color+'"></div></div>';
const tones=['#bad1ee','#69c4ff','#de93ff','#ffc560'],symbols=['⚔','👕','💍','📿','🛡','🏹','📖','🪖','👢','🧤','🧥','🎗'];
let tab=0,signature='',audio=false;
let noticeTimer
function notice(str){clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,6500);$('notice').hidden=false;$('notice').textContent=str+'   ×';$('notice').onclick=()=>$('notice').hidden=true}
function save(){
 if(!avatar||!ownsGame)return
 try{
  const raw=JSON.stringify(s)
  if(raw!==lastSaved){
   if(localStorage.getItem(keys)!==lastSaved){loseGame();return}
   if(lastSaved&&Date.now()-backupAt>30000){
    localStorage.setItem(keys+'-backup',lastSaved);backupAt=Date.now()
   }
   localStorage.setItem(keys,raw);lastSaved=raw
  }
 }catch{notice('O navegador não permitiu salvar.')}}
function commit(){save();render()}
function party(i){if(s.book[i]<3||s.holds?.['ally'+i])return;if(s.party.includes(i))s.party=s.party.filter(n=>n!==i);else if(s.party.length<2)s.party.push(i);else notice('Remova um aliado para abrir uma vaga.');capVitals();commit()}
const traits=['Onda • perde 12% dos PV máximos a cada 5 golpes, antes do modificador de ciclo.','Couraça • recebe 40% menos dano nos 5 primeiros golpes.','Regeneração • recupera 16% dos PV no nono golpe.','Frenesi • dano dobrado nos 6 últimos golpes.']
function icon(j,h=s.hero){
 const i=[affinity[h],affinity[h]+3,6,7,8,9,10,11,12,13,14,15][j]
 return `<i class=loot style="background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></i>`
}
function card(it,bag=false){
 const {j,q,v,uid,owner,lock}=it,ok=compatible(it),delta=v-value(j)
 return `<div class="item piece" style="color:${tones[q]}">${icon(j,owner)}<span>${itemName(j,owner)} · ${quality[q]}<div class=mini>+${v}${[0,7,8,11].includes(j)?'':'%'} ${effects[j]} ${bag?(ok?'('+ (delta>=0?'+':'')+delta+')':classes[owner]):''}</div></span>${bag?`<button title="Proteger da venda" onclick="protect(${uid})">${lock?'★':'☆'}</button><button ${ok?'':'disabled'} onclick="equip(${uid});commit()">Usar</button><button ${lock?'disabled':''} onclick="sell(${uid});commit()">◈ ${v*2}</button>`:''}</div>`
}
function protect(uid){const it=s.bag.find(x=>x.uid===uid);if(it)it.lock=!it.lock;signature='';commit()}
function chooser(id,labels,current,handler){
 return `<select id="${id}" onchange="${handler};this.blur();signature='';commit()">${labels.map((n,i)=>`<option value="${i}" ${current===i?'selected':''}>${n}</option>`).join('')}</select>`
}
function arsenal(){
 const names=slots.map((_,j)=>j).filter(j=>allowed(j))
 return `<div class="row sectionTop"><div><small>Arsenal · ${classes[s.hero]}</small><h2>${sigil[s.hero]} · ${s.gear.filter(compatible).length}/10</h2></div>
 <label><input id=smart type=checkbox ${s.smart?'checked':''} onchange="s.smart=this.checked;if(s.smart)fitBest();commit()"> Equipar melhorias</label></div>
 <div class="slots kit">${names.map(j=>s.gear[j]?card(s.gear[j]):`<div class="item empty">${icon(j)}<span>${itemName(j)}<div class=mini>${nameOf(region()*3+j%3)}</div></span></div>`).join('')}</div>
 <p>Espaços vazios mostram quem deixa a peça. Cada classe guarda o próprio conjunto e os talentos. A forja é compartilhada.</p>`
}
function bagView(){
 return `<div class="row sectionTop"><label>Venda automática ${chooser('sellMode',['Desligada','Comuns','Até raro','Até épico'],(s.sale??-1)+1,'s.sale=+this.value-1')}</label><b>${s.bag.length}/48 · ${s.sold||0} vendidos</b></div>
 <p>Na coleta, só vende peças iguais ou inferiores à equipada. ★ protege da venda. Lendários não entram na venda automática. Mochila cheia • libere espaço para receber melhorias reservadas. Demais coletas podem ser perdidas. Em reserva • ${Object.keys(s.cache||{}).length}.</p>
 ${s.bag.length?s.bag.slice().reverse().map(o=>card(o,true)).join(''):'<p>Sem reservas. Os primeiros itens vão direto para o arsenal.</p>'}`
}
function partyView(){
 const people=s.book.map((_,i)=>i).filter(i=>!s.holds?.['ally'+i]).sort((a,b)=>Number(s.party.includes(b))-Number(s.party.includes(a))||s.book[b]-s.book[a])
 return `<div class="row sectionTop"><label>Escolha de aliados ${chooser('assist',['Manual','Dano e crítico','Adena','Equilibrada','Sobrevivência','Mana e cura'],s.assist||0,'s.assist=+this.value;selectParty()')}</label><b>${s.party.length}/2 ativos</b></div>
 <p>Após 3 abates, cada espécie pode entrar no grupo. Crítico até 75%, regeneração até 3% de vida por turno. Velocidade de ataque acumula um golpe extra a cada 100%. Defesa aumenta o divisor do dano. Clique em um aliado para assumir o controle manual.</p>
 <div class=slots>${people.map(i=>`<button class="item ${s.party.includes(i)?'on':''}" onclick="s.assist=0;signature='';party(${i})" ${s.book[i]<3?'disabled':''}><canvas width=64 height=64 data-m="${i}"></canvas><span>${nameOf(i)}<div class=mini>${s.book[i]<3?s.book[i]+'/3 • '+areas[Math.floor(i/3)][0]+' · '+talents[allyType(i)]:(s.party.includes(i)?'✓ ':'')+traitText(allyType(i),allyPower(i))}</div></span></button>`).join('')}</div>`
}
function mapThumbnail(a){
 const scene=scenes[mapKind(a)],k=(scene-1)%4
 return 'var(--land'+Math.ceil(scene/4)+') '+(scene?k%2*100:50)+'% '+(scene?(k>>1)*100:50)+'%/'+(scene?'200% 200%':'cover')
}
function route(){
 const count=Math.max(routeLimit(),s.wins,s.a+1)
 $('chapters').innerHTML=''
 $('map').innerHTML=Array.from({length:count},(_,i)=>{
  const r=region(i),name=mapName(i)
  return `<button ${s.boss||s.rift||i>s.wins?'disabled':''} class="${i===s.a?'on':''}" title="Rendimento de XP e adena · ${Math.round(routeYield(i)*100)}%" onclick="travel(${i});s.recover=0;s.backoffs=0;s.camp=false;commit()"><i style="background:${mapThumbnail(i)}"></i><span>${stage(i)} · ${name}${i<s.wins&&routeYield(i)<1?' <small>XP e adena '+Math.round(routeYield(i)*100)+'%</small>':''}${i>=N?' <small class=ascentXP>+25% XP</small>':''}</span>${i<s.wins?'✓':i===s.a?'◆':''}</button>`
 }).join('')
}
function resetHint(){
 if(!unlocked())return 'Nível '+s.lv+' / '+resetLevel()
 if(s.g<fee())return 'Faltam '+num(fee()-s.g)+' adena'
 return gathered()?'+'+inheritance()+' pontos permanentes':'Reúna os materiais'
}
function roadView(){
 const sealed=gateClosed()
 $('roadTitle').textContent=sealed?'Rota completa':'Ciclo '+(s.cycle+1)+' · '+s.wins+'/'+routeLimit()
 $('roadHint').textContent=resetHint()
 $('rebOpen').title='Renascimento '+(s.cycle+1)+' · '+resetHint()
 $('unlockNext').innerHTML=`<i style="background:${mapThumbnail(routeLimit())}"></i><div><small>APÓS O RENASCIMENTO ${s.cycle+1}</small><br>Fase ${routeLimit()+1} · ${mapName(routeLimit())}</div>`
 const key=[s.cycle,s.wins,s.a,baseStage()].join('-')
 if($('road').dataset.key!==key){
  $('road').dataset.key=key
  $('road').classList.toggle('longRoute',stage(routeLimit()-1)>=1000)
  $('road').innerHTML=Array.from({length:routeLimit()},(_,i)=>{
   const j=Math.max(0,s.wins-routeLimit())+i
   return `<span class="${j<s.wins?'won':j===s.a?'here':''}" title="Fase ${stage(j)} · ${bosses[region(j)]}">${stage(j)}</span>`
  }).join('')
 }
 $('stock').disabled=!!(s.boss||s.rest||s.rift)
 $('rebOpen').classList.toggle('ready',eligible())
 $('rebOpen').classList.toggle('sealed',sealed)
 $('rebOpen').disabled=!!(s.rift||s.boss||s.rest)
}
const shortcutLevels={huntOpen:1,flaskOpen:1,routeOpen:1,talentOpen:4,allyOpen:8,faunaOpen:12,archiveOpen:16,marketOpen:20,rebOpen:25,vaultOpen:30,leagueOpen:40,groupOpen:100}
function switchLayout(){
 s.guided=!s.guided;signature='';commit()
}
let lastMilestone
function showJourney(){
 if(s.journey>lastMilestone&&s.cycle===1)notice('Trilha solar · '+journeySteps[s.journey-1][1])
 lastMilestone=s.journey||0
 document.body.classList.toggle('guided',!!s.guided)
 $('layoutSwitch').textContent=s.guided?'Mostrar menu completo':'Voltar ao menu guiado'
 let next=''
 for(const b of $('topTabs').children){
  const lv=shortcutLevels[b.id]
  const ready=s.lv>=lv||s.cycle>0&&lv<100
  b.classList.toggle('later',!!s.guided&&!ready)
  const twin=$('fullMenu').querySelector('[data-original="'+b.id+'"]')
  if(twin)twin.classList.toggle('later',!!s.guided&&!ready)
  if(!ready&&lv&&(!next||lv<next.lv))next={lv,title:b.textContent}
 }
 $('coming').textContent=s.guided&&next?'Próximo atalho · '+next.title+' no nível '+next.lv:''
 const j=s.journey||0,step=journeySteps[j]
 $('trail').textContent=s.cycle===1&&step?'Nv. '+step[0]+' · '+['Poções','Pó do acervo','Insígnia solar','Pó do acervo'][j]:s.cycle===1?'✦ Trilha completa':s.guided&&next&&next.lv<100?'Nv. '+next.lv+' · '+next.title:''
}
function nextGoal(){
 const next=s.cycle===1&&journeySteps[s.journey||0]
 const lv=Math.min(resetLevel(),s.lv+5-s.lv%5,next?next[0]:Infinity)
 if(lv>s.lv){
  let xp=-s.x
  for(let i=s.lv;i<lv;i++)xp+=xpToLevel(i,s.cycle)
  const eta=s.run?.time>=40&&s.run.xp>0?' · ~'+Math.max(1,Math.ceil(xp*s.run.time*.015/s.run.xp))+' min no ritmo atual':' · calculando tempo de caça'
  return 'Próxima meta · nível '+lv+eta+(next?' · Nv. '+next[0]+' concede '+next[1]:'')
 }
 const [sh,co]=riteCost(),r=rite()
 if(r.shards<sh)return 'Encontre mais '+(sh-r.shards)+' fragmentos astrais.'
 if(r.cores<co)return 'Próximo núcleo · '+guardianGoal()+'.'
 if(s.g<fee())return 'Junte mais '+num(fee()-s.g)+' adena para renascer.'
 return 'Ritual pronto · escolha um atributo permanente.'
}
function rebRequirements(){
 const diff=Math.max(0,fee()-s.g),r=rite(),[sh,co]=riteCost()
 const level=resetLevel()
 return `<div class="row"><span>${unlocked()?'✓ ':''}Nível obrigatório</span><b>${s.lv} / ${level}</b></div>
 ${bar(s.lv,level,'#65dfbd')}
 <div class=row><span>◈ ${num(fee())} adena</span><b>${diff?'Faltam '+num(diff):'Sobra de '+num(s.g-fee())}</b></div>
 ${bar(s.g,fee())}
 <div class=riteList><div><b>✦ Fragmentos astrais · ${Math.min(r.shards,sh)}/${sh}</b>
 <div class=mini>${paidVIP()?15:10}% por monstro · ${r.shards>=sh?'Completo':'garantia em até '+(10-r.dry)+' abates'}</div></div>
 <div><b>◆ Núcleos ancestrais · ${Math.min(r.cores,co)}/${co}</b><div class=mini>${r.cores>=co?'Completo':'Próximo · '+guardianGoal()}</div></div></div>
 <div class=mini>${s.cycle?"Vença todos os guardiões para ganhar +"+clearBonus()+"% de XP na última fase deste ciclo.":"A partir do primeiro renascimento, completar a rota dá +15% de XP na última fase. O bônus cresce até 100%."}</div>
 <div class=mini>Depois deste reset, o próximo exige nível ${resetLevel(s.cycle+1)} e ${num(fee(s.cycle+1))} adena.</div>`
}
function render(){
 showJourney()
 roadView()
 showHuntGoal();planView()
 $('statOpen').disabled=$('groupOpen').disabled=!!(s.rest||s.boss||s.rift)
 if($('trade').open)updateWallet()
 $('gold').textContent='◈ '+num(s.g)+' adena';
 $('pause').textContent=s.paused?'▶ Retomar':'❚❚ Pausar';
 $('region').title=condition()[1]
 $('zone').textContent=mapName();$('region').textContent='Fase '+num(stage())+' · '+degree()[0];
 $('parry').hidden=!rupture()
 $('parry').textContent='⛨ Guarda automática · '+rupture()
 $('victim').innerHTML=(s.boss?'♛ ':'')+nameNow()+' · '+'<span style="white-space:nowrap">'+num(s.left||hp())+' PV</span>'+bar(s.left||hp(),hp(),'#ff677a');
 $('progress').textContent=s.boss?s.boss+' golpes restantes':s.a<s.wins?'✓ Área dominada':Math.min(s.k[s.a],req())+' / '+req()+' abates';
 $('auto').checked=s.auto;$('track').innerHTML=s.boss?bar(s.boss,15,'#fc6d72'):bar(s.k[s.a],req());
 $('boss').disabled=!gateClosed()&&(!!s.boss||s.a<s.wins||s.k[s.a]<req()||!hasKey()||!!preparation());$('boss').className='cta';
 $('boss').textContent=gateClosed()?(eligible()?'✦ Renascer · '+num(fee()):'Ver renascimento'):s.boss?'♛ '+bosses[region()]:s.a<s.wins?'Guardião vencido':s.retreat&&s.auto?'Nova tentativa em '+s.retreat+' abates':!hasKey()?'Faltam '+(tokenNeed()-huntToken().qty)+' troféu(s)':preparation()?'Preparação · '+preparation()+' abates':'Desafiar guardião';
 $('boost').textContent=s.boost?'Fúria • '+s.boost+' golpes':s.charge===60?'✦ Fúria pronta':'✦ Fúria • '+Math.floor(s.charge/60*100)+'%';$('boost').disabled=s.paused||s.charge<60;
 if(!$('classPick')){
 $('char').innerHTML='<div class=row><h3>Seu herói</h3><b id=level></b></div><button id=portraitCard onclick="showArt(s.hero)" aria-label="Ver arte do personagem"><span id=artLabel></span></button><select id=classPick>'+classes.map(n=>'<option>'+n+'</option>').join('')+'</select><div id=quickStats></div><button id=distribute></button><div id=stats></div><button id=forge></button><label class=smith><input id=smith type=checkbox onchange="s.forgeAuto=this.checked;s.manualSmith=!this.checked;commit()"> Forja automática</label><div class=mini id=saving></div>';
 $('classPick').onchange=e=>{switchHero(e.target.selectedIndex);picked=0;commit()};
 $('forge').onclick=()=>{
  const warning=reserveWarning(cost())
  if(warning&&!confirm(warning+' Forjar mesmo assim?'))return
  forge();commit()
 };
 $('quest').innerHTML='<h3>Contrato da guilda</h3><label><input id=autoQuest type=checkbox> Resgatar automaticamente</label><div id=goal></div><button id=claim class=cta>Resgatar</button>';
 $('autoQuest').onchange=e=>{s.autoQuest=e.target.checked;commit()}
 $('claim').onclick=()=>{claim();commit();if(audio)Sound.play('level')};
 }
 $('classPick').disabled=!!s.boss;$('classPick').selectedIndex=s.hero;$('level').textContent='Nv. '+s.lv;
 statSummary();updateActions();huntMeter()
 $('stats').innerHTML='<div class=row><small>XP'+(routeXP()?' · Rota +'+routeXP()+'%':'')+(paidVIP()?' · VIP +20%':'')+'</small><span>'+s.x+' / '+need()+'</span></div>'+bar(s.x,need(),'#6ee1c7')+'<div class=row>Legado<b>+'+s.cycle*5+'% ATQ</b></div>'+blessings.map((n,i)=>blessingPct(i)?'<div class=row>'+n+' · legado<b>+'+blessingPct(i)+'%</b></div>':'').join('')+'<div class=row>Ataque<b>'+num(atk())+'</b></div><div class=row>Crítico<b>'+num(critical())+'%</b></div><div class=row>Adena extra<b>+'+bonusGold()+'%</b></div><p>'+'Ataque ×'+burstPower[s.hero]+' a cada '+burstPeriod[s.hero]+' golpes.'+'</p><hr><div class=row>Forja da arma <b>+'+s.w+'</b></div>';
 $('smith').checked=!!s.forgeAuto
 $('saving').textContent='Meta de renascimento · '+num(resetReserve())+' de '+num(fee())+' adena.'+(goalKind()>=0?' Meta da loja · '+num(auraReserve())+' adena.':'')+(campaignGuard()?' Defesa da classe na campanha · −'+Math.round(100*(1-(1-campaignGuard())*(1-veteranGuard())))+'% do dano restante.':'')
 $('forge').textContent='ATQ +12,5% • ◈ '+num(cost());$('forge').disabled=s.g<cost();
 $('goal').innerHTML='<p>Derrote '+contract()+' monstros no total.</p><b>'+Math.min(kills(),contract())+' / '+contract()+'</b>'+bar(kills(),contract())+'<p>◈ '+40*(s.quest+1)+' adena + peça épica</p>';
 $('autoQuest').checked=!!s.autoQuest
 $('claim').disabled=kills()<contract()||s.bag.length>=48
 $('claim').textContent=s.bag.length>=48?'Abra espaço na mochila':s.autoQuest?'Resgatar agora':'Resgatar'
 showTrip()
 $('log').replaceChildren(...s.log.map(v=>{let d=document.createElement('div');d.textContent=v;return d}));
 const h=training()
 $('kite').checked=h.kite&&!guarded()
 $('kite').disabled=guarded()
 $('guard').hidden=s.hero!==0||!has(0)
 $('guard').textContent=guarded()?'Soltar escudo':'Postura'
 $('guard').classList.toggle('on',guarded())
 $('guard').setAttribute('aria-pressed',guarded())
 $('burst').textContent=loadout().length?'Ativas':'Técnica · '+pathsByClass[s.hero][h.path||0][0]
 $('health').innerHTML='♥ '+(s.life??maxLife())+' / '+maxLife()+bar(s.life??maxLife(),maxLife(),'#59e8aa')
 $('danger').textContent=s.dodged?'Esquiva!':s.rest?'Retorno em '+Math.ceil(s.rest*.9)+'s':s.boss?'Guardião':field().ambush?'⚠ Emboscada':'Patrulha'
 $('actions').textContent=loadout().map(i=>spells[i]+(active(i)?' ✦':' '+Math.max(0,(h.next?.[i]||0)-s.turn)).toString()).join(' · ')
 if(s.rest){$('boss').disabled=true;$('boost').disabled=true}
 $('meter').textContent=resource[s.hero]+' '+(s.meter||0)+'/100'

 $('advice').textContent=s.camp?'Acampamento • a forja reativa a caça assim que houver adena.':s.recover?'Recuo tático • '+s.recover+' abates para voltar':s.shelter?'Proteção de retorno • '+s.shelter+' turnos':s.boss?traits[region()%4]:s.trial?'Restaram '+s.trial+'% dos PV do chefe. Estudo +'+6*insight()+'% de dano.':gateClosed()?'Portal selado • renasça para avançar. A caça continua disponível.':bosses[region()]+' • '+traits[region()%4]
 if(stage()>N&&!s.camp&&!s.recover&&!s.shelter&&!s.boss&&!s.trial&&!gateClosed())$('advice').textContent=condition()[0]+' • '+condition()[1]
 if(gateClosed())$('advice').textContent='Rota concluída • '+Math.round(routeYield()*100)+'% de XP e adena de caça. Renasça para abrir a próxima fase.'
 if(s.boss&&s.a>=11&&s.cycle>=5)$('advice').textContent='Pulso a cada 4 golpes • defesa, poções e experiência contra o chefe reduzem o risco.'
 if(rupture())$('advice').textContent='Seu herói se defende sozinho.'
 if(s.rest&&s.losses?.length){const l=s.losses[0];$('advice').textContent='Derrota • '+l.cause+' de '+l.mob+' (−'+l.d+' PV). Seus troféus estão salvos.'}
 $('summary').innerHTML='<b>'+num(cleared())+' fases vencidas</b> · '+h.deaths+' derrotas<br>Portal após a fase '+num(baseStage()+Math.max(routeLimit(),s.wins))+(condition()[1]?'<br>'+condition()[0]+' · '+condition()[1]:'')
 updateRift()
 if(rivalKind()>=0&&!s.rest&&!gateClosed())$('advice').textContent=guardianRules[rivalKind()].join(' · ')
 worldHud()
 if($('panel').contains(document.activeElement)&&document.activeElement.tagName==='SELECT'){signature='';return}
 const hash=[tab,archive().rev,!!s.rift,guarded(),learned(),Object.keys(s.cache||{}).length,s.hero,s.sold,s.smart,s.assist,s.sale,tab===3?[s.g,s.lv,!!s.rest,rite().shards,rite().cores,rite().step]:0,tab===5?[h.xp,h.r,h.slots,h.deaths,!!s.rest,s.g>=refineCost()]:0,tab===4?JSON.stringify(guild()):"",s.a,s.wins,!!s.boss,s.bag.map(x=>x.uid),s.gear.map(x=>x?.uid),s.party,s.book,s.cycle].join('|');
 if(hash===signature)return;
 signature=hash;
 route()
 $('tabs').innerHTML=['Equipar','Mochila ('+s.bag.length+')','Aliados '+s.party.length+'/2','Legado','Expedições','Talentos','Acervo ✦'].map((n,i)=>'<button class="'+(tab===i?'on':'')+'" onclick="bookPane('+i+',true)">'+n+'</button>').join('');
 $('tabs').insertAdjacentHTML('beforeend','<button class=permaTab onclick="openVault()">✦ Permanentes</button>')
 const panel=$('panel'),scroll=panel.dataset.tab==tab?panel.scrollTop:0;panel.dataset.tab=tab;
 if(!tab)panel.innerHTML=arsenal()
 if(tab===1)panel.innerHTML=bagView()
 if(tab===2)panel.innerHTML=partyView()
 if(tab===3){
  const ready=eligible()
  panel.innerHTML=`<div class=row><h3>Legado · Ciclo ${s.cycle+1}</h3><b>${legacyBudget()} pontos permanentes</b></div>
  ${rebRequirements()}
  <div class=row><b>+${inheritance()} pontos permanentes · Ataque +${5*s.cycle}% → +${5*(s.cycle+1)}%</b><button class=cta onclick="openRebirth()" ${ready?'':'disabled'}>Renascer</button></div>`
 }
 if(tab===6)panel.innerHTML=collection()
 if(tab===5)panel.innerHTML=fatePanel()+mapBoard()+tree()
 if(tab===4){
 if(panel.contains(document.activeElement)&&document.activeElement.tagName==='SELECT'){signature='';return}
 panel.innerHTML=squad()
 }
 panel.scrollTop=scroll;
}
function iPos(i){return Math.floor(i/2)*100/3}
$('pause').onclick=()=>{s.paused=!s.paused;s.t=Date.now();commit()};
let pactChoice=0
function selectPact(i){
 pactChoice=i
 for(const [j,btn] of [...$('pactList').children].entries()){
  btn.setAttribute('aria-pressed',i===j)
  btn.querySelector('small').textContent='+'+blessingPct(j)+'%'+(i===j?' → +'+(5+blessingPct(j))+'%':'')
 }
}
function openRebirth(){
 if(s.boss||s.rift||s.rest||$('rebirth').open)return
 const next=routeLimit()
 $('rebTag').textContent='✦ RENASCIMENTO '+(s.cycle+1)+'  /  NOVO MAPA'
 $('rebTitle').textContent=mapName(next)
 $('rebScene').style.background='linear-gradient(90deg,#0c1125fa 1%,#12162eb8 48%,#0a102431),'+mapThumbnail(next)
 $('nextRegion').textContent='Fase '+(next+1)+' · +25% de XP após a fase '+next
 $('rebBonus').innerHTML=`<strong>+${inheritance()} pontos permanentes por classe</strong><br>Ataque base +${5*s.cycle}% → +${5*(s.cycle+1)}% · +1 ponto por vitória do 5º ao 8º guardião.`
 $('pactList').innerHTML=blessings.map((name,i)=>`<button type=button onclick="selectPact(${i})">${token([1,7,0][i])}<b>${name}</b><small></small></button>`).join('')
 selectPact(0)
 $('nextGoal').innerHTML=nextGoal()+(s.cycle===1?
  '<details><summary>Trilha solar · '+(s.journey||0)+'/4</summary>'+
  journeySteps.map(([lv,reward],i)=>'<div>'+(i<s.journey?'✓ ':'○ ')+'Nv. '+lv+' · '+reward+'</div>').join('')+'</details>':'')
 $('rebReq').innerHTML=rebRequirements()
 $('groupHint').textContent=s.lv<100?'Quer jogar em grupo? Faltam '+(100-s.lv)+' níveis. Escolha Continuar aqui para chegar ao nível 100 antes de renascer.':'Grupo liberado pelo nível. Se renascer agora, você precisa voltar ao nível 100 para entrar em outra sala.'
 $('acceptRebirth').disabled=!eligible()
 $('acceptRebirth').textContent=eligible()?'Renascer por '+num(fee())+' adena':'Requisitos pendentes'
 $('rebirth').showModal()
 $('rebirth').scrollTop=0
}
$('boss').onclick=()=>{if(gateClosed())return openRebirth();challenge();commit()}
$('cancelRebirth').onclick=()=>$('rebirth').close()
$('acceptRebirth').onclick=()=>{
 if(!$('rebirth').open||!eligible())return
 $('rebirth').close()
 ascend(pactChoice);syncRebirth();folio=null;tab=3;signature="";commit()
 notice('✦ Reset '+s.cycle+' · +5% de ataque e +5% de '+blessings[pactChoice].toLowerCase()+' · '+mapName(routeLimit()-1)+' liberado')
 closePane()
}
$('boost').title='Fúria automática contra guardiões. Toque para antecipar na caça.'
$('boost').onclick=()=>{s.charge=0;s.boost=10;commit()};
$('auto').onchange=e=>{s.auto=e.target.checked;s.recover=0;s.backoffs=0;s.camp=false;commit()};
$('sound').onclick=()=>{audio=!audio;Sound.mute(!audio);Sound.start();Sound.scene(0);$('sound').textContent=audio?'Som ligado':'Som desligado'};
$('help').onclick=()=>$('guide').showModal();
// O balanço registra diferenças reais do motor. Reabrir o painel não concede recompensas.
function tripStats(){
 return {lv:s.lv,w:s.w,g:s.g,k:kills(),d:training().deaths,q:s.quest,wins:s.wins,
  spent:s.refillSpent||0,xp:s.run?.xp||0,hp:supplies()[0].qty,mp:supplies()[1].qty}
}
function finishTrip(start,end,limited){
 const last=tripStats()
 for(const k of Object.keys(last))last[k]-=start[k]
 s.lastTrip={...last,seconds:Math.floor(end/1000),limited,zone:s.a,level:s.lv,cycle:s.cycle}
}
let shownTrip
function showTrip(){
 const box=$('trip'),r=s.lastTrip
 box.hidden=!r
 if(!r)return
 if(r===shownTrip){tripAdvice();return}
 shownTrip=r
 box.open=true
 box.innerHTML='<summary><strong>Enquanto você estava fora</strong> · <b></b></summary><p></p><div class=returns></div><small></small><button id=tripAction></button>'
 box.querySelector('b').textContent=Math.floor(r.seconds/60)+' min'+(r.limited?' · limite de 8 h':'')
 box.querySelector('p').textContent='R'+r.cycle+' · '+mapName(r.zone)+' · Nv. '+(r.level-r.lv)+' → '+r.level
 for(const [label,n] of [['Abates',r.k],['XP',r.xp],['Saldo de adena',r.g],['Mortes',r.d],['Guardiões',r.wins],['Contratos',r.q],['Forjas',r.w],['Reposição',r.spent],['Poções HP / MP',r.hp+' / '+r.mp]]){
  const tile=document.createElement('div')
  tile.innerHTML='<span></span><b></b>'
  tile.firstChild.textContent=label
  tile.lastChild.textContent=typeof n==='number'?num(n):n
  box.querySelector('.returns').append(tile)
 }
 tripAdvice()
 box.querySelector('small').textContent='Adena e poções mostram a variação líquida.'+(r.d>=3?' Confira o estoque de poções e a dificuldade.':r.q?' Recompensas já entregues.':'')
}
function tripAdvice(){
 const b=$('tripAction')
 const action=eligible()?['Escolher bônus de renascimento',openRebirth]
  :s.bag.length>=48?['Mochila cheia · liberar espaço',()=>bookPane(1)]
  :s.lastTrip.d>=3?['Rever poções',()=>togglePane('flask')]
  :s.wins>0?['Conferir rota atual',()=>togglePane('route')]:null
 b.hidden=!action
 if(action){b.textContent=action[0];b.onclick=action[1]}
}
let catching=false
function advance(){
 if(catching||!ownsGame)return
 const now=Date.now()
 if(!s.paused&&now-s.t>=900*180){
  const end=now,start=Math.max(s.t,end-32000*900),before=tripStats(),limited=now-s.t>32000*900
  s.t=start;catching=true
  const dlg=$('processing')
  dlg.oncancel=e=>e.preventDefault()
  dlg.showModal()
  const step=()=>{
   if(!ownsGame)return
   catchup(end,100)
   $('elapsed').value=(s.t-start)/(end-start)
   if(end-s.t>=900){setTimeout(step,0);return}
   finishTrip(before,s.t-start,limited);catching=false;dlg.close();commit();checkTrail()
   notice('Retorno • '+s.lastTrip.k+' abates · +'+s.lastTrip.lv+' níveis · Resumo em Caça')
  }
  setTimeout(step,0);return
 }
 const old=kills(),level=s.lv,g=s.g,turn=s.turn;
 const n=catchup(Date.now());
 if(n>30)notice('Volta à caça • '+(kills()-old)+' abates • +'+num(s.g-g)+' adena • +'+(s.lv-level)+' níveis');
 if(n&&audio){Sound.scene(region()%3);Sound.boss(!!s.boss);Sound.play(level<s.lv?'level':kills()>old?'kill':['slash','arrow','bolt'][affinity[s.hero]])}
 if(n){commit();checkTrail()}
}
const c=$('fight').getContext('2d');
function squad(){
 const g=guild(),jobs=['Mina','Bosque','Templo']
 return '<div class=squad>'+jobs.map((job,i)=>{
 const j=g.jobs[i],n=g.rank[i],rate=g.jobs.reduce((a,x,k)=>a+(x===i?(i===k?3:2):0),0)
 return `<div class="agent"><button class="npcCard" onclick="showArt(${i+9})" aria-label="Ver retrato de ${partyNames[i+1]}">${face(i+9)}</button><div class="land" style="background-position:center,${j===0?100:0}% ${[33.33,0,66.67][j]}%"><canvas width="80" height="80" data-worker="${9+i}"></canvas></div>
 <b>${['Borin','Lyra','Gorun'][i]}</b><select aria-label="Destino de ${['Borin','Lyra','Gorun'][i]}" onchange="guild().jobs[${i}]=+this.value;this.blur();commit()">${jobs.map((x,k)=>'<option value="'+k+'" '+(k===j?'selected':'')+'>'+x+(k===i?' ★':'')+'</option>').join('')}</select>
 <small>${['Minério','Seiva','Cristal'][i]} ×${g.stock[i]} · ${rate?Math.ceil((90-g.time[i])*.9/rate)+'s':'—'}</small>${bar(g.time[i],90,'#72e5bc')}
 <b>${['Dano em chefes','Adena','Recarga da fúria'][i]}</b>+${[8,10,10][i]*n}%
 <button class=cta onclick="upgrade(${i});commit()" ${n>=10||g.stock[i]<=n?'disabled':''}>${n>=10?'Máximo':'Evoluir · '+(n+1)}</button></div>`
 }).join('')+'</div><p>★ Especialidade rende 50% a mais. Concentre a equipe em um destino para acelerar a produção. Melhorias sobrevivem ao renascimento.</p>'
}

let pack=[],fieldKey='',frozen=performance.now(),lastPaint=frozen,impact=null
function draw(){
 const turn=s.turn,prev=pack[0],beforeZone=region(),wasBoss=s.boss
 advance()
 if(!ownsGame)return
 if(catching||$('hall').open){requestAnimationFrame(draw);return}
 if(turn!==s.turn&&prev)impact={x:prev.x,y:prev.y,time:performance.now(),zone:beforeZone,idx:wasBoss?bossArt[beforeZone]:creatureID(beforeZone,prev.n),enemy:prev.n,boss:!!wasBoss}
 let t=s.paused?0:Math.min(1,(Date.now()-s.t)/900),frame=Math.floor(7.99*t);
 const now=s.paused?frozen:performance.now()
 frozen=now
 const f=field(),mix=(a,b)=>a+(b-a)*(s.paused?1:t)
 const X=mix(f.ox,f.x),Y=mix(f.oy,f.y)
 pack=f.m.map(m=>({...m,x:mix(m.ox,m.x),y:mix(m.oy,m.y)}))
 const zone=region()
 c.setTransform(1,0,0,1,0,0)
 const motion=paintWorld(c,mix,X,Y,now)
 alignPack(pack,X,Y,motion)
 if(stage()>N){
  const tint=c.createLinearGradient(0,0,0,600)
  tint.addColorStop(0,['','#f02a3b6e','#759fff80','#57108792'][conditions.indexOf(condition())])
  tint.addColorStop(.65,'#09122400');tint.addColorStop(1,'#14133661')
  c.fillStyle=tint;c.fillRect(0,0,c.canvas.width/cameraScale(),c.canvas.height/cameraScale())
 }
 c.translate(motion.cx-X,motion.cy-Y)
 c.imageSmoothingEnabled=false
 function ring(x,y,r,color,w=3){
  c.beginPath();c.ellipse(x,y,r,r*.48,0,0,7);c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 function unit(im,x,y,w,size,f,row,flip=false){
  if(!im.naturalWidth)return
  c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1)
  c.fillStyle='#0c081c66';c.beginPath();c.ellipse(0,0,w*.21,w*.066,0,0,7);c.fill()
  c.drawImage(im,f*size,row*size,size,size,-w/2,-w*.79,w,w);c.restore()
 }
 const sprites=[]
 auraFX(c,X,Y,now)
 const walk=Math.floor(now/100)%8
 pack.forEach((m,j)=>{
  const dx=m.x-X,dy=m.y-Y
  m.a=Math.atan2(dy,dx)
  const to=1;m.p=active(5)||s.rest?1:0.5
  const idx=s.boss?bossArt[zone]:creatureID(zone,m.n)
  const row=Math.abs(dx)>Math.abs(dy)?(dx>0?1:2):(dy>0?3:0)
  const w=s.boss?(idx<0?188:136):idx>=48?99:j?77:84
  sprites.push([m.y,()=>{
   if(j&&m.life){c.fillStyle='#080c17';c.fillRect(m.x-16,m.y+6,32,6);c.fillStyle='#ff715e';c.fillRect(m.x-15,m.y+7,30*m.life/mobHP(m.n),4)}
   if(m.bind>=s.turn)ring(m.x,m.y,24,'#68deff')
   if(!j)ring(m.x,m.y,28+Math.sin(now/130)*3,'#ff5145',4)
   const f=Math.floor(now/90)%24
   if(idx<0)unit(big[-idx-1],m.x,m.y,w,192,f%6,Math.floor(f/6))
   else paintFoe(c,idx,m.x,m.y,w,dx>0,m.p<to?walk+j:1)
   if(!j&&s.boss){
    c.font='bold 24px dm';c.lineWidth=5;c.strokeStyle='#45112b';c.fillStyle='#ffdd76';c.textAlign='center'
    c.strokeText('!',m.x,m.y-w*.68);c.fillText('!',m.x,m.y-w*.68)
   }
  }])
 })
 const target=pack[0],a=target.a
 const lunge=!s.rest&&[0,3,5,7].includes(s.hero)?Math.sin(t*Math.PI)**4*15:0
 sprites.push([Infinity,()=>{
  ring(X,Y,31,'#101529',8)
  ring(X,Y,31,s.hit?'#ff6c66':'#70ffe2',4)
  if(!s.rest){
   c.save();c.translate(X,Y-(s.cycle>=75?104:93))
   c.fillStyle=(s.journey||0)>=3?'#ffcf50':'#75ffed';c.strokeStyle='#101529';c.lineWidth=3
   c.beginPath();c.moveTo(-11,-7);c.lineTo(0,7);c.lineTo(11,-7);c.lineTo(0,-3);c.closePath();c.stroke();c.fill()
   if((s.journey||0)>=3){c.rotate(Math.PI/4);c.fillRect(-16,-16,9,9)}
   c.restore()
  }
  if(guarded())ring(X,Y,40,'#ffcc69',5)
  if(active(2)||s.ward)ring(X,Y,46,'#69bfff')
  const dx=motion.dx,dy=motion.dy,moving=!s.rest&&!s.paused&&(dx||dy)
  const row=Math.abs(dx)>Math.abs(dy)?(dx>0?7:6):(dy>0?5:8)
  const attacking=!s.paused&&t>.32&&t<.59
  const mounted=s.cycle>=75&&!s.rest
  if(mounted)drawSteed(c,X,Y,(attacking||!moving)?target.x<X:dx<0,moving?walk%4:0)
  if(s.rest||!paintHero(c,s.hero,X+lunge*Math.cos(a),Y+lunge*Math.sin(a)-(mounted?14:0),mounted?63:83,(attacking||!moving)?target.x<X:dx<0,attacking?3:moving?[0,1,2,1][walk%4]:1))unit(heroes[s.hero],X+lunge*Math.cos(a),Y+lunge*Math.sin(a),109,80,s.rest?7:moving?walk:frame,s.rest?12:s.paused?0:moving?row:caster()?10:9,!moving&&target.x>X)
 }])
 s.party.forEach((i,j)=>sprites.push([Y+52,()=>{ring(X-46+92*j,Y+52,20,'#68ffc1');paintFoe(c,i,X-46+92*j,Y+52,45,motion.dx<0,walk)}]))
 sprites.sort((a,b)=>a[0]-b[0]).forEach(v=>v[1]())
 if(!s.rest&&!s.paused&&s.turn&&impact&&impact.zone===zone&&now-impact.time<920){
  const gone=target.n!==impact.enemy||!!s.boss!==impact.boss
  const ux=gone?impact.x:target.x,uy=gone?impact.y:target.y
  if(gone&&t<.65){
   c.save();c.globalAlpha=unitTime((.65-t)*5)
   const n=impact.idx
   if(n<0)unit(big[-1-n],ux,uy,188,192,0,0);else paintFoe(c,n,ux,uy,impact.boss?136:84,ux>X,0);c.restore()
  }
  attackFX(c,s.hero,X,Y-32,ux,uy-30,t,!!s.flash||s.crit)
 }
 if(s.rift){
  c.save();c.lineWidth=9;c.shadowBlur=24;c.shadowColor=c.strokeStyle=s.rift.mode?'#ff8955':'#bb77ff'
  c.strokeRect(X-motion.cx,Y-motion.cy,c.canvas.width/cameraScale(),c.canvas.height/cameraScale());c.restore()
 }
 if(!s.rest&&s.events?.length){
  c.save()
  const fade=s.paused?0:t
  c.globalAlpha=Math.max(0,1-fade*.96)
  const hue=magic[s.hero]
  for(const z of s.rings)areaFX(c,z,t)
  for(const [x,y,u,v] of s.links){
   if(s.hero===2)boltFX(c,x,y-24,u,v-24,t,'#cb86ff')
   else{
    const k=unitTime(t*2)
    lineFX(c,[x,y-24,u,v-24],'#46ffe7',3)
    arrowFX(c,x+(u-x)*k,y-24+(v-y)*k,Math.atan2(v-y,u-x),.7)
   }
  }
  for(const e of s.events){
   if(e.tag==='Reflexo'){
    c.strokeStyle=hue;c.beginPath();c.moveTo(X,Y-20);c.lineTo(e.x,e.y-23);c.stroke()
   }
   burstFX(c,s.hero,e.x,e.y-22,t,.52)
   if(e.d){
    c.textAlign='center';c.font='bold 18px dm';c.lineWidth=4;c.strokeStyle='#081122';c.shadowBlur=0
    c.strokeText('−'+e.d,e.x,e.y-36-25*fade);c.fillText('−'+e.d,e.x,e.y-36-25*fade)
   }
  }
  c.restore()
 }
 if(s.flash&&!s.rest&&t<.92){
  if(!s.paused)cutIn(c,s.hero,s.flash,t)
  c.save();c.globalAlpha=1-t;c.shadowBlur=9
  const col=magic[s.hero]
  c.shadowColor=col
  for(let i=0;i<9;i++){
   const u=i*2*Math.PI/9+t,r=32+t*62
   c.fillStyle=col;c.fillRect(X+Math.cos(u)*r,Y-12+Math.sin(u)*r*.62-42*t,5,7)
  }
  ring(X,Y,25+75*t,col,4)
  c.font='bold 20px dm';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#101429'
  c.strokeText(s.flash,X,Y-88);c.fillText(s.flash,X,Y-88);c.restore()
 }
 c.save()
 c.fillStyle='#08152a';c.fillRect(X-26,Y+12,52,7)
 c.fillStyle='#45edac';c.fillRect(X-25,Y+13,50*(s.life??maxLife())/maxLife(),5)
 c.fillStyle='#08152a';c.fillRect(X-26,Y+19,52,6)
 c.fillStyle='#64bbff';c.fillRect(X-25,Y+20,50*(s.mp??manaMax())/manaMax(),4)
 if(s.drink?.at===s.turn&&!s.paused){
  c.font='bold 19px dm';c.fillStyle=s.drink.j?'#85dcff':'#9bffb0';c.textAlign='center';c.strokeStyle='#071632';c.lineWidth=4
  const word='+'+s.drink.gain+(s.drink.j?' MP':' PV')
  c.strokeText(word,X+56,Y-48-30*t);c.fillText(word,X+56,Y-48-30*t)
 }
 if(s.hit||s.rest){
 c.textAlign='center';c.font='bold 18px dm';c.lineWidth=4;c.strokeStyle='#250922';c.fillStyle='#ff9386'
 const label=s.rest?'Retorno em '+Math.ceil(s.rest*.9)+'s':'−'+s.hit+' PV'
 c.strokeText(label,X,Y-72);c.fillText(label,X,Y-72)
 }
 c.restore()
 if(!s.rest&&impact&&now-impact.time>=350&&now-impact.time<885){
  const p=(now-impact.time-350)/535
  c.save();c.globalAlpha=1-p*p;c.textAlign='center';c.font='bold 27px dm';c.lineWidth=5;c.strokeStyle='#161627';c.fillStyle=s.crit?'#ffce59':'white'
  const txt=(s.doubleHit?'×2 ':'')+'−'+s.damage,y=impact.y-54-p*42
  c.strokeText(txt,impact.x,y);c.fillText(txt,impact.x,y);c.restore()
 }
 if($('gallery').open)previewAttack(artHero,(performance.now()%1350)/1350)
 if($('rebirth').open){
  guideIcon($('guardian'),region(routeLimit())*3,frame)
 }
 if($('medal')&&heroes[s.hero].naturalWidth){
  const d=$('medal').getContext('2d');d.clearRect(0,0,80,80)
  d.drawImage(heroes[s.hero],frame*80,0,80,80,-16,-10,112,112)
 }
 for(const el of document.querySelectorAll('[data-worker]')){
 const d=el.getContext('2d'),im=heroes[+el.dataset.worker];d.clearRect(0,0,80,80)
 if(im.naturalWidth)d.drawImage(im,frame*80,s.paused?0:240,80,80,0,0,80,80)
 }
 for(let el of document.querySelectorAll('[data-m],#portrait')){
 const d=el.getContext('2d');d.clearRect(0,0,70,65);if(el.dataset.m!=null)guideIcon(el,+el.dataset.m,frame)
 else if(heroes[s.hero].naturalWidth)d.drawImage(heroes[s.hero],frame*80,0,80,80,-5,0,80,80)}
 if(currentPane==='fauna')animateGuide(now)

 if($('league').open)drawLeague()
 requestAnimationFrame(draw)
}
let shelf=0,folio=null
const ink=['#79edce','#84baff','#e1a5ff']
const pct=n=>num(Math.round(n*10000)/100)+'%'
const token=i=>`<i class=token style="background-position:${i%4*100/3}% ${(i>>2)*100/3}%"></i>`
function evolveCard(i){
 const r=Math.floor(i/3),rank=archive().cards[i]
 improve(i)
 if(archive().cards[i]!==rank&&![0,1,2].some(k=>{const c=cardCost(r*3+k);return c&&c<=archive().dust}))folio=nextFolio(r)
 signature='';commit()
}
function collection(){
 const a=archive(),r=folio??region()
 const tabs=['Cartas '+a.cards.filter(Boolean).length+'/48','Relíquias '+a.owned.length+'/16']
 const title=`<div class="row vaultHead"><div>${tabs.map((n,i)=>`<button class="${shelf===i?'on':''}" onclick="shelf=${i};signature='';render()">${n}</button>`).join('')}</div><b>✦ ${a.dust} de pó</b></div>`
 const list=a.history.slice(0,3).map(t=>`<div>◇ ${t}</div>`).join('')
 const footer=`<p>Compartilhado por todas as classes deste save. Sobrevive ao renascimento e fica fora da venda automática.</p><div class=mini>${list}</div>`
 if(shelf)return title+`<p>Ative duas relíquias. A troca fica bloqueada em Fendas e chefes. Repetidas rendem 8 de pó.</p>
 <div class=bonds>${[0,1].map(k=>{const j=a.sockets[k];return j==null?'<div>◇ Espaço livre</div>':`<button ${s.rift||s.boss?'disabled':''} onclick="equipRelic(${j});commit()">${token(j)}${relics[j][0]} ×</button>`}).join('')}</div>
 <p>Chance da relíquia local por monstro ${pct((relicRate))} · guardião ${pct((guardianRate))} · próximo Cofre ${pct(nextVaultRate())}. Após 4 Cofres vencidos sem relíquia, o próximo garante a da região.</p>
 <div class=hoard>${relics.map(([name,bonus],j)=>`<button data-relic="${j}" class="${worn(j)?'on':''} ${a.owned.includes(j)?'':'unknown'}" ${s.rift||s.boss||!a.owned.includes(j)||(!worn(j)&&a.sockets.length===2)?'disabled':''} onclick="equipRelic(${j});commit()">${token(j)}<b>${name}</b><span>${bonus}</span><small>${worn(j)?'Ativa':a.owned.includes(j)?'Guardada':areas[j][0]}</small></button>`).join('')}</div>`+footer
 return title+`<div class=perks>${a.stats.map((v,j)=>`<span><b>+${num(v)}${j===1?'':'%'}</b> ${cardStats[j]}</span>`).join('')}</div>
 <div class="row folio"><button aria-label="Região anterior" onclick="folio=${(r+N-1)%N};signature='';render()">‹</button>
 ${chooser('folio',areas.map(([n],i)=>(i+1)+' · '+n+' ('+a.cards.slice(3*i,3*i+3).filter(Boolean).length+'/3)'),r,'folio=+this.value')}
 <button aria-label="Próxima região" onclick="folio=${(r+1)%N};signature='';render()">›</button></div>
 <div class=row><label>Após evoluir ${chooser('pageMode',['Ficar aqui','Próxima região','Menor custo'],s.cardMode??1,'s.cardMode=+this.value')}</label><button onclick="folio=nextFolio(${r},2);signature='';render()">Buscar evolução</button></div>
 <div class=deck>${[0,1,2].map(j=>{
  const i=r*3+j,k=i%6,rank=a.cards[i],cost=cardCost(i)
  return `<article style="--tone:${ink[j]}" class="${rank?'acquired':'hiddenCard'}">
  <div class=scenery style="background-image:linear-gradient(#06112722,#0a1428bb),var(--${r<8?'atlas':'front'});background-position:center,${r%2?91:9}% ${iPos(r%8)}%">
   <small>${['INCOMUM','RARA','ÉPICA'][j]}</small><canvas data-m="${i}" width=64 height=64></canvas></div>
  <div class=rank>${rank?'★'.repeat(rank)+'☆'.repeat(3-rank):'A descobrir'}</div>
  <strong>${nameOf(i)}</strong>
  <span>+${num(cardPower[k]*(rank||1))}${k===1?'':'%'} ${cardStats[k]}</span>
  <div class=mini>${pct(cardRate(i))} por abate</div>
  ${cost?`<button data-up="${i}" ${a.dust<cost?'disabled':''} onclick="evolveCard(${i})">Evoluir · ${cost} ✦</button>`:`<div class=mini>${rank?'Grau máximo':'Bônus inativo'}</div>`}
  </article>`}).join('')}</div>
 <p>O bônus entra em vigor ao coletar. Graus II e III dobram e triplicam o valor inicial. Cada repetida rende 1 de pó.</p>
 <div class="row localRelic">${token(r)}<div><b>${relics[r][0]}</b><div class=mini>${relics[r][1]}</div></div><button onclick="shelf=1;signature='';render()">${a.owned.includes(r)?'Ver relíquia':'Onde obter'}</button></div>`+footer
}
function updateRift(){
 const a=archive(),r=s.rift
 $('portal').hidden=!!r;$('ritual').hidden=!r
 $('enterRift').disabled=!canRift()
 $('enterRift').textContent='Abrir Fenda · '+a.keys+'/3'
 $('infoRift').textContent=a.result||a.history[0]||(a.keys===3?'Chaves completas':'Próxima chave • '+a.progress+'/40 abates')
 $('infoRift').onclick=()=>{a.result='';folio=null;bookPane(6,true);save()}
 if(!r)return
 $('boss').disabled=true;$('classPick').disabled=true
 $('countRift').textContent=(r.mode?'Cofre':'Cartas')+' · '+Math.min(8,r.kills)+'/8 abates · '+r.seals+'/2 selos · '+(28-r.age)+' turnos'
 $('callRift').textContent=r.seals===2?'Selos completos. Termine a caça.':'Selos automáticos · '+r.seals+'/2'
 $('choices').hidden=true
}
$('enterRift').onclick=()=>{
 if(!canRift())return
 $('riftDialog').dataset.zone=s.a
 $('riftZone').textContent=mapName()
 $('prize').innerHTML=token(region())+relics[region()][0]+(archive().owned.includes(region())?' • repetida, +8 de pó':'')
 $('rate').textContent=pct(nextVaultRate())+' de chance'
 $('badluck').textContent='Cofres vencidos sem relíquia • '+(archive().dry||0)+'/4. A próxima vitória após quatro tentativas sem relíquia garante a peça local.'
 $('riftDialog').showModal()
}
function startTrial(mode){
 $('riftDialog').close()
 if(+$('riftDialog').dataset.zone!==s.a||!openRift(mode)){notice('A caça avançou. Confira a região antes de abrir.');return}
 archive().result='';closePane();commit()
}

let picked=0
function selectNode(n){picked=n;signature='';render()}
function replan(){
 const h=training()
 h.nodes=[];h.guard=false;h.sun=0
 selectNode(0);save()
}
function mapBoard(){
 const center=[50,50]
 const xy=n=>{
  if(n===-1)return center
  const [a,b]=[[36,34],[31,12],[21,34],[12,12],[7,37]][n%5]
  return [(n/5|0)%2?100-a:a,n>=10?98-b:b]
 }
 const nodes=Array.from({length:20},(_,i)=>i)
 const lines=nodes.map(n=>{
  const [x,y]=xy(n),[a,b]=xy(parentOf(n))
  return `<path d="M${a} ${b} L${x} ${y}" stroke="${has(n)?'#ffc467':blocked(n)?'#485773':'#66bfc6'}" stroke-width="${has(n) ? .6 : .36}" />`
 }).join('')
 const buttons=nodes.map(n=>{
  const [x,y]=xy(n),k=n%5===0?affinity[s.hero]*4+n/5:11+n%5
  const name=talent(n)[0]
  return `<button class="node ${has(n)?'known':blocked(n)?'locked':'openNode'} ${picked===n?'picked':''}" style="left:${x}%;top:${y}%;--pos:${k%4*100/3}% ${Math.floor(k/4)*100/3}%" aria-label="${name}" title="${name} • ${talent(n)[1]}" data-node="${n}" onclick="selectNode(${n})"><span>${name}</span></button>`
 }).join('')
 const [name,details]=talent(picked)
 const reason=blocked(picked)
 const available=insightPoints()-learned().length
 const t=training(),total=t.xp+t.r.reduce((sum,r)=>sum+5*r*(r+1)/2,0)
 return `<div id=masteries>
 <div class="row sectionTop"><div><small>${classes[s.hero]} • domínio</small><h2>${available} de ${insightPoints()} pontos livres</h2></div>
 <button id=planReset onclick="replan()">Refazer árvore</button></div>
 <div class=skyboard>
 <svg viewBox="0 0 100 100" preserveAspectRatio=none aria-hidden="true">${lines}</svg>
 <div class=crest><canvas width=80 height=80 id=medal></canvas></div>${buttons}</div>
 <div class="readout"><div><b>${name}</b> <small> / ${picked%5?talent(picked-picked%5)[0]:"Técnica"}</small><div>${details}</div></div>
 ${!picked&&s.hero===0&&has(0)?`<button onclick="stance(!guarded());signature='';commit()" class="${guarded()?'on':'cta'}">${guarded()?'Sair da postura':'Firmar postura'}</button>`:`<button id=study class=cta onclick="unlock(picked);signature='';commit()" ${reason?'disabled':''}>${reason||'Aprender • 1 pt'}</button>`}</div>
 <p>${insightPoints()===10?'Limite de 10 pontos atingido.':(15-total%15)+' essências até o próximo ponto.'}</p><details><summary>Como funciona a árvore?</summary>Escolha um final por ramo. Guardiões resistem a 45% do dano das técnicas de domínio. Refazer devolve os pontos da árvore sem custo.</details></div>`
}

$('guard').onclick=()=>{stance(!guarded());commit()}
$('kite').onchange=e=>{training().kite=e.target.checked;commit()}

function tree(){
 const h=training()
 return `<div class="row sectionTop"><div><small>${classes[s.hero]} • ${h.xp} essência</small><h2>${points()} de 12 pontos de treino</h2></div><button onclick="training().manual=true;respec();commit()">Redistribuir</button></div>
 <div class=schools>${pathsByClass[s.hero].map(([name,d],i)=>`<button ${s.boss?'disabled':''} class="${i===(h.path||0)?'on':''}" onclick="training().path=${i};signature='';commit()"><b>${(h.path||0)===i?'◆ ':'◇ '}${name}</b><span>${d}</span></button>`).join('')}</div>
 <p>${resource[s.hero]} • ${['+14 por golpe e +14 ao sofrer dano','+12 por golpe e +18 em críticos','+14 por golpe e +22 ao conjurar','+16 por golpe e +9 em críticos','+13 por golpe e +7 sob ataque','+14 por golpe e +14 em críticos','+17 por golpe','+14 por golpe e +12 sob ataque','+18 por golpe'][s.hero]}. Aos 100, dispara sua técnica. Escolha duas ativas nos graus 1 e 3.</p>
 <div class=tree>${['Força','Vitalidade','Agilidade','Armadura'].map((n,i)=>`<div><b>${n} · ${h.r[i]}/5</b>
 <small>${['+8% ataque','+30 PV','+3 movimento','+14% resistência'][i]}</small>
 <button class=cta ${!points()||h.r[i]>=5||h.xp<price(i)?'disabled':''} onclick="train(${i});commit()">${h.r[i]>=5?'Máximo':'+ Grau · '+price(i)+' ✦'}</button>
 ${[2*i,2*i+1].map(j=>`<button class="${loadout().includes(j)?'on':''}" ${h.r[i]<(j%2?3:1)||loadout().length===2&&!loadout().includes(j)?'disabled':''} onclick="slot(${j});commit()">${loadout().includes(j)?'✓ ':''}${spells[j]}<small>${descriptions[j]}</small></button>`).join('')}</div>`).join('')}</div>
 ${loadout().length?'<h4>Runas das habilidades</h4>':''}
 ${loadout().map(j=>`<div class=row><b>${spells[j]}</b>${chooser('rune'+j,['Equilíbrio · 12 turnos','Pressa · 9 turnos','Potência · 15 turnos'],rune(j),'(training().runes??={})['+j+']=+this.value')}</div>`).join('')}
 <p>Pressa reduz a duração em 1 turno. Potência estende o efeito em 3 turnos ou aumenta Cura para 55%. Cada abate rende 1 essência e cada chefe rende 10. Redistribuir devolve a essência investida.</p>`
}

function fateAction(op,n){
 if(!changeFate(op,n))return
 signature='';commit()
}
function fatePanel(){
 const h=training(),lock=s.boss||s.rift||s.rest
 const pick=(action,i,name,description,on,locked=false)=>`<button class="${on?'on':''}" aria-pressed="${!!on}" ${lock||locked||on?'disabled':''} onclick="fateAction('${action}',${i})"><b>${on?'◆ ':''}${name}</b><small>${description}</small></button>`
 const next=milestones.find(x=>x[0]>s.cycle)
 return `<section class=fate><label><input type="checkbox" ${!h.manual?'checked':''} onchange="training().manual=!this.checked;signature='';commit()"> Socorro de iniciante</label><p>Com modo iniciante e avanço automático, se o treino estiver vazio após duas mortes ou três falhas no chefe, o herói usa essência para aprender Vitalidade, Força e Armadura até grau 3 e equipa Cura e Rajada. Desmarque para treinar por conta própria.</p><div class=row><b>Ascensão · ${classes[s.hero]}</b><span>${s.cycle} renascimentos</span></div>
 <p>${next?'Próximo marco · '+next[1]+' no '+next[0]+'º renascimento':'Todos os marcos alcançados'}${lock?' · Ajustes liberados após a luta ou recuperação.':''}</p>
 <div class=paths>${vocations[s.hero].map((n,i)=>pick('specialty',i,n,vocationInfo[s.hero][i],i===h.specialty,s.cycle<5)).join('')}</div>
 ${s.cycle>=10?`<div class=paths>${pick('rune',1,'Runa de brasa','+10% ataque',h.sigil===1)}${pick('rune',2,'Runa de pedra','−10% dano recebido',h.sigil===2)}</div>`:''}
 ${s.cycle>=15?`<button ${lock?'disabled':''} onclick="fateAction('page')">Ativas · página ${h.page?'II':'I'} · alternar</button>`:''}
 ${s.cycle>=20?`<button ${lock||h.polish>=5||s.g<refineCost()?'disabled':''} onclick="fateAction('polish')">Refino +${(h.polish||0)*3}% ataque · ${h.polish>=5?'Máximo':'+3% por '+num(refineCost())+' adena'}</button>`:''}
 <details ontoggle="window.fateVisible=this.open" ${window.fateVisible?'open':''}><summary>Trilha de renascimentos</summary>
 ${milestones.map(([k,n,d])=>`<p><b>${s.cycle>=k?'◆':'◇'} ${k} · ${n}</b> — ${d}</p>`).join('')}</details></section>`
}

// Montaria da campanha. O passo acompanha a direção e o ciclo de caminhada.
function drawSteed(d,x,y,left,frame){
 const pixels=[
 '                  c  c  ',
 '                ppdccd  ',
 '               pbbffbdb ',
 '              ppbfbbbedb',
 '           pp ppbfbdbbbb',
 '   ppppbbbbbbppbfbbd ddd',
 ' ccppbbffggggggbfbbd    ',
 ' cp dbfbggcggggbbbd     ',
 'cp  dbbbbbbbbbbbbd      ',
 'p   debbdeedddbebd      ']
 const colors={c:'#9cf9f7',b:'#4c6387',f:'#91accb',p:'#4873b7',d:'#162137',e:'#e9fff4',g:'#c08549'}
 d.save();d.translate(Math.round(x),Math.round(y));d.scale(left?-3:3,3)
 for(let k=0;k<4;k++){
  const shift=[0,1,0,-1][(frame+k)%4]
  d.fillStyle=k%2?colors.b:colors.d;d.fillRect((k<2?-7:3)+k%2*2,-5,2,3)
  d.fillRect((k<2?-7:3)+k%2*2+shift,-3,2,2);d.fillStyle=colors.c;d.fillRect((k<2?-7:3)+k%2*2+shift,-1,2,1)
 }
 pixels.forEach((r,i)=>[...r].forEach((v,j)=>{if(colors[v]){d.fillStyle=colors[v];d.fillRect(j-12,i-14,1,1)}}))
 d.restore()
}
