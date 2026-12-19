const $=k=>document.getElementById(k), num=n=>n.toLocaleString('pt-BR'),image=url=>{let a=new Image();a.src=url;return a};
const atlasURL=URL.createObjectURL(new Blob([Uint8Array.from(atob(atlas.split(',')[1]),v=>v.charCodeAt(0))],{type:'image/png'}));document.documentElement.style.setProperty('--atlas','url('+atlasURL+')');
const bg=image(atlas),heroes=chars.map(image),monsters=areas.flatMap(x=>x[1].map(m=>image(m[1]))),big=giants.map(image);
const bar=(n,m,color='#f7bf66')=>'<div class="bar"><div style="width:'+Math.min(100,100*n/m)+'%;background:'+color+'"></div></div>';
const tones=['#bad1ee','#69c4ff','#de93ff','#ffc560'],symbols=['⚔','♜','◉'],labels=['ATQ','adena','crítico'];
let tab=4,signature='',audio=false;
function notice(str){$('notice').hidden=false;$('notice').textContent=str+'   ×';$('notice').onclick=()=>$('notice').hidden=true}
try{
 const data=JSON.parse(localStorage.getItem(keys));if(data)s=data;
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
 return '<div class=item style="color:'+tones[q]+'"><div class=art>'+symbols[j]+'</div><span>'+slots[j]+' • '+quality[q]+'<div class=mini>+'+v+(j?'% ':' ')+effects[j]+(bag?' ('+(v-value(j)>=0?'+':'')+(v-value(j))+')':'')+'</div></span>'+(bag?'<button onclick="equip('+uid+');commit()">Usar</button><button onclick="sell('+uid+');commit()">◈ '+v*2+'</button>':'')+'</div>'
}
function render(){
 $('gold').textContent='◈ '+num(s.g)+' adena';
 $('pause').textContent=s.paused?'▶ Retomar':'Ⅱ  Caçando';
 $('zone').textContent=areas[s.a][0];$('region').textContent='Território 0'+(s.a+1)+' / 08';
 $('victim').innerHTML=(s.boss?'♛ ':'')+nameNow()+' · '+num(s.left||hp())+' PV'+bar(s.left||hp(),hp(),'#ff677a');
 $('progress').textContent=s.boss?s.boss+' golpes restantes':s.a<s.wins?'✓ Área dominada':Math.min(s.k[s.a],req())+' / '+req()+' abates';
 $('auto').checked=s.auto;$('track').innerHTML=s.boss?bar(s.boss,15,'#fc6d72'):bar(s.k[s.a],req());
 $('boss').disabled=!!s.boss||s.a<s.wins||s.k[s.a]<req();$('boss').className='cta';
 $('boss').textContent=s.wins===8?'Torre conquistada':s.boss?'♛ '+bosses[s.a]:s.a<s.wins?'Guardião vencido':s.retreat&&s.auto?'Nova tentativa em '+s.retreat+' abates':'Desafiar guardião';
 $('boost').textContent=s.boost?'Fúria • '+s.boost+' golpes':s.charge===60?'✦ Ativar fúria ×2':'✦ Fúria • '+Math.floor(s.charge/60*100)+'%';$('boost').disabled=s.paused||s.charge<60;
 if(!$('classPick')){
 $('char').innerHTML='<div class=row><h3>Seu herói</h3><b id=level></b></div><canvas class=hero width=70 height=65 id=portrait></canvas><select id=classPick>'+classes.map(n=>'<option>'+n+'</option>').join('')+'</select><div id=stats></div><button id=forge></button>';
 $('classPick').onchange=e=>{s.hero=e.target.selectedIndex;commit()};
 $('forge').onclick=()=>{forge();commit()};
 $('quest').innerHTML='<h3>Contrato da guilda</h3><div id=goal></div><button id=claim class=cta>Resgatar</button>';
 $('claim').onclick=()=>{claim();commit();if(audio)Sound.play('level')};
 }
 $('classPick').selectedIndex=s.hero;$('level').textContent='Nv. '+s.lv;
 $('stats').innerHTML='<div class=row><small>XP</small><span>'+s.x+' / '+need()+'</span></div>'+bar(s.x,need(),'#6ee1c7')+'<div class=row>Ataque<b>'+num(atk())+'</b></div><div class=row>Crítico<b>'+critical()+'%</b></div><div class=row>Adena extra<b>+'+(bonus(1)+value(1))+'%</b></div><p>'+['Ataque duplo a cada 5 golpes.','Ataque duplo a cada 3 golpes.','Ataque triplo a cada 4 golpes.'][s.hero]+'</p><hr><div class=row>Forja da arma <b>+'+s.w+'</b></div>';
 $('forge').textContent='ATQ +16% • ◈ '+num(cost());$('forge').disabled=s.g<cost();
 $('goal').innerHTML='<p>Derrote '+contract()+' monstros no total.</p><b>'+Math.min(kills(),contract())+' / '+contract()+'</b>'+bar(kills(),contract())+'<p>◈ '+40*(s.quest+1)+' adena + peça épica</p>';
 $('claim').disabled=kills()<contract();
 $('log').replaceChildren(...s.log.map(v=>{let d=document.createElement('div');d.textContent=v;return d}));
 const hash=[tab,tab===4?JSON.stringify(guild()):"",s.a,s.wins,!!s.boss,s.bag.map(x=>x.uid),s.gear.map(x=>x?.uid),s.party,s.book,s.cycle].join('|');
 if(hash===signature)return;
 signature=hash;
 $('map').innerHTML=areas.map(([n],i)=>'<button '+(s.boss||i>s.wins?'disabled':'')+' class="'+(i===s.a?'on':'')+'" onclick="travel('+i+');s.auto=false;commit()"><i style="background-image:var(--atlas);background-position:'+(i%2?83:17)+'% '+iPos(i)+'%"></i><span>'+n.replace('Talking Island, Eastern Territory','Talking Island East')+'</span>'+(i<s.wins?'✓':i===s.a?'◆':i>s.wins?'⌑':'›')+'</button>').join('');
 $('tabs').innerHTML=['Equipar','Mochila ('+s.bag.length+')','Aliados '+s.party.length+'/2','Legado','Expedições'].map((n,i)=>'<button class="'+(tab===i?'on':'')+'" onclick="tab='+i+';render()">'+n+'</button>').join('');
 const panel=$('panel'),scroll=panel.dataset.tab==tab?panel.scrollTop:0;panel.dataset.tab=tab;
 if(!tab)panel.innerHTML='<p><label><input type=checkbox '+(s.smart?'checked':'')+' onchange="s.smart=this.checked;commit()"> Equipar automaticamente peças melhores ao coletar</label></p><div class=slots>'+s.gear.map((g,j)=>g?card(g):'<div class=item><div class=art>'+symbols[j]+'</div><span>'+slots[j]+'<div class=mini>'+nameOf(s.a*3+j)+'</div></span></div>').join('')+'</div>';
 if(tab===1)panel.innerHTML='<p>Use ou venda por adena. Os parênteses mostram a diferença para a peça atual. Limite de 24 itens.</p>'+s.bag.slice().reverse().map(o=>card(o,true)).join('');
 if(tab===2)panel.innerHTML='<p>Recrute com três abates. Cada aliado fica mais forte com a caça.</p><div class=slots>'+s.book.map((n,i)=>'<button class="item '+(s.party.includes(i)?'on':'')+'" onclick="party('+i+')" '+(n<3?'disabled':'')+'><canvas width=64 height=64 data-m="'+i+'"></canvas><span>'+nameOf(i)+'<div class=mini>'+(n<3?n+'/3':(s.party.includes(i)?'✓ ':'')+'+'+strength(i)+'% '+labels[i%3])+'</div></span></button>').join('')+'</div>';
 if(tab===3)panel.innerHTML='<h3>Ciclo '+(1+s.cycle)+' • '+s.wins+'/8 guardiões</h3><p>Ao vencer Orryx, recomece com sua coleção, equipe de aliados e +35% de ataque base por ciclo. A forja, os itens, o nível, a adena e os contratos reiniciam.</p><button onclick="if(confirm(\'Reiniciar a jornada com o bônus permanente?\')){ascend();commit()}" '+(s.wins===8?'':'disabled')+'>Renascer</button>';
 if(tab===4){
 if(panel.contains(document.activeElement)&&document.activeElement.tagName==='SELECT'){signature='';return}
 panel.innerHTML=squad()
 }
 panel.scrollTop=scroll;
}
function iPos(i){return Math.floor(i/2)*100/3}
$('pause').onclick=()=>{s.paused=!s.paused;s.t=Date.now();commit()};
$('boss').onclick=()=>{challenge();commit()};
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

