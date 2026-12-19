const $=k=>document.getElementById(k), num=n=>n.toLocaleString('pt-BR'),image=url=>{let a=new Image();a.src=url;return a};
const atlasURL=URL.createObjectURL(new Blob([Uint8Array.from(atob(atlas.split(',')[1]),v=>v.charCodeAt(0))],{type:'image/png'}));document.documentElement.style.setProperty('--atlas','url('+atlasURL+')');
const bg=image(atlas),heroes=chars.map(image),monsters=areas.flatMap(x=>x[1].map(m=>image(m[1]))),big=giants.map(image);
const bar=(n,m,color='#f7bf66')=>'<div class="bar"><div style="width:'+Math.min(100,100*n/m)+'%;background:'+color+'"></div></div>';
const tones=['#bad1ee','#69c4ff','#de93ff','#ffc560'],symbols=['⚔','👕','💍','📿','🛡','🏹','📖','🪖','👢','🧤','🧥','🎗'];
let tab=0,signature='',audio=false;
function notice(str){$('notice').hidden=false;$('notice').textContent=str+'   ×';$('notice').onclick=()=>$('notice').hidden=true}
try{
 const data=JSON.parse(localStorage.getItem(keys));if(data){s=data;migrateGear()}
 else{
 const old=JSON.parse(localStorage.getItem('idle1'));
 if(old){for(const k of ['hero','lv','x','g','w','book','k','a','paused','auto'])s[k]=old[k];s.wins=s.a;if(old.pet>=0)s.party=[old.pet];notice('Progresso do protótipo recuperado.')}
 }
}catch{notice('Não foi possível recuperar o progresso.')}
function save(){try{localStorage.setItem(keys,JSON.stringify(s))}catch{notice('O navegador não permitiu salvar.')}}
function commit(){save();render()}
function party(i){if(s.book[i]<3)return;if(s.party.includes(i))s.party=s.party.filter(n=>n!==i);else if(s.party.length<2)s.party.push(i);else notice('Remova um aliado para abrir uma vaga.');commit()}
function card(it,bag=false){
 let {j,q,v,uid}=it;
 return '<div class=item style="color:'+tones[q]+'"><div class=art>'+symbols[j]+'</div><span>'+slots[j]+' • '+quality[q]+'<div class=mini>+'+v+([0,7,8,11].includes(j)?' ':'% ')+effects[j]+(bag?' ('+(v-value(j)>=0?'+':'')+(v-value(j))+')':'')+'</div></span>'+(bag?'<button onclick="equip('+uid+');commit()">Usar</button><button onclick="sell('+uid+');commit()">◈ '+v*2+'</button>':'')+'</div>'
}
function render(){
 $('gold').textContent='◈ '+num(s.g)+' adena';
 $('pause').textContent=s.paused?'▶ Retomar':'Ⅱ  Caçando';
 $('zone').textContent=areas[s.a][0];$('region').textContent='Ciclo '+(s.cycle+1)+' · Região 0'+(s.a+1)+' / 08';
 $('victim').innerHTML=(s.boss?'♛ ':'')+nameNow()+' · '+num(s.left||hp())+' PV'+bar(s.left||hp(),hp(),'#ff677a');
 $('progress').textContent=s.boss?s.boss+' golpes restantes':s.a<s.wins?'✓ Área dominada':Math.min(s.k[s.a],req())+' / '+req()+' abates';
 $('auto').checked=s.auto;$('track').innerHTML=s.boss?bar(s.boss,15,'#fc6d72'):bar(s.k[s.a],req());
 $('boss').disabled=s.wins!==8&&(!!s.boss||s.a<s.wins||s.k[s.a]<req());$('boss').className='cta';
 $('boss').textContent=s.wins===8?(eligible()?'✦ Renascer · '+num(fee()):'Faltam '+num(fee()-s.g)+' adena'):s.boss?'♛ '+bosses[s.a]:s.a<s.wins?'Guardião vencido':s.retreat&&s.auto?'Nova tentativa em '+s.retreat+' abates':'Desafiar guardião';
 $('boost').textContent=s.boost?'Fúria • '+s.boost+' golpes':s.charge===60?'✦ Ativar fúria ×2':'✦ Fúria • '+Math.floor(s.charge/60*100)+'%';$('boost').disabled=s.paused||s.charge<60;
 if(!$('classPick')){
 $('char').innerHTML='<div class=row><h3>Seu herói</h3><b id=level></b></div><canvas class=hero width=70 height=65 id=portrait></canvas><select id=classPick>'+classes.map(n=>'<option>'+n+'</option>').join('')+'</select><div id=stats></div><button id=forge></button>';
 $('classPick').onchange=e=>{s.hero=e.target.selectedIndex;commit()};
 $('forge').onclick=()=>{forge();commit()};
 $('quest').innerHTML='<h3>Contrato da guilda</h3><div id=goal></div><button id=claim class=cta>Resgatar</button>';
 $('claim').onclick=()=>{claim();commit();if(audio)Sound.play('level')};
 }
 $('classPick').selectedIndex=s.hero;$('level').textContent='Nv. '+s.lv;
 $('stats').innerHTML='<div class=row><small>XP</small><span>'+s.x+' / '+need()+'</span></div>'+bar(s.x,need(),'#6ee1c7')+'<div class=row>Legado<b>+'+s.cycle*35+'%</b></div><div class=row>Ataque<b>'+num(atk())+'</b></div><div class=row>Crítico<b>'+critical()+'%</b></div><div class=row>Adena extra<b>+'+(bonus(1)+value(1))+'%</b></div><p>'+['Ataque duplo a cada 5 golpes.','Ataque duplo a cada 3 golpes.','Ataque triplo a cada 4 golpes.'][s.hero]+'</p><hr><div class=row>Forja da arma <b>+'+s.w+'</b></div>';
 $('forge').textContent='ATQ +16% • ◈ '+num(cost());$('forge').disabled=s.g<cost();
 $('goal').innerHTML='<p>Derrote '+contract()+' monstros no total.</p><b>'+Math.min(kills(),contract())+' / '+contract()+'</b>'+bar(kills(),contract())+'<p>◈ '+40*(s.quest+1)+' adena + peça épica</p>';
 $('claim').disabled=kills()<contract();
 $('log').replaceChildren(...s.log.map(v=>{let d=document.createElement('div');d.textContent=v;return d}));
 const h=training()
 $('kite').checked=h.kite
 $('health').innerHTML='♥ '+(s.life??maxLife())+' / '+maxLife()+bar(s.life??maxLife(),maxLife(),'#59e8aa')
 $('danger').textContent=s.rest?'Derrota • retorno em '+Math.ceil(s.rest*.9)+'s':s.boss?'Guardião':field().ambush?'⚠ Emboscada':'Patrulha'
 $('actions').textContent=loadout().map(i=>spells[i]+(active(i)?' ✦':' '+Math.max(0,(h.next?.[i]||0)-s.turn)).toString()).join(' · ')
 if(s.rest){$('boss').disabled=true;$('boost').disabled=true}
 const hash=[tab,tab===3?s.g:0,tab===5?[h.xp,h.r,h.slots,h.deaths]:0,tab===4?JSON.stringify(guild()):"",s.a,s.wins,!!s.boss,s.bag.map(x=>x.uid),s.gear.map(x=>x?.uid),s.party,s.book,s.cycle].join('|');
 if(hash===signature)return;
 signature=hash;
 $('map').innerHTML=areas.map(([n],i)=>'<button '+(s.boss||i>s.wins?'disabled':'')+' class="'+(i===s.a?'on':'')+'" onclick="travel('+i+');s.auto=false;commit()"><i style="background-image:var(--atlas);background-position:'+(i%2?83:17)+'% '+iPos(i)+'%"></i><span>'+n.replace('Talking Island, Eastern Territory','Talking Island East')+'</span>'+(i<s.wins?'✓':i===s.a?'◆':i>s.wins?'⌑':'›')+'</button>').join('');
 $('tabs').innerHTML=['Equipar','Mochila ('+s.bag.length+')','Aliados '+s.party.length+'/2','Legado','Expedições','Talentos'].map((n,i)=>'<button class="'+(tab===i?'on':'')+'" onclick="tab='+i+';render()">'+n+'</button>').join('');
 const panel=$('panel'),scroll=panel.dataset.tab==tab?panel.scrollTop:0;panel.dataset.tab=tab;
 if(!tab)panel.innerHTML='<p><label><input type=checkbox '+(s.smart?'checked':'')+' onchange="s.smart=this.checked;commit()"> Equipar automaticamente peças melhores ao coletar</label></p><div class="slots kit">'+s.gear.map((g,j)=>g?card(g):'<div class=item><div class=art>'+symbols[j]+'</div><span>'+slots[j]+'<div class=mini>'+effects[j]+' · '+nameOf(s.a*3+j%3)+'</div></span></div>').join('')+'</div>';
 if(tab===1)panel.innerHTML='<p>Use ou venda por adena. Os parênteses mostram a diferença para a peça atual. Limite de 24 itens.</p>'+s.bag.slice().reverse().map(o=>card(o,true)).join('');
 if(tab===2)panel.innerHTML='<p>Recrute com três abates. Cada aliado fica mais forte com a caça.</p><div class=slots>'+s.book.map((n,i)=>'<button class="item '+(s.party.includes(i)?'on':'')+'" onclick="party('+i+')" '+(n<3?'disabled':'')+'><canvas width=64 height=64 data-m="'+i+'"></canvas><span>'+nameOf(i)+'<div class=mini>'+(n<3?n+'/3':(s.party.includes(i)?'✓ ':'')+'+'+strength(i)+'% '+effects[i%3])+'</div></span></button>').join('')+'</div>';
 if(tab===3){
  const ready=eligible()
  panel.innerHTML=`<div class=row><h3>Ciclo ${s.cycle+1}</h3><b>${s.wins}/8 guardiões</b></div>
  ${bar(s.wins,8)}
  <p>${s.wins===8?(ready?'Você pode renascer agora.':'Orryx derrotado. Faltam '+num(fee()-s.g)+' adena.'):'Próximo guardião • '+bosses[s.wins]+' em '+areas[s.wins][0]+'. Derrote os oito para renascer.'}</p>
  <div class=row><b>◈ ${num(s.g)} / ${num(fee())} adena</b><span>Próximo custo • ${num(fee()+1250)}</span></div>${bar(s.g,fee())}
  <div class=row><b>Ataque base +${35*s.cycle}% → +${35*(s.cycle+1)}%</b><button class=cta onclick="openRebirth()" ${ready?'':'disabled'}>Renascer</button></div>`
 }
 if(tab===5)panel.innerHTML=tree()
 if(tab===4){
 if(panel.contains(document.activeElement)&&document.activeElement.tagName==='SELECT'){signature='';return}
 panel.innerHTML=squad()
 }
 panel.scrollTop=scroll;
}
function iPos(i){return Math.floor(i/2)*100/3}
$('pause').onclick=()=>{s.paused=!s.paused;s.t=Date.now();commit()};
function openRebirth(){
 if(!eligible()){tab=3;render();return}if($('rebirth').open)return
 $('rebTitle').textContent='Renascer no ciclo '+(s.cycle+2)+'?'
 $('rebBonus').textContent='Ataque base permanente  +'+35*s.cycle+'% → +'+35*(s.cycle+1)+'%'
 $('rebBonus').textContent+=' • Custo de '+num(fee())+' adena'
 $('rebirth').showModal()
}
$('boss').onclick=()=>{if(s.wins===8)return openRebirth();challenge();commit()}
$('cancelRebirth').onclick=()=>$('rebirth').close()
$('acceptRebirth').onclick=()=>{
 if(!$('rebirth').open||!eligible())return
 $('rebirth').close()
 ascend();tab=3;commit()
 notice('✦ Ciclo '+(s.cycle+1)+' iniciado • +'+35*s.cycle+'% de ataque base')
 $('zone').scrollIntoView({block:'nearest'})
}
$('boost').onclick=()=>{s.charge=0;s.boost=10;commit()};
$('auto').onchange=e=>{s.auto=e.target.checked;commit()};
$('sound').onclick=()=>{audio=!audio;Sound.mute(!audio);Sound.start();Sound.scene(0);$('sound').textContent=audio?'Som ligado':'Som desligado'};
$('help').onclick=()=>$('guide').showModal();
function advance(){
 const old=kills(),level=s.lv,g=s.g,turn=s.turn;
 const n=catchup(Date.now());
 if(n>30)notice('Volta à caça • '+(kills()-old)+' abates • +'+num(s.g-g)+' adena • +'+(s.lv-level)+' níveis');
 if(n&&audio){Sound.scene(s.a%3);Sound.boss(!!s.boss);Sound.play(level<s.lv?'level':kills()>old?'kill':['slash','arrow','bolt'][s.hero])}
 if(n)commit()
}
const c=$('fight').getContext('2d');
function squad(){
 const g=guild(),jobs=['Mina','Bosque','Templo']
 return '<div class=squad>'+jobs.map((job,i)=>{
 const j=g.jobs[i],n=g.rank[i],rate=g.jobs.reduce((a,x,k)=>a+(x===i?(i===k?3:2):0),0)
 return `<div class="agent"><div class="land" style="background-position:center,${j===0?100:0}% ${[33.33,0,66.67][j]}%"><canvas width="80" height="80" data-worker="${3+i}"></canvas></div>
 <b>${['Borin','Lyra','Gorun'][i]}</b><select aria-label="Destino de ${['Borin','Lyra','Gorun'][i]}" onchange="guild().jobs[${i}]=+this.value;this.blur();commit()">${jobs.map((x,k)=>'<option value="'+k+'" '+(k===j?'selected':'')+'>'+x+(k===i?' ★':'')+'</option>').join('')}</select>
 <small>${['Minério','Seiva','Cristal'][i]} ×${g.stock[i]} · ${rate?Math.ceil((90-g.time[i])*.9/rate)+'s':'—'}</small>${bar(g.time[i],90,'#72e5bc')}
 <b>${['Dano em chefes','Adena','Recarga da fúria'][i]}</b>+${[8,10,10][i]*n}%
 <button class=cta onclick="upgrade(${i});commit()" ${n>=10||g.stock[i]<=n?'disabled':''}>${n>=10?'Máximo':'Evoluir · '+(n+1)}</button></div>`
 }).join('')+'</div><p>★ Especialidade rende 50% a mais. Concentre a equipe em um destino para acelerar a produção. Melhorias sobrevivem ao renascimento.</p>'
}

