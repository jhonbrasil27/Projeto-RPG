// O relógio da recompensa acompanha cada turno, inclusive nos intervalos offline.
function paidVIP(){
 if(!s.pass)return false
 const at=(s.tickTime??Date.now())+(s.pass.offset||0)
 return at>=s.pass.start&&at<s.pass.end
}
const dropChance=n=>Math.min(1,n+(paidVIP() ? .05:0))
const classes=['Paladino','Arqueira','Feiticeira','Duelista','Mago de Cura','Assassina','Necromante','Berserker','Barda'], bosses=['Presa da Maré','Teia Sombria','Náuria','Ferrão Rubro','Centurião','Gárgula Real','Varkor','Orryx','Raiz de Âmbar','O Usurpador','Mandíbula Glacial','Sentinela de Mithril','O Carrasco','Oráculo Vazio','Malho de Cinzas','Arconte Solar'],bossArt=[0,4,-1,11,12,16,-2,-3,24,28,32,34,38,40,44,46];
const N=bosses.length
const slots=['Arma','Roupa','Anel','Colar','Escudo','Aljava','Grimório','Elmo','Botas','Luvas','Capa','Cinto'],quality=['Comum','Raro','Épico','Lendário'],effects=['ATQ','adena','crítico','XP','defesa','dano crítico','dano de chefe','PV máximos','movimento','ataque','recarga da fúria','cura por abate'];
const baseGear=[4,8,3,5,4,6,4,12,1,2,4,1]
// R é a quantidade de renascimentos concluídos. Os requisitos não param de crescer.
const resetLevel=(r=s.cycle)=>50+15*r
const fee=(r=s.cycle)=>32000+18000*r+3200*r*r
const routeLimit=(r=s.cycle)=>N+r
const GATE=N
const newLands=['Bosque Carmesim','Observatório de Vésper','Templo das Serpentes','Cais dos Esquecidos','Geleira da Aurora','Pátio de Esmeralda','Catedral do Sangue','Cidadela do Eclipse']
const mapKind=(a=s.a)=>a<N?region(a):N+(a-N)%newLands.length
const mapName=(a=s.a)=>a<N?areas[region(a)][0]:newLands[mapKind(a)-N]+(a<N+newLands.length?'':' · '+(1+Math.floor((a-N)/newLands.length)))
const blessings=['Vida máxima','Experiência','Adena']
const blessingPct=i=>5*(s.pacts?.[i]||0)
const resetReserve=()=>Math.floor(fee()*Math.min(1,(s.lv/resetLevel())**3))
// A meta limita só a forja automática. Toda a adena continua no saldo.
const goalKind=()=>Number.isInteger(s.market?.goal)&&auraPrices[s.market.goal]?s.market.goal:-1
const auraReserve=()=>goalKind()<0?0:Math.max(0,Math.min(Math.floor((s.market.savedFifths||0)/5),auraPrices[goalKind()],s.g-resetReserve()))
const forgeReserve=()=>resetReserve()+auraReserve()
function planAura(kind){
 if(!Number.isInteger(kind)||kind<0||kind>=auraPrices.length)return false
 const m=market()
 if(kind===m.goal){delete m.goal;delete m.savedFifths}
 else{m.goal=kind;m.savedFifths=0}
 return true
}
const levelsOfHunt=[
 ['Fácil',.76,.72,.85,.9,0],
 ['Normal',1,1,1,1,0],
 ['Difícil',1.85,1.75,1.95,1.95,2],
 ['Inferno',3.4,2.65,3.65,3.65,4]
]
const degree=()=>levelsOfHunt[s.difficulty]||levelsOfHunt[1]
function chooseDegree(i){
 if(!Number.isInteger(i)||!levelsOfHunt[i]||s.boss||s.rest||s.rift||incoming()||i===(s.difficulty??1))return false
 s.difficulty=i
 // Não reiniciar o relógio de emboscada nem dar crédito por um alvo quase morto.
 s.left=0;for(const m of field().m)delete m.life
 log('Dificuldade · '+degree()[0]);return true
}
const vialTypes=[['Vida',16,36,9],['Mana',10,52,7]]
const supplies=()=>s.vials??=[{qty:0,trigger:50,next:0},{qty:0,trigger:30,next:0}]
function buyVials(j,count){
 if(![0,1].includes(j)||!Number.isSafeInteger(count)||count<1||count>999)return false
 const cost=vialTypes[j][1]*count,v=supplies()[j]
 if(s.g<cost||v.qty+count>9999)return false
 s.g-=cost;v.qty+=count;return true
}
// Centésimos de adena. Limite de gasto, nunca crédito concedido ao jogador.
function refill(earned){
 if(![1,2,5].includes(s.refillRate)||s.rift)return
 const cap=10*(vialTypes[0][1]+vialTypes[1][1])
 s.refillBudget=Math.min(cap*100,(s.refillBudget||0)+earned*s.refillRate)
 for(const [j,v] of supplies().entries()){
  if(!v.trigger||v.qty>=5||s.turn<(v.shipment||0))continue
  const price=vialTypes[j][1],free=Math.min(Math.floor(s.refillBudget/100),s.g-forgeReserve())
  const count=free>=price?1:0
  if(count>0&&buyVials(j,count)){
   v.shipment=s.turn+100
   s.refillBudget-=count*price*100
   s.refillSpent=(s.refillSpent||0)+count*price
  }
 }
}
function sip(j){
 const v=supplies()[j],hp=!j,cap=hp?maxLife():manaMax(),n=hp?s.life:s.mp
 if((!n&&hp)||n==null||s.rest||s.camp||!v.trigger||!v.qty||v.next>s.turn||n*100>cap*v.trigger)return
 const gain=Math.min(cap-n,Math.ceil(cap*vialTypes[j][2]/100))
 if(!gain)return
 if(hp)s.life+=gain
 else s.mp+=gain
 v.next=s.turn+vialTypes[j][3];v.qty--
 s.drink={j,gain,at:s.turn};log('Poção de '+vialTypes[j][0]+' · +'+gain)
}
const baseStage=()=>s.completed??s.cycle*N
const cleared=()=>baseStage()+s.wins
const stage=(i=s.a)=>baseStage()+i+1
const region=(i=s.a)=>(stage(i)-1)%N
const gateClosed=()=>s.wins>=routeLimit()
const clearBonus=(cycle=s.cycle)=>Math.min(100,cycle*15)
const routeXP=()=>!s.rift&&gateClosed()&&s.a===routeLimit()-1?clearBonus():0
const unlocked=()=>s.lv>=resetLevel()
const eligible=()=>!s.rift&&!s.boss&&!s.rest&&unlocked()&&s.g>=fee()&&gathered()
const inheritance=()=>6+Math.min(4,Math.max(0,s.wins-4))
const legacyBudget=()=>s.legacyPoints??10*s.cycle
const conditions=[
 ['Calmaria','',1,1,1],
 ['Maré rubra','+20% de dano inimigo · +35% de adena',1,1.2,1.35],
 ['Fortaleza','+30% de vida inimiga · +40% de adena',1.3,1,1.4],
 ['Eclipse','+15% de vida e dano inimigos · +50% de adena',1.15,1.15,1.5]
]
function condition(i=s.a){
 const n=stage(i)-1
 return conditions[n<N?0:1+(n*7+Math.floor(n/N))%3]
}
const adenaScale=()=>degree()[4]*condition()[4]*(1+Math.min(s.cycle,10)*.18+Math.sqrt(Math.max(0,s.cycle-10))*.12)

