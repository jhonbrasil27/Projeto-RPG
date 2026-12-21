// Uma única simulação para a partida do servidor e para o treino privado.
const Horda=(()=>{
 const size=[16,22,30],period=2400,entry=100
 const tiers=['Fácil','Normal','Difícil','Inferno','Inferno +','Inferno ++','Inferno +++']
 const limit=tiers.length*100
 const title=f=>f>=limit?'Torre concluída':tiers[Math.floor(f/100)]+' · andar '+(1+f%100)+'/100'
 const scale=g=>g.mode==='boss'?2.08:1+.85*(g.floor/700)**.63+Math.floor(g.floor/100)*.013+Math.max(0,g.floor-550)*.00085
 const count=g=>g.mode==='boss'?[18,24,12][g.wave]:size[g.wave]
 const healer=p=>p.hero===4
 const rule=g=>g.mode==='boss'||g.floor>=600?2:g.floor>=400?1:0
 function roles(g,team=g.party){
  const core=rule(g)===2
  const tank=team.find(p=>p.hero===0)||(!core&&team.find(p=>p.hero===7))
  const medic=team.find(healer)||(!core&&team.find(p=>p.hero===8))
  const damage=team.filter(p=>p!==tank&&p!==medic&&p.hero!==0&&p.hero!==4)
  return {tank,medic,damage}
 }
 function requirements(g){
  if(!rule(g))return '2 a 5 jogadores · composição livre'
  return (rule(g)===2?'Paladino + Mago de Cura':'Paladino ou Berserker + Mago de Cura ou Barda')+' + atacante de outra função'
 }
 function check(test,message){if(!test)throw new Error(message)}
 function add(game,name,hero,level,kit=[],build={}){
  if(game.mode==='boss')check((build.resets||0)>=30,'O chefe exige 30 renascimentos de cada participante.')
  else check((build.tower||0)>=game.floor,'O líder deve abrir no andar do integrante menos avançado.')
  check(Number.isInteger(level)&&level>=entry,'O mapa de grupo exige nível 100.')
  check(Number.isInteger(hero)&&hero>=0&&hero<9,'Classe inválida.')
  check(game.phase==='wait'&&game.party.length<5,'A sala já iniciou ou está cheia.')
  check(!game.party.some(p=>p.name===name),'Esta conta já está no grupo.')
  const power=build.power||60
  const mult=1+Math.min(.68,(power-60)*.0026)+.003*Math.min(build.resets||0,30)
  const cap=Math.round([1420,1040,990,1220,1010,1060,1100,1330,1060][hero]*(1+(mult-1)*.58))
  const potions=[0,1].map(i=>Math.max(0,Math.min(3,Number.isInteger(kit[i])?kit[i]:0)))
  game.party.push({name,hero,mult,power,hp:cap,cap,mp:100,damage:0,heals:0,cd:0,kit:potions,used:[0,0],next:[0,0]})
 }
 function create(name,hero,level,kit,build={},mode='tower'){
  const floor=mode==='boss'?0:build.tower||0
  check(floor<limit,'Todos os 700 andares foram vencidos.')
  const g={auto:mode==='tower',floor,mode,zone:mode==='boss'?22:floor%24,phase:'wait',party:[],wave:0,round:0,turn:0,foes:[],kills:0}
  add(g,name,hero,level,kit,build);return g
 }
 function reason(g){
  if(rule(g)){
   const {tank,medic,damage}=roles(g)
   const missing=[]
   if(!tank)missing.push(rule(g)===2?'Paladino':'Paladino ou Berserker')
   if(!medic)missing.push(rule(g)===2?'Mago de Cura':'Mago de Cura ou Barda')
   if(!damage.length)missing.push('atacante')
   if(missing.length)return 'Falta na formação · '+missing.join(' · ')
  }
  if(g.party.length<2)return 'Aguardando pelo menos dois jogadores.'
  return ''
 }
 function wave(g){
  g.foes=Array.from({length:count(g)},(_,id)=>{
   const elite=id===0
   const royal=g.mode==='boss'&&g.wave===2&&elite
   const cap=Math.round((royal?3300:elite?330+95*g.wave:72+9*g.wave)*(1+.59*(g.party.length-2))*scale(g))
   return {id,hp:cap,cap,kind:elite?3:(id+g.wave)%4}
  })
  g.round=0;g.barrier=0;g.cursed=false;g.shield=false;g.event=''
 }
 function start(g,name,now){
  check(g.phase==='wait'&&g.party[0].name===name,'Apenas o líder pode iniciar a sala.')
  check(!reason(g),reason(g))
  g.phase='battle';g.due=now+period
  wave(g)
 }
 // Defesa pessoal e recuperação são universais. Nenhum comando de combate vem do cliente.
 function step(g){
  g.turn++;g.round++
  const party=g.party.filter(p=>p.hp>0&&!p.left)
  const late=rule(g),{tank,medic,damage:attackers}=roles(g,party)
  const guard=late?tank:party.find(p=>p.hero===0)
  const support=late?medic:party.find(healer)||party.find(p=>p.hero===8)
  const pulse=g.round%5===0,curse=late&&g.round%5===3
  const block=pulse&&(!late||!!guard)
  const fracture=late&&g.round%5===1
  g.event=''
  if(fracture){
   g.shield=attackers.length===0
   g.event=g.shield?'Armadura intacta · faltou dano':'Armadura rompida pelos atacantes'
  }
  if(curse){
   g.cursed=!support
   g.event=g.cursed?'Maldição · cura reduzida':'Purificação · maldição removida'
  }
  if(late&&pulse)g.event=block?'Intercepção · grupo protegido':'Linha de frente caiu · pulso exposto'
  function heal(p,t,n){
   const gain=Math.max(0,Math.min(t.cap-t.hp,Math.round(n*(g.cursed?.35:1)*(1+(p.mult-1)*.62))))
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
   p.mp=Math.min(100,p.mp+9)
   p.cd=Math.max(0,p.cd-1)
   p.recovery=Math.max(0,(p.recovery||0)-1)
   if(pulse)p.cast='block'
   if(p.hp<=p.cap*.62&&!p.recovery){
    heal(p,p,p.cap*.30);p.recovery=5;p.cast='recover'
   }else if(p.hp<p.cap)heal(p,p,p.cap*.031)
   if(p===support&&p.mp>=7){
    const weak=[...party].sort((a,b)=>a.hp/a.cap-b.hp/b.cap)[0]
    if(weak.hp<weak.cap){
     p.mp-=7;heal(p,weak,healer(p)?22:16)
     for(const t of party)heal(p,t,healer(p)?8:6)
    }
   }
   if(!p.cd&&p.mp>=30){
    if(p===support&&party.some(t=>t.hp/t.cap<.65)){
     p.mp-=30;p.cd=4;p.cast='heal'
     for(const t of party)heal(p,t,t.cap*(healer(p)?.10:.08))
    }else if(p!==support||p.mp>85){
     p.mp-=30;p.cd=4;p.cast='burst'
     for(const m of g.foes.slice(-4))hit(p,m,72*p.mult)
    }
   }
   // A linha de frente segura o capitão enquanto o grupo elimina as criaturas menores.
   let damage=Math.round([150,166,168,172,142,169,154,161,151][p.hero]*p.mult)
   if(p.hero===6&&p.hp<p.cap)heal(p,p,15)
   if(p.hero===7&&p.hp<p.cap*.55)damage+=20
   if(late&&attackers.includes(p)&&fracture)damage=Math.round(damage*1.25)
   if(g.shield)damage=Math.round(damage*.38)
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
  g.barrier=block?1:0
  for(const p of party){
   const weight=(guard?(p===guard?1.12:.95):1)*(support?1:.94)
   const dark=pulse
   const surge=late?1+Math.min(.6,Math.max(0,g.round-10)*.065):1
   const force=(71+20*g.wave+Math.ceil(72*g.foes.length/count(g))+(dark?520+g.wave*80:0))
   p.red=Math.round(force*surge*(1+1.82*(scale(g)-1))*weight*(g.barrier ? .21 : .80)*(p.hero===0 ? .84 : 1))
   p.hp=Math.max(0,p.hp-p.red)
   for(let j=0;j<2;j++){
    const low=j?p.mp<=30:p.hp<=p.cap*.45
    if(!p.hp||!low||p.used[j]>=p.kit[j]||p.next[j]>g.turn)continue
    p.used[j]++;p.next[j]=g.turn+6
    if(j)p.mp=Math.min(100,p.mp+52)
    else p.hp=Math.min(p.cap,p.hp+Math.ceil(p.cap*.36))
   }
  }
  if(!party.some(p=>p.hp)||g.round>=24){
   g.phase='lost'
   g.cause=g.round>=24?'Tempo esgotado · reforce o ataque':g.cursed?'Faltou purificação · proteja a cura':g.shield?'Faltou dano para romper a armadura':pulse&&!block?'A linha de frente caiu':g.round>10?'Fúria inimiga após dez turnos':'Dano recebido acima da recuperação'
  }
 }
 function advance(g,now){
  while(g.phase==='battle'&&g.due<=now){step(g);g.due+=period}
 }
 return {rule,roles,requirements,tiers,title,limit,count,size,period,entry,create,add,reason,start,advance}
})()
