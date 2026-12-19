const Art=(()=>{
 const cv=document.getElementById('field'), c=cv.getContext('2d'), images={};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const pi=Math.PI,TAU=pi*2;
 c.imageSmoothingEnabled=false;
 let fx=[],swing=0,shake=0,action=9,lastTick=-1,previous=0,walking=false,pose=0;
 async function load(){
  await Promise.all(Object.entries(SOURCES).map(async([key,url])=>{
   const image=new Image();image.src=url;await image.decode();images[key]=image;
  }));
  document.getElementById('land').style.backgroundImage='url("'+images.title.src+'")';
 }
 function clear(){fx=[];swing=shake=pose=0;lastTick=-1;walking=false}
 function circle(x,y,r,col,width=0){
  c.beginPath();c.arc(x,y,r,0,TAU);
  if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 function sprite(key,size,frame,row,x,y,scale=1,cols=8,context=c){
  let col=frame%cols;
  row+=Math.floor(frame/cols);
  context.imageSmoothingEnabled=false;
  context.drawImage(images[key],col*size,row*size,size,size,Math.round(x),Math.round(y),Math.round(size*scale),Math.round(size*scale));
 }
 function preview(canvas,key,t){
  let d=canvas.getContext('2d'),boss=key.startsWith('espera');
  d.clearRect(0,0,canvas.width,canvas.height);
  if(boss)sprite(key,192,Math.floor(t*.012)%24,0,0,0,1,6,d);
  else sprite(key,80,Math.floor(t*.005)%8,0,-10,-2,1,8,d);
 }
 function spark(x,y,col,r){
  c.fillStyle=col;c.fillRect(x-r,y,r*2+1,1);c.fillRect(x,y-r,1,r*2+1);c.fillStyle='#fff';c.fillRect(x,y,1,1)
 }
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,1,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function label(txt,x,y,color,size=10){
  c.textAlign='center';c.font='700 '+size+'px Pixel, monospace';c.lineWidth=2.5;
  c.strokeStyle='#100d21';c.strokeText(txt,x,y);c.fillStyle=color;c.fillText(txt,x,y);
 }
 function ambient(ms,menu){
  const time=reduce?0:ms*.001;
  for(let i=0;i<(menu?50:24);i++){
   let x=Math.round((i*169.31+12*Math.sin(time*.42+i))%640),y=Math.floor(360-((time*(2+i%7)+i*83)%360));
   c.globalAlpha=.53+.38*Math.sin(time*1.5+i);
   if(i%7===0)spark(x,y,'#fcba5c',1);else{c.fillStyle=i%3?'#ffd691':'#fd9561';c.fillRect(x,y,i%3?1:2,1)}
  }
  c.globalAlpha=1;
 }
 function home(ms){c.clearRect(0,0,640,360);ambient(ms,true)}
 function tell(h,stage,boss){
  const ready=h.delay===0,color=boss?Eclipse.stages[stage].color:'#ff7546';
  const pct=1-h.delay/h.total;
  c.save();c.translate(h.x,h.y);c.rotate(Math.atan2(h.uy,h.ux));
  c.strokeStyle=ready?'#fff6ac':'#ff9c6a';c.lineWidth=1.25;
  c.fillStyle=ready?color+'be':'rgba(237,47,35,'+(.12+pct*.26)+')';
  if(h.shape==='line'){
   c.fillRect(0,-h.r,h.len,h.r*2);c.strokeRect(0,-h.r,h.len,h.r*2);
   c.fillStyle=ready?'#fff9c0':'#ff9e8044';
   c.fillRect(0,-(ready?3:h.r*pct),h.len,ready?6:2*h.r*pct);
   if(ready)for(let i=0;i<27;i++){
    let dx=(i*39-h.life*9+540)%h.len;
    c.fillRect(dx,Math.sin(i*4.3+h.life*.3)*h.r*.86,7,2)
   }
  }else{
   c.beginPath();c.arc(0,0,h.r,0,TAU);c.fill();c.stroke();
   if(ready){
    if(boss&&stage===2){
     const v=(1-h.life/h.lasting);
     circle(0,0,h.r*(.22+v*.78),'#fff4fc',2);
     for(let i=0;i<8;i++)spark(Math.cos(i*pi/4)*v*h.r,Math.sin(i*pi/4)*v*h.r,'#fff2ff',3);
    }else if(boss){
     const rise=Math.sin(pi*h.life/(h.lasting+1));
     for(let k=-1;k<=1;k++){
      c.fillStyle=color;c.beginPath();c.moveTo(k*16-9,4);c.lineTo(k*16,-rise*(k?31:52));c.lineTo(k*16+8,6);c.fill();c.stroke()
     }
    }else circle(0,0,h.r*(1-h.life/h.lasting),'#fffae3',2)
   }else{
    circle(0,0,h.r*pct,'#ffaf7366',1);
    label('!',0,4,'#ffeaae',12)
   }
  }
  c.restore()
 }
 function events(s,move){
  walking=move;
  if(swing>0)swing--;if(shake>0)shake--;
  if(move)pose+=.47;
  for(let e of s.events){
   let k=e.type;
   if(['slash','arrow','bolt','skill'].includes(k)){swing=k==='skill'?12:8;action=k==='skill'||k==='bolt'?10:9}
   if(k==='hurt')shake=5;
   if(k==='kill'&&e.amount)shake=8;
   if(k!=='cast')Sound.play(k==='crit'?'hit':k);
   if(k==='summon'||k==='warn'||k==='explode')continue;
   fx.push({...e,tick:s.tick,life:({slash:7,arrow:6,bolt:8,skill:14,dash:7,cast:11,kill:15})[k]||22});
  }
  fx=fx.filter(o=>s.tick-o.tick<o.life);
 }
 function drawfx(s){
  const col=Eclipse.heroes[s.hero].color;
  for(let f of fx){
   let {type,x,y,tx,ty,amount}=f;
   const u=(s.tick-f.tick)/f.life;
   c.globalAlpha=Math.min(1,(1-u)*2);
   if(['hit','crit','hurt','heal','pickup'].includes(type)){
    let txt=(type==='heal'||type==='pickup'?'+':type==='hurt'?'−':'')+amount;
    label(txt,x+10,y-26-18*u,({crit:'#ffdd6b',hurt:'#ff846a',heal:'#77ff99',pickup:'#ffc059'})[type]||'#fff',type==='crit'?14:10);
   }else if(type==='slash'){
    let dir=Math.atan2(ty-y,tx-x);
    c.save();c.translate(x,y-8);c.rotate(dir-1.6+2.4*u);
    for(let i=0;i<5;i++){
     c.beginPath();c.arc(0,0,Math.min(amount,66)-i*3,-1,1.25);c.strokeStyle=i?'#ffe36766':'#ffffdf';c.lineWidth=i?4:2;c.stroke()
    }
    c.restore();
   }else if(type==='bolt'||type==='arrow'||type==='cast'){
    let t=Math.min(1,u*1.5),fromX=x,fromY=y-12;
    if(type==='cast'&&amount===1){fromX=tx+24;fromY=ty-100}
    const X=fromX+(tx-fromX)*t,Y=fromY+(ty-12-fromY)*t;
    c.beginPath();c.moveTo(fromX+(tx-fromX)*Math.max(0,t-.4),fromY+(ty-12-fromY)*Math.max(0,t-.4));c.lineTo(X,Y);
    c.strokeStyle=col;c.lineWidth=2;c.stroke();spark(X,Y,'#fff',3);
    if(t===1&&s.hero===2)circle(X,Y,Math.max(0,(u-.65)*106),col,1.5);
   }else if(type==='skill'){
    circle(x,y-8,8+u*(amount===0?100:64),col,2);
    for(let i=0;i<12;i++)spark(x+52*Math.cos(i*pi/6+u)*u,y-12+52*Math.sin(i*pi/6+u)*u,col,2)
   }else if(type==='dash'||type==='kill'){
    for(let i=0;i<13;i++)spark(x+(11+i)*Math.cos(i*5)*u,y-8+(13+i)*Math.sin(i*5)*u,type==='kill'?'#ffb250':col,1)
   }
   c.globalAlpha=1;
  }
 }
 function shadow(x,y,w){
  c.fillStyle='#0506157d';c.beginPath();c.ellipse(x,y,w,w*.35,0,0,TAU);c.fill();
 }
 function enemy(e,s){
  const x=Math.round(e.x),y=Math.round(e.y);
  if(e.boss){
   const key=(e.casting?'especial':'espera')+s.stage;
   const frame=e.casting?Math.floor((60-e.casting)*.4):Math.floor(s.time*.4)%24;
   glow(x,y-23,78,Eclipse.stages[s.stage].color+'40');
   // Keep a subtle link between the caster and the point of origin.
   if(e.casting) {
    circle(x,y-6,37+Math.sin(e.casting*.2)*4,Eclipse.stages[s.stage].color+'8c',1.4);
   }
   sprite(key,192,frame,0,x-69,y-96,.72,6)
  }else{
   let frame=e.casting?2:Math.floor(s.time/3+e.id)%8;
   let size=e.heavy?1:.81;
   sprite('mob'+e.mob,64,frame,e.face-1,x-32*size,y-52*size,size);
   let w=e.heavy?34:26;
   c.fillStyle='#170e1a';c.fillRect(x-w/2-1,y+3,w+2,5);c.fillStyle=e.freeze?'#97e6ff':'#ff654d';c.fillRect(x-w/2,y+4,Math.ceil(w*e.hp/e.maxHp),3);
   if(e.casting)label('!',x,y-size*48,'#ffd566',13)
  }
  if(e.freeze)circle(x,y-16,e.r+7,'#93dfff',1);
  if(e.flash)starHit(x,y-14,e.flash)
 }
 function starHit(x,y,life){for(let i=0;i<5;i++)spark(x+Math.sin(i*5)*(6-life)*3,y+Math.cos(i*5)*(6-life)*3,'#ffda71',1)}
 function player(s){
  const p=s.p,x=Math.round(p.x),y=Math.round(p.y),color=Eclipse.heroes[s.hero].color;
  const row=s.phase==='lost'?12:swing?action:walking||p.dashTime?4+p.face:0;
  const frame=row===12?7:row>=9?Math.floor((row===10?12-swing:8-swing)*8/(row===10?12:8)):row?Math.floor(pose)%8:Math.floor(s.tick/6)%8;
  if(p.inv)circle(x,y-13,24+2*Math.sin(s.tick*.43),color,1.4);
  if(p.dashTime){
   c.globalAlpha=.32;
   sprite('hero'+s.hero,80,frame,row,x-40-14*p.dx,y-61-14*p.dy);
  }
  c.globalAlpha=p.inv&&s.tick%4===0?.7:1;
  sprite('hero'+s.hero,80,frame,row,x-40,y-61);
  c.globalAlpha=1;
  c.fillStyle=color;c.beginPath();c.moveTo(x-4,y-50);c.lineTo(x+4,y-50);c.lineTo(x,y-46);c.fill();
  circle(x,y-1,2,'#fffac3');
 }
 function battle(s,now){
  c.save();
  c.drawImage(images['arena'+s.stage],0,0);
  if(shake&&!reduce)c.translate(Math.round(Math.sin(s.tick*4)*shake*.48),Math.round(Math.cos(s.tick*4)*shake*.48));
  ambient(now,false);
  for(let x of [43,598])for(let y of [77,178,280])glow(x,y,17+3*Math.sin(s.tick*.34+x+y),Eclipse.stages[s.stage].color+'4c');
  const boss=s.enemies.find(e=>e.boss);
  c.save();c.beginPath();c.rect(32,56,576,262);c.clip();
  for(let h of s.hazards)tell(h,s.stage,boss&&h.source===boss.id);
  c.restore();
  for(let it of s.drops){
   let x=Math.round(it.x),y=Math.round(it.y-4+Math.sin(s.tick*.26));
   if(it.kind==='heart'){circle(x,y,6,'#bd163c');c.fillStyle='#fff1cf';c.fillRect(x-1,y-4,2,8);c.fillRect(x-4,y-1,8,2)}
   else{circle(x,y,4,'#a65a12');circle(x,y-1,3,'#ffc539');spark(x-1,y-2,'#fff48f',1)}
  }
  for(let e of s.enemies)shadow(e.x,e.y,e.boss?43:e.r);
  shadow(s.p.x,s.p.y,16);
  const list=s.enemies.slice().sort((a,b)=>a.y-b.y);
  for(let e of list)enemy(e,s);
  player(s);drawfx(s);
  if(s.p.hp<s.p.maxHp*.26){c.strokeStyle='#e3314255';c.lineWidth=9;c.strokeRect(0,0,640,360)}
  c.restore();
 }
 return {load,home,preview,events,battle,clear};
})();