const fresh=()=>({version:3,smart:true,sale:1,assist:3,t:Date.now(),hero:0,a:0,k:Array(N).fill(0),lv:1,x:0,g:0,w:0,book:Array(N*3).fill(0),party:[],left:0,turn:0,paused:false,auto:true,log:[],wins:0,cycle:0,gear:Array(slots.length).fill(0),bag:[],uid:0,quest:0,boss:0,retreat:0,seed:Date.now()>>>0,boost:0,charge:0,damage:0,crit:false});
let s=fresh();
function random(){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
function log(msg){s.log.unshift(msg);s.log.length=Math.min(5,s.log.length)}
const speciesNames=[
 'Lobo da Maré','Lince Dente-de-Sol','Alfa das Runas',
 'Viúva de Ametista','Orc Quebra-ossos','Colosso de Musgo',
 'Raiz Faminta','Lamento da Cripta','Ídolo de Rubi',
 'Basilisco do Oásis','Larva de Marfim','Matriarca de Cobre',
 'Vigia a Vapor','Astrólogo do Abismo','Cavaleiro do Ocaso',
 'Troll das Profundezas','Gárgula de Basalto','Xamã dos Chifres',
 'Harpia de Amora','Lanceira da Noite','Draco da Caldeira',
 'Espectro Glacial','Vidente do Limiar','Alabardeiro Régio',
 'Ancião em Flor','Sátiro da Névoa','Unicórnio Errante',
 'Troll do Bosque','Javali de Ferro','Serpe das Brasas',
 'Titã da Geada','Uivo do Norte','Urso de Cristal',
 'Bruxa da Meia-noite','Bastião de Cobalto','Arqueiro Sem-Rosto',
 'Cavaleiro dos Espinhos','Marujo Afogado','Corvo da Peste',
 'Verdugo Escarlate','Serafim Caído','Sacerdote do Túmulo',
 'Gigante de Magma','Fúria da Fornalha','Salamandra de Lava',
 'Escaravelho de Jade','Guardião do Faraó','Navalha do Deserto',
 'Tecelã Carmesim','Granito Vivo','Draco Coração de Fogo','Fera da Lua','Goblin Saqueador','Hiena de Guerra','Ceifador de Ébano'
]
const creatureID=(zone,n)=>n%9===5?48+zone%7:zone*3+n%3
const speciesZone=(i,z)=>i<48?Math.floor(i/3)===z:z%7===i-48
const targetSeq=()=>s.field?.key===s.a+"-false"?s.field.m[0]?.n??s.k[s.a]:s.k[s.a]
// Uma elite ocupa a vaga do terceiro tipo da região e deixa a carta dessa família.
const id=()=>3*region()+targetSeq()%3,nameOf=i=>speciesNames[i],nameNow=()=>s.boss?bosses[region()]:nameOf(creatureID(region(),targetSeq()))
const variantHP=n=>(77+19*(n%3))*(n%9===5?1.36:1)
const census=()=>s.sightings??=Array(speciesNames.length).fill(0)

// A introdução mantém o ritmo. A partir do nível 16, o peso do legado cresce com os ciclos.
const journeySteps=[[20,'10 poções de vida e 10 de mana'],[40,'15 de pó para o acervo'],[55,'Insígnia solar permanente'],[60,'30 de pó para o acervo']]
function journeyRewards(){
 if(s.cycle!==1)return
 s.journey??=0
 while(s.journey<journeySteps.length&&s.lv>=journeySteps[s.journey][0]){
  const i=s.journey++
  if(i===0)for(const v of supplies())v.qty=Math.min(9999,v.qty+10)
  if(i===1||i===3)archive().dust+=i===1?15:30
  log('Segundo ciclo • '+journeySteps[i][1])
 }
}
function xpToLevel(level,cycle){
 const depth=Math.max(0,level-15)
 return level*50+Math.round(Math.min(depth,35)*(95+10*Math.sqrt(cycle))+Math.max(0,depth-35)*25)
}
const req=()=>22+Math.min(s.a,31)*5+Math.max(0,Math.min(s.a,31)-7)*4+2*Math.min(s.cycle,10), need=()=>xpToLevel(s.lv,s.cycle),cost=()=>Math.round(40*1.375**s.w),kills=()=>s.k.reduce((a,b)=>a+b,0);
const strength=i=>Math.min(25,5+Math.floor(Math.sqrt(s.book[i])*2));
const talents=['ataque','adena','crítico','defesa','vida máxima','vel. de ataque','movimento','mana máxima','regen. de mana','regen. de vida']
const allyType=i=>i%10
const allyPower=i=>Math.ceil(strength(i)*[1,1,.68,1,1,.72,1,1.6,.12,.08][allyType(i)])
const traitText=(k,n)=>'+'+n+(k===2?' p.p. ':k===8?' MP/turno · ':k===9?'% da vida/turno · ':'% ')+talents[k]
const auraStats=[[0,5],[6,12],[8,1],[3,14],[5,12],[2,9]]
const auraValue=(k,rank=0)=>auraStats[k][1]+rank*[2,3,1,3,2,1][k]
const auraText=(k,rank)=>traitText(auraStats[k][0],auraValue(k,rank))
const etchPrice=it=>it&&(it.rank||0)<3?auraPrices[it.kind]*2**((it.rank||0)+1):0
function bonus(j){
 const m=s.market,it=m?.aura&&m.stored.find(x=>x.serial===m.aura&&!x.price&&!s.holds?.['aura'+x.serial])
 const a=it&&auraStats[it.kind]
 return (s.enchants?.[j]||0)+(a&&a[0]===j?auraValue(it.kind,it.rank):0)+s.party.reduce((n,i)=>n+(allyType(i)===j?allyPower(i):0),0)
}
const manaMax=()=>100+bonus(7)
function capVitals(){
 if(s.life!=null)s.life=Math.min(s.life,maxLife())
 if(s.mp!=null)s.mp=Math.min(s.mp,manaMax())
}
function boostTime(key){
 const b=s.boosters,now=(s.tickTime??Date.now())+(b?.offset||0)
 return b?.start<=now?Math.max(0,(b[key]||0)-now):0
}
const value=j=>compatible(s.gear[j])?s.gear[j].v:0;
// O poder da campanha é uma cópia do conjunto ativo. A liga e o PvP leem o cofre no servidor.
const permanent=i=>s.permaBonus?.[i]??2
function setPermanent(values){
 const before=maxLife(),life=s.life
 s.permaBonus=[...values]
 if(life!=null&&life>0)s.life=Math.min(maxLife(),Math.max(1,Math.round(life*maxLife()/before)))
}
const atk=()=>Math.round((1+(s.cycle>=10&&s.training?.sigil===1 ? .1:0)+(s.cycle>=20?(s.training?.polish||0)*.03:0)+(s.cycle>=50?(s.ancients||0)*.02:0))*(s.blessing?1.03:1)*(1+powerBonus()+(caster()?focusBonus()*.5:0))*(1+permanent(0)/100)*(9+s.lv*2+value(0))*(1+value(9)/100)*(1+training().r[0]*.08)*1.125**s.w*(1+bonus(0)/100)*(1+s.cycle*.05)
 *(1+(archive().stats[0]+(worn(0)?9:0)+(worn(11)?6:0)+(s.rift&&worn(8)?16:0)+(worn(12)&&s.life<maxLife()/2?18:0))/100)*[1.28,1,.92,1.09,1.055,1.01,1.09,1.04,1.14][s.hero]);
const critical=()=>Math.min(75,6+permanent(2)/2+.3*stat(2)+archive().stats[4]+(worn(1)?6:0)+value(2)+bonus(2));
function insight(){return Math.min(10,s.failures?.[s.a]||0)}
function learn(){
 s.failures??={}
 s.failures[s.a]=Math.min(10,insight()+1)
}
// A ameaça aumenta a cada quatro fases. A rota inicial continua acessível após o reset.
const threat=()=>s.rift?0:Math.min(1,Math.floor(s.a/4)*.22+Math.min(s.a/4,1)*.08*Math.sqrt(s.cycle))
const tier=()=>(1+.24*threat()*(1-.08*insight()))*(1+.05*s.cycle+.18*Math.min(10,s.cycle))*(s.rift?1.5:1)
const pressure=()=>(1+.09*threat()*(1-.10*insight()))*degree()[2]*(1+.08*Math.min(10,s.cycle))*(s.rift?(s.rift.mode?1.7:1.35):1)
const phaseHealth=()=>degree()[1]*1.61**Math.min(7,s.a)*1.36**Math.min(8,Math.max(0,s.a-7))*(1+Math.max(0,s.a-15)*.11)*tier()*condition()[2]*(1+Math.min(1,s.cycle*.12)*s.a/7)
const mobHP=n=>Math.ceil(variantHP(n)*phaseHealth())
const milestone=()=>s.a%4===3
const bossLife=()=>420*(1+.25*threat()*(1-.10*insight()))*(s.a%8===7?4.25:milestone()?2.2:1)
const hp=()=>Math.ceil((s.boss?bossLife():variantHP(targetSeq()))*phaseHealth())
const mainHand=['Espada','Arco','Cajado','Lâminas gêmeas','Cetro','Adagas','Orbe','Machado','Harpa'], armor=['Peitoral','Gibão','Túnica','Cota de duelo','Veste sagrada','Traje furtivo','Manto ritual','Couraça','Casaca']
const affinity=[0,1,2,0,2,1,2,0,1]
const caster=(h=s.hero)=>[2,4,6,8].includes(h)
const burstPeriod=[5,3,4,3,4,3,4,5,4],burstPower=[2,2,3,2,2,2,2,3,2]
const offHand=['Escudo','Aljava','Grimório','Guarda de lâmina','Evangelho','Estojo de venenos','Códice','Broquel','Estojo de cordas']
const startStats=['defesa e vida','crítico e agilidade','inteligência','força e crítico','inteligência e vida','crítico e esquiva','inteligência e força','força e vida','agilidade e inteligência']
const sigil=['Bastião','Vendaval','Eclipse','Lâmina','Alvorada','Sombra','Sepulcro','Fúria','Sonata']
function itemName(j,h=s.hero){return j===0?mainHand[h]:j===1?armor[h]:j===4+affinity[h]?offHand[h]:slots[j]}
const allowed=(j,h=s.hero)=>j<4||j>6||j===4+affinity[h]
const compatible=it=>it&&allowed(it.j)&&it.owner===s.hero
function migrateGear(){
 while(s.k.length<routeLimit())s.k.push(0)
 while(s.book.length<3*N)s.book.push(0)
 while(s.gear.length<slots.length)s.gear.push(0)
 s.lockers??=[[],[],[]]
 for(const it of [...s.gear,...s.bag].filter(Boolean)){
  it.owner??=it.j>=4&&it.j<=6?it.j-4:s.hero
 }
 for(const it of s.gear.filter(Boolean)){
  if(!compatible(it)){s.gear[it.j]=0;s.lockers[it.owner][it.j]=it}
 }
 if(!s.version){
  s.version=3
  if(s.boss)s.left=Math.min(s.left,hp())
  log('Arsenal separado por classe • novos territórios abertos')
 }
}
function switchHero(h){
 if(s.rift||s.boss||h===s.hero||!classes[h])return
 const fraction=(s.life??maxLife())/maxLife()
 s.lockers??=[[],[],[]];s.lockers[s.hero]=s.gear
 s.builds??=[];s.builds[s.hero]=training()
 s.ward=false;s.storm=0;s.frost=0;if(s.beginner&&s.beginner[h]==null)s.beginner[h]=true
 s.resilience=0;s.hero=h;s.training=s.builds[h];s.builds[h]=null
 s.gear=slots.map((_,j)=>s.lockers[h]?.[j]||0);s.lockers[h]=[]
 if(s.smart)fitBest()
 assignFree();s.life=Math.ceil(maxLife()*fraction);s.meter=0;s.flash=null
 selectParty()
 log(classes[h]+' • equipamento e talentos restaurados')
}
function fitBest(){
 for(const it of [...s.bag])if(compatible(it)&&it.v>value(it.j))equip(it.uid)
}
function loot(force=false,source=id()){
 const roll=random(),q=force?roll<dropChance(.08)?3:2:roll<(.001+.00015*Math.min(15,s.a))*routeYield()?3:roll<.13?2:roll<.48?1:0
 const pool=slots.map((_,i)=>i).filter(i=>allowed(i)&&i%3===source%3)
 const j=!force&&s.goal==="focus"&&pool.includes(s.targetSlot)&&random()<.6?s.targetSlot:pool[Math.floor(random()*pool.length)]
 const it={j,q,owner:s.hero,v:Math.ceil(baseGear[j]*(1+s.a*.31)*(1+q*.58)),uid:++s.uid}
 let spare=it
 if(!s.gear[j]||s.smart&&it.v>value(j)){
  spare=s.gear[j];s.gear[j]=it
 }
 if(spare){
  if(!spare.lock&&spare.q<=(s.sale??-1)&&spare.q<3&&spare.v<=value(j)){
   s.g+=Math.floor(spare.v*2*routeYield());s.sold=(s.sold||0)+1
  }else if(s.bag.length<48)s.bag.push(spare)
  else{
   // Preserve the best reserve in each slot, even with automatic sales off.
   const candidates=s.bag.filter(o=>!o.lock&&o.owner===s.hero&&o.j===j)
   const weakest=candidates.sort((a,b)=>a.v-b.v)[0]
   if(weakest&&weakest.v<spare.v&&weakest.q<3&&weakest.q<=(s.sale??-1)){
    s.bag[s.bag.indexOf(weakest)]=spare
    s.g+=weakest.v*2;s.sold=(s.sold||0)+1
   }
   else if(spare===it){log('Mochila cheia • sem espaço para '+itemName(j));return}
   else if(!s.cache?.[s.hero*12+j]||s.cache[s.hero*12+j].v<it.v){
    s.gear[j]=spare;s.cache??={};s.cache[s.hero*12+j]=it;log('Melhoria reservada • confira a mochila');return
   }else{s.gear[j]=spare;return}
  }
 }
 log('◆ '+itemName(j)+' • '+quality[q]+' +'+it.v)
}
function sell(uid){
 const i=s.bag.findIndex(o=>o.uid===uid&&!o.lock)
 if(i>=0){s.g+=s.bag.splice(i,1)[0].v*2;redeem()}
}
function redeem(){
 for(const k of Object.keys(s.cache||{})){
  if(s.bag.length>=48)return
  const o=s.cache[k];delete s.cache[k]
  s.bag.push(o)
  if(s.smart&&compatible(o)&&o.v>value(o.j))equip(o.uid)
 }
}
function equip(uid){
 const i=s.bag.findIndex(o=>o.uid===uid&&compatible(o))
 if(i<0)return
 const it=s.bag.splice(i,1)[0]
 if(s.gear[it.j])s.bag.push(s.gear[it.j])
 s.gear[it.j]=it;redeem();s.life=Math.min(s.life??maxLife(),maxLife())
}
function selectParty(){
 if(!s.assist)return
 const order=[
  [],[1,0,.94,0,0,.92,.16,0,.24,0],[.25,1,.17,.08,.1,.25,.17,0,0,0],
  [1,.18,.86,.72,.73,.88,.52,.33,.5,.78],
  [.4,0,.2,1,.95,.2,.6,.1,.2,1.1],[.45,0,.35,.52,.63,.64,.4,.94,1.1,.76]
 ][s.assist]
 if(!order)return
 const pool=s.book.map((n,i)=>i).filter(i=>s.book[i]>=3&&!s.holds?.["ally"+i])
 s.party=[]
 while(pool.length&&s.party.length<2){
  function score(i){
   const k=allyType(i),base=strength(i)
   const add=k===2?base*Math.min(1,(75-critical())/allyPower(i)):base
   const risk=s.assist===3&&[3,4,9].includes(k)&&insight()>0
   return add*order[k]*(risk?1.55:1)*(s.party.some(t=>allyType(t)===k)&&s.assist!==2?.82:1)
  }
  pool.sort((a,b)=>score(b)-score(a)||strength(b)-strength(a)||a-b)
  s.party.push(pool.shift())
 }
 capVitals()
}
// A Ruptura é anunciada nos três turnos anteriores ao impacto.
function rupture(){
 if(!s.boss)return incoming()
 if(!milestone())return 0
 const turns=(s.boss-2)%5
 return turns>=1&&turns<=3?turns:0
}
function preparation(){
 if(s.goal!=='prep'||!onFront()||s.boss||!hasKey()||s.k[s.a]<req())return 0
 return Math.max(0,5-(huntToken().prep||0))
}
function challenge(){if(preparation()||gateClosed()||s.rift||s.rest||s.boss||!hasKey()||s.k[s.a]<req()||s.a<s.wins)return;if(s.goal==='prep'){s.life=maxLife();s.ward=true;huntToken().prep=0}
 s.damage=0;s.boss=15;s.parried=false;s.left=hp();s.trial=0;s.paused=false;log('Desafio • '+nameNow())}
function travel(n){if(s.rift||!Number.isInteger(n)||n<0||n>=Math.max(routeLimit(),s.wins)||n>s.wins||s.boss||n===s.a)return;delete s.field;s.trial=0;s.a=n;s.camp=false;s.streak=0;s.left=0;s.retreat=0}
function forge(){if(s.g>=cost()){s.g-=cost();s.w++;log('Forja • arma +'+s.w)}}
// O resgate automático não consome a recompensa quando falta espaço.
function collectContract(){
 if(!s.autoQuest||s.boss||s.rift||s.rest||s.turn%15||s.bag.length>=48||kills()<contract())return
 claim()
}
function guardianGoal(){
 const count=3-s.wins%3
 return (120-rite().step)+' abates'+(s.wins+count<=routeLimit()?' ou '+count+(count===1?' guardião':' guardiões'):'')
}
function reserveWarning(price){
 const used=Math.min(auraReserve(),Math.max(0,forgeReserve()+price-s.g))
 return used?'Usará '+used.toLocaleString('pt-BR')+' adena da meta de aura.':''
}
function contract(){return [5,15,30,60,100][s.quest]||100+(s.quest-4)*60}
function claim(){if(kills()>=contract()){s.g+=40*(1+s.quest);s.quest++;loot(true)}}
function ascend(choice=0){
 if(!eligible()||!Number.isInteger(choice)||choice<0||choice>=blessings.length)return false
 const pacts=s.pacts?.slice()||[0,0,0]
 pacts[choice]++
 const balance=s.g-fee(),completed=0,legacyPoints=legacyBudget()+inheritance(),heritage=s.heritage
 const {book,party,hero,cycle,smart,auto,builds,sale,assist,forgeAuto,training:skills,guild:legacy}=s
 const receipts=s.resetRecords||[]
 receipts.push({op:'rebirth',id:cycle+1,level:s.lv,gold:s.g,fragments:rite().shards,cores:rite().cores})
 s={...fresh(),refillRate:s.refillRate,autoQuest:s.autoQuest,lastTrip:s.lastTrip,guided:s.guided,journey:s.journey,echo:s.echo,ancients:s.ancients,manualSmith:s.manualSmith,drillFloor:s.drillFloor,legacyRites:s.legacyRites,resetRecords:receipts,enchants:s.enchants,boosters:s.boosters,cardMode:s.cardMode,pacts,k:Array(routeLimit(cycle+1)).fill(0),seed:s.seed,sightings:s.sightings,partyReceipts:s.partyReceipts,zoom:s.zoom,difficulty:s.difficulty,vials:supplies().map(v=>({...v,next:0,shipment:0})),pathKills:s.pathKills,waitingHunts:s.waitingHunts,submission:s.submission,blessing:s.blessing,pass:s.pass,holds:s.holds,permaBonus:s.permaBonus,losses:s.losses,beginner:s.beginner,market:s.market,completed,legacyPoints,heritage,archive:s.archive,g:balance,training:skills,guild:legacy,smart,auto,builds,sale,assist,forgeAuto,book,party,hero,cycle:cycle+1};for(const h of [training(),...(builds||[])])if(h){h.effects={};h.next={};h.sun=0}assignFree()
 log('Renascimento '+s.cycle+' • +5% de ataque base e +5% de '+blessings[choice].toLowerCase())
 return true
}
// Deslocamento no continente, independente da simulação tática e do sorteio de loot.
const landW=3600,landH=2300,patrolSize=10
const bound=(n,limit)=>Math.max(0,Math.min(n,limit))
// Obstáculos anotados sobre cada região na escala 384 × 256, em ordem de campanha.
// Quatro números = elipse, os demais pares são vértices de um polígono fechado.
const barriers=[
 // Costa de Nácar: mar e falésias, escada do farol, enseada, pilares, rochas e árvores.
 [[0,0,100,0,97,39,109,51,101,65,109,75,112,103,101,112,85,119,84,126,72,136,86,145,81,156,54,177,0,180],
 [0,176,79,201,72,216,138,227,200,256,0,256],
 [82,149,91,126,112,111,116,72,130,69,135,115,148,123,137,129,141,141,124,157,91,158],
 [224,223,242,208,243,194,270,182,284,177,327,153,384,160,384,256,240,256],
 [249,178,275,168,281,177,248,187],[298,172,332,150,384,151,384,190,337,173],
 [215,88,242,76,243,60,252,60,250,92,233,96],[266,76,5,11],[288,68,5,14],[312,64,5,12],[332,57,5,10],
 [152,72,11,9],[236,35,10,7],[342,87,13,8],[297,132,9,8],[360,102,12,10],[220,175,11,9],[161,212,10,8],
 [184,170,9,5],[99,195,10,6],[70,172,10,8],[309,107,10,5],[282,161,6,4],[217,206,6,4],[340,116,384,111,384,138,335,125]],
 [[0,0,204,0,180,93,133,113,87,132,0,155],[0,154,180,160,202,203,129,225,0,256],[384,0,245,0,259,47,315,55,285,98,384,115],[384,127,293,141,241,175,289,168,305,202,216,220,180,256,384,256]],
 [[0,0,384,0,384,256,178,256,243,221,184,209,220,186,188,154,222,123,305,113,212,100,186,85,109,92,91,51,44,55,93,112,0,143],[0,140,125,147,156,168,117,186,57,225,0,226]],
 [[0,0,174,0,180,47,241,70,194,97,123,73,105,159,0,172],[0,179,141,198,198,229,0,256],[384,28,313,39,263,110,384,127],[384,137,321,135,253,171,384,163],[384,193,255,174,228,203,342,234,384,256],[154,183,14,8]],
 [[0,0,180,0,152,109,0,137],[0,141,113,148,143,191,241,228,234,256,0,256],[384,0,192,0,212,57,305,71,384,100],[384,105,281,110,243,125,360,150,384,139],[384,160,295,183,323,207,279,256,384,256]],
 [[0,0,384,0,384,148,293,143,218,116,269,86,218,61,129,59,139,92,22,102,0,119],[0,137,107,141,162,172,121,195,103,244,0,256],[384,175,291,190,245,225,384,256]],
 [[0,0,384,0,384,256,186,256,230,212,196,201,269,185,275,139,319,139,344,160,356,104,251,124,182,108,113,77,164,117,0,141],[0,150,103,168,53,182,127,197,212,256,0,256]],
 [[0,0,384,0,384,148,243,137,210,116,267,82,224,78,303,46,198,30,146,71,0,89],[0,127,101,139,57,183,0,189],[0,185,109,201,202,217,230,256,0,256],[384,156,271,177,295,218,271,256,384,256]],
 [[0,0,384,0,384,256,226,256,255,213,206,194,315,144,372,127,307,106,340,53,222,59,162,104,190,123,127,146,0,164],[0,174,111,179,152,206,93,256,0,256]],
 [[0,0,384,0,384,256,200,256,216,206,255,179,261,139,321,119,325,90,273,102,269,75,315,39,101,39,99,101,152,108,87,132,0,119],[0,139,111,179,69,201,0,209],[0,229,81,236,97,256,0,256]],
 [[0,0,384,0,384,256,154,256,127,206,245,178,285,160,212,148,148,85,186,32,111,40,71,84,101,97,0,151],[0,156,73,162,55,226,0,233]],
 [[0,0,384,0,384,43,333,42,291,74,214,74,170,120,0,143],[0,148,135,144,115,193,0,206],[384,67,325,77,293,105,384,116],[384,154,329,190,259,202,285,256,384,256],[0,216,192,224,162,256,0,256],[214,174,32,13]],
 [[0,0,166,0,148,78,228,88,156,106,75,128,0,117],[0,140,93,133,162,160,103,167,103,202,0,243],[384,0,228,0,238,47,309,55,255,96,255,131,384,154],[384,156,194,197,168,216,202,234,384,189]],
 [[0,0,188,0,212,90,131,127,168,148,49,143,0,156],[0,158,156,201,178,226,0,256],[384,0,283,0,261,73,245,97,384,148],[384,141,249,156,220,175,327,166,384,175],[384,182,261,194,295,256,384,256]],
 [[0,0,267,0,202,44,204,88,125,109,0,139],[0,141,164,179,69,209,164,237,0,256],[384,0,323,0,289,57,384,42],[384,74,291,110,236,144,384,177],[384,181,281,197,245,256,384,256]],
 [[0,0,247,0,172,57,168,105,93,131,0,135],[0,147,158,155,164,205,0,256],[384,0,319,0,251,59,241,109,384,128],[384,136,307,150,249,203,384,256]],
 [[0,0,384,0,384,256,236,256,299,212,224,175,198,146,263,127,228,112,301,89,277,69,204,67,200,100,139,90,93,113,0,97],[0,116,141,151,73,186,123,256,0,256]],
 [[0,0,384,0,384,93,291,86,224,119,162,93,150,120,198,137,0,185],[384,106,269,141,317,168,259,224,214,256,384,256],[0,179,146,197,125,256,0,256]],
 [[0,0,384,0,384,147,238,140,243,100,184,61,152,90,131,119,0,110],[0,115,176,148,117,174,249,217,196,256,0,256],[384,155,249,163,307,206,384,210]],
 [[0,0,384,0,384,96,277,94,275,57,186,94,172,150,129,158,200,197,232,256,0,256],[384,123,305,150,333,177,281,198,305,256,384,256]],
 [[0,0,384,0,384,256,277,256,224,218,309,179,182,156,170,123,251,137,182,100,232,50,123,74,160,104,61,141,0,131],[0,151,79,183,0,220],[0,220,139,212,186,256,0,256]],
 [[0,0,384,0,384,137,247,120,228,78,164,73,133,46,83,75,148,100,0,129],[0,131,141,159,184,195,148,256,0,256],[384,147,236,190,307,256,384,256]],
 [[0,0,384,0,384,79,297,46,245,55,141,84,156,124,101,129,99,88,42,102,0,166],[0,168,99,175,79,233,0,256],[384,121,305,178,303,256,384,256],[190,244,49,22]],
 [[0,0,384,0,384,115,222,101,212,55,148,93,0,101],[0,109,93,139,71,177,0,194],[384,148,192,168,150,194,59,187,0,256,384,256]]
]
const cols=90,rows=58,cw=landW/cols,ch=landH/rows
const cell=(x,y)=>bound(Math.floor(x/cw),cols-1)+cols*bound(Math.floor(y/ch),rows-1)
const center=k=>[(k%cols+.5)*cw,(Math.floor(k/cols)+.5)*ch]
const worldXY=(z,x,y)=>{const i=z?2:1;return [(x-i)*5100/(384-2*i)-750,(y-i)*3440/(256-2*i)-570]}
function contains(poly,x,y){
 if(poly.length===4)return ((x-poly[0])/poly[2])**2+((y-poly[1])/poly[3])**2<=1
 let inside=false
 for(let j=poly.length-2,i=0;i<poly.length;j=i,i+=2){
  const ax=poly[j],ay=poly[j+1],bx=poly[i],by=poly[i+1]
  if((ay>y)!==(by>y)&&x<ax+(y-ay)*(bx-ax)/(by-ay))inside=!inside
 }
 return inside
}
const mapsCache=new Map()
function terrainGrid(z=mapKind()){
 if(mapsCache.has(z))return mapsCache.get(z)
 const size=cols*rows,free=new Uint8Array(size),pad=z?2:1,tiles=[],adj=Array.from({length:size},()=>[])
 const within=(x,y)=>barriers[z].some(p=>contains(p,x,y))
 for(let k=0;k<size;k++){
  const [u,v]=center(k),x=pad+(u+750)*(384-2*pad)/5100,y=pad+(v+570)*(256-2*pad)/3440
  // Margem para os pés, a largura do tronco e o avanço do ataque.
  if(![-3,0,3].some(dx=>[-2,0,3].some(dy=>within(x+dx,y+dy))))free[k]=1
 }
 function closest(x,y){
  let best=-1,d=Infinity
  for(let k=0;k<size;k++)if(free[k]){
   const [u,v]=center(k),r=(u-x)**2+(v-y)**2
   if(r<d){best=k;d=r}
  }
  return best
 }
 const start=closest(1615,1370)
 if(start<0)throw Error('Sem entrada na região '+z)
 tiles.push(start);free[start]=2
 for(let j=0;j<tiles.length;j++){
  const k=tiles[j]
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
   const q=k+dx+dy*cols
   if(q===k||k%cols+dx<0||k%cols+dx>=cols||!free[q]||!free[k+dx]||!free[k+dy*cols])continue
   adj[k].push(q)
   if(free[q]===1){free[q]=2;tiles.push(q)}
  }
 }
 for(let k=0;k<size;k++)free[k]=+(free[k]===2)
 function snap(u,v){
  const x=bound(u,landW),y=bound(v,landH)
  return free[cell(x,y)]?[x,y]:center(closest(x,y))
 }
 // Recorrido exato das células do segmento, incluindo as duas vizinhas nas quinas.
 function clear(x,y,u,v){
  if(Math.min(x,y,u,v)<0||Math.max(x,u)>landW||Math.max(y,v)>landH)return false
  let k=cell(x,y),end=cell(u,v)
  const dx=Math.sign(u-x),dy=Math.sign(v-y),tx=cw/Math.abs(u-x),ty=ch/Math.abs(v-y)
  let a=dx?Math.abs(((k%cols+(dx>0))*cw-x)/(u-x)):Infinity
  let b=dy?Math.abs(((Math.floor(k/cols)+(dy>0))*ch-y)/(v-y)):Infinity
  for(let n=0;n<=cols+rows;n++){
   if(!free[k])return false
   if(k===end)return true
   if(k%cols===end%cols||b<a-1e-8&&Math.floor(k/cols)!==Math.floor(end/cols)){k+=dy*cols;b+=ty}
   else if(a<b-1e-8||Math.floor(k/cols)===Math.floor(end/cols)){k+=dx;a+=tx}
   else{
    if(!free[k+dx]||!free[k+dy*cols])return false
    k+=dx+dy*cols;a+=tx;b+=ty
   }
  }
  return false
 }
 const prev=new Int16Array(size),queue=new Int16Array(size)
 function path(x,y,u,v){
  if(clear(x,y,u,v))return [[u,v]]
  const source=cell(x,y),end=cell(u,v)
  prev.fill(-1);queue[0]=source;prev[source]=source
  for(let i=0,len=1;i<len&&prev[end]===-1;i++){
   const k=queue[i]
   for(const q of adj[k])if(prev[q]===-1){prev[q]=k;queue[len++]=q}
  }
  if(prev[end]===-1)return []
  const back=[[u,v]],out=[]
  for(let k=end;k!==source;k=prev[k])back.push(center(k))
  for(let i=back.length-1;i>=0;){
   let j=0
   while(j<i&&!clear(x,y,...back[j]))j++
   out.push(back[j]);[x,y]=back[j];i=j-1
  }
  return out
 }
 const g={free,tiles,clear,path,snap}
 mapsCache.set(z,g);return g
}
// Entradas em coordenadas do mapa, ao lado do marco de cada região.
const arrivals=[
 [146,114],[176,104],[229,100],[156,119],
 [189,96],[210,112],[200,110],[207,118],
 [180,100],[146,104],[195,127],[189,121],
 [178,125],[184,109],[218,137],[195,100],
 [215,117],[194,108],[205,116],[195,121],
 [162,139],[201,104],[183,114],[198,112]
]
function explorer(){
 if(s.walk?.stage!==stage()||!s.walk?.mapped||s.walk.terrainVersion!==2){
  const zone=mapKind(),[x,y]=terrainGrid(zone).snap(...worldXY(zone,...arrivals[zone]))
  s.walk={stage:stage(),x,y,ox:x,oy:y,step:0,mapped:true,terrainVersion:2}
 }
 return s.walk
}
// Uma caixa de suprimentos por região a cada renascimento. Não entra no RMT.
function supplyCache(){
 const a=explorer(),z=s.a
 if(s.foundCaches?.[z])return
 if(!a.cache){
  const off=(z*7+s.cycle*11)%16
  const [x,y]=terrainGrid().snap(1615+505*Math.cos(off*2.4+2.85),1370+360*Math.sin(off*2.4+2.85))
  a.cache={x,y}
 }
 return a.cache
}
function findSupplies(a){
 const box=supplyCache()
 if(!box||Math.hypot(a.x-box.x,a.y-box.y)>62)return
 const stock=supplies()
 if(stock.every(v=>v.qty>=9999))return
 for(const v of stock)v.qty=Math.min(9999,v.qty+2)
 ;(s.foundCaches??={})[s.a]=true
 s.claimedBox=s.turn
 log('Suprimentos encontrados • 2 poções de cada tipo')
}
function destination(x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y))return
 const a=explorer()
 a.pin=terrainGrid().snap(x,y)
 delete a.route
}
function routeOf(a){
 const goal=a.star?[a.star.x,a.star.y]:a.pin||a.goal
 if(!goal)return []
 if(a.route?.u!==goal[0]||a.route?.v!==goal[1])
  a.route={u:goal[0],v:goal[1],points:terrainGrid().path(a.x,a.y,...goal)}
 return a.route.points
}
function moveExplorer(canWalk){
 const a=explorer()
 a.ox=a.x;a.oy=a.y
 if(!canWalk||guarded()||s.camp)return false
 const g=terrainGrid()
 if(!a.goal||Math.hypot(a.goal[0]-a.x,a.goal[1]-a.y)<65){
  const n=a.step++*2.39996+(stage()-1)*.784+.54
  a.goal=g.snap(1800+1680*Math.cos(n),1150+1040*Math.sin(n))
 }
 const route=routeOf(a)
 if(!route.length)return false
 const [x,y]=route[0],d=Math.hypot(x-a.x,y-a.y),speed=(a.star||a.pin?99:47)*(1+bonus(6)/100)
 if(d<=speed){a.x=x;a.y=y;route.shift()}
 else{a.x+=(x-a.x)*speed/d;a.y+=(y-a.y)*speed/d}
 if(!route.length&&!a.star)delete a.pin
 if(!g.clear(a.ox,a.oy,a.x,a.y)){
  a.x=a.ox;a.y=a.oy;delete a.route;delete a.goal;delete a.pin;return false
 }
 return d>0
}
function exploreTurn(){
 const a=explorer(),before=s.k[s.a],walkable=!s.boss&&!s.rest&&!s.rift&&!s.camp
 combatTurn()
 if(a.stage!==stage())return
 const moved=moveExplorer(walkable&&!s.rest)
 if(moved){
  findSupplies(a)
  s.pathKills=(s.pathKills||0)+Math.max(0,s.k[s.a]-before)
  if(s.pathKills>=patrolSize){
   s.waitingHunts=(s.waitingHunts||0)+Math.floor(s.pathKills/patrolSize)
   s.pathKills%=patrolSize
  }
 }
}
function tick(){collectContract();journeyRewards();exploreTurn();riftTick()
 if(s.run){s.run.time++;s.run.taken+=s.hit||0}
}
function autoRescue(){
 const h=training()
 if(!s.beginner?.[s.hero]||h.manual||s.rift||s.boss||s.rest||!s.auto||s.turn%5)return
 if(!h.rescue){
  if(h.deaths<2&&insight()<3)return
  if(points()!==12||loadout().length)return
  h.rescue=true
  log('Treino assistido • Vitalidade, Cura e Rajada')
 }
 for(const j of [1,0,3]){
  if(h.r[j]<3)train(j)
 }
 if(!loadout().includes(3))slot(3)
 if(!loadout().includes(1))slot(1)
}
function combatTurn(){
 autoRescue()
 if(s.camp&&!s.rest&&s.g>=cost()+auraReserve())returnCamp()
 if(s.boss&&s.charge===60&&!s.boost&&!s.rest){s.charge=0;s.boost=10}
 s.wasArea=!!(s.rings?.length||s.links?.length);s.events=[];s.rings=[];s.links=[];produce();s.turn++
 if(s.forgeAuto&&s.turn%10===0&&s.g>=forgeReserve()+cost())forge()
 if(!s.rest){
  s.mp=Math.min(manaMax(),(s.mp??manaMax())+2+bonus(8)-(s.echo?1:0)+(vocation()===25?3:0))
  if(s.life>0&&bonus(9))s.life=Math.min(maxLife(),s.life+Math.ceil(maxLife()*Math.min(3,bonus(9))/100))
  sip(0);sip(1)
 }
 if(!hunt()){
  if(s.rest===12&&!s.rift){
   s.streak=(s.streak||0)+1
   if(s.streak>=3&&s.auto&&s.a>0){
    s.backoffs=(s.backoffs||0)+1
    travel(s.a-1)
    s.recover=Math.min(500,20*2**Math.min(5,s.backoffs-1))
    s.shelter=0
    if((s.backoffs>=2||s.beginner?.[s.hero])&&s.w===0&&!s.forgeAuto&&!s.manualSmith){
     s.camp=true
     s.auto=false
     s.recover=0
    }
    log(s.camp?'Acampamento • melhore sua arma e reative o avanço':'Recuo • recupere-se com '+s.recover+' abates')
   }
  }
  return
 }sip(0);cast();s.charge=Math.min(60,s.charge+1+(s.turn*value(10)%100<value(10)?1:0)+(s.turn%10<guild().rank[2]?1:0));
 s.crit=random()*100<critical();const surge=ultimate();
 s.damage=Math.round(surge*(s.storm>s.turn?1.7:1)*skillPower()*atk()*(s.crit?2+value(5)/100+(worn(9) ? .35:0):1))*(s.turn%burstPeriod[s.hero]===0?burstPower[s.hero]:1)*(s.boost?2:1);
 s.haste=(s.haste||0)+Math.min(60,bonus(5))
 s.doubleHit=s.haste>=100
 if(s.doubleHit){s.haste-=100;s.damage+=Math.round(atk()*skillPower())}
 if(s.boost)s.boost--;
 if(s.boss){
  const shield=rivalKind()===4&&s.boss%4===2 ? .65:region()%4===1&&s.boss>10 ? .6 : 1
  s.damage=Math.round(s.damage*shield*(s.hero===4?1.28:s.hero===0?1.25:1)*(1+.06*insight())*(1+guild().rank[0]*.08+(value(6)+permanent(4))/100+archive().stats[5]/100+(worn(3) ? .2:0)+(worn(14) ? .3:0)))
 }
 volley()
 s.left=(s.left||hp())-s.damage;
 if(milestone()&&s.boss>=13)s.left=Math.max(1,s.left)
 if(s.left<=0){
 reward(id(),!!s.boss)
 if(s.boss){
  if(milestone()&&s.parried){
   archive().dust+=3;recordDrop('Ruptura bloqueada • +3 de pó')
  }
  s.resilience=0;s.failedBoss=0;s.streak=0;s.backoffs=0;s.shelter=0;loot(true);s.boss=0;s.wins++;s.retreat=0;
  if(s.auto&&!gateClosed())travel(s.wins);
  log(gateClosed()?'Rota completa • renasça na fase 1 ou siga caçando':'Vitória! Fase '+(cleared()+1)+' • '+mapName(s.wins))
 }else{
  s.field.m.shift()
 }
 s.left=s.boss?0:s.field?.m[0]?.life||0
 if(s.recover&&!--s.recover){s.life=maxLife();s.shelter=150}
 if(!s.rift&&s.auto&&!s.recover&&s.a<s.wins&&s.a+1<Math.max(routeLimit(),s.wins))travel(s.a+1);
 if(s.auto&&!s.retreat)challenge();
 }else if(s.boss&&!--s.boss){learn()
  if(s.beginner?.[s.hero]&&s.auto&&!s.w&&!s.forgeAuto&&!s.manualSmith&&s.g>=cost()+auraReserve()&&(s.failedBoss=(s.failedBoss||0)+1)>=3){
   s.forgeAuto=true;forge();log('Ajuda iniciante • forja automática ativada')
  }
  s.trial=Math.ceil(100*s.left/(bossLife()*phaseHealth()));s.left=0;s.retreat=6;log('Tempo esgotado • voltando à caça')}
}
// A primeira área ainda disponível paga integralmente. Evita farm de inimigos triviais.
function routeYield(i=s.a){
 if(s.rift)return 1
 if(gateClosed())return .18*Math.max(.1,.6**Math.max(0,s.wins-1-i))
 const gap=Math.max(0,Math.min(s.wins,routeLimit()-1)-i)
 if(!gap)return 1
 return Math.max(.02,.78**gap*Math.sqrt(phaseRatio(i,Math.min(s.wins,routeLimit()-1))))
}
function phaseRatio(i,j){
 const base=x=>1.61**Math.min(7,x)*1.36**Math.min(8,Math.max(0,x-7))
 return base(i)/base(j)
}
const bonusGold=()=>(boostTime("gold")?30:0)+blessingPct(2)+bonus(1)+value(1)+archive().stats[2]+(worn(5)?25:0)+(worn(15)?15:0)
const bonusXP=()=>(boostTime("xp")?25:0)+blessingPct(1)+value(3)+archive().stats[3]+(worn(7)?25:0)+(worn(15)?15:0)
function reward(i,boss,seq=targetSeq()){
 const kind=creatureID(region(),seq)
 if(!boss)census()[kind]++
 if(s.rift)s.rift.kills++
 ritualDrop(boss);sealDrop(boss);rollArchive(i,boss)
 const yieldRate=routeYield(),g=Math.ceil(yieldRate*(!boss&&kind>=48?2:1)*adenaScale()*(5+3*s.a)*(1+guild().rank[1]*.1)*(1+bonusGold()/100)*(s.boss?10:1)),xpBase=Math.max(1,Math.round(yieldRate*degree()[3]*(8+s.a*6)*(1+bonusXP()/100)*(s.a<N?1:1.25)))*(s.boss?10:1);
 let xp=Math.round(xpBase*(1+routeXP()/100))
 if(paidVIP()){const fifths=xp+(s.xpRemainder||0);xp+=Math.floor(fifths/5);s.xpRemainder=fifths%5}
 if(s.run){s.run.kills++;s.run.xp+=xp;s.run.gold+=active(7)?g*2:g}
 training().xp+=s.boss?10:1;s.life=Math.min(maxLife(),s.life+(worn(6)?12:0)+value(11)+(s.boss?100:10));const coins=active(7)?g*2:g
 s.g+=coins;s.x+=xp
 const target=goalKind()
 if(target>=0)s.market.savedFifths=Math.min(5*auraPrices[target],(s.market.savedFifths||0)+coins)
 log((s.boss?nameNow():nameOf(kind))+'  ·  +'+((active(7)?2:1)*g)+' adena  ·  +'+xp+' XP');
 while(s.x>=need()){s.x-=need();s.lv++;assignFree();journeyRewards();log('Nível '+s.lv+' alcançado')}
 refill(coins)
 if(!boss){
  if(preparation())huntToken().prep=(huntToken().prep||0)+1;mapDrop();s.book[i]++;if(s.assist&&s.book[i]<=121)selectParty();
  if(s.book[i]===3)log('Novo aliado • '+nameOf(i));
  if(random()<dropChance(.23)||kills()<3)loot(false,i);
  s.k[s.a]++;if(s.retreat)s.retreat--;
 }
}
function catchup(now,limit=32000){
 const elapsed=Math.floor((now-s.t)/900);if(elapsed<=0)return 0;
 if(s.paused){s.t+=elapsed*900;return 0}
 const processed=Math.min(elapsed,limit);s.t+=processed*900;
 const n=Math.min(processed,32000)
 for(let i=0;i<n;i++){s.tickTime=s.t-(processed-1-i)*900;tick()}
 delete s.tickTime
 return n;
}

