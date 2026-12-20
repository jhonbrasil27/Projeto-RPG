// Uma única simulação para a partida do servidor e para o treino privado.
const Horda=(()=>{
 const size=[16,22,30],period=2400,entry=100
 const healer=p=>p.hero===4
 function check(test,message){if(!test)throw new Error(message)}
 function add(game,name,hero,level,kit=[]){
  check(Number.isInteger(level)&&level>=entry,'O mapa de grupo exige nível 100.')
  check(Number.isInteger(hero)&&hero>=0&&hero<9,'Classe inválida.')
  check(game.phase==='wait'&&game.party.length<5,'A sala já iniciou ou está cheia.')
  check(!game.party.some(p=>p.name===name),'Esta conta já está no grupo.')
  const cap=[1550,1040,990,1220,1010,1060,1100,1330,1060][hero]
  const potions=[0,1].map(i=>Math.max(0,Math.min(3,Number.isInteger(kit[i])?kit[i]:0)))
  game.party.push({name,hero,hp:cap,cap,mp:100,damage:0,heals:0,cd:0,kit:potions,used:[0,0],next:[0,0]})
 }
 function create(name,hero,level,kit){
  const g={phase:'wait',party:[],wave:0,round:0,turn:0,foes:[],kills:0}
  add(g,name,hero,level,kit);return g
 }
 function reason(g){
  if(g.party.length<2)return 'Aguardando pelo menos dois jogadores.'
  if(!g.party.some(healer))return 'Falta um Mago de Cura.'
  if(!g.party.some(p=>!healer(p)))return 'Falta uma classe de combate.'
  return ''
 }
 function wave(g){
  g.foes=Array.from({length:size[g.wave]},(_,id)=>{
   const elite=id===0
   const cap=Math.round((elite?330+95*g.wave:72+9*g.wave)*(1+.6*(g.party.length-2)))
   return {id,hp:cap,cap,kind:elite?3:(id+g.wave)%4}
  })
  g.round=0;g.barrier=0
 }
 function start(g,name,now){
  check(g.phase==='wait'&&g.party[0].name===name,'Apenas o líder pode iniciar a sala.')
  check(!reason(g),reason(g))
  g.phase='battle';g.due=now+period
  wave(g)
 }
 function order(g,name,action){
  const p=g.party.find(p=>p.name===name)
  check(g.phase==='battle'&&p?.hp&&!p.action&&!p.cd,'Aguarde a recarga ou o próximo turno.')
  check(['burst','block'].includes(action)&&p.mp>=30,'A técnica precisa de 30 de mana.')
  p.action=action
 }
 function step(g){
  g.turn++;g.round++
  const party=g.party.filter(p=>p.hp>0)
  const guard=party.find(p=>p.hero===0)
  let block=false
  function heal(p,t,n){
   const gain=Math.max(0,Math.min(t.cap-t.hp,Math.round(n)))
   t.hp+=gain;t.green+=gain;p.heals+=gain
  }
  function hit(p,target,amount){
   if(!target)return
   const damage=Math.min(target.hp,Math.round(amount))
   p.damage+=damage;target.hp-=damage
   if(!target.hp){g.kills++;g.foes.splice(g.foes.indexOf(target),1)}
  }
  for(const p of party){p.green=0;p.red=0;p.cast=''}
  for(const p of party){
   p.mp=Math.min(100,p.mp+6)
   if(p.cd)p.cd--
   const action=p.action
   if(action){
    p.mp-=30;p.cd=4;p.cast=action;delete p.action
    if(action==='block')block=true
    else if(healer(p))for(const t of party)heal(p,t,t.cap*.31)
    else for(const m of g.foes.slice(-4))hit(p,m,87)
   }
   if(healer(p)){
    const weak=[...party].sort((a,b)=>a.hp/a.cap-b.hp/b.cap)[0]
    if(weak.hp<weak.cap&&p.mp>=7){
     p.mp-=7;heal(p,weak,83)
     for(const t of party)heal(p,t,22)
    }
   }
   // A linha de frente segura o capitão enquanto o grupo elimina as criaturas menores.
   let damage=[132,169,178,182,53,175,160,170,143][p.hero]
   while(damage>0&&g.foes.length){
    const foe=g.foes.at(-1),n=Math.min(damage,foe.hp)
    hit(p,foe,n);damage-=n
   }
  }
  if(!g.foes.length){
   if(g.wave===size.length-1)g.phase='won'
   else{
    g.wave++
    for(const p of party){p.hp=Math.min(p.cap,p.hp+110);p.mp=Math.min(100,p.mp+28)}
    wave(g)
   }
   return
  }
  g.barrier=block?2:Math.max(0,g.barrier-1)
  for(const p of party){
   const weight=guard?(p===guard?1.15:.78):1
   const dark=g.round%5===0
   const force=(71+20*g.wave+Math.ceil(72*g.foes.length/size[g.wave])+(dark?520+g.wave*80:0))
   p.red=Math.round(force*weight*(g.barrier ? .27 : 1)*(p.hero===0 ? .8 : 1))
   p.hp=Math.max(0,p.hp-p.red)
   for(let j=0;j<2;j++){
    const low=j?p.mp<=30:p.hp<=p.cap*.45
    if(!p.hp||!low||p.used[j]>=p.kit[j]||p.next[j]>g.turn)continue
    p.used[j]++;p.next[j]=g.turn+6
    if(j)p.mp=Math.min(100,p.mp+52)
    else p.hp=Math.min(p.cap,p.hp+Math.ceil(p.cap*.36))
   }
  }
  if(!party.some(p=>p.hp)||g.round>=24)g.phase='lost'
 }
 function advance(g,now){
  while(g.phase==='battle'&&g.due<=now){step(g);g.due+=period}
 }
 return {size,period,entry,create,add,reason,start,order,advance}
})()
