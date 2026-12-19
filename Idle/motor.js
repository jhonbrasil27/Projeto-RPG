const keys='eclipse-hunt-2',classes=['Paladino','Arqueira','Feiticeira'], bosses=['Presa da Maré','Teia Sombria','Náuria','Ferrão Rubro','Centurião','Gárgula Real','Varkor','Orryx'],bossArt=[0,4,-1,11,12,16,-2,-3];
const slots=['Arma','Armadura','Anel'],quality=['Comum','Raro','Épico','Lendário'],effects=['ATQ','adena','crítico'];
const fresh=()=>({t:Date.now(),hero:0,a:0,k:Array(8).fill(0),lv:1,x:0,g:0,w:0,book:Array(24).fill(0),party:[],left:0,turn:0,paused:false,auto:true,log:[],wins:0,cycle:0,gear:[0,0,0],bag:[],uid:0,quest:0,boss:0,retreat:0,seed:Date.now()>>>0,boost:0,charge:0,damage:0,crit:false});
let s=fresh();
function random(){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
function log(msg){s.log.unshift(msg);s.log.length=Math.min(5,s.log.length)}
const id=()=>3*s.a+s.k[s.a]%3, nameOf=i=>areas[Math.floor(i/3)][1][i%3][0],nameNow=()=>s.boss?bosses[s.a]:nameOf(id());
const req=()=>12+s.a*4, need=()=>50*s.lv,cost=()=>Math.round(32*1.37**s.w),kills=()=>s.k.reduce((a,b)=>a+b,0);
const strength=i=>Math.min(25,5+Math.floor(Math.sqrt(s.book[i])*2));
const bonus=j=>s.party.reduce((n,i)=>n+(i%3===j?strength(i):0),0);
const value=j=>s.gear[j]?.v||0;
const atk=()=>Math.round((9+s.lv*2+value(0))*1.16**s.w*(1+bonus(0)/100)*(1+s.cycle*.35)*[1.2,1,.95][s.hero]);
const critical=()=>Math.min(75,6+value(2)+bonus(2));
const hp=()=>Math.ceil((s.boss?195:36+10*(id()%3))*2.15**s.a);
function loot(force=false){
 const roll=random(),q=force?2:roll<.025?3:roll<.15?2:roll<.53?1:0,j=id()%3;
 const item={j,q,v:Math.ceil([4,8,3][j]*(1+s.a*.55)*(1+q*.7)),uid:++s.uid};
 if(!s.gear[j])s.gear[j]=item;
 else{
 if(s.smart && item.v>value(j)){s.bag.push(s.gear[j]);s.gear[j]=item}else s.bag.push(item);
 if(s.bag.length>24){
 let weakest=s.bag.reduce((a,b)=>a.v/(1+a.j%2)<b.v/(1+b.j%2)?a:b);
 sell(weakest.uid);
 }}
 log('◆ '+slots[j]+' • '+quality[q]+' +'+item.v)
}
function sell(uid){let i=s.bag.findIndex(o=>o.uid===uid);if(i<0)return;s.g+=s.bag.splice(i,1)[0].v*2}
function equip(uid){let i=s.bag.findIndex(o=>o.uid===uid);if(i<0)return;let it=s.bag.splice(i,1)[0];if(s.gear[it.j])s.bag.push(s.gear[it.j]);s.gear[it.j]=it}
function challenge(){if(s.boss||s.k[s.a]<req()||s.a<s.wins)return;s.boss=15;s.left=hp();s.paused=false;log('Desafio • '+nameNow())}
function travel(n){if(n<0||n>=8||n>s.wins||s.boss||n===s.a)return;s.a=n;s.left=0;s.retreat=0}
function forge(){if(s.g>=cost()){s.g-=cost();s.w++;log('Forja • arma +'+s.w)}}
function contract(){return [5,15,30,60,100][s.quest]||100+(s.quest-4)*60}
function claim(){if(kills()>=contract()){s.g+=40*(1+s.quest);s.quest++;loot(true)}}
function ascend(){if(s.wins!==8)return;const {book,party,hero,cycle,smart,auto,guild:legacy}=s;s={...fresh(),guild:legacy,smart,auto,book,party,hero,cycle:cycle+1};log('Renascimento • +35% ao ataque base')}
function tick(){
 produce();s.turn++;s.charge=Math.min(60,s.charge+1+(s.turn%10<guild().rank[2]?1:0));
 s.crit=random()*100<critical();
 s.damage=atk()*(s.crit?2:1)*(s.turn%[5,3,4][s.hero]===0?[2,2,3][s.hero]:1)*(s.boost?2:1);
 if(s.boost)s.boost--;
 if(s.boss)s.damage=Math.round(s.damage*(1+guild().rank[0]*.08));s.left=(s.left||hp())-s.damage;
 if(s.left<=0){
 const g=Math.ceil((5+3*s.a)*(1+guild().rank[1]*.1)*(1+(bonus(1)+value(1))/100)*(s.boss?10:1)),xp=(8+s.a*6)*(s.boss?10:1);
 s.g+=g;s.x+=xp;
 log(nameNow()+'  ·  +'+g+' adena  ·  +'+xp+' XP');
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