function guild(){
 return s.guild??={jobs:[0,1,2],stock:[0,0,0],rank:[0,0,0],time:[0,0,0]}
}
function produce(){
 const g=guild()
 for(let i=0;i<3;i++){
 const j=g.jobs[i]
 g.time[j]+=i===j?3:2
 if(g.time[j]>=90){g.time[j]-=90;g.stock[j]++}
 }
}
function upgrade(j){
 const g=guild(),n=g.rank[j]+1
 if(s.holds?.["rank"+j]||n>10||g.stock[j]<n)return
 g.stock[j]-=n;g.rank[j]=n
 log(['Ruptura','Colheita','Ímpeto'][j]+' • nível '+n)
}

function training(){return s.training??={r:[0,0,0,0],xp:0,kite:true,deaths:0}}
const maxLife=()=>Math.round((1+bonus(4)/100)*(1+blessingPct(0)/100)*(130+permanent(1)*6+4*stat(1)+archive().stats[1]+value(7)+s.lv*7+training().r[1]*30)*(1+(worn(2) ? .18:0)+(worn(11) ? .09:0)))
const price=i=>5*(training().r[i]+1)
function train(i){
 const h=training()
 if(h.r[i]>=5||points()<=0||h.xp<price(i))return
 h.xp-=price(i);h.r[i]++
 if(i===1&&!s.rest)s.life=Math.min(maxLife(),(s.life??maxLife())+30)
}
function field(){
 const key=s.a+'-'+!!s.boss
 if(s.field?.key!==key)s.field={key,x:384,y:224,ox:384,oy:224,m:[],age:0}
 const f=s.field
 f.ambush=!s.boss&&f.age%24<9
 const count=s.boss?1:(f.ambush?9:5)+degree()[5]
 if(f.m.length>count)f.m.length=count
 while(f.m.length<count){
  f.seq??=Math.max(s.k[s.a],...f.m.map(u=>u.n+1))
  const n=f.seq++,a=n*2.4+s.a*.81+.23
  const x=384+506*Math.cos(a),y=222+239*Math.sin(a)
  f.m.push({n,x,y,ox:x,oy:y})
 }
 return f
}
const paths=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)])
function hurtFactor(){return guarded()?(has(1) ? .45 : .58):1}
function hunt(){
 const h=training(),f=field()
 s.hit=0;s.life??=maxLife()
 if(s.rest){
  if(!--s.rest){s.life=maxLife();s.mp=manaMax();delete s.field;log('De volta à caça')}
  return false
 }
 f.ox=f.x;f.oy=f.y
 if(h.kite&&!guarded()){
  let best=-Infinity
  for(const [dx,dy] of paths){
   const speed=(s.cycle>=75?1.2:1)*(active(4)?90:56)*(1+agility()+bonus(6)/100)+value(8)+h.r[2]*3,x=f.ox+dx*speed,y=f.oy+dy*speed
   if(x< -98||x>866||y<18||y>407)continue
   let score=-((x-384)**2+(y-220)**2)*.00018
   for(const m of f.m)score-=1e6/(1800+(x-m.x)**2+(y-m.y)**2)
   if(score>best){best=score;f.x=x;f.y=y}
  }
 }
 for(const [j,m] of f.m.entries()){
  m.ox=m.x;m.oy=m.y;m.contact=0
  const dx=f.x-m.x,dy=f.y-m.y,d=Math.sqrt(dx*dx+dy*dy)||1
  const speed=(active(5)||s.frost>s.turn||m.bind>=s.turn)?0:((s.boss?78:j===0?61:24+j%3*4)+s.a*2)*1.24*(guarded()&&has(2)?1.25:1)
  const step=Math.min(speed,Math.max(0,d-(s.boss?73:46)))
  m.x+=dx*step/d;m.y+=dy*step/d
  if((j===0||f.age%3===j%3)&&d-step<=(s.boss?91:57))s.hit+=m.contact=Math.ceil((3+s.a*1.04)*pressure()*(s.boss?1.7:1)/(1+value(4)/100+h.r[3]*.14))
 }
 if(region()>=8&&f.age%6===0&&f.ambush)s.hit+=Math.ceil((6+s.a)*pressure())
 if(s.boss){
  s.hit+=rivalHit()
  if(milestone()&&s.boss%5===2){
   s.parried=true;log('Guarda automática • ruptura bloqueada')
  }
  // No fim da rota, o pulso cresce a cada cinco renascimentos.
  if(s.a>=11&&s.cycle>=5&&s.boss%4===1){
   const power=Math.min(.48,.24+.055*Math.floor(s.cycle/5))
   s.hit+=Math.ceil(maxLife()*power*(1-.06*insight())*(s.ward ? .5:1))
  }
  if(region()%4===0&&f.age%5===4)s.hit+=Math.ceil(maxLife()*.12*pressure())
  if(region()%4===2&&s.boss===7)s.left=Math.min(hp(),s.left+Math.ceil(hp()*.16))
  if(region()%4===3&&s.boss<=6)s.hit*=2
 }
 const danger=huntingHard()
 const ambush=incoming()===1
 if(ambush){
  s.hit+=Math.ceil((38+8*s.a)*(danger?1.5:1)*.16)
  log('Guarda automática • emboscada amortecida')
  s.lastBlock=s.turn
 }
 f.age++
 if(guarded()&&has(3))s.life=Math.min(maxLife(),s.life+Math.ceil(.02*maxLife()))
 s.dodged=!!(s.hit&&agility()&&random()<agility())
 if(s.dodged)s.hit=0
 const specialization=vocation()
 const mitigation=specialization===0 ? .78:specialization===19 ? .82:specialization===23 ? .75:1
 s.hit=Math.round(s.hit*(s.beginner?.[s.hero]&&!s.rift?1-.115*(s.resilience||0):1)*mitigation*(1-campaignGuard())*(s.cycle>=10&&h.sigil===2 ? .9:1)*(danger?1.4:1)*condition()[3]*(1-reduction())*(worn(4) ? .88:1)*(worn(10)&&f.ambush ? .78:1)*hurtFactor()*(1-veteranGuard())*(s.ward ? .4 : 1)*(active(2) ? .35 : 1));if(s.camp||s.recover)s.hit=Math.round(s.hit*.40);if(s.shelter>0){s.hit=Math.round(s.hit*.65);s.shelter--}if(s.hit)s.ward=false;s.life=Math.max(0,Math.min(maxLife(),s.life+(s.hit?0:3))-s.hit)
 if(!s.life&&s.cycle>=100&&!s.reborn){s.reborn=true;s.life=maxLife();log('Lenda • segunda vida')}
 if(s.life)return true
 s.flash=null
 if(s.beginner?.[s.hero]&&!s.rift)s.resilience=Math.min(5,(s.resilience||0)+1)
 s.losses??=[]
 s.losses.unshift({zone:region(),stage:stage(),mob:nameNow(),d:s.hit,turn:s.turn,hero:s.hero,cause:ambush?'Emboscada':s.boss&&s.boss%5===2&&milestone()?'Ruptura':s.boss?'Guardião':'Cerco'})
 s.losses.length=Math.min(12,s.losses.length)
 if(s.boss)learn();s.rest=12;s.boss=0;s.left=0;s.retreat=4;s.damage=0;h.deaths++
 log('Você caiu • retorno em 11 s')
 return false
}
const points=()=>12-training().r.reduce((a,b)=>a+b,0)
const spells=['Execução','Rajada','Barreira','Cura','Disparo veloz','Gelo','Retaliação','Saque']
const descriptions=['Dano duplo abaixo de 50% de PV do alvo','+60% de dano','−65% de dano recebido','Recupera 35% dos PV ao ativar','Movimento mais rápido e +25% de dano','Congela os inimigos','+120% de dano ao sofrer um golpe','Dobra a adena dos abates']
function loadout(){return training().slots??=[]}
function slot(i){
 const h=training(),list=loadout()
 if(list.includes(i))h.slots=list.filter(n=>n!==i)
 else if(list.length<2&&h.r[i>>1]>=(i%2?3:1))list.push(i)
}
function respec(){
 const h=training()
 h.xp+=h.r.reduce((sum,n)=>sum+5*n*(n+1)/2,0)
 h.reserve=[];h.r=[0,0,0,0];h.slots=[];h.effects={};s.life=Math.min(s.life??maxLife(),maxLife())
}
function active(i){return loadout().includes(i)&&training().effects?.[i]>s.turn}
// A técnica de cada classe consome 100 de energia.
const resource=['Fé','Precisão','Mana','Ímpeto','Graça','Furtividade','Almas','Ira','Ritmo']
const pathsByClass=[
 [['Sentinela','Recupera 24% dos PV e reduz o próximo dano em 60%. +45% no golpe por grau de Armadura.'],['Inquisidor','Golpe ×3,5, mais 50% contra guardiões. Com escudo, bloqueia 60% do próximo dano.']],
 [['Franco-atiradora','Flecha crítica garantida com dano ×2,5.'],['Patrulheira','Dano ×2 e repele o grupo. Recupera 14% dos PV.']],
 [['Tempestade','Vulnerabilidade por quatro golpes, +70% de dano.'],['Glacial','Golpe ×2,5, congela por 4 turnos e cura 18% dos PV.']],
 [['Dança de aço','Golpe duplo de 260% e proteção contra o próximo ataque.'],['Desafio','Golpe de 230%, dobrado contra chefes.']],
 [['Santuário','Cura 23% dos PV e protege do próximo dano.'],['Exorcismo','220% de dano e cura 10% dos PV.']],
 [['Execução velada','Crítico garantido com 235% de dano.'],['Cortina de fumaça','Paralisa o grupo por três turnos e cura 13%.']],
 [['Pacto espectral','190% de dano e drena 16% dos PV máximos.'],['Sino dos mortos','Amplifica o dano em 70% por quatro golpes.']],
 [['Carnificina','Golpe de 280% ou 400% com menos de metade dos PV.'],['Pele de ferro','Cura 15%, protege e causa 180% de dano.']],
 [['Canção de ninar','Imobiliza o grupo por dois turnos e recupera 16% dos PV.'],['Hino da guerra','Amplifica o dano em 70% por três golpes e restaura 7% dos PV.']]
]
function ultimate(){
 const h=training(),p=h.path||0
 s.flash=null
 s.meter=(s.meter||0)+[14+(s.hit?14:0),12+(s.crit?18:0),14+(h.casting?22:0),16+(s.crit?9:0),13+(s.hit?7:0),14+(s.crit?14:0),17,14+(s.hit?12:0),18][s.hero]
 if(s.meter<100)return 1
 const energy=s.cycle>=40?12:18
 if((s.mp??manaMax())<energy){s.meter=100;return 1}
 s.mp=(s.mp??manaMax())-energy
 s.meter-=100
 s.flash=pathsByClass[s.hero][p][0]
 log('✦ '+s.flash)
 const heal=n=>s.life=Math.min(maxLife(),s.life+Math.ceil(n*maxLife()))
 switch(s.hero*2+p){
  case 0:heal(.24);s.ward=true;return 1+training().r[3]*.45
  case 1:if(value(4))s.ward=true;return 3.5*(s.boss?1.5:1)
  case 2:s.crit=true;return 2.5
  case 3:
   for(const m of s.field.m){
    m.x=Math.max(-140,Math.min(908,m.x+(m.x-s.field.x)*1.6))
    m.y=Math.max(0,Math.min(456,m.y+(m.y-s.field.y)*1.6))
   }
   heal(.14);return 2
  case 4:s.storm=s.turn+5;return 1
  case 6:s.ward=true;return 2.6
  case 7:return s.boss?4.6:2.3
  case 8:heal(.23);s.ward=true;return 1
  case 9:heal(.10);return 2.2
  case 10:s.crit=true;return 2.35
  case 11:s.frost=s.turn+4;heal(.13);return 1.7
  case 12:heal(.16);return 1.9
  case 13:s.storm=s.turn+5;return 1
  case 14:return s.life<maxLife()*.5?4:2.8
  case 15:heal(.15);s.ward=true;return 1.8
  case 16:s.frost=s.turn+3;heal(.16);return 1.35
  case 17:s.storm=s.turn+4;heal(.07);return 1
  case 5:s.frost=s.turn+5;heal(.18);return 2.5
 }
}
function rune(i){return training().runes?.[i]||0}
function cooldown(i){return [12,9,15][rune(i)]}
function cast(){
 const h=training();h.effects??={};h.next??={};h.casting=false
 for(const i of loadout()){
  if(h.next[i]>s.turn)continue
  if(i===0&&(!s.left||s.left>hp()/2))continue
  if(i===3&&s.life>maxLife()*.65)continue
  if(i===6&&!s.hit)continue
  if((s.mp??manaMax())<8)continue
  s.mp=(s.mp??manaMax())-8
  if(i===3)s.life=Math.min(maxLife(),s.life+Math.ceil(maxLife()*(rune(i)===2 ? .55 : .35)))
  h.next[i]=s.turn+cooldown(i)
  h.effects[i]=s.turn+([2,4,5].includes(i)?5:4)+[0,-1,3][rune(i)]
  h.casting=true
  log('✦ '+spells[i])
 }
}
function skillPower(){
 return (active(0)&&s.left&&s.left<=hp()/2?2:1)*(active(1)?1.6:1)*(active(4)?1.25:1)*(active(6)&&s.hit?2.2:1)
}
// Each branch has two paths. Its outer nodes are mutually exclusive.
const disciplines=[
[
 [['Postura','Ative na arena. Fica imóvel, suspende o kiting e reduz o dano recebido em 42%.'],['Muralha','Redução da postura sobe para 55%.'],['Provocar','Ao firmar a postura, atrai os monstros próximos 25% mais rápido.'],['Fortaleza','Recupera 2% dos PV por turno na postura.'],['Cerco','Na postura, cada atacante concede +12% de dano, até +60%.']],
 [['Reflexo','Devolve 80% do dano de contato a cada agressor antes da mitigação e soma 15% do ataque.'],['Espinhos','Devolve 150% do dano de contato.'],['Vingança','A parcela de ataque do reflexo sobe para 32%.'],['Espelho','Acrescenta 3% dos PV máximos do herói ao reflexo.'],['Julgamento','Reflexo causa o dobro contra guardiões.']],
 [['Martelo','A cada 5 golpes, atinge todos em um raio de 128 ao redor do herói com 85% do ataque.'],['Impacto','Aumenta o raio para 195.'],['Peso','Dano sobe para 135% do ataque.'],['Tremor','Imobiliza os atingidos por dois turnos.'],['Ruptura','Onda a cada três golpes.']],
 [['Luz','Quando os PV caem abaixo de 55%, cura 15% da vida máxima. Recarga de 14 turnos.'],['Graça','A cura sobe para 25%.'],['Vigília','Recarga de 10 turnos.'],['Santuário','Após a cura, reduz o próximo dano em 60%.'],['Aurora','A cura também causa 180% de ataque em todos os inimigos.']]
],[
 [['Saraivada','A cada 5 golpes, chovem flechas ao redor do alvo. Raio 132, dano de 75% do ataque.'],['Leque','Raio ampliado para 210.'],['Farpas','Dano sobe para 120% do ataque.'],['Supressão','Imobiliza os alvos por dois turnos.'],['Temporal','Saraivada a cada três golpes.']],
 [['Ricochete','A cada 3 golpes, a flecha salta para até dois outros inimigos a até 260 de distância entre saltos. Dano de 80% do ataque.'],['Rebote','Permite até quatro saltos.'],['Mira','Dano por salto sobe para 120%.'],['Caçada','O salto não tem limite de distância.'],['Duelo','Sem um segundo alvo ao alcance, o ricochete volta ao primeiro.']],
 [['Armadilha','A cada 7 golpes, prende por dois turnos os inimigos em um raio de 110 do herói.'],['Rede','Raio de 175.'],['Lâmina','A armadilha causa 90% do ataque.'],['Laço','Prende por quatro turnos.'],['Emboscada','Arma uma nova armadilha a cada quatro golpes.']],
 [['Falcão','O falcão marca o alvo a cada 6 golpes e causa 115% do ataque.'],['Precisão','O golpe do falcão causa 175% do ataque.'],['Rasante','Ataca a cada quatro golpes.'],['Abate','Dobra o golpe do falcão em alvos com menos de 40% dos PV.'],['Retorno','Cada rasante cura 6% dos PV do herói.']]
],[
 [['Meteoro','A cada 5 golpes, impacta um raio de 156 ao redor do alvo por 105% do ataque.'],['Cratera','O raio sobe para 225.'],['Brasa','Impacto causa 150% do ataque.'],['Erupção','Cada inimigo na área soma 12% ao dano do meteoro.'],['Cometa','Meteoro a cada três golpes.']],
 [['Nova glacial','A cada 6 golpes, congela os inimigos próximos ao herói por dois turnos. Raio de 154 e 60% de ataque.'],['Inverno','Raio aumentado para 240.'],['Estilhaço','Dano de 115% do ataque.'],['Geada','Congela por quatro turnos.'],['Fratura','Dano dobrado em alvos já imobilizados.']],
 [['Relâmpago','A cada 4 golpes, atinge o alvo e até dois vizinhos por 70% do ataque.'],['Condução','Salta para até quatro vizinhos.'],['Choque','Dano sobe para 105% do ataque.'],['Paralisia','Cada raio prende por um turno.'],['Sobrecarga','Cada salto acrescenta 25% ao dano do raio.']],
 [['Vórtice','A cada 7 golpes, atrai inimigos para perto do alvo principal.'],['Sucção','Atrai os inimigos ainda mais perto do centro.'],['Abismo','Causa 80% do ataque em cada inimigo arrastado.'],['Singularidade','Ativa a cada quatro golpes.'],['Dreno','Cada inimigo arrastado restaura 2% dos PV do herói.']]
]]
// Cada linha descreve quatro ramos da classe. Os efeitos e os textos usam a mesma tabela.
const combatSchools=[
 [['Estocada',3,1.05,'single'],['Corte cruzado',6,.81,'area'],['Riposta',5,1.2,'guard'],['Fio rubro',7,1.5,'finish']],
 [['Raio sagrado',4,1.18,'single'],['Prece',7,.4,'heal'],['Luz protetora',6,.72,'guard'],['Consagração',5,.8,'area']],
 [['Punhal oculto',4,1.18,'finish'],['Névoa tóxica',6,.75,'area'],['Passo sombrio',5,.9,'freeze'],['Golpe fatal',5,1.5,'single']],
 [['Dreno',6,.78,'heal'],['Peste',5,.94,'area'],['Grilhões',6,.9,'freeze'],['Colheita',5,1.35,'finish']],
 [['Fratura',4,1.3,'single'],['Turbilhão',5,.83,'area'],['Último suspiro',7,.9,'heal'],['Quebra-casco',5,1.1,'finish']],
 [['Eco',4,.99,'area'],['Acorde vital',7,.62,'heal'],['Dissonância',7,.75,'freeze'],['Balada',6,1,'guard']]
]
const schoolText={single:'atinge o alvo principal',area:'atinge um raio de 155',heal:'restaura 7% dos PV',guard:'protege contra o próximo golpe',freeze:'imobiliza o grupo próximo por dois turnos',finish:'dobra o dano contra alvos abaixo de 40% de vida'}
for(const branches of combatSchools)disciplines.push(branches.map(([name,cd,d,kind])=>[
 [name,'A cada '+cd+' golpes, inflige '+Math.round(d*100)+'% do ataque e '+schoolText[kind]+'.'],
 ['Cadência','Diminui o intervalo em um golpe.'],['Potência','+45% de dano nesta técnica.'],
 ['Fôlego','Ao ativar, restaura 4% da vida máxima.'],['Sobrecarga','Dobra o dano da técnica contra guardiões.']
]))
function learned(){return training().nodes??=[0,5]}
const has=n=>learned().includes(n)
function insightPoints(){
 const h=training()
 return Math.min(10,2+Math.floor((h.xp+h.r.reduce((n,v)=>n+5*v*(v+1)/2,0))/15))
}
function parentOf(n){return n%5===0?-1:n-(n%5===1?1:2)}
function blocked(n){
 if(has(n))return 'Aprendido'
 if(parentOf(n)>=0&&!has(parentOf(n)))return 'Requer '+talent(parentOf(n))[0]
 if(n%5>=3&&has(n%5===3?n+1:n-1))return 'Outro final escolhido'
 if(learned().length>=insightPoints())return 'Sem pontos livres'
 return ''
}
const talent=n=>disciplines[s.hero][n/5|0][n%5]
function unlock(n){if(Number.isInteger(n)&&n>=0&&n<20&&!blocked(n))learned().push(n)}
const guarded=()=>s.hero===0&&has(0)&&!!training().guard
function stance(on){if(s.hero===0&&has(0))training().guard=on}
function volley(){
 const h=s.hero,f=s.field,m=f.m,t=m[0],power=atk(),events=[]
 const heal=p=>s.life=Math.min(maxLife(),s.life+Math.ceil(p*maxLife()))
 function strike(u,d,tag,freeze=0){
  const amount=Math.round(d*(1+focusBonus())*(s.boss ? .55 : 1))
  if(freeze)u.bind=s.turn+freeze
  u.extra=(u.extra||0)+amount
  events.push({x:u.x,y:u.y,d:amount,tag})
 }
 function circle(origin,r,d,tag,freeze=0){
  const group=m.filter(u=>(u.x-origin.x)**2+(u.y-origin.y)**2<=r*r)
  for(const u of group)strike(u,power*d*(tag==='Meteoro'&&has(3)?1+.12*group.length:1)*(tag==='Nova glacial'&&has(9)&&u.bind>=s.turn?2:1),tag,freeze)
  if(group.length)s.rings.push({x:origin.x,y:origin.y,r,tag})
 }
 function chain(lightning){
  const tag=lightning?'Relâmpago':'Ricochete',seen=new Set([t])
  let cur=t
  const base=power*(lightning?(has(12)?1.05:.7):(has(7)?1.2:.8))
  if(lightning)strike(t,base,tag,has(13)?1:0)
  for(let step=1;step<=(has(lightning?11:6)?4:2);step++){
   let near,dist=lightning||has(8)?Infinity:260**2+1
   for(const u of m)if(!seen.has(u)){
    const z=(u.x-cur.x)**2+(u.y-cur.y)**2
    if(z<dist){near=u;dist=z}
   }
   if(!near){
    if(step===1&&!lightning&&has(9))strike(t,base,tag)
    break
   }
   s.links.push([cur.x,cur.y,near.x,near.y])
   strike(near,base*(lightning&&has(14)?1+step*.25:1),tag,lightning&&has(13)?1:0)
   seen.add(near);cur=near
  }
 }
 const due=(n,count)=>has(n)&&s.turn%count===0
 if(h===0){
  if(!s.boss&&s.turn%5===0)circle(t,145,.62,'Onda solar')
  if(has(5))for(const u of m)if(u.contact)strike(u,(u.contact*(has(6)?1.5:.8)+power*(has(7) ? .32:.15)+(has(8)?maxLife()*.03:0))*(s.boss&&has(9)?2:1),'Reflexo')
  if(guarded()&&has(4))s.damage=Math.round(s.damage*(1+.12*Math.min(5,m.filter(u=>u.contact).length)))
  if(due(10,has(14)?3:5))circle(f,has(11)?195:128,has(12)?1.35:.85,'Martelo',has(13)?2:0)
  if(has(15)&&s.life<.55*maxLife()&&!(training().sun>s.turn)){
   heal(has(16) ? .25:.15);training().sun=s.turn+(has(17)?10:14)
   if(has(18))s.ward=true
   if(has(19))for(const u of m)strike(u,1.8*power,'Aurora')
   log('Luz • cura')
  }
 }else if(h===1){
  if(due(0,has(4)?3:5))circle(t,has(1)?210:132,has(2)?1.2:.75,'Saraivada',has(3)?2:0)
  if(due(5,3))chain(false)
  if(due(10,has(14)?4:7))circle(f,has(11)?175:110,has(12) ? .9:0,'Armadilha',has(13)?4:2)
  if(due(15,has(17)?4:6)){
   strike(t,power*(has(16)?1.75:1.15)*(has(18)&&s.left&&s.left<hp()*.4?2:1),'Falcão')
   if(has(19))heal(.06)
  }
 }else if(h>=3){
  // O curandeiro converte a cura em dano de área só nas caçadas individuais.
  if(h===4&&!s.boss&&!s.raid&&s.turn%4===0){
   circle(t,238,.98,'Luz peregrina')
   if(s.life<maxLife()*.7)heal(.045)
  }
  combatSchools[h-3].forEach(([tag,cd,coef,kind],index)=>{
   const n=index*5
   if(!due(n,cd-(has(n+1)?1:0)))return
   const d=coef*(has(n+2)?1.45:1)*(has(n+4)&&s.boss?2:1)
   if(has(n+3))heal(.04)
   if(kind==='heal')heal(.07)
   if(kind==='guard')s.ward=true
   if(kind==='area'||kind==='freeze')circle(t,155,d,tag,kind==='freeze'?2:0)
   else strike(t,power*d*(kind==='finish'&&s.left>0&&s.left<hp()*.4?2:1),tag)
  })
 }else{
  if(due(15,has(18)?4:7))for(const u of m)if(u!==t){
   const k=has(16) ? .18:.45
   u.x=t.x+(u.x-t.x)*k;u.y=t.y+(u.y-t.y)*k
   strike(u,has(17) ? .8*power:0,'Vórtice');if(has(19))heal(.02)
  }
  if(due(0,has(4)?3:5))circle(t,has(1)?225:156,has(2)?1.5:1.05,'Meteoro')
  if(due(5,6))circle(f,has(6)?240:154,has(7)?1.15:.6,'Nova glacial',has(8)?4:2)
  if(due(10,4))chain(true)
 }
 const chance=vocation(),turn=s.turn
 if(s.cycle>=25&&turn%5===0)strike(t,power*.8,'Despertar')
 if(chance>=0){
  const tag=vocations[h][chance%3],hit=k=>strike(t,power*k,tag)
  switch(chance){
   case 1:if(s.hit)strike(t,s.hit*2.5,tag);break
   case 2:if(turn%4===0)heal(.08);break
   case 3:if(turn%4===0)chain(false);break
   case 4:if(s.crit)hit(.4);break
   case 5:if(s.crit)f.poison=true;if(f.poison)hit(.30);break
   case 6:if(turn%6===0)circle(t,222,.4,tag,2);break
   case 7:if(turn%4===0)circle(t,210,1.2,tag);break
   case 8:if(turn%5===0)chain(true);break
   case 9:if(turn%2===0)hit(.55);break
   case 10:if(s.hit)hit(1.3);break
   case 11:if(s.life<maxLife()*.7)hit(.35);break
   case 12:if(turn%3===0)heal(.05);break
   case 13:if(turn%5===0)s.ward=true;break
   case 14:if(s.boss)hit(.65);break
   case 15:if(s.left>0&&s.left<hp()*.4)hit(.9);break
   case 17:if(turn%4===0)circle(t,195,1.1,tag);break
   case 18:if(turn%2===0)hit(.75);break
   case 20:if(s.crit)heal(.06);break
   case 21:if(s.life<maxLife()*.6)hit(.8);break
   case 22:if(turn%4===0)heal(.07);break
   case 24:if(s.party.length>=2)hit(.35);break
   case 25:if(turn%4===0)heal(.04);break
   case 26:if(turn%3===0)circle(t,200,.9,tag);break
  }
 }
 s.events=events
 if(s.echo&&s.turn%25===0)strike(t,power*1.5,"Tríplice eco")
 s.damage+=t.extra||0;t.extra=0
 for(let j=m.length-1;j>=1;j--){
  const u=m[j]
  if(!u.extra)continue
  u.life=(u.life??mobHP(u.n))-u.extra;u.extra=0
  if(u.life<=0){reward(3*region()+u.n%3,false,u.n);m.splice(j,1)}
 }
}