let pack=[],fieldKey='',frozen=performance.now(),lastPaint=frozen,impact=null
function draw(){
 const turn=s.turn,prev=pack[0]
 advance()
 if(turn!==s.turn&&prev)impact={x:prev.x,y:prev.y,time:performance.now()}
 let t=s.paused?0:Math.min(1,(Date.now()-s.t)/900),frame=Math.floor(7.99*t);
 const now=s.paused?frozen:performance.now()
 frozen=now
 const f=field(),mix=(a,b)=>a+(b-a)*(s.paused?1:t)
 const X=mix(f.ox,f.x),Y=mix(f.oy,f.y)
 pack=f.m.map(m=>({...m,x:mix(m.ox,m.x),y:mix(m.oy,m.y)}))
 if(bg.naturalWidth)c.drawImage(bg,s.a%2*768+68,(s.a>>1)*256+4,632,248,0,0,768,400)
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
 const walk=Math.floor(now/100)%8
 pack.forEach((m,j)=>{
  const dx=m.x-X,dy=m.y-Y
  m.a=Math.atan2(dy,dx)
  const to=1;m.p=active(5)||s.rest?1:0.5
  const idx=s.boss?bossArt[s.a]:3*s.a+m.n%3
  const row=Math.abs(dx)>Math.abs(dy)?(dx>0?1:2):(dy>0?3:0)
  const w=s.boss?129:j?75:91
  sprites.push([m.y,()=>{
   if(!j)ring(m.x,m.y,28+Math.sin(now/130)*3,'#ff5145',4)
   const f=Math.floor(now/90)%24
   if(idx<0)unit(big[-idx-1],m.x,m.y,w,192,f%6,Math.floor(f/6))
   else unit(monsters[idx],m.x,m.y,w,64,m.p<to?(walk+j)%8:Math.floor(now/290)%8,row)
   if(!j||f.ambush&&f.age%24<3){
    c.font='bold 24px dm';c.lineWidth=5;c.strokeStyle='#45112b';c.fillStyle='#ffdd76';c.textAlign='center'
    c.strokeText('!',m.x,m.y-w*.68);c.fillText('!',m.x,m.y-w*.68)
   }
  }])
 })
 const target=pack[0],a=target.a
 const lunge=!s.rest&&s.hero===0?Math.sin(t*Math.PI)**4*15:0
 sprites.push([Y,()=>{
  ring(X,Y,24,s.hit?'#ff5656':'#71ffff')
  if(active(2))ring(X,Y,46,'#69bfff')
  const dx=f.x-f.ox,dy=f.y-f.oy,moving=!s.rest&&!s.paused&&t<.64&&(dx||dy)
  const row=Math.abs(dx)>Math.abs(dy)?(dx>0?7:6):(dy>0?5:8)
  unit(heroes[s.hero],X+lunge*Math.cos(a),Y+lunge*Math.sin(a),98,80,s.rest?7:moving?walk:frame,s.rest?12:s.paused?0:moving?row:s.hero===2?10:9,!moving&&target.x>X)
 }])
 s.party.forEach((i,j)=>sprites.push([Y+52,()=>{ring(X-46+92*j,Y+52,20,'#68ffc1');unit(monsters[i],X-46+92*j,Y+52,72,64,walk,3)}]))
 sprites.sort((a,b)=>a[0]-b[0]).forEach(v=>v[1]())
 if(!s.rest&&!s.paused&&t>.45){
  const p=Math.min(1,(t-.45)*2),x=X+(target.x-X)*p,y=Y+(target.y-Y)*p-34
  c.save();c.shadowBlur=14;c.shadowColor=c.strokeStyle=['#ffe58d','#65ffdb','#ce8fff'][s.hero]
  c.lineWidth=6;c.beginPath();c.moveTo(x-40*Math.cos(a),y-40*Math.sin(a));c.lineTo(x,y);c.stroke();c.restore()
 }
 c.save()
 c.fillStyle='#08152a';c.fillRect(X-26,Y+12,52,7)
 c.fillStyle='#45edac';c.fillRect(X-25,Y+13,50*(s.life??maxLife())/maxLife(),5)
 if(s.hit||s.rest){
 c.textAlign='center';c.font='bold 18px dm';c.lineWidth=4;c.strokeStyle='#250922';c.fillStyle='#ff9386'
 const label=s.rest?'Retorno em '+Math.ceil(s.rest*.9)+'s':'−'+s.hit+' PV'
 c.strokeText(label,X,Y-72);c.fillText(label,X,Y-72)
 }
 c.restore()
 if(!s.rest&&impact&&now-impact.time<550){
  const p=(now-impact.time)/550
  c.save();c.globalAlpha=1-p*p;c.textAlign='center';c.font='bold 27px dm';c.lineWidth=5;c.strokeStyle='#161627';c.fillStyle=s.crit?'#ffce59':'white'
  const txt='−'+s.damage,y=impact.y-54-p*42
  c.strokeText(txt,impact.x,y);c.fillText(txt,impact.x,y);c.restore()
 }
 for(const el of document.querySelectorAll('[data-worker]')){
 const d=el.getContext('2d'),im=heroes[+el.dataset.worker];d.clearRect(0,0,80,80)
 if(im.naturalWidth)d.drawImage(im,frame*80,s.paused?0:240,80,80,0,0,80,80)
 }
 for(let el of document.querySelectorAll('[data-m],#portrait')){
 const d=el.getContext('2d');d.clearRect(0,0,70,65);const m=el.dataset.m,im=m?monsters[m]:heroes[s.hero];if(im.naturalWidth){const z=m?64:80;d.drawImage(im,frame*z,0,z,z,m?0:-5,0,z,z)}}
 requestAnimationFrame(draw)
}
$('kite').onchange=e=>{training().kite=e.target.checked;commit()}
advance();commit();draw();window.onpagehide=save;
function tree(){
 const h=training()
 return `<div class=row><b>✦ ${h.xp} essência · ${points()}/12 pontos livres</b><button onclick="respec();commit()">Redistribuir</button></div>
 <p>+1 essência por abate, +10 por chefe. Escolha até duas ativas automáticas. Libere nos graus 1 e 3. Redistribuir devolve toda a essência.</p>
 <div class=tree>${['Força','Vitalidade','Agilidade','Armadura'].map((n,i)=>`<div><b>${n} · ${h.r[i]}/5</b>
 <small>${['+8% ataque','+30 PV','+3 movimento','+14% resistência'][i]}</small>
 <button class=cta ${!points()||h.r[i]>=5||h.xp<price(i)?'disabled':''} onclick="train(${i});commit()">${h.r[i]>=5?'Máximo':'+ Grau · '+price(i)+' ✦'}</button>
 ${[2*i,2*i+1].map(j=>`<button class="${loadout().includes(j)?'on':''}" ${h.r[i]<(j%2?3:1)||loadout().length===2&&!loadout().includes(j)?'disabled':''} onclick="slot(${j});commit()">${loadout().includes(j)?'✓ ':''}${spells[j]}<small>${descriptions[j]}</small></button>`).join('')}</div>`).join('')}</div>
 <p>Derrotas • ${h.deaths}. Ao cair, você retorna em 11 s sem perder itens. Talentos permanecem ao renascer.</p>`
}