function draw(){
 advance();
 let t=s.paused?0:Math.min(1,(Date.now()-s.t)/900),frame=Math.floor(7.99*t);
 if(bg.naturalWidth)c.drawImage(bg,(s.a%2)*768+2,Math.floor(s.a/2)*256+2,764,252,0,0,768,256);
 function unit(im,x,w,size,f,row,flip=false){
 if(!im.naturalWidth)return;
 c.save();c.imageSmoothingEnabled=false;c.translate(x,204);if(flip)c.scale(-1,1);
 c.fillStyle='#080e1b69';c.beginPath();c.ellipse(0,0,w*.18,9,0,0,7);c.fill();
 c.drawImage(im,f*size,row*size,size,size,-w/2,-w*.79,w,w);c.restore()}
 s.party.forEach((i,j)=>unit(monsters[i],87+j*68,93,64,frame,2));
 const leap=Math.sin(Math.PI*t)**3;
 unit(heroes[s.hero],252+(s.hero===0?168:23)*leap,208,80,frame,s.paused?0:s.hero===2?10:9,true);
 let idx=s.boss?bossArt[s.a]:id(),f=Math.floor((s.turn%3+t)*8)%24;
 if(idx<0)unit(big[-idx-1],526,202,192,f%6,Math.floor(f/6));
 else unit(monsters[idx],525+8*leap,s.boss?201:148,64,frame,1);
 if(!s.paused){
 let x=264+250*Math.min(1,t*1.7);
 c.save();c.shadowBlur=16;c.shadowColor=c.fillStyle=['#fff0a0','#6affbc','#cc8eff'][s.hero];c.fillRect(x-46,150,46,5);c.fillStyle='white';c.fillRect(x-14,148,16,9);c.restore();
 if(s.damage&&t<.85){c.textAlign='center';c.font='bold 30px px';c.lineWidth=5;c.strokeStyle='#161627';c.fillStyle=s.crit?'#ffce59':'white';let txt=(s.crit?'✦ ':'−')+s.damage;c.strokeText(txt,515,120-t*50);c.fillText(txt,515,120-t*50)}
 }
 for(const el of document.querySelectorAll('[data-worker]')){
 const d=el.getContext('2d'),im=heroes[+el.dataset.worker];d.clearRect(0,0,80,80)
 if(im.naturalWidth)d.drawImage(im,frame*80,s.paused?0:240,80,80,0,0,80,80)
 }
 for(let el of document.querySelectorAll('[data-m],#portrait')){
 const d=el.getContext('2d');d.clearRect(0,0,70,65);const m=el.dataset.m,im=m?monsters[m]:heroes[s.hero];if(im.naturalWidth){const z=m?64:80;d.drawImage(im,frame*z,0,z,z,m?0:-5,0,z,z)}}
 requestAnimationFrame(draw)
}
advance();commit();draw();window.onpagehide=save;