// O acervo pertence ao save, fora dos arsenais e do estado do ciclo.
const relics=[
 ['Presa da Maré','+9% de ataque'],['Broche da Teia','+6 pontos de crítico'],
 ['Pérola Abissal','+18% de PV máximos'],['Ferrão Escarlate','+20% de dano contra guardiões'],
 ['Elmo do Centurião','−12% de dano recebido'],['Asas de Pedra','+25% de adena'],
 ['Coração de Varkor','+12 PV por abate'],['Pluma de Orryx','+25% de XP'],
 ['Âmbar Vivo','+16% de ataque nas fendas'],['Coroa do Usurpador','+35% de dano crítico'],
 ['Presa Glacial','−22% de dano nas emboscadas'],['Bigorna de Mithril','+6% de ataque e +9% de PV'],
 ['Machado Carmesim','+18% de ataque abaixo de 50% dos PV'],['Olho do Oráculo','+50% na chance base de carta'],
 ['Malho Solar','+30% de dano contra guardiões'],['Disco Imperial','+15% de XP e adena']
]
const cardStats=['ataque','PV máximos','adena','XP','crítico','dano em chefes']
const cardPower=[.5,5,1,1,.25,.75]
const cardRates=[.02,.01,.005]
const relicRate=.0004,guardianRate=.08,riftRate=.20
const nextVaultRate=()=>archive().dry>=4?1:(riftRate)
function archive(){
 return s.archive??={cards:Array(N*3).fill(0),stats:cardStats.map(()=>0),owned:[],sockets:[],dust:0,keys:1,progress:0,history:[],clears:0,losses:0,rev:0}
}
function worn(i){return archive().sockets.includes(i)}
function recordDrop(message){
 const a=archive()
 a.history.unshift(message);a.history.length=Math.min(6,a.history.length);a.rev++
 log(message)
}
function cardRate(i){return (cardRates[i%3]*(worn(13)?1.5:1))}
function awardCard(i){
 const a=archive(),j=i%6
 if(a.cards[i]||s.holds?.["card"+i]){a.dust++;recordDrop('Carta repetida • '+nameOf(i)+' • +1 pó');return}
 a.cards[i]=1;a.stats[j]+=cardPower[j]
 recordDrop('Nova carta • '+nameOf(i))
}
function awardRelic(i){
 const a=archive()
 if(a.owned.includes(i)||s.holds?.["relic"+i]){a.dust+=8;recordDrop('Relíquia repetida • +8 pós');return}
 a.owned.push(i)
 recordDrop('Relíquia • '+relics[i][0])
}
function equipRelic(i){
 const a=archive()
 if(s.boss||s.rift||!a.owned.includes(i))return
 if(worn(i))a.sockets=a.sockets.filter(j=>j!==i)
 else if(a.sockets.length<2)a.sockets.push(i)
 s.life=Math.min(s.life??maxLife(),maxLife());a.rev++
}
const cardCost=i=>[0,3,7][archive().cards[i]]
function nextFolio(r,mode=s.cardMode??1){
 if(!mode)return r
 const a=archive()
 const opts=Array.from({length:N-1},(_,n)=>{
  const j=(r+1+n)%N,cards=[3*j,3*j+1,3*j+2]
  const costs=cards.map(cardCost).filter(Boolean)
  const open=costs.filter(c=>c<=a.dust)
  return {j,group:open.length?0:costs.length?1:cards.some(k=>!a.cards[k])?2:3,best:Math.min(99,...costs),n}
 }).filter(o=>o.group<3)
 opts.sort((x,y)=>x.group-y.group||(mode===2?x.best-y.best:0)||x.n-y.n)
 return opts[0]?.j??r
}
function improve(i){
 const a=archive(),cost=cardCost(i)
 if(!cost||a.dust<cost)return
 a.dust-=cost;a.cards[i]++;a.stats[i%6]+=cardPower[i%6]
 recordDrop(nameOf(i)+' • grau '+a.cards[i])
}
function rollArchive(i,boss){
 const a=archive()
 if(boss){if(random()<(guardianRate))awardRelic(region());return}
 if(random()<cardRate(i))awardCard(i)
 if(random()<(relicRate))awardRelic(region())
 if(!s.rift&&a.keys+(s.holds?.keys?.qty||0)<3&&++a.progress>=40){a.progress=0;a.keys++;a.rev++}
}
function canRift(){return archive().keys>0&&!s.boss&&!s.rest&&!s.rift&&!s.camp&&!s.recover}
function openRift(mode){
 if(!canRift()||![0,1].includes(mode))return false
 archive().keys--
 s.rift={mode,age:0,seals:0,kills:0,symbol:Math.floor(random()*3)}
 s.left=0;delete s.field;s.paused=false;s.t=Date.now()
 return true
}
function sealWindow(){
 const r=s.rift
 return r&&r.seals<2&&r.age>=r.seals*11&&r.age<r.seals*11+8
}
function seal(j){
 const r=s.rift
 if(s.paused||!sealWindow())return
 if(j!==r.symbol){endRift('Selo incorreto');return}
 r.seals++;r.symbol=(r.symbol+1+Math.floor(random()*2))%3
}
function endRift(reason){
 const r=s.rift,a=archive()
 if(!r)return
 s.rift=null;s.left=0;delete s.field
 if(reason){a.losses++;a.result=reason+' • fenda perdida';recordDrop(a.result);return}
 a.clears++
 if(r.mode===0){
  const pool=[0,1,2].map(n=>region()*3+n).filter(i=>!a.cards[i])
  if(pool.length)awardCard(pool[Math.floor(random()*pool.length)])
  else {a.dust+=3;recordDrop('Região completa • +3 pós')}
 }else{
  a.dust+=2
  if(random()<nextVaultRate()){awardRelic(region());a.dry=0}
  else {a.dry=(a.dry||0)+1;recordDrop('Cofre sem relíquia • '+a.dry+'/4')}
 }
 a.result='Fenda vencida • '+a.history[0]+(r.mode?' • +2 pós':'')
}
function riftTick(){
 const r=s.rift
 if(!r)return
 if(sealWindow())seal(r.symbol)
 r.age++
 if(s.rest)endRift('Derrota')
 else if(r.seals<2&&r.age>=r.seals*11+8)endRift('Selo expirado')
 else if(r.seals===2&&r.kills>=8)endRift()
 else if(r.age>=28)endRift('Tempo esgotado')
}

