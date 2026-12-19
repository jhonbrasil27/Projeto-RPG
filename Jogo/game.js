(() => {
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'),menu=$('menu'),hud=$('hud'),topbar=$('top');
const E=Eclipse, {heroes,stages}=E;
const path={
 audio:'M1 9H5L11 4V20L5 15H1ZM15 8Q19 12 15 16M18 4Q26 12 18 20',
 mute:'M1 9H5L11 4V20L5 15H1ZM16 9L22 15M16 15L22 9',
 full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 pause:'M6 4H9V20H6ZM15 4H18V20H15Z',
 back:'M10 5L3 12L10 19M3 12H21',
 sword:'M3 21L9 15M4 12L12 20M8 13L17 4L21 3L20 7L11 16',
 bow:'M3 5Q18 4 19 21L3 5ZM4 20L21 3M15 4L21 3L20 9',
 staff:'M3 21L14 10M14 10L11 5L18 2L22 6L19 13ZM14 6L18 6M16 4V8',
 book:'M12 6Q8 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q16 3 12 6V20',
 bolt:'M14 2L4 14H11L10 22L20 10H13Z',
 dash:'M4 5L11 12L4 19M12 5L19 12L12 19',
 potion:'M9 3H15M10 4V8L5 14V18L8 21H16L19 18V14L14 8V4M6 14H18',
 shield:'M12 2L21 6L19 16L12 22L5 16L3 6ZM12 6V18',
 eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12',
 hour:'M5 3H19M5 21H19M7 3V7L17 17V21M17 3V7L7 17V21',
 heart:'M12 21L2 11V6L5 3H9L12 6L15 3H19L22 6V11Z',
 ring:'M3 14A9 7 0 1 0 21 14A9 7 0 1 0 3 14M8 5L12 1L16 5L12 10Z',
 start:'M7 4L20 12L7 20Z'
};
function ico(key){return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="miter" fill="none"><path d="'+path[key]+'"/></svg>'}
function btn(id,label,cls='btn',icon=''){return '<button type="button" data-do="'+id+'" class="'+cls+'">'+(icon?ico(icon):'')+label+'</button>'}
function tool(id,label,icon=id){return '<button data-do="'+id+'" class="tool" title="'+label+'" aria-label="'+label+'">'+ico(icon)+'</button>'}
const coin='<i class="coin"></i>';
const sigil='<div class="orn"><svg viewBox="0 0 64 44" aria-hidden="true" stroke="#ffcb71" fill="none"><circle cx="32" cy="22" r="14" stroke-width="1.35"/><path fill="#ffce72" stroke="none" d="M32 0L35 17L45 22L35 26L32 44L29 26L19 22L29 17ZM0 22L10 20L19 22L10 24ZM64 22L54 20L45 22L54 24Z"/><path d="M16 6L22 12M48 6L42 12M16 38L22 32M48 38L42 32"/><path fill="#36203b" d="M32 16L35 22L32 28L29 22Z"/></svg></div>';
const letters={
 E:'M0 0H14V5H13V4H12V3H5V9H10V8H12V13H10V12H5V18H12V17H13V16H14V21H0V20H1V1H0Z',
 C:'M3 0H14V6H13V5H12V3H5V4H4V17H5V18H12V16H13V15H14V21H3V20H2V19H1V18H0V3H1V2H2V1H3Z',
 L:'M0 0H7V1H5V18H12V16H13V15H14V21H0V20H1V1H0Z',
 I:'M0 0H8V1H6V20H8V21H0V20H2V1H0Z',
 P:'M0 0H12V1H14V3H15V10H14V12H12V13H5V20H7V21H0V20H1V1H0ZM5 3V10H10V9H11V4H10V3Z',
 S:'M3 0H14V6H13V5H12V3H5V4H4V8H6V9H11V10H13V11H14V12H15V18H14V19H13V20H12V21H0V15H1V16H2V18H10V17H11V13H9V12H4V11H2V10H1V9H0V3H1V2H2V1H3Z'
};
function logo(){
 let glyphs=[...'ECLIPSE'].map((g,i)=>'<path transform="translate('+[0,17,34,51,62,80,98][i]+' 0)" d="'+letters[g]+'" fill-rule="evenodd"/>').join('');
 return '<svg role="img" aria-label="Eclipse" class="logo" viewBox="-2 -1 116 25" shape-rendering="crispEdges"><defs><linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffde1"/><stop offset=".43" stop-color="#ffeaac"/><stop offset=".44" stop-color="#ffd677"/><stop offset=".8" stop-color="#ffb542"/><stop offset="1" stop-color="#ffdb89"/></linearGradient><g id="glyphs">'+glyphs+'</g></defs><use href="#glyphs" fill="#371929" stroke="#291528" stroke-width="2" y="1"/><use href="#glyphs" fill="#84371e" y="1.6"/><use href="#glyphs" fill="url(#metal)" stroke="#ffd582" stroke-width=".17"/></svg>'
}
const key='eclipse-v1-',touch=matchMedia('(pointer:coarse)').matches;
function read(k){try{return JSON.parse(localStorage.getItem(key+k))}catch{return null}}
let persistent=true;
function write(k,v){try{if(v===null)localStorage.removeItem(key+k);else localStorage.setItem(key+k,JSON.stringify(v))}catch{persistent=false}}
let s=null,checkpoint=null,screen='home',chosen=0,mode=0,muted=!!read('muted'),saved=read('save'),record=read('record')||{wins:0,fast:0};
let held=new Set(),pending={},joy=null,mouseDown=false,stick=null,timer,frame=0,accum=0,oldMenu='',origin='home',moving=false;
const auto={on:read('auto')??touch};
if(touch)stage.classList.add('touch');
const classIcon=['sword','bow','staff'];
function validState(g){
 if(!g || !['play','choice','lost'].includes(g.phase) ||
   ![g.stage,g.wave,g.hero].every(i=>Number.isInteger(i)&&i>=0&&i<3) ||
   ![0,1].includes(g.difficulty))return false;
 const ref=E.create(g.hero,1);
 const numeric=(obj,example)=>obj && Object.entries(example).every(([k,v])=>typeof v!=='number'||Number.isFinite(obj[k]));
 if(!numeric(g,ref)||!numeric(g.p,ref.p)||!numeric(g.stats,ref.stats)||g.p.maxHp<=0||
   g.p.hp<0||g.p.hp>g.p.maxHp||![1,2,3,4].includes(g.p.face))return false;
 if(!['events','bag','enemies','hazards','drops','choices'].every(k=>Array.isArray(g[k])))return false;
 if(!g.bag.every(id=>E.relics.some(r=>r.id===id)))return false;
 if(g.phase==='choice'&&g.choices.length!==3)return false;
 g.choices=g.choices.map(item=>E.relics.find(r=>r.id===item?.id));
 if(g.choices.some(item=>!item))return false;
 if(!g.enemies.every(m=>numeric(m,ref.enemies[0])&&(m.boss||stages[g.stage].mobs.includes(m.mob))))return false;
 return [...g.drops,...g.hazards].every(m=>m&&Number.isFinite(m.x)&&Number.isFinite(m.y));
}
let invalidSave=false;
if(saved&&(!validState(saved.s)||!validState(saved.checkpoint)||saved.checkpoint.phase!=='play')){
 invalidSave=true;saved=null;
}
if(!Number.isSafeInteger(record.wins)||!Number.isFinite(record.fast))record={wins:0,fast:0};
const dirtySave=()=>Boolean(saved?.s);
const format=t=>Math.floor(t/1800)+':'+String(Math.floor(t/30)%60).padStart(2,'0');
function save(){
 if(!s||s.phase==='won')return;
 saved={s,checkpoint};write('save',saved);
}
function flash(txt){
 $('toast').textContent=txt;$('toast').classList.add('show');
 clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),1800);
}
function resetInput(){held.clear();pending={};joy=null;stick=null;mouseDown=false;moving=false;let n=$('knob');if(n)n.style.transform='';hud.querySelectorAll('.down').forEach(b=>b.classList.remove('down'))}
function top(){
 topbar.innerHTML=(screen==='play'?tool('pause','Pausar (Esc)'):'')+tool('audio',muted?'Ativar som':'Silenciar',muted?'mute':'audio')+(document.fullscreenEnabled?tool('full','Tela cheia'):'');
}
function show(name,body=''){
 screen=name;resetInput();accum=0;menu.innerHTML=body;
 hud.hidden=!['play','pause'].includes(name);
 $('toast').classList.remove('show');top();
 Sound.pause(name==='pause'||(name==='help'&&origin==='pause'));
 if(name!=='play'&&document.activeElement instanceof HTMLElement)document.activeElement.blur();
}
function home(){
 s=null;Sound.boss(false);Sound.scene(-1);Art.clear();
 const resume=dirtySave();
 show('home','<section class="home">'+sigil+logo()+'<div class="sub">OS TRÊS SELOS</div><div class="actions">'+
 (resume?btn('resume','Continuar','btn primary')+btn('new','Nova jornada'):btn('new','Iniciar jornada','btn primary'))+
 btn('how','Como jogar',resume?'ghost':'btn','book')+'</div>'+
 (resume?'<p class="small">'+heroes[saved.s.hero].name+' · '+stages[saved.s.stage].name+'</p>':'')+
 '</section><div class="version">V. 1.0'+(record.wins?'　◆　'+record.wins+' vitórias　•　Recorde '+format(record.fast):'')+'</div>');
}
function select(){
 show('select','<section class="veil">'+btn('home','Voltar','back ghost','back')+
 '<div class="kicker">A última vigília</div><h1>Escolha seu herói</h1><div class="cards">'+heroes.map((h,i)=>
 '<button class="card'+(chosen===i?' selected':'')+'" aria-pressed="'+(chosen===i)+'" data-do="hero'+i+'" style="--accent:'+h.color+'"><canvas data-img="hero'+i+'" width="60" height="60"></canvas><h2>'+h.name+'</h2><span class="small">'+h.weapon+'</span><hr><h3>'+h.skill+'</h3><span class="small">'+h.spell+'</span></button>').join('')+
 '</div><div class="row"><div class="tabs">'+['Jornada','Cataclismo'].map((n,i)=>btn('mode'+i,n,mode===i?'on':'')).join('')+'</div>'+btn('begin','Entrar no templo','btn primary','sword')+'</div><p class="small">'+
 (mode?'Cataclismo • Inimigos com 45% mais vida e 30% mais dano.':'Jornada • A dificuldade padrão para explorar os três santuários.')+'</p></section>');
}
function help(){
 let controls=touch?[['Analógico','Mover'],['Atacar','Segure para repetir'],['Especial','Poder de classe'],['Esquiva','Ficar invulnerável'],['Poção','Recuperar 44%'],['Ⅱ','Pausa e relíquias']]:[['WASD / ↑↓←→','Mover'],['Espaço','Segure para atacar'],['Q','Poder de classe'],['Shift','Esquivar'],['E','Beber poção (+44%)'],['Esc','Pausa e relíquias']];
 show('help','<section class="veil"><div class="panel"><h1>Como jogar</h1><p>Derrote duas hordas e o guardião de cada santuário. Reúna os <b>três selos</b> para encerrar o eclipse.</p><div class="guides">'+controls.map(([a,b])=>'<div><kbd>'+a+'</kbd> '+b+'</div>').join('')+'</div><hr><p>Seu ataque mira o inimigo mais próximo ao alcance. Saia das <b>marcas vermelhas</b> antes que se preencham ou use a esquiva. O ponto nos pés indica sua posição.</p><p>Ao vencer, o saque restante é recolhido. Compre cura ou poções antes de escolher sua relíquia. A partida é salva neste navegador.</p><div class="row">'+btn('auto','Ataque automático · '+(auto.on?'Sim':'Não'),'ghost')+btn('back','Entendi','btn primary')+'</div></div></section>');
}
function begin(){
 if(dirtySave()){show('replace','<section class="veil"><div class="panel"><h2>Substituir sua jornada?</h2><p>A partida salva será substituída. Seu recorde permanece.</p><div class="row">'+btn('new','Cancelar')+btn('start','Iniciar nova','btn primary')+'</div></div></section>');return}
 start()
}
function start(){
 s=E.create(chosen,Date.now(),mode);enter()
}
function enter(){
 checkpoint=JSON.parse(JSON.stringify({...s,events:[]}));
 Art.clear();save();Sound.scene(s.stage);Sound.boss(s.wave===2);
 if(s.wave===1){play();return}
 const b=stages[s.stage],boss=s.wave===2;
 show('intro','<section class="veil"><div class="panel heroIntro"><canvas data-img="espera'+s.stage+'" width="192" height="192"></canvas><div><div class="kicker" style="color:'+b.color+'">'+(boss?'Guardião • '+b.move:'Selo '+(s.stage+1)+' de 3')+'</div><h1>'+(boss?b.boss:b.name)+'</h1><p>'+(boss?b.hint+' Ao perder metade da vida, o guardião chama dois aliados.':b.story)+'</p><p class="small">'+(boss?'Use '+(touch?'a esquiva':'<kbd>Shift</kbd>')+' para atravessar o perigo.':touch?'Mova-se com o analógico e toque nos poderes.': 'Mova com <kbd>WASD</kbd> e segure <kbd>Espaço</kbd> para atacar.')+'</p><div class="row">'+btn('play',boss?'Desafiar':'Avançar','btn primary','sword')+btn('exit','Menu','ghost')+'</div></div></div></section>');
}
function power(id,icon,key,text,color){
 return '<button class="power" data-power="'+id+'" id="'+id+'"><kbd class="keys">'+key+'</kbd><span style="color:'+color+';display:flex">'+ico(icon)+'</span><span>'+text+'</span><i></i></button>'
}
function play(){
 show('play');Sound.scene(s.stage);Sound.boss(s.wave===2);
 const h=heroes[s.hero];
 hud.innerHTML='<div class="bar"><div class="status"><canvas id="face" width="40" height="40"></canvas><div><div class="row" style="justify-content:space-between"><b>'+h.name+' · Nv. '+s.level+'</b><span id="hp"></span></div><div class="life"><i id="hpbar"></i></div></div></div><div class="objective" id="obj"></div><div class="coins">'+coin+'<span id="gold"></span></div></div><div id="stick"><i id="knob"></i></div><div id="powers">'+power('attack',classIcon[s.hero],'Espaço','Atacar',h.color)+power('skill','bolt','Q','Especial','#dda5ff')+power('dash','dash','Shift','Esquiva','#8aeaff')+power('heal','potion','E','Poção','#ff8891')+'</div>';
 const f=$('face');let tmp=document.createElement('canvas');tmp.width=tmp.height=60;Art.preview(tmp,'hero'+s.hero,0);
 f.getContext('2d').drawImage(tmp,10,4,40,40,0,0,40,40);
 updateHud()
}
function updateHud(){
 const p=s.p,b=stages[s.stage],boss=s.enemies.find(e=>e.boss);
 function txt(node,value){if(node.textContent!==String(value))node.textContent=value}
 txt($('hp'),p.hp+' / '+p.maxHp);$('hpbar').style.width=100*p.hp/p.maxHp+'%';txt($('gold'),s.gold);
 let title=boss?'<b style="color:'+b.color+'">'+b.boss+'</b>　'+boss.hp+' / '+boss.maxHp+'<div class="life"><i style="width:'+100*boss.hp/boss.maxHp+'%"></i></div>':'<b>'+b.name+'</b><br>'+(s.wave===2?'Reforços':'Horda '+(s.wave+1)+'/2')+'　•　'+s.enemies.length+' restante'+(s.enemies.length===1?'':'s');
 if($('obj').dataset.text!==title){$('obj').innerHTML=title;$('obj').dataset.text=title}
 for(const [id,name,cd,max] of [['attack',auto.on?'Auto':'Atacar',p.attackCd,p.interval],['skill','Especial',p.skillCd,p.skillMax],['dash','Esquiva',p.dashCd,p.dashMax],['heal','Poção ×'+p.potions,0,1]]){
  const btn=$(id);btn.classList.toggle('cool',id==='heal'?!p.potions:id!=='attack'&&!!cd);
  txt(btn.children[2],cd&&id!=='attack'?(cd/30).toFixed(1)+'s':name);btn.lastElementChild.style.width=(100-100*cd/max)+'%';
 }
}
function pause(){
 if(!s||s.phase!=='play')return;
 save();const h=heroes[s.hero];
 show('pause','<section class="veil"><div class="panel"><div class="kicker">'+h.name+' · Nível '+s.level+' · '+format(s.tick)+'</div><h1>Jogo pausado</h1><p><b>'+h.skill+'</b> • '+h.spell+'</p><hr><p class="small">'+(s.bag.map(id=>E.relics.find(r=>r.id===id).name).join('　·　')||'Nenhuma relíquia coletada')+'</p><p class="small">'+(persistent?'Progresso salvo neste navegador.':'Armazenamento indisponível. Progresso apenas nesta aba.')+'</p><div class="actions" style="margin:1.3cqw auto 0">'+btn('play','Retomar','btn primary','start')+btn('how','Como jogar','btn','book')+btn('exit','Voltar ao menu','ghost')+'</div></div></section>');
}
function choice(){
 const p=s.p;
 const gems={power:'sword',life:'heart',armor:'shield',speed:'bolt',spell:'hour',crit:'eye',reach:'ring',dash:'dash'};
 show('choice','<section class="veil"><div class="kicker">'+(s.wave===2?'Selo de '+stages[s.stage].boss+' recuperado':'Horda '+(s.wave+1)+' vencida')+' · Nível '+(s.level+1)+'</div><h1>Escolha uma relíquia</h1><p>Seu poder aumenta a cada vitória. Leve uma melhoria para o próximo combate.</p><div class="cards">'+s.choices.map((r,i)=>'<button class="card" data-do="pick'+i+'"><span class="gem" style="color:'+['#f9c364','#78e6d6','#cc9bfc'][i]+'">'+ico(gems[r.id])+'</span><h2 style="font-size:1.72cqw;margin-top:.65cqw">'+r.name+'</h2><span class="small">'+r.desc+'</span><hr><b>Escolher</b></button>').join('')+'</div><div class="shop">'+coin+'<b>'+s.gold+'</b> Vida '+p.hp+'/'+p.maxHp+'　 Poções '+p.potions+'/5'+btn('rest','Curar 40 · 16 ouros','','heart')+btn('potion','+1 poção · 28 ouros','','potion')+'</div><p class="small">Visite a loja antes de escolher. '+(s.wave===1?'A seguir, '+stages[s.stage].boss+'.':'O ouro restante acompanha você.')+'</p>'+btn('exit','Salvar e sair','ghost')+'</section>');
 document.querySelector('[data-do=rest]').disabled=p.hp===p.maxHp||s.gold<16;
 document.querySelector('[data-do=potion]').disabled=p.potions>=5||s.gold<28;
 save()
}
function end(){
 const win=s.phase==='won';
 if(win){Sound.scene(3);record.wins++;record.fast=Math.min(record.fast||Infinity,s.tick);write('record',record);saved=null;write('save',null)}else save();
 Sound.boss(false);Sound.play(win?'win':'lose');
 show('result','<section class="veil"><div class="panel">'+
 '<div class="kicker">'+heroes[s.hero].name+' · '+(s.difficulty?'Cataclismo':'Jornada')+'</div><h1>'+(win?'O sol voltou':'A luz se apagou')+'</h1><p>'+(win?'Os três selos se romperam. As águas baixam, a forja esfria e, pela primeira vez em séculos, amanhece no vale.':'Você caiu em '+stages[s.stage].name+'. Tente outra vez com o equipamento do início deste encontro.')+'</p><div class="stats">'+[[s.stats.bosses+'/3','Selos'],[s.kills,'Abates'],[s.stats.damage,'Dano'],[s.earned,'Ouro'],[format(s.tick),'Tempo']].map(([v,t])=>'<div><b>'+v+'</b><span>'+t+'</span></div>').join('')+'</div><div class="row">'+btn(win?'new':'retry',win?'Nova jornada':'Tentar de novo','btn primary')+btn('home','Menu')+'</div></div></section>')
}
function resume(){
 s=saved.s;checkpoint=saved.checkpoint;chosen=s.hero;mode=s.difficulty;Art.clear();Sound.scene(s.stage);
 if(s.phase==='lost')end();else if(s.phase==='choice')choice();else if(!s.time)enter();else pause()
}
function act(id){
 Sound.start();Sound.play('ui');
 if(id.startsWith('hero')){chosen=+id.slice(-1);select();return}
 if(id.startsWith('mode')){mode=+id.slice(-1);select();return}
 if(id.startsWith('pick')&&screen==='choice'){if(E.choose(s,+id.slice(-1))){Sound.play('level');enter()}return}
 switch(id){
 case 'home':home();break;
 case 'exit':save();home();break;
 case 'resume':resume();break;
 case 'new':select();break;
 case 'begin':begin();break;
 case 'start':start();break;
 case 'play':play();break;
 case 'how':origin=screen;help();break;
 case 'auto':auto.on=!auto.on;write('auto',auto.on);help();break;
 case 'back':origin==='pause'?pause():home();break;
 case 'pause':pause();break;
 case 'retry':s=JSON.parse(JSON.stringify(checkpoint));Art.clear();play();save();break;
 case 'potion':case 'rest':if(E.buy(s,id)){Sound.play('pickup');choice()}break;
 case 'audio':muted=!muted;Sound.mute(muted);write('muted',muted);top();break;
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>flash('Tela cheia indisponível'));break;
 }
}
stage.addEventListener('click',e=>{let btn=e.target.closest('[data-do]');if(btn)act(btn.dataset.do)});
const actions={KeyQ:'skill',KeyE:'heal',ShiftLeft:'dash',ShiftRight:'dash',Space:'attack'};
window.addEventListener('keydown',e=>{
 if(screen==='play'&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 if(e.code==='Escape'){
  if(screen==='play')pause();else if(screen==='pause')play();else if(screen==='help')act('back');else if(screen==='select')home();
  return
 }
 if(screen==='play'){
  held.add(e.code);if(actions[e.code])pending[actions[e.code]]=true;
 }else if(e.code==='Enter'&&!e.target.closest('button')){
  let id=({home:dirtySave()?'resume':'new',select:'begin',intro:'play',pause:'play',help:'back',result:s?.phase==='lost'?'retry':'new'})[screen];
  if(id)act(id)
 }else if(['Digit1','Digit2','Digit3'].includes(e.code)){
  const n=Number(e.code.slice(-1))-1;
  if(screen==='choice')act('pick'+n);
  if(screen==='select')act('hero'+n);
 }
});
window.addEventListener('keyup',e=>held.delete(e.code));
function joystick(e){
 const r=$('stick').getBoundingClientRect();
 let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const d=Math.hypot(x,y),scale=Math.min(1,r.width*.35/(d||1));
 $('knob').style.transform='translate('+x*scale+'px,'+y*scale+'px)';
 joy=d>r.width*.1?{x,y}:null;
}
stage.addEventListener('pointerdown',e=>{
 if(screen!=='play'||e.target.closest('[data-do]'))return;
 e.preventDefault();let b=e.target.closest('[data-power]');
 if(b){pending[b.dataset.power]=true;b.classList.add('down');b.setPointerCapture(e.pointerId);if(b.id==='attack')mouseDown=e.pointerId}
 else if(e.pointerType==='touch'||e.target.closest('#stick')){
  stage.classList.add('touch');stick=e.pointerId;stage.setPointerCapture(stick);joystick(e)
 }else{mouseDown=e.pointerId;pending.attack=true}
});
window.addEventListener('pointermove',e=>{if(e.pointerId===stick)joystick(e)});
for(let name of ['pointerup','pointercancel'])window.addEventListener(name,e=>{
 if(e.pointerId===mouseDown)mouseDown=false;
 if(e.pointerId===stick){joy=null;stick=null;if($('knob'))$('knob').style.transform=''}
 e.target.closest?.('.power')?.classList.remove('down');
});
window.addEventListener('blur',()=>{resetInput();if(screen==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='play')pause()});
window.addEventListener('pagehide',()=>{if(s)save()});
function tick(){
 const any=(a,b)=>Number(held.has(a)||held.has(b));
 const x=joy?.x??(any('KeyD','ArrowRight')-any('KeyA','ArrowLeft')),y=joy?.y??(any('KeyS','ArrowDown')-any('KeyW','ArrowUp'));
 const input={...pending,x,y,attack:auto.on||mouseDown!==false||held.has('Space')||pending.attack};
 pending={};const before=[s.p.x,s.p.y];E.step(s,input);
 moving=before[0]!==s.p.x||before[1]!==s.p.y;
 Art.events(s,moving);
 for(const ev of s.events){
  if(ev.type==='summon')flash('O guardião chamou reforços!');
  if(ev.type==='warn'){
   const second=s.enemies.some(m=>m.boss&&m.cycle%2===0);
   flash(second?['Corrente abissal','Chuva de brasas','Coroa do vazio'][s.stage]:stages[s.stage].move);
  }
 }
 if(input.skill&&!s.p.skillCd)flash('Aproxime-se para usar o especial');
 if(input.heal&&!s.events.some(e=>e.type==='heal'))flash(s.p.potions?'Vida cheia':'Sem poções');
 if(s.phase==='play'){updateHud();if(s.tick%150===0)save()}
 else if(s.phase==='choice'){Sound.play('level');Sound.boss(false);choice()}
 else end()
}
function loop(ms){
 const dt=Math.min(ms-frame,150);frame=ms;
 if(screen==='play'){
  accum+=dt;
  while(accum>=1000/30&&screen==='play'){accum-=1000/30;tick()}
 }
 if(s&&['play','pause','choice','intro','result'].includes(screen))Art.battle(s,ms);else Art.home(ms);
 for(const cv of menu.querySelectorAll('canvas'))Art.preview(cv,cv.dataset.img,ms);
 requestAnimationFrame(loop);
}
Sound.mute(muted);
Promise.all([Art.load(),document.fonts.ready]).then(()=>{home();$('boot').remove();if(invalidSave)flash('Salvamento incompatível. Inicie outra jornada.');requestAnimationFrame(loop)}).catch(err=>{
 $('boot').textContent='Não foi possível carregar as artes. Use o arquivo completo de Eclipse.';console.error(err)
});
})();
