const keys='eclipse-hunt-2',classes=['Paladino','Arqueira','Feiticeira'], bosses=['Presa da Maré','Teia Sombria','Náuria','Ferrão Rubro','Centurião','Gárgula Real','Varkor','Orryx','Raiz de Âmbar','O Usurpador','Mandíbula Glacial','Sentinela de Mithril','O Carrasco','Oráculo Vazio','Malho de Cinzas','Arconte Solar'],bossArt=[0,4,-1,11,12,16,-2,-3,24,28,32,34,38,40,44,46];
const N=bosses.length
const slots=['Arma','Roupa','Anel','Colar','Escudo','Aljava','Grimório','Elmo','Botas','Luvas','Capa','Cinto'],quality=['Comum','Raro','Épico','Lendário'],effects=['ATQ','adena','crítico','XP','defesa','dano crítico','dano de chefe','PV máximos','movimento','ataque','recarga da fúria','cura por abate'];
const baseGear=[4,8,3,5,4,6,4,12,1,2,4,1]
const fee=()=>2500+1250*s.cycle
const eligible=()=>s.wins===N&&s.g>=fee()
const fresh=()=>({version:3,smart:true,sale:1,assist:3,t:Date.now(),hero:0,a:0,k:Array(N).fill(0),lv:1,x:0,g:0,w:0,book:Array(N*3).fill(0),party:[],left:0,turn:0,paused:false,auto:true,log:[],wins:0,cycle:0,gear:Array(slots.length).fill(0),bag:[],uid:0,quest:0,boss:0,retreat:0,seed:Date.now()>>>0,boost:0,charge:0,damage:0,crit:false});
let s=fresh();
function random(){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
function log(msg){s.log.unshift(msg);s.log.length=Math.min(5,s.log.length)}
const id=()=>3*s.a+s.k[s.a]%3, nameOf=i=>areas[Math.floor(i/3)][1][i%3][0],nameNow=()=>s.boss?bosses[s.a]:nameOf(id());
const req=()=>22+s.a*5+2*s.cycle, need=()=>50*s.lv,cost=()=>Math.round(32*1.37**s.w),kills=()=>s.k.reduce((a,b)=>a+b,0);
const strength=i=>Math.min(25,5+Math.floor(Math.sqrt(s.book[i])*2));
const bonus=j=>s.party.reduce((n,i)=>n+(i%3===j?strength(i):0),0);
const value=j=>compatible(s.gear[j])?s.gear[j].v:0;
const atk=()=>Math.round((9+s.lv*2+value(0))*(1+value(9)/100)*(1+training().r[0]*.08)*1.125**s.w*(1+bonus(0)/100)*(1+s.cycle*.05)*[1.2,1,.95][s.hero]);
const critical=()=>Math.min(75,6+value(2)+bonus(2));
function insight(){return Math.min(10,s.failures?.[s.a]||0)}
function learn(){
 s.failures??={}
 s.failures[s.a]=Math.min(10,insight()+1)
}
const tier=()=>1+.23*s.cycle
const pressure=()=>1+.08*s.cycle
const hp=()=>Math.ceil((s.boss?385:68+17*(id()%3))*1.585**s.a*tier())
const mainHand=['Espada','Arco','Cajado'], armor=['Peitoral','Gibão','Túnica']
const sigil=['Bastião','Vendaval','Eclipse']
function itemName(j,h=s.hero){return j===0?mainHand[h]:j===1?armor[h]:slots[j]}
const allowed=(j,h=s.hero)=>j<4||j>6||j===4+h
const compatible=it=>it&&allowed(it.j)&&it.owner===s.hero
function migrateGear(){
 while(s.k.length<N)s.k.push(0)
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
 if(s.boss||h===s.hero||!classes[h])return
 const fraction=(s.life??maxLife())/maxLife()
 s.lockers??=[[],[],[]];s.lockers[s.hero]=s.gear
 s.builds??=[];s.builds[s.hero]=training()
 s.ward=false;s.storm=0;s.frost=0;s.hero=h;s.training=s.builds[h];s.builds[h]=null
 s.gear=slots.map((_,j)=>s.lockers[h]?.[j]||0);s.lockers[h]=[]
 if(s.smart)fitBest()
 s.life=Math.ceil(maxLife()*fraction);s.meter=0;s.flash=null
 selectParty()
 log(classes[h]+' • equipamento e talentos restaurados')
}
function fitBest(){
 for(const it of [...s.bag])if(compatible(it)&&it.v>value(it.j))equip(it.uid)
}
function loot(force=false){
 const roll=random(),q=force?roll<.08?3:2:roll<.018?3:roll<.13?2:roll<.48?1:0
 const pool=slots.map((_,i)=>i).filter(i=>allowed(i)&&i%3===id()%3)
 const j=pool[Math.floor(random()*pool.length)]
 const it={j,q,owner:s.hero,v:Math.ceil(baseGear[j]*(1+s.a*.31)*(1+q*.58)),uid:++s.uid}
 let spare=it
 if(!s.gear[j]||s.smart&&it.v>value(j)){
  spare=s.gear[j];s.gear[j]=it
 }
 if(spare){
  if(!spare.lock&&spare.q<=(s.sale??-1)&&spare.q<3&&spare.v<=value(j)){
   s.g+=spare.v*2;s.sold=(s.sold||0)+1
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
 const order=[[1,1,1],[1,0,1],[0,1,0],[1,.12,.85]][s.assist]
 const pool=s.book.map((n,i)=>i).filter(i=>s.book[i]>=3)
 s.party=[]
 while(pool.length&&s.party.length<2){
  function score(i){
   const k=i%3
   const add=k===2?Math.min(strength(i),75-critical()):strength(i)
   return add*order[k]
  }
  pool.sort((a,b)=>score(b)-score(a)||strength(b)-strength(a)||a-b)
  s.party.push(pool.shift())
 }
}
function challenge(){if(s.rest||s.boss||s.k[s.a]<req()||s.a<s.wins)return;s.boss=15;s.left=hp();s.trial=0;s.paused=false;log('Desafio • '+nameNow())}
function travel(n){if(n<0||n>=N||n>s.wins||s.boss||n===s.a)return;delete s.field;s.trial=0;s.a=n;s.camp=false;s.streak=0;s.left=0;s.retreat=0}
function forge(){if(s.g>=cost()){s.g-=cost();s.w++;log('Forja • arma +'+s.w)}}
function contract(){return [5,15,30,60,100][s.quest]||100+(s.quest-4)*60}
function claim(){if(kills()>=contract()){s.g+=40*(1+s.quest);s.quest++;loot(true)}}
function ascend(){if(!eligible())return;const balance=s.g-fee();const {book,party,hero,cycle,smart,auto,builds,sale,assist,forgeAuto,training:skills,guild:legacy}=s;s={...fresh(),g:balance,training:skills,guild:legacy,smart,auto,builds,sale,assist,forgeAuto,book,party,hero,cycle:cycle+1};for(const h of [training(),...(builds||[])])if(h){h.effects={};h.next={}}log('Renascimento • +5% ao ataque base')}
function tick(){
 produce();s.turn++
 if(s.forgeAuto&&s.turn%10===0&&s.g>=fee()+cost())forge()
 if(!hunt()){
  if(s.rest===12){
   s.streak=(s.streak||0)+1
   if(s.streak>=3&&s.auto&&s.a>0){
    s.backoffs=(s.backoffs||0)+1
    travel(s.a-1)
    s.recover=Math.min(500,20*2**Math.min(5,s.backoffs-1))
    s.shelter=0
    if(s.backoffs>=2&&s.w===0&&!s.forgeAuto){
     s.camp=true
     s.auto=false
     s.recover=0
    }
    log(s.camp?'Acampamento • melhore sua arma e reative o avanço':'Recuo • recupere-se com '+s.recover+' abates')
   }
  }
  return
 }cast();s.charge=Math.min(60,s.charge+1+(s.turn*value(10)%100<value(10)?1:0)+(s.turn%10<guild().rank[2]?1:0));
 s.crit=random()*100<critical();const surge=ultimate();
 s.damage=Math.round(surge*(s.storm>s.turn?1.7:1)*skillPower()*atk()*(s.crit?2+value(5)/100:1))*(s.turn%[5,3,4][s.hero]===0?[2,2,3][s.hero]:1)*(s.boost?2:1);
 if(s.boost)s.boost--;
 if(s.boss){
  const shield=s.a%4===1&&s.boss>10 ? .6 : 1
  s.damage=Math.round(s.damage*shield*(1+.06*insight())*(1+guild().rank[0]*.08+value(6)/100))
 }
 s.left=(s.left||hp())-s.damage;
 if(s.left<=0){
 const g=Math.ceil((5+3*s.a)*(1+guild().rank[1]*.1)*(1+(bonus(1)+value(1))/100)*(s.boss?10:1)),xp=Math.round((8+s.a*6)*(1+value(3)/100))*(s.boss?10:1);
 training().xp+=s.boss?10:1;if(!s.boss)s.field.m.shift();s.life=Math.min(maxLife(),s.life+value(11)+(s.boss?100:21));s.g+=active(7)?g*2:g;s.x+=xp;
 log(nameNow()+'  ·  +'+((active(7)?2:1)*g)+' adena  ·  +'+xp+' XP');
 while(s.x>=need()){s.x-=need();s.lv++;log('Nível '+s.lv+' alcançado')}
 if(s.boss){
  s.streak=0;s.backoffs=0;s.shelter=0;loot(true);s.boss=0;s.wins++;s.retreat=0;
  if(s.auto&&s.wins<N)travel(s.wins);
  log(s.wins===N?'Arconte vencido • consulte o Legado.':'Vitória! '+areas[s.wins][0]+' liberada')
 }else{
  const i=id();s.book[i]++;if(s.assist&&s.book[i]<=121)selectParty();
  if(s.book[i]===3)log('Novo aliado • '+nameOf(i));
  if(random()<.23||kills()<3)loot();
  s.k[s.a]++;if(s.retreat)s.retreat--;
 }
 s.left=0;
 if(s.recover&&!--s.recover){s.life=maxLife();s.shelter=150}
 if(s.auto&&!s.recover&&s.a<s.wins&&s.a<N-1)travel(s.a+1);
 if(s.auto&&!s.retreat)challenge();
 }else if(s.boss&&!--s.boss){learn();s.trial=Math.ceil(100*s.left/(385*1.585**s.a*tier()));s.left=0;s.retreat=6;log('Tempo esgotado • voltando à caça')}
}
function catchup(now){
 const elapsed=Math.floor((now-s.t)/900);if(elapsed<=0)return 0;
 s.t+=elapsed*900;if(s.paused)return 0;
 const n=Math.min(elapsed,32000);for(let i=0;i<n;i++)tick();return n;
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
 if(n>10||g.stock[j]<n)return
 g.stock[j]-=n;g.rank[j]=n
 log(['Ruptura','Colheita','Ímpeto'][j]+' • nível '+n)
}

function training(){return s.training??={r:[0,0,0,0],xp:0,kite:true,deaths:0}}
const maxLife=()=>130+value(7)+s.lv*7+training().r[1]*30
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
 const count=s.boss?1:f.ambush?9:5
 if(f.m.length>count)f.m.length=count
 while(f.m.length<count){
  const n=s.k[s.a]+f.m.length,a=n*2.4+s.a*.81+.23
  const x=384+325*Math.cos(a),y=222+151*Math.sin(a)
  f.m.push({n,x,y,ox:x,oy:y})
 }
 return f
}
const paths=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)])
function hunt(){
 const h=training(),f=field()
 s.hit=0;s.life??=maxLife()
 if(s.rest){
  if(!--s.rest){s.life=maxLife();delete s.field;log('De volta à caça')}
  return false
 }
 f.ox=f.x;f.oy=f.y
 if(h.kite){
  let best=-Infinity
  for(const [dx,dy] of paths){
   const speed=(active(4)?90:56)+value(8)+h.r[2]*3,x=f.ox+dx*speed,y=f.oy+dy*speed
   if(x<82||x>686||y<105||y>350)continue
   let score=-((x-384)**2+(y-220)**2)*.00018
   for(const m of f.m)score-=1e6/(1800+(x-m.x)**2+(y-m.y)**2)
   if(score>best){best=score;f.x=x;f.y=y}
  }
 }
 for(const [j,m] of f.m.entries()){
  m.ox=m.x;m.oy=m.y
  const dx=f.x-m.x,dy=f.y-m.y,d=Math.sqrt(dx*dx+dy*dy)||1
  const speed=(active(5)||s.frost>s.turn)?0:(s.boss?78:j===0?61:24+j%3*4)+s.a*2
  const step=Math.min(speed,Math.max(0,d-(s.boss?73:46)))
  m.x+=dx*step/d;m.y+=dy*step/d
  if((j===0||f.age%3===j%3)&&d-step<=(s.boss?91:57))s.hit+=Math.ceil((3+s.a*.87)*pressure()*(s.boss?1.7:1)/(1+value(4)/100+h.r[3]*.14))
 }
 if(s.a>=8&&f.age%6===0&&f.ambush)s.hit+=Math.ceil((6+s.a)*pressure())
 if(s.boss){
  if(s.a%4===0&&f.age%5===4)s.hit+=Math.ceil(maxLife()*.12*pressure())
  if(s.a%4===2&&s.boss===7)s.left=Math.min(hp(),s.left+Math.ceil(hp()*.16))
  if(s.a%4===3&&s.boss<=6)s.hit*=2
 }
 f.age++
 s.hit=Math.round(s.hit*(s.ward ? .4 : 1)*(active(2) ? .35 : 1));if(s.camp||s.recover)s.hit=Math.round(s.hit*.40);if(s.shelter>0){s.hit=Math.round(s.hit*.65);s.shelter--}if(s.hit)s.ward=false;s.life=Math.max(0,Math.min(maxLife(),s.life+(s.hit?0:6))-s.hit)
 if(s.life)return true
 s.flash=null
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
 h.r=[0,0,0,0];h.slots=[];h.effects={};s.life=Math.min(s.life??maxLife(),maxLife())
}
function active(i){return loadout().includes(i)&&training().effects?.[i]>s.turn}
// The three classes build energy from different events and spend it automatically.
const resource=['Fé','Precisão','Mana']
const pathsByClass=[
 [['Sentinela','Recupera 24% dos PV e reduz o próximo dano em 60%. +45% no golpe por grau de Armadura.'],['Inquisidor','Golpe ×3,5, mais 50% contra guardiões. Com escudo, bloqueia 60% do próximo dano.']],
 [['Franco-atiradora','Flecha crítica garantida com dano ×2,5.'],['Patrulheira','Dano ×2 e repele o grupo. Recupera 14% dos PV.']],
 [['Tempestade','Vulnerabilidade por quatro golpes, +70% de dano.'],['Glacial','Golpe ×2,5, congela por 4 turnos e cura 18% dos PV.']]
]
function ultimate(){
 const h=training(),p=h.path||0
 s.flash=null
 s.meter=(s.meter||0)+[14+(s.hit?14:0),12+(s.crit?18:0),14+(h.casting?22:0)][s.hero]
 if(s.meter<100)return 1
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
    m.x=Math.max(32,Math.min(736,m.x+(m.x-s.field.x)*1.6))
    m.y=Math.max(65,Math.min(370,m.y+(m.y-s.field.y)*1.6))
   }
   heal(.14);return 2
  case 4:s.storm=s.turn+5;return 1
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