// Distribuição por classe. O orçamento acompanha o nível do ciclo atual.
const statusBudget=()=>5+3*(s.lv-1)
function attributes(permanent=false){
 const store=permanent?'heritage':'attributes'
 s[store]??=[]
 const build=s[store][s.hero]??=[0,0,0,0,0,0]
 if(build.length===5)build.push(0)
 return build
}
const spent=build=>build.reduce((sum,n)=>sum+n,0)
const stat=i=>attributes()[i]+attributes(true)[i]
// Mitigação adicional sobre o dano restante da campanha, sem alterar os atributos exportados.
const guardByClass={Arqueira:.14,Duelista:.14,Assassina:.20,Berserker:.16}
// A partir do segundo ciclo, aplicado uma única vez ao dano restante da campanha.
const veteranGuard=()=>s.cycle>0&&campaignGuard() ? .20 : 0
const campaignGuard=()=>s.rift?0:(guardByClass[classes[s.hero]]||0)
const reduction=()=>1-1/(1+.009*stat(3)+.01*(permanent(3)+bonus(3)))
const powerBonus=()=>.40*stat(0)/(stat(0)+40)
const focusBonus=()=>.6*stat(4)/(stat(4)+35)
const agility=()=>(vocation()===16 ? .12:0)+.32*stat(5)/(stat(5)+50)
function validBuild(build,budget){
 return Array.isArray(build)&&build.length===6&&Array.from(build).every(n=>Number.isSafeInteger(n)&&n>=0)&&spent(build)<=budget
}
function applyStatus(build,permanent=attributes(true)){
 if(build?.length===5&&Array.isArray(build))build=[...build,0]
 if(s.boss||s.rift||s.rest||!validBuild(build,statusBudget())||!validBuild(permanent,legacyBudget()))return false
 const oldHP=maxLife(),hpNow=s.life??oldHP
 s.attributes[s.hero]=build.slice()
 s.heritage[s.hero]=permanent.slice()
 s.life=Math.max(1,Math.min(maxLife(),Math.floor(hpNow*maxLife()/oldHP)))
 return true
}

