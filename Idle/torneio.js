// Motor sem dependências executado no servidor. Somente o treino usa o motor local.
const League=(()=>{
 const day=86400000
 function clock(ms){
  const d=Math.floor(ms/day),week=d-(d+3)%7
  return {day:d,week,end:(week+7)*day}
 }
 const maxHP=[119,118,117]
 const threats=['Carga','Cerco','Canalização']
 const arts=['Investida','Guarda','Dispersão']
 const counters=[1,2,0]
 const titles=['Coroa do Eclipse','Chama de prata','Chama de bronze']
 const start=(hero)=>({hero,hp:maxHP[hero],stage:1,score:0,flasks:2,chain:0,done:false,record:[],last:-1})
 function foe(r,week){
  const k=(Math.imul(week+r.stage*1337,1103515245)>>>0)
  const type=(k>>>13)%3,boss=r.stage%4===0
  return {type,boss,idx:boss?r.stage/4-1:k%48,damage:17+r.stage+(boss?19:0)}
 }
 function odds(r,week,move){
  const f=foe(r,week),correct=move===counters[f.type],fav=move===[1,2,0][r.hero]
  // Forçar o mesmo golpe custa mais vida. A postura segura mais, mas pontua menos.
  const loss=Math.max(2,Math.round(f.damage*(correct ? .50:1)*(move===1 ? .66:move===0?1.16:1))-(fav?3:0)+(r.last===move?10:0))
  const streak=correct?Math.min(4,r.chain+1):0
  const marked=move===(week+r.stage*7)%3
  const points=(marked?48:0)+80+(f.boss?100:0)+[72,4,32][move]+(fav?14:0)+streak*6
  return {loss,points,streak,correct,marked}
 }
 function act(r,week,move){
  if(!r||r.done||!Number.isInteger(move)||move<0||move>3)return false
  if(move===3){
   if(!r.flasks||r.hp>=maxHP[r.hero])return false
   r.hp=Math.min(maxHP[r.hero],r.hp+32);r.flasks--;return true
  }
  const o=odds(r,week,move),enemy=foe(r,week)
  r.hp=Math.max(0,r.hp-o.loss)
  r.chain=o.streak;r.last=move
  r.record.push({move,stage:r.stage,hp:r.hp,loss:o.loss,points:r.hp?o.points:0,type:enemy.type})
  if(!r.hp){r.done=true;return true}
  r.score+=o.points
  if(r.stage===12){r.score+=200+r.hp+r.flasks*35;r.done=true}
  else r.stage++
  return true
 }
 return {clock,foe,odds,act,start,maxHP,threats,arts,counters,titles}
})()
