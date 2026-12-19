const keys='eclipse-hunt-2',classes=['Paladino','Arqueira','Feiticeira'], bosses=['Presa da Maré','Teia Sombria','Náuria','Ferrão Rubro','Centurião','Gárgula Real','Varkor','Orryx'],bossArt=[0,4,-1,11,12,16,-2,-3];
const slots=['Arma','Roupa','Anel','Colar','Escudo','Aljava','Grimório','Elmo','Botas','Luvas','Capa','Cinto'],quality=['Comum','Raro','Épico','Lendário'],effects=['ATQ','adena','crítico','XP','defesa','dano crítico','dano de chefe','PV máximos','movimento','ataque','recarga da fúria','cura por abate'];
const baseGear=[4,8,3,5,4,6,4,12,1,2,4,1]
const fee=()=>2500+1250*s.cycle
const eligible=()=>s.wins===8&&s.g>=fee()
function migrateGear(){while(s.gear.length<slots.length)s.gear.push(0)}

const fresh=()=>({t:Date.now(),hero:0,a:0,k:Array(8).fill(0),lv:1,x:0,g:0,w:0,book:Array(24).fill(0),party:[],left:0,turn:0,paused:false,auto:true,log:[],wins:0,cycle:0,gear:Array(slots.length).fill(0),bag:[],uid:0,quest:0,boss:0,retreat:0,seed:Date.now()>>>0,boost:0,charge:0,damage:0,crit:false});
let s=fresh();
function random(){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
function log(msg){s.log.unshift(msg);s.log.length=Math.min(5,s.log.length)}
const id=()=>3*s.a+s.k[s.a]%3, nameOf=i=>areas[Math.floor(i/3)][1][i%3][0],nameNow=()=>s.boss?bosses[s.a]:nameOf(id());
const req=()=>12+s.a*4, need=()=>50*s.lv,cost=()=>Math.round(32*1.37**s.w),kills=()=>s.k.reduce((a,b)=>a+b,0);
const strength=i=>Math.min(25,5+Math.floor(Math.sqrt(s.book[i])*2));
const bonus=j=>s.party.reduce((n,i)=>n+(i%3===j?strength(i):0),0);
const value=j=>s.gear[j]?.v||0;
const atk=()=>Math.round((9+s.lv*2+value(0))*(1+value(9)/100)*(1+training().r[0]*.08)*1.16**s.w*(1+bonus(0)/100)*(1+s.cycle*.35)*[1.2,1,.95][s.hero]);
const critical=()=>Math.min(75,6+value(2)+bonus(2));
const hp=()=>Math.ceil((s.boss?195:36+10*(id()%3))*2.15**s.a);
function loot(force=false){
 const roll=random(),q=force?2:roll<.025?3:roll<.15?2:roll<.53?1:0,j=id()%3+3*Math.floor(random()*4);
 const item={j,q,v:Math.ceil(baseGear[j]*(1+s.a*.55)*(1+q*.7)),uid:++s.uid};
 if(!s.gear[j])s.gear[j]=item;
 else{
 if(s.smart && item.v>value(j)){s.bag.push(s.gear[j]);s.gear[j]=item}else s.bag.push(item);
 if(s.bag.length>24){
 let weakest=s.bag.reduce((a,b)=>a.v/baseGear[a.j]<b.v/baseGear[b.j]?a:b);
 sell(weakest.uid);
 }}
 log('◆ '+slots[j]+' • '+quality[q]+' +'+item.v)
}
function sell(uid){let i=s.bag.findIndex(o=>o.uid===uid);if(i<0)return;s.g+=s.bag.splice(i,1)[0].v*2}
function equip(uid){let i=s.bag.findIndex(o=>o.uid===uid);if(i<0)return;let it=s.bag.splice(i,1)[0];if(s.gear[it.j])s.bag.push(s.gear[it.j]);s.gear[it.j]=it;s.life=Math.min(s.life??maxLife(),maxLife())}
function challenge(){if(s.rest||s.boss||s.k[s.a]<req()||s.a<s.wins)return;s.boss=15;s.left=hp();s.paused=false;log('Desafio • '+nameNow())}
function travel(n){if(n<0||n>=8||n>s.wins||s.boss||n===s.a)return;delete s.field;s.a=n;s.left=0;s.retreat=0}
function forge(){if(s.g>=cost()){s.g-=cost();s.w++;log('Forja • arma +'+s.w)}}
function contract(){return [5,15,30,60,100][s.quest]||100+(s.quest-4)*60}
function claim(){if(kills()>=contract()){s.g+=40*(1+s.quest);s.quest++;loot(true)}}
function ascend(){if(!eligible())return;const balance=s.g-fee();const {book,party,hero,cycle,smart,auto,training:skills,guild:legacy}=s;s={...fresh(),g:balance,training:skills,guild:legacy,smart,auto,book,party,hero,cycle:cycle+1};training().effects={};training().next={};log('Renascimento • +35% ao ataque base')}
function tick(){
 produce();s.turn++;if(!hunt())return;cast();s.charge=Math.min(60,s.charge+1+(s.turn*value(10)%100<value(10)?1:0)+(s.turn%10<guild().rank[2]?1:0));
 s.crit=random()*100<critical();
 s.damage=Math.round(skillPower()*atk()*(s.crit?2+value(5)/100:1))*(s.turn%[5,3,4][s.hero]===0?[2,2,3][s.hero]:1)*(s.boost?2:1);
 if(s.boost)s.boost--;
 if(s.boss)s.damage=Math.round(s.damage*(1+guild().rank[0]*.08+value(6)/100));s.left=(s.left||hp())-s.damage;
 if(s.left<=0){
 const g=Math.ceil((5+3*s.a)*(1+guild().rank[1]*.1)*(1+(bonus(1)+value(1))/100)*(s.boss?10:1)),xp=Math.round((8+s.a*6)*(1+value(3)/100))*(s.boss?10:1);
 training().xp+=s.boss?10:1;if(!s.boss)s.field.m.shift();s.life=Math.min(maxLife(),s.life+value(11)+(s.boss?75:18));s.g+=active(7)?g*2:g;s.x+=xp;
 log(nameNow()+'  ·  +'+((active(7)?2:1)*g)+' adena  ·  +'+xp+' XP');
 while(s.x>=need()){s.x-=need();s.lv++;log('Nível '+s.lv+' alcançado')}
 if(s.boss){
  loot(true);s.boss=0;s.wins++;s.retreat=0;
  if(s.auto&&s.wins<8)travel(s.wins);
  log(s.wins===8?'Torre conquistada! Renascimento disponível.':'Vitória! '+areas[s.wins][0]+' liberada')
 }else{
  const i=id();s.book[i]++;
  if(s.book[i]===3)log('Novo aliado • '+nameOf(i));
  if(random()<.23||kills()<3)loot();
  s.k[s.a]++;if(s.retreat)s.retreat--;
 }
 s.left=0;
 if(s.auto&&s.a<s.wins&&s.a<7)travel(s.a+1);
 if(s.auto&&!s.retreat)challenge();
 }else if(s.boss&&!--s.boss){s.left=0;s.retreat=6;log('Tempo esgotado • voltando à caça')}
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
  const speed=active(5)?0:(s.boss?78:j===0?61:24+j%3*4)+s.a*2
  const step=Math.min(speed,Math.max(0,d-(s.boss?73:46)))
  m.x+=dx*step/d;m.y+=dy*step/d
  if((j===0||f.age%3===j%3)&&d-step<=(s.boss?91:57))s.hit+=Math.ceil((3+s.a)*(s.boss?1.7:1)/(1+value(4)/100+h.r[3]*.14))
 }
 f.age++
 s.hit=Math.round(s.hit*(active(2) ? .35 : 1));s.life=Math.max(0,Math.min(maxLife(),s.life+(s.hit?0:5))-s.hit)
 if(s.life)return true
 s.rest=12;s.boss=0;s.left=0;s.retreat=4;s.damage=0;h.deaths++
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
function cast(){
 const h=training();h.effects??={};h.next??={}
 for(const i of loadout()){
 if(h.next[i]>s.turn)continue
 if(i===3&&s.life>maxLife()*.65)continue
 if(i===3)s.life=Math.min(maxLife(),s.life+Math.ceil(maxLife()*.35))
 h.next[i]=s.turn+12;h.effects[i]=s.turn+(i===2||i===4||i===5?5:4)
 log('✦ '+spells[i])
 }
}
function skillPower(){
 return (active(0)&&s.left&&s.left<=hp()/2?2:1)*(active(1)?1.6:1)*(active(4)?1.25:1)*(active(6)&&s.hit?2.2:1)
}