// Combate de grupo separado da caça. Uma equipe de cinco ocupa uma das três rotas.
const raidNames=['Náuria','Varkor','Orryx']
const raidSkills=['Maré de Espinhos','Sopro da Caldeira','Eclipse Radial']
const routes=['Esquerda','Centro','Direita']
// Cada chefe segue uma sequência de faixas seguras. Uma posição por impacto.
const safePatterns=[[2,1,0,1],[0,2,1,2,0,1],[1,0,2,0,1,2,1,0]]
function raidHealth(i){return Math.round([1700,14000,115000][i]*tier())}
function raidStart(i){
 if(s.cycle<30||!Number.isInteger(i)||i<0||i>2||s.rest||s.rift||s.boss)return null
 const cap=maxLife()
 return {i,round:0,lane:1,prev:1,safe:safePatterns[i][0],hp:raidHealth(i),max:raidHealth(i),cap,
 members:[cap,cap,cap,cap,cap],done:false,won:false,loss:0,hit:0,dodged:0,prize:0}
}
function raidStep(r){
 if(r.done)return
 r.round++;r.loss=0
 if(r.round%5===3){r.prev=r.lane;r.lane=r.safe}
 const attack=atk()*(1+guild().rank[0]*.08+(value(6)+permanent(4))/100+archive().stats[5]/100+(worn(3) ? .2 : 0)+(worn(14) ? .3 : 0))
 const factor=r.members.reduce((a,n,i)=>a+(n>0?[1,.55,.68,.48,.76][i]:0),0)
 const burst=r.round%burstPeriod[s.hero]===0?burstPower[s.hero]:1
 r.hit=Math.round(attack*(s.hero===8?1.08:1)*(factor+burst-1)*(1+critical()/100*(1+value(5)/100))*(1+focusBonus()*.5))
 r.hp=Math.max(0,r.hp-r.hit)
 if(r.hp===0){
  r.done=r.won=true
  s.raidWins??=[false,false,false]
  if(!s.raidWins[r.i]){
   s.raidWins[r.i]=true;r.prize=2+2*r.i;archive().dust+=r.prize
   recordDrop(raidNames[r.i]+' • +'+r.prize+' de pó')
  }
  return
 }
 const impact=r.round%5===0
 const missed=impact&&r.lane!==r.safe
 if(impact&&!missed)r.dodged++
 r.loss=Math.ceil(([2,5,10][r.i]+(missed?r.cap*.44:0))*pressure()*(1-agility())*(1-reduction())*(worn(4) ? .88 : 1))
 r.members=r.members.map((v,i)=>Math.max(0,v-Math.ceil(r.loss*[1,.70,1.15,1.05,1.1][i])))
 if(r.members[0]&&s.hero===4&&r.round%3===0)r.members=r.members.map(v=>v?Math.min(r.cap,v+Math.ceil(r.cap*.055)):0)
 if(r.members[0]&&s.hero===8&&r.round%5===0)r.members=r.members.map(v=>v?Math.min(r.cap,v+Math.ceil(r.cap*.04)):0)
 if(r.round%4===0&&r.members[3]>0)r.members=r.members.map(v=>v?Math.min(r.cap,v+Math.ceil(r.cap*.06)):0)
 if(!r.members[0]||r.round===40)r.done=true
 if(impact){
  r.missed=missed
  const path=safePatterns[r.i]
  r.safe=path[r.round/5%path.length]
 }
}

