// Fixed-step deterministic combat. No DOM, IO, system clock or network.
(function (root) {
'use strict';
const heroes = [
 {name:'Paladino',hp:168,range:63,damage:25,interval:14,skill:'Égide solar',spell:'Atinge inimigos próximos e protege por 1,5 s.',color:'#ffca63',weapon:'Espada • corpo a corpo'},
 {name:'Arqueira',hp:134,range:218,damage:14,interval:10,skill:'Chuva de flechas',spell:'Uma salva contra todos os inimigos na arena.',color:'#61f3b0',weapon:'Arco • longa distância'},
 {name:'Feiticeira',hp:126,range:165,damage:27,interval:19,skill:'Fenda lunar',spell:'Congela os inimigos e causa dano em área.',color:'#d5a2ff',weapon:'Cajado • explosão em área'}
];
const stages=[
 {name:'Santuário das Marés',boss:'Náuria',move:'Maré de Espinhos',color:'#68f3da',mobs:[5,1,0,9,8],story:'A maré engoliu o templo. Por trás da máscara de Náuria, a primeira luz ainda respira.',hint:'Saia da linha de gêiseres. As ondas alternam entre fileiras e colunas.'},
 {name:'Forja das Cinzas',boss:'Varkor',move:'Sopro da Caldeira',color:'#ffa85f',mobs:[12,13,2,4,17],story:'Varkor fez da forja o seu ninho. Uma segunda chama arde entre as escamas.',hint:'Desvie do sopro e escape da chuva de brasas pela diagonal.'},
 {name:'Observatório Astral',boss:'Orryx',move:'Eclipse Radial',color:'#e1a4ff',mobs:[6,18,3,7,14],story:'O último selo mantém o sol cativo. No alto do observatório, o olho de Orryx se abre.',hint:'Saia do pulso e fique entre os raios. Na segunda descarga os ângulos mudam.'}
];
const relics=[
 {id:'power',name:'Lâmina do alvorecer',desc:'+22% de dano base nos ataques e especiais.'},
 {id:'speed',name:'Luvas do vento',desc:'Ataques básicos 14% mais rápidos.'},
 {id:'life',name:'Coração de pedra',desc:'+32 de vida máxima. Recupera 45 de vida.'},
 {id:'armor',name:'Placa de âmbar',desc:'Reduz em 15% o dano recebido.'},
 {id:'spell',name:'Ampulheta astral',desc:'Reduz em 20% a recarga do especial.'},
 {id:'crit',name:'Olho do falcão',desc:'+16 pontos de chance de dano duplo.'},
 {id:'reach',name:'Anel do horizonte',desc:'+30 de alcance e +8% de dano base.'},
 {id:'dash',name:'Passo espectral',desc:'Esquiva recarrega 25% mais rápido e cura 3 de vida.'}
];
const bounds={left:53,right:587,top:82,bottom:304};
function random(s){
 s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;
 return s.rng/4294967296;
}
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
function limit(o){o.x=clamp(o.x,53,587);o.y=clamp(o.y,82,304)}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function event(s,type,x=0,y=0,amount=0,tx=0,ty=0){
 if(!s.silent)s.events.push({type,x,y,amount,tx,ty});
}
function create(hero=0,seed=1,difficulty=0){
 const h=heroes[hero];
 const s={hero,seed,rng:seed>>>0,difficulty,phase:'play',stage:0,wave:0,tick:0,time:0,level:1,kills:0,gold:0,earned:0,
  p:{x:320,y:263,hp:h.hp,maxHp:h.hp,potions:2,range:h.range,attackCd:0,skillCd:0,dashCd:0,inv:0,
    dashTime:0,dx:0,dy:-1,face:4,damage:1,interval:h.interval,crit:.08,resist:1,skillMax:165,dashMax:45,dashHeal:0},
  enemies:[],hazards:[],drops:[],events:[],choices:[],bag:[],counter:0,stats:{damage:0,taken:0,healed:0,skills:0,dashes:0,bosses:0,potions:0}};
 spawn(s);return s;
}
function spawn(s){
 const {p,stage,wave}=s;
 s.phase='play';s.time=0;s.hazards=[];s.enemies=[];s.drops=[];s.events=[];s.choices=[];
 p.x=320;p.y=263;p.dx=0;p.dy=-1;p.face=4;
 p.dashTime=p.dashCd=p.attackCd=p.inv=p.skillCd=0;
 const boss=wave===2;
 const count=boss?1:5+wave*2+stage;
 for(let i=0;i<count;i++){
  const mob=boss?-1:stages[stage].mobs[(i+wave*2)%5];
  const heavy=[9,4,7].includes(mob),ranged=[8,17,14].includes(mob);
  const x=boss?320: i<5?90+i*114+random(s)*26:i%2?72+random(s)*42:568-random(s)*42;
  const y=boss?134:i<5?93+random(s)*47:165+(i>6?90:0)+random(s)*24;
  const hp=Math.round((boss?[1020,1580,2340][stage]:(76+30*stage+wave*17)*(heavy?1.6:ranged?.85:1))*(1+s.difficulty*.45));
  s.enemies.push({x,y,boss,r:boss?37:heavy?16:12,id:++s.counter,mob,hp,maxHp:hp,heavy,ranged,freeze:0,flash:0,
   speed:.91+random(s)*.5+stage*.17-(heavy?.25:0),cd:boss?48:20+Math.floor(random(s)*30),casting:0,cycle:0,face:1});
 }
}
function health(s,n){
 let p=s.p,heal=Math.min(p.maxHp-p.hp,n);
 if(heal>0){p.hp+=heal;s.stats.healed+=heal;event(s,'heal',p.x,p.y,heal)}
}
function pickup(s,item){
 if(item.kind==='heart') health(s,item.value);
 else{s.gold+=item.value;s.earned+=item.value;event(s,'pickup',item.x,item.y,item.value)}
}
function finish(s){
 for(const item of s.drops)pickup(s,item);
 s.hazards=[];s.drops=[];
 if(s.wave===2)s.stats.bosses++;
 if(s.wave===2&&s.stage===2){s.phase='won';return}
 s.phase='choice';
 const options=relics.filter(r=>s.bag.filter(id=>id===r.id).length<3);
 for(let i=0;i<3;i++)s.choices.push(options.splice(Math.floor(random(s)*options.length),1)[0]);
}
function buy(s,id){
 if(s.phase!=='choice')return false;
 if(id==='potion'&&s.gold>=28&&s.p.potions<5){s.gold-=28;s.p.potions++;return true}
 if(id==='rest'&&s.gold>=16&&s.p.hp<s.p.maxHp){s.gold-=16;health(s,40);return true}
 return false;
}
function choose(s,index){
 if(s.phase!=='choice'||!Number.isInteger(index)||!s.choices[index])return false;
 const p=s.p,id=s.choices[index].id;s.bag.push(id);
 switch(id){
 case 'power':p.damage+=.22;break;
 case 'speed':p.interval*=.86;break;
 case 'life':p.maxHp+=32;health(s,45);break;
 case 'armor':p.resist*=.85;break;
 case 'spell':p.skillMax=Math.round(p.skillMax*.8);break;
 case 'crit':p.crit+=.16;break;
 case 'reach':p.range+=30;p.damage+=.08;break;
 case 'dash':p.dashMax=Math.round(p.dashMax*.75);p.dashHeal+=3;break;
 }
 p.maxHp+=5;p.damage+=.07;s.level++;
 health(s,5+Math.ceil(p.maxHp*(s.wave===2?.28:.06)));
 if(++s.wave===3){s.stage++;s.wave=0;p.potions=Math.min(5,p.potions+1)}
 spawn(s);return true;
}
function inside(h,x,y,pad=0){
 let dx=x-h.x,dy=y-h.y;
 if(h.shape==='line'){
  const along=dx*h.ux+dy*h.uy;
  return along>=-pad&&along<=h.len+pad&&Math.abs(dx*h.uy-dy*h.ux)<=h.r+pad;
 }
 return dx*dx+dy*dy<=(h.r+pad)*(h.r+pad);
}
function warn(s,e,x,y,r,delay,life,damage,angle=null,len=0){
 if(s.difficulty){delay=Math.max(10,delay-4);life+=2}
 const h={x,y,r,delay,life,damage,total:delay,lasting:life,source:e.id,shape:angle===null?'circle':'line',
  ux:angle===null?0:Math.cos(angle),uy:angle===null?0:Math.sin(angle),len};
 if(Math.abs(x-320)<=275+r&&Math.abs(y-193)<=116+r)s.hazards.push(h);
}
function cast(s,e){
 const p=s.p,direction=Math.atan2(p.y-e.y,p.x-e.x);
 const enraged=e.hp<e.maxHp*.5;
 const damage=[28,35,45][s.stage];
 e.casting=60;e.cd=(enraged?73:93)-s.difficulty*7;
 event(s,'warn',e.x,e.y,s.stage);
 // Alternating patterns punish camping without locking down the whole arena.
 if(e.cycle%2===1&&s.stage===0){
  const x=clamp(p.x,65,575);
  for(let i=-2;i<=2;i++){
   const y=clamp(p.y,102,283)+i*55;
   if(y>=60 && y<=322)warn(s,e,x,y,42,22+Math.abs(i)*5,15,damage);
  }
  if(enraged||s.difficulty)for(let v of [-1,1])warn(s,e,x+v*104,p.y,46,41,14,damage);
  e.cycle++;return;
 }
 if(e.cycle%2===1&&s.stage===1){
  for(let j=0;j<8;j++){
   const h=direction+j*Math.PI/4;
   warn(s,e,p.x+112*Math.cos(h),p.y+90*Math.sin(h),s.difficulty?40:34,38,15,damage)
  }
  warn(s,e,p.x,p.y,51,24,19,damage);
  e.cycle++;return;
 }
 if(s.stage===0){
  const x=clamp(p.x,80,560),y=clamp(p.y,95,290);
  for(let j=-4;j<=4;j++){
   let tx=x+j*65;if(tx<35||tx>605)continue;
   warn(s,e,tx,y+Math.sin(j)*21,37,26+Math.abs(j)*4,13,damage);
  }
  if(enraged)warn(s,e,x,clamp(y+(p.y<193?92:-92),82,304),48,39,12,damage);
 }else if(s.stage===1){
  warn(s,e,e.x,e.y,29,29,19,damage,direction,650);
  for(let v of [-1,1])warn(s,e,e.x,e.y,12,37,13,damage,direction+v*(enraged?.49:.33),410);
  if(enraged)warn(s,e,p.x,p.y,39,27,12,damage);
 }else{
  for(let i=0;i<6;i++){
   warn(s,e,e.x,e.y,15,26,14,damage,direction+i*Math.PI/3,650);
   if(enraged||s.difficulty)warn(s,e,e.x,e.y,13,48,12,damage,direction+(i+.5)*Math.PI/3,650);
  }
  if(e.cycle%2===1){
   // An eclipse ring closes around the player. Stay in the first gap or dash out.
   for(let i=0;i<6;i++){
    const ang=i*Math.PI/3+direction;
    warn(s,e,p.x+95*Math.cos(ang),p.y+95*Math.sin(ang),32,41,12,damage);
   }
  }
  // A separate pulse at the last position breaks fixed orbits in the finale.
  warn(s,e,p.x,p.y,51,21,15,damage);
 }
 e.cycle++;
}
function strike(s,e,n){
 const crit=random(s)<s.p.crit;
 let value=Math.min(e.hp,Math.round(n*s.p.damage*(crit?2:1)));
 e.hp-=value;s.stats.damage+=value;e.flash=4;event(s,crit?'crit':'hit',e.x,e.y,value);
 if(e.hp===0){
  s.kills++;event(s,'kill',e.x,e.y,e.boss?1:0);
  s.drops.push({x:e.x,y:e.y,kind:'gold',value:e.boss?25:e.heavy?6:3});
  if(!e.boss&&random(s)<.12)s.drops.push({x:e.x+7,y:e.y,kind:'heart',value:12});
 }
}
function attack(s,input){
 const {p,hero,enemies}=s;
 let target=null,near=Infinity;
 for(let e of enemies){const d=dist(e,p)-e.r;if(d<near){near=d;target=e}}
 if(input.skill&&p.skillCd===0&&target&&near<=[125,999,225][hero]){
  p.skillCd=p.skillMax;s.stats.skills++;event(s,'skill',p.x,p.y,hero);
  if(hero===0)p.inv=45;
  for(let e of enemies){
   if(dist(e,p)-e.r>[125,999,225][hero])continue;
   if(hero===2)e.freeze=e.boss?14:55;
   event(s,'cast',p.x,p.y,hero,e.x,e.y);strike(s,e,[42,51,61][hero]);
  }
 }else if(input.attack&&p.attackCd===0&&target&&near<=p.range){
  const h=heroes[hero];p.attackCd=Math.round(p.interval);
  event(s,['slash','arrow','bolt'][hero],p.x,p.y,p.range,target.x,target.y);
  for(let e of enemies){
   if(e===target||hero===0&&dist(e,p)<=p.range+e.r||hero===2&&dist(e,target)<57)
    strike(s,e,h.damage*(e===target?1:.72));
  }
 }
 for(let i=enemies.length-1;i>=0;i--)if(enemies[i].hp===0)enemies.splice(i,1);
}
function moveEnemies(s){
 const {enemies,p}=s;
 for(let i=0;i<enemies.length;i++){
  let e=enemies[i];
  if(e.flash)e.flash--;
  if(e.freeze){e.freeze--;if(e.casting)e.casting--;continue}
  const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;
  if(e.cd)e.cd--;
  if(e.casting)e.casting--;
  if(e.boss){
   if(!e.raised&&e.hp<e.maxHp*.5){
    e.raised=true;event(s,'summon',e.x,e.y);
    for(const sign of [-1,1]){
     const hp=Math.round((58+s.stage*25)*(1+s.difficulty*.45));
     enemies.push({id:++s.counter,x:320+sign*184,y:108,r:12,speed:1.62,mob:stages[s.stage].mobs[sign>0?0:2],
      boss:false,heavy:false,ranged:false,face:1,hp,maxHp:hp,casting:0,cycle:0,flash:0,freeze:0,cd:24});
    }
   }
   if(!e.cd)cast(s,e);
   else if(!e.casting&&d>80){
    const speed=.8+s.stage*.24;
    e.x+=dx/d*speed;e.y=clamp(e.y+dy/d*speed,124,270);
   }
   continue;
  }
  if(e.casting)continue;
  e.face=facing(dx,dy);
  if(d>(e.ranged?190:37)){
   e.x+=dx/d*e.speed;e.y+=dy/d*e.speed;
  }else if(!e.cd){
   const delay=e.ranged?23:e.heavy?20:14;
   warn(s,e,e.ranged?p.x:e.x,e.ranged?p.y:e.y,e.ranged?31:e.heavy?53:43,delay,5,(e.heavy?20:14)+s.stage*3);
   e.casting=delay+5;e.cd=delay+(e.ranged?40:28);
  }
  for(let j=0;j<i;j++){
   let o=enemies[j],x=e.x-o.x,y=e.y-o.y,q=x*x+y*y;
   if(q<650&&q>0){let f=(26/Math.sqrt(q)-1)*.48;e.x+=x*f;e.y+=y*f;o.x-=x*f;o.y-=y*f;limit(o)}
  }
  limit(e);
 }
}
function facing(x,y){return Math.abs(x)>Math.abs(y)?(x<0?2:3):(y<0?4:1)}
function step(s,input={}){
 if(s.phase!=='play')return;
 const {p,hazards,drops}=s;s.tick++;s.time++;s.events.length=0;
 if(p.skillCd)p.skillCd--;if(p.attackCd)p.attackCd--;if(p.dashCd)p.dashCd--;if(p.inv)p.inv--;
 let x=input.x||0,y=input.y||0,n=Math.hypot(x,y);
 if(n){x/=n;y/=n;p.face=facing(x,y)}
 if(input.heal&&p.hp<p.maxHp&&p.potions>0){p.potions--;s.stats.potions++;health(s,Math.ceil(.44*p.maxHp))}
 if(input.dash&&!p.dashCd){
  p.dashCd=p.dashMax;p.dashTime=5;p.inv=Math.max(p.inv,10);
  s.stats.dashes++;event(s,'dash',p.x,p.y);
  if(p.dashHeal)health(s,p.dashHeal);
  if(n){p.dx=x;p.dy=y}
 }
 if(p.dashTime>0){p.x+=12*p.dx;p.y+=12*p.dy;p.dashTime--}
 else if(n){p.dx=x;p.dy=y;p.x+=4*x;p.y+=4*y}
 limit(p);
 attack(s,input);
 if(!s.enemies.length){finish(s);return}
 moveEnemies(s);
 for(let j=hazards.length-1;j>=0;j--){
  const h=hazards[j];
  if(!s.enemies.some(e=>e.id===h.source)){hazards.splice(j,1);continue}
  if(h.delay>0){h.delay--;continue}
  if(h.life===h.lasting)event(s,'explode',h.x,h.y);
  if(!p.inv&&inside(h,p.x,p.y)){
   const loss=Math.min(p.hp,Math.max(1,Math.round(h.damage*p.resist*(1+s.difficulty*.3))));
   p.hp-=loss;p.inv=21;s.stats.taken+=loss;event(s,'hurt',p.x,p.y,loss);
   if(p.hp===0){s.phase='lost';return}
  }
  if(--h.life===0)hazards.splice(j,1);
 }
 for(let j=drops.length-1;j>=0;j--){
  const it=drops[j],d=dist(p,it);
  if(d<18){pickup(s,it);drops.splice(j,1)}
  else if(d<95){it.x+=.15*(p.x-it.x);it.y+=.15*(p.y-it.y)}
 }
}
const api={create,step,choose,buy,inside,heroes,stages,relics,bounds};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.Eclipse=api;
})(globalThis);
