// Os oito pares de cada atlas têm margens diferentes. Enquadra pela silhueta uma
// vez por pose para que a altura em combate seja independente da arte de origem.
const beastSheets=speciesArt.map(image),framesByID=new Map()
function beastFrame(i,f){
 const elite=i>=48,slot=i-48+9,pose=f%(elite?4:2),key=i*4+pose
 if(framesByID.has(key))return framesByID.get(key)
 const im=elite?models[slot>>2]:beastSheets[i>>3]
 if(!im?.naturalWidth)return
 const w=im.naturalWidth/4,h=im.naturalHeight/4
 const col=elite?pose:i%2*2+pose,row=elite?slot%4:(i%8)>>1
 const tile=document.createElement('canvas')
 tile.width=Math.floor(w);tile.height=Math.floor(h)
 const ctx=tile.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(im,col*w,row*h,w,h,0,0,tile.width,tile.height)
 const {data,width:W,height:H}=ctx.getImageData(0,0,tile.width,tile.height)
 let left=W,top=H,right=0,bottom=0
 const v=new Uint16Array(W),u=new Uint16Array(H)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(data[(x+y*W)*4+3]>145){v[x]++;u[y]++}
 }
 for(let x=0;x<W;x++)if(v[x]>H*.035){left=Math.min(left,x);right=x}
 for(let y=0;y<H;y++)if(u[y]>W*.035){top=Math.min(top,y);bottom=y}
 if(right<=left||bottom<=top)return
 const part=[tile,left,top,right-left+1,bottom-top+1]
 framesByID.set(key,part)
 return part
}
function paintFoe(d,i,x,y,height,flip,f,limit=height*1.72){
 const source=beastFrame(i,f)
 if(!source)return
 const width=Math.min(limit,height*source[3]/source[4])
 d.save();d.translate(Math.round(x),Math.round(y))
 d.fillStyle='#0810218c';d.beginPath();d.ellipse(0,0,width*.37,height*.087,0,0,Math.PI*2);d.fill()
 if(flip)d.scale(-1,1)
 d.imageSmoothingEnabled=true;d.imageSmoothingQuality='low'
 d.drawImage(...source,-width/2,-height+2,width,height)
 d.restore()
}
function guideIcon(el,i,frame){
 const d=el.getContext('2d'),source=beastFrame(i,frame)
 if(!source)return
 const h=Math.min(el.height*.83,el.width*.9*source[4]/source[3])
 d.clearRect(0,0,el.width,el.height)
 paintFoe(d,i,el.width/2,(el.height+h)/2,h,false,frame)
}
let shownKind=0,guideTick=-1,guideKills=-1
function openGuide(){
 if(currentPane==='fauna')return closePane()
 $('guideZone').innerHTML='<option value="-1">Todas as regiões</option><option value="-2">Somente elites</option>'+areas.map(([title],i)=>`<option value="${i}">${i+1} · ${title}</option>`).join('')
 shownKind=creatureID(region(),targetSeq())
 togglePane('fauna');updateGuide()
}
function updateGuide(){
 const z=+$('guideZone').value
 const ids=speciesNames.map((_,i)=>i).filter(i=>z===-1|| (z===-2?i>=48:speciesZone(i,z)))
 $('guideGrid').innerHTML=ids.map(i=>`<button data-beast="${i}" onclick="showBeast(${i})" class="${i>=48?'isElite':''}"><canvas width=100 height=84></canvas><span>${nameOf(i)}</span><small></small></button>`).join('')
 showBeast(ids.includes(shownKind)?shownKind:ids[0])
}
function showBeast(i){
 shownKind=i
 const zones=areas.map(([name],z)=>speciesZone(i,z)?name:null).filter(Boolean)
 $('guideInfo').innerHTML=`<canvas width=128 height=107></canvas><div><small>${i<48?'REGIONAL':'ELITE'} · Nº ${('0'+(i+1)).slice(-2)}</small><h3>${nameOf(i)}</h3><span>${zones.join(' · ')}</span><p>${i>=48?'36% mais vida e adena em dobro. Conta para o terceiro aliado da região.':'Derrote três da mesma família para liberar o aliado.'}</p></div>`
 for(const tile of $('guideGrid').children)tile.setAttribute('aria-pressed',+tile.dataset.beast===i)
 guideTick=guideKills=-1;animateGuide(performance.now())
}
function animateGuide(now){
 const t=Math.floor(now/300)
 if(t===guideTick)return
 guideTick=t
 const count=census(),total=count.reduce((a,b)=>a+b,0)
 guideIcon($('guideInfo').firstElementChild,shownKind,t)
 if(total===guideKills&&beastSheets.every(im=>im.naturalWidth))return
 guideKills=beastSheets.every(im=>im.naturalWidth)?total:-1
 $('guideTotal').textContent=count.filter(Boolean).length+' / '+count.length+' derrotados'
 for(const tile of $('guideGrid').children){
  const i=+tile.dataset.beast,n=count[i]
  guideIcon(tile.firstElementChild,i,0)
  tile.lastElementChild.textContent=(i>=48?'Elite · ':'')+(n?num(n)+(n===1?' abate':' abates'):'Por caçar')
 }
}