// Iniciante. A ordem continua de onde parou ao subir de nível, inclusive offline.
const buildsStatus=[[0,1,3,0,3,4,1,2,5,3],[2,0,5,4,2,0,1,5,2,3],[4,0,4,5,2,1,4,3,0,4],[0,2,5,3,1,0,2,4,0,3],[4,1,3,4,0,1,5,4,2,3],[2,5,0,2,1,5,3,0,2,4],[4,0,1,4,2,0,5,3,4,0],[0,1,0,3,2,0,1,3,4,5],[5,4,0,1,4,3,5,2,4,0]]
function suggested(d,budget){
 const plan=buildsStatus[s.hero],start=spent(d),count=budget-start
 const next=d.slice()
 plan.forEach((_,i)=>next[plan[(start+i)%10]]+=Math.floor(count/10)+(i<count%10?1:0))
 return next
}
function assignFree(){
 if(!s.beginner?.[s.hero])return
 const old=maxLife()
 s.attributes[s.hero]=suggested(attributes(),statusBudget())
 s.heritage[s.hero]=suggested(attributes(true),legacyBudget())
 if(s.life!=null&&s.life>0)s.life=Math.max(1,Math.floor(s.life*maxLife()/old))
}

// Somente as auras colecionáveis podem sair do cofre para uma negociação.
const sealsTrade=[
 ['Brasa solar','#ffb94c',140,0],['Vento de jade','#4bf4b1',160,1],
 ['Lua púrpura','#ce91ff',180,2],['Coração glacial','#70dfff',360,3],
 ['Rosa de sangue','#ff698a',480,4],['Estrela do vazio','#f6e192',850,5]
]
const auraPrices=[8000,15000,28000,45000,75000,120000]
function market(){
 return s.market??={seq:0,stored:[],ledger:[],aura:0,rng:s.seed}
}
function tradeLog(message){
 const m=market()
 m.ledger.unshift(message);m.ledger.length=Math.min(12,m.ledger.length)
 log(message)
}
function grantSeal(kind,origin){
 const m=market()
 if(!sealsTrade[kind]||m.stored.length>=60)return false
 const it={kind,serial:++m.seq,origin,price:0}
 m.stored.push(it)
 tradeLog(origin+' · '+sealsTrade[kind][0]+' #'+it.serial)
 return it
}
function sealDrop(boss){
 const m=market()
 if(!m.gift){m.gift=!!grantSeal(s.hero%6,'Primeira caça');return}
 m.rng=(Math.imul(m.rng,22695477)+1)>>>0
 if(m.rng/4294967296<(boss ? .12 : .0015)){
  const roll=(m.rng%100)
  grantSeal(roll<3?5:roll<12?4:roll<25?3:roll%3,'Fase '+stage())
 }
}
function negotiate(action,key,cents){
 const m=market()
 if(action==='buy'){
  if(!Number.isInteger(key)||!sealsTrade[key]||m.stored.length>=60)return false
  const fee=auraPrices[key]
  if(s.g<fee)return false
  s.g-=fee
  if(goalKind()===key)planAura(key)
  return !!grantSeal(key,'Compra −'+fee+' adena')
 }
 const i=m.stored.findIndex(it=>it.serial===key)
 if(i<0)return false
 const it=m.stored[i],info=sealsTrade[it.kind],label=info[0]+' #'+key
 if(s.holds?.['aura'+key])return false
 if(action==='cancel'&&it.price){it.price=0;tradeLog('Reserva cancelada · '+label);return true}
 if(it.price)return false
 if(action==='etch'){
  const cost=etchPrice(it)
  if(!cost||s.g<cost)return false
  s.g-=cost;it.rank=(it.rank||0)+1
  tradeLog('Gravação −'+cost+' adena · '+label+' +'+it.rank)
  return true
 }
 if(action==='wear'){m.aura=m.aura===key?0:key;capVitals();return true}
 if(m.aura===key)return false
 if(action==='reserve'&&Number.isSafeInteger(cents)&&cents>=1&&cents<=99999999){
  it.price=cents;tradeLog('Reserva local · '+label);return true
 }
 if(action!=='sell')return false
 m.stored.splice(i,1);s.g+=info[2]
 tradeLog('Venda +'+info[2]+' adena · '+label)
 return true
}

