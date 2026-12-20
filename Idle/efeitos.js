// Desenho no espaço da arena. Não usa o gerador aleatório da simulação.
const magic=['#ffc346','#3fffc8','#bd75ff','#ff5856','#85ffc3','#7eaaff','#b26aff','#ff903c','#ff85d9'],shades=['#de4711','#0673a0','#5824ce','#af192f','#159b65','#0e388c','#542183','#b1300b','#a62b72']
const turnAngle=2*Math.PI,unitTime=x=>Math.max(0,Math.min(1,x))
function glow(d,x,y,r,color,power=1){
 if(r<=0)return
 const g=d.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#ffffff');g.addColorStop(.18,color);g.addColorStop(1,color+'00')
 d.save();d.globalCompositeOperation='lighter';d.globalAlpha*=power;d.fillStyle=g;d.fillRect(x-r,y-r,r*2,r*2);d.restore()
}
function lineFX(d,pts,col,width){
 d.strokeStyle=col;d.lineWidth=width;d.beginPath()
 for(let i=0;i<pts.length;i+=2)d.lineTo(pts[i],pts[i+1])
 d.stroke()
}
function starFX(d,x,y,r,color,angle=0){
 d.save();d.translate(x,y);d.rotate(angle);d.fillStyle=color
 d.beginPath()
 for(let j=0;j<8;j++){
  const u=j*Math.PI/4,l=j%2?r*.15:j%4?r*.68:r
  d.lineTo(Math.cos(u)*l,Math.sin(u)*l)
 }
 d.closePath();d.fill();d.restore()
}
function glyphFX(d,x,y,r,h,t){
 d.save();d.translate(x,y);d.scale(1,.51);d.rotate(t)
 d.shadowColor=magic[h];d.shadowBlur=7
 for(const k of [1,.88,.63]){
  d.strokeStyle=k===1?'#fffbe4':magic[h];d.lineWidth=k===1?2.2:1.4
  d.beginPath();d.arc(0,0,r*k,0,turnAngle);d.stroke()
 }
 for(let j=0;j<12;j++){
  d.rotate(Math.PI/6)
  lineFX(d,[r*.88,0,r*.315,r*.546,0,r*.88],magic[h],1.2)
  starFX(d,r*.94,0,j%3?4:10,'#ffffdd')
 }
 d.restore()
}
function slashFX(d,x,y,angle,r,t,col,shadow){
 d.save();d.translate(x,y);d.rotate(angle);d.scale(r,r*.72)
 d.shadowColor=shadow;d.shadowBlur=9
 for(const [l,c] of [[.42,shadow],[.28,col],[.11,'#fffde0']]){
  d.fillStyle=c;d.beginPath();d.moveTo(-1,-.28)
  d.bezierCurveTo(.10,.94+t*.19,1.28,.52,1.07,-.82)
  d.bezierCurveTo(1.52,.66+l,0,.86+l+t*.19,-1,-.28)
  d.fill()
 }
 d.restore()
}
function boltFX(d,x,y,a,b,t,col){
 const p=[x,y]
 for(let n=1;n<9;n++){
  const r=Math.sin(n*19+Math.floor(t*12)*8)*15
  p.push(x+(a-x)*n/9+r,y+(b-y)*n/9-r*.74)
 }
 p.push(a,b)
 lineFX(d,p,'#3a108cad',12);lineFX(d,p,col,6);lineFX(d,p,'white',2)
}
function arrowFX(d,x,y,ang,r){
 d.save();d.translate(x,y);d.rotate(ang);d.scale(r,r)
 d.shadowBlur=8;d.shadowColor='#00ffb4'
 lineFX(d,[-68,0,0,0],'#00b399',7)
 lineFX(d,[-68,0,0,0],'#ffffe0',2)
 lineFX(d,[-17,-7,0,0,-17,7],'#cffff4',4)
 for(const z of [-55,-47])lineFX(d,[z-10,-8,z,0,z-10,8],'#41ffe1',3)
 d.restore()
}
function burstFX(d,h,x,y,p,scale=1){
 if(p<0||p>=1)return
 const col=magic[h],v=1-p
 d.save();d.globalAlpha*=v;d.translate(x,y);d.scale(scale,scale)
 glow(d,0,0,59+24*p,col,.75)
 starFX(d,0,0,54*v,'#fffde7',p+.32)
 for(let i=0;i<19;i++){
  const a=i*2.4,l=(.1+Math.sqrt(p))*(38+(i*31)%75)
  const u=Math.cos(a)*l,b=Math.sin(a)*l*.84+26*p*p
  if(i%3===0)starFX(d,u,b,6*v+2,'#fffcea',a)
  else lineFX(d,[u*.74,b*.74,u,b],i%2?col:'#fff9d8',2+(i%4))
 }
 d.restore()
}
function attackFX(d,h,x,y,u,v,t,superHit=false){
 const col=magic[h],dark=shades[h],a=Math.atan2(v-y,u-x),k=unitTime(t/.42)
 const p=x+(u-x)*k,q=y+(v-y)*k-38*Math.sin(k*Math.PI)
 d.save();d.lineJoin='round';d.lineCap='round'
 d.globalAlpha*=unitTime((1-t)*3.3)
 if(superHit){
  glyphFX(d,x,y+28,81+18*k,h,t*2)
  glow(d,x,y,86,col,.28)
 }
 if(h===4||h===8){
  glyphFX(d,x,y+14,39+k*19,h,t*3)
  for(let i=-1;i<=1;i++){
   const tx=p+Math.sin(k*9)*i*23,ty=q+i*22*Math.cos(k*8)
   glow(d,tx,ty,28,col,.5);starFX(d,tx,ty,9,'#ffffee',t*5)
  }
  if(h===4)for(let i=0;i<3;i++){
   const cx=x+Math.sin(t*4+i*2)*43,cy=y+26-i*19-t*70
   lineFX(d,[cx-7,cy,cx+7,cy],col,4);lineFX(d,[cx,cy-7,cx,cy+7],col,4)
  }
 }else if([0,3,5,7].includes(h)){
  if(h===3||h===5)slashFX(d,u,v,1.3-t*.8,h===3?77:53,t,col,dark)
  if(h===7)glyphFX(d,u,v+25,90*k,h,-t)
  if(t<.68)slashFX(d,x,y,a-1.25+.95*k,58+26*k,k,col,dark)
  if(k<1){
   slashFX(d,p,q,a-Math.PI/2,32+18*k,t,col,dark)
   glow(d,p,q,30,col,.55)
  }else{
   slashFX(d,u,v,-1.1+t*.5,60+27*t,t,col,dark)
   if(superHit){
    slashFX(d,u,v,2.9-t,95,t,col,dark)
    lineFX(d,[u,v-160,u,v+24],'#ffcc6299',23);lineFX(d,[u,v-160,u,v+24],'#fffdd3',5)
   }
  }
 }else if(h===1){
  for(const i of superHit?[-1,0,1]:[0]){
   const trail=[]
   for(let j=0;j<=12;j++){
    const b=Math.max(0,k-(12-j)*.042)
    trail.push(x+(u-x)*b,y+(v-y)*b-(38+i*55)*Math.sin(b*Math.PI))
   }
   d.save();d.globalAlpha*=unitTime((.68-t)*4)
   lineFX(d,trail,'#01666088',10);lineFX(d,trail,col,4);lineFX(d,trail,'#edffff',1.5)
   const [tx,ty,px,py]=trail.slice(-4)
   arrowFX(d,px,py,Math.atan2(py-ty,px-tx),1)
   d.restore()
  }
  if(t>.35){
   d.strokeStyle=col;d.lineWidth=2
   for(let j=0;j<4;j++){d.beginPath();d.arc(u,v,34+12*t,j*1.57+t,j*1.57+t+.94);d.stroke()}
  }
 }else{
  if(h===6)for(let i=0;i<3;i++)glow(d,x+(u-x)*(1-t),y+(v-y)*(1-t)+Math.cos(i*2+t*9)*28,27,col,.55)
  glyphFX(d,u,v+24,46+k*20,h,-t*2)
  if(k<1){
   for(let i=6;i>=0;i--){
    const r=Math.max(0,k-.04*i),bx=x+(u-x)*r,by=y+(v-y)*r-38*Math.sin(r*Math.PI)
    glow(d,bx,by,30-i*3,col,.6);starFX(d,bx,by,14-i*2,'#fff5ff',k*4)
   }
  }else if(t<.78){
   boltFX(d,u+28,v-(superHit?220:116),u,v,t,col)
   if(superHit)boltFX(d,u-98,v-141,u,v,t,'#8fdfff')
  }
 }
 burstFX(d,h,u,v,(t-.4)/.60,superHit?1.42:.88)
 d.restore()
}
function areaFX(d,z,t){
 const {x,y,r,tag}=z,ice=tag==='Nova glacial',fire=tag==='Meteoro',rain=tag==='Saraivada'
 const color=ice?'#92efff':fire?'#ff8244':magic[s.hero]
 d.save();d.globalAlpha=unitTime((1-t)*3)
 const edge=d.createRadialGradient(x,y,0,x,y,r)
 edge.addColorStop(0,color+'05');edge.addColorStop(.88,color+'25');edge.addColorStop(1,color+'75')
 d.fillStyle=edge;d.strokeStyle=color;d.lineWidth=2
 d.beginPath();d.arc(x,y,r,0,turnAngle);d.fill();d.stroke()
 if(fire){
  const k=unitTime(t/.43)
  const a=x+135*(1-k),b=y-265*(1-k)
  if(k<1){
   lineFX(d,[a+60,b-128,a,b],'#ff3d15aa',32);lineFX(d,[a+60,b-128,a,b],'#ffd351',13)
   glow(d,a,b,54,'#ff7025');starFX(d,a,b,32,'#fff5a8',t)
  }else burstFX(d,0,x,y,(t-.43)*1.75,1.7)
 }
 for(let i=0;i<14;i++){
  const a=i*2.4,q=Math.sqrt((i+.5)/14)*r,u=x+q*Math.cos(a),v=y+q*Math.sin(a)
  const k=unitTime((t-(i%5)*.061)*2)
  if(rain){
   if(k<1)arrowFX(d,u-75*(1-k),v-148*(1-k),1.10,.72)
   else starFX(d,u,v,11,color,a)
  }else if(ice){
   d.beginPath();d.moveTo(u-10,v);d.lineTo(u+Math.cos(a)*20,v-60*k);d.lineTo(u+10,v)
   d.fillStyle='#62b8ffbb';d.fill();d.strokeStyle='#c9ffff';d.stroke()
  }else starFX(d,u,v-45*k,4+9*k,color,a)
 }
 d.restore()
}
function auraFX(d,x,y,t){
 const m=market(),item=m.aura&&m.stored.find(it=>it.serial===m.aura)
 if(!item)return
 const col=sealsTrade[item.kind][1]
 d.save();d.globalAlpha=.85
 for(let j=0;j<10;j++){
  const a=t*.002+j*.628
  starFX(d,x+39*Math.cos(a),y+16*Math.sin(a)-((t/30+j*13)%52),3+j%5,col,a)
 }
 d.restore()
}
function companionFX(d,i,x,y,a,b,t){
 const col=['#ffa046','#72ffdf','#c3ff55'][i-3],k=unitTime(t/.5)
 d.save();d.globalAlpha*=unitTime((1-t)*4)
 if(i===3){
  const u=a-48*(1-k),v=b-185*(1-k)
  glow(d,u,v,56,col,.74)
  if(k<1){
   d.save();d.translate(u,v);d.rotate(-.4*k)
   lineFX(d,[-70,0,5,0],'#79462f',11)
   lineFX(d,[-64,-2,3,-2],'#ffce7f',3)
   d.fillStyle='#495474';d.fillRect(-15,-24,35,48)
   d.strokeStyle='#ffde80';d.lineWidth=4;d.strokeRect(-15,-24,35,48)
   starFX(d,2,0,17,col);d.restore()
  }else burstFX(d,0,a,b,(t-.5)*2,1.65)
 }else if(i===4){
  glyphFX(d,x,y+34,76,1,-t*2)
  for(let j=0;j<12;j++){
   const p=(j/12+t)%1,u=x+Math.cos(j*12+t*3)*57,v=y+36-p*124
   lineFX(d,[u,v+19,u,v],'#48eec466',2)
   starFX(d,u,v,5+5*Math.sin(p*Math.PI),col,t)
  }
  glow(d,x,y-10,62,col,.35)
 }else{
  for(let j=0;j<4;j++){
   const q=unitTime(t*2.2-j*.11)
   slashFX(d,x+(a-x)*q,y+(b-y)*q+Math.sin(j*4)*18,-1.62,45,q,col,'#50b842')
  }
  burstFX(d,1,a,b,(t-.52)*2.1,1.12)
 }
 d.restore()
}