// Reagentes pessoais do ciclo. Saves anteriores recebem crédito pelo progresso já feito.
function riteCost(){
 return [16+2*s.cycle,1+Math.floor((s.cycle+1)/2)]
}
function rite(){
 return s.rite??={shards:Math.floor(kills()/8),cores:Math.floor(s.wins/3)+Math.floor(kills()/120),dry:0,step:kills()%120,rng:s.seed}
}
function gathered(){
 const a=rite(),[shards,cores]=riteCost()
 return a.shards>=shards&&a.cores>=cores
}
function ritualDrop(boss){
 const r=rite(),[shards,cores]=riteCost()
 if(boss){
  if((s.wins+1)%3===0&&r.cores<cores){r.cores++;log('Guardião • +1 núcleo ancestral')}
  return
 }
 if(++r.step===120){
  r.step=0
  if(r.cores<cores){r.cores++;log('Caça • +1 núcleo ancestral')}
 }
 if(r.shards>=shards)return
 r.rng=(Math.imul(1103515245,r.rng)+12345)>>>0
 if(++r.dry>=10||r.rng/4294967296<dropChance(.10)){
  r.dry=0;r.shards++
  log('Fragmento astral • '+r.shards+'/'+shards)
 }
}

// O troféu é local à etapa do ciclo. Recuar e morrer preservam as peças.
const trophies=['Presa de coral','Seda lunar','Pérola abissal','Ferrão de cobre','Selo da legião','Garra de cristal','Carvão vivo','Olho do eclipse','Folha de âmbar','Coroa partida','Presa glacial','Placa de mithril','Elo do carrasco','Runas do vazio','Cinza real','Disco solar']
function huntToken(){
 s.tokens??={}
 return s.tokens[s.a]??={qty:0,dry:0,rng:(s.seed^Math.imul(stage(),1274126177))>>>0}
}
const tokenNeed=()=>2+Math.floor(Math.min(31,s.a)/2)+Math.min(3,Math.floor(s.cycle/2))
const hasKey=()=>huntToken().qty>=tokenNeed()
const onFront=()=>s.a===s.wins&&!gateClosed()&&!s.rift
const huntingHard=()=>!!s.risky&&!s.boss&&onFront()&&!s.recover
function mapDrop(){
 if(!onFront()||hasKey())return
 const h=huntToken()
 h.rng=(Math.imul(h.rng,1664525)+1013904223)>>>0
 if(++h.dry>=18||h.rng/4294967296<dropChance(huntingHard() ? .14 : .07)){
  h.qty++;h.dry=0;h.last=s.turn
  log(trophies[region()]+' • '+h.qty+'/'+tokenNeed())
 }
}
function incoming(){
 if(s.rest||s.boss||!onFront()||!s.field||s.field.key!==s.a+'-false'||s.a===0&&!huntingHard())return 0
 const n=16-s.field.age%16
 return n<=3?n:0
}
function changeHunt(){
 if(s.boss||s.rest||s.rift||!onFront()||incoming())return
 s.risky=!s.risky;s.goal=s.risky?"risk":"normal"
}
function returnCamp(){
 if(!s.camp||s.rest||s.boss||s.rift||s.g<cost())return false
 forge()
 s.auto=true;s.forgeAuto=true;s.camp=false;s.risky=false;s.goal='normal';s.streak=s.recover=s.backoffs=0
 s.shelter=75;s.life=maxLife()
 if(s.a<s.wins)travel(s.wins)
 log('Retorno da forja • 75 turnos de proteção')
 return true
}

// A vocação complementa as técnicas do herói e acompanha o treino da classe.
const vocations=[
 ['Fortaleza','Reflexão','Guardião sagrado'],
 ['Ricochete','Precisão','Veneno'],
 ['Gelo','Fogo','Tempestade'],
 ['Sangramento','Contra-ataque','Fúria'],
 ['Cura divina','Proteção','Exorcismo'],
 ['Execução','Sombras','Toxinas'],
 ['Invocação','Maldição','Vampirismo'],
 ['Frenesi','Resistência','Colosso'],
 ['Inspiração','Harmonia','Discórdia']
]
const vocationInfo=[
 ['−22% de dano sofrido','Devolve 250% do dano recebido','Cura 8% dos PV a cada 4 turnos'],
 ['Salta entre alvos a cada 4 golpes','Críticos causam +40% do ataque','Perfura com 30% do ataque por turno após o 1º crítico da luta'],
 ['Congela a área por 2 turnos a cada 6 golpes','Queima a área por 120% a cada 4 golpes','Raio encadeado a cada 5 golpes'],
 ['+55% do ataque a cada golpe par','Contra-ataca com 130% ao sofrer dano','+35% do ataque abaixo de 70% dos PV'],
 ['Cura 5% dos PV a cada 3 turnos','Protege o próximo golpe a cada 5 turnos','+65% do ataque contra chefes'],
 ['+90% do ataque contra alvos abaixo de 40%','+12 pontos de esquiva','Envenena a área a cada 4 golpes'],
 ['Um espectro golpeia por 75% a cada 2 turnos','−18% de dano recebido','Recupera 6% dos PV em críticos'],
 ['+80% do ataque abaixo de 60% dos PV','Cura 7% dos PV a cada 4 turnos','−25% de dano sofrido'],
 ['+35% do ataque com dois aliados','+3 MP por turno e 4% de cura a cada 4 turnos','Onda de 90% na área a cada 3 golpes']
]
const milestones=[[5,'Vocação','Escolha uma das três especializações da classe.'],[10,'Runa','Escolha entre força e proteção.'],[15,'Segunda página','Alterne entre duas combinações de ativas.'],[20,'Refinamento','Invista adena para reforçar o ataque da classe.'],[25,'Despertar','O quinto golpe soma 80% do ataque.'],[30,'Chefe mundial','Grupo a partir do nível 100 e 30 renascimentos por membro.'],[40,'Ascensão','A técnica de classe gasta 12 MP em vez de 18.'],[50,'Arsenal ancestral','Peças permanentes épicas ou melhores somam 2% de ataque cada.'],[75,'Montaria','O corcel astral aumenta o deslocamento tático em 20%.'],[100,'Lenda','Evita a morte uma vez por renascimento e restaura todos os PV.']]
function vocation(){
 const choice=s.training?.specialty
 return s.cycle>=5&&Number.isInteger(choice)?s.hero*3+choice:-1
}
function refineCost(){return 250000*2**(training().polish||0)}
function changeFate(action,n=0){
 if(s.boss||s.rest||s.rift)return false
 const h=training()
 if(action==='specialty'&&s.cycle>=5&&[0,1,2].includes(n))h.specialty=n
 else if(action==='rune'&&s.cycle>=10&&[1,2].includes(n))h.sigil=n
 else if(action==='page'&&s.cycle>=15){
  const current=loadout();h.slots=h.reserve||[];h.reserve=current;h.page=!h.page;h.effects={}
 }else if(action==='polish'&&s.cycle>=20&&(h.polish||0)<5&&s.g>=refineCost()){
  s.g-=refineCost();h.polish=(h.polish||0)+1
 }else return false
 return true
}
const guardianRules=[
 ['Devorador de mana','Drena 12 MP a cada três turnos. Leve poções de mana.'],
 ['Rei dos Espinhos','A cada três turnos, reflete até 12% dos seus PV. Prepare cura.'],
 ['Imperador das Cinzas','Queimadura crescente. Vença cedo ou use proteção.'],
 ['Senhor dos Mortos','Invoca lacaios. Técnicas de área ou ataques encadeados dispersam o cerco.'],
 ['Dragão do Eclipse','Alterna sopro e escamas. Entre com vida cheia e mantenha a cura automática.']
]
function rivalKind(){return s.rift||s.a<11?-1:(s.a-11)%5}
function rivalHit(){
 const k=rivalKind(),turn=16-s.boss
 if(k<0)return 0
 const hp=maxLife(),strength=degree()[2]*(1-insight()*.055)
 if(k===0&&turn%3===0)s.mp=Math.max(0,(s.mp??manaMax())-12)
 if(k===1&&turn%3===0)return Math.ceil(Math.min(hp*.12,(s.damage||0)*.025)*strength)
 if(k===2)return Math.ceil(hp*.007*turn*strength)
 if(k===3&&turn%3===0){
  const dispersed=s.wasArea||active(5)
  log(dispersed?'Lacaios dispersos':'Cerco dos lacaios')
  return Math.ceil(hp*(dispersed ? .035:.14)*strength)
 }
 return k===4&&turn%4===1&&turn>1?Math.ceil(hp*.23*strength):0
}
