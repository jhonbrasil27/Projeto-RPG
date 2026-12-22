// Simulações determinísticas, sem chamadas ao jogo publicado.
const assert=require('node:assert/strict'),fs=require('node:fs')
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
const {Horda:H,Cofre:C}=new Function(read('hordas.js')+'\n'+read('cofre.js')+';return {Horda,Cofre}')()
let seed=912025
const rand=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)%n
const duel=(hero,power,style)=>({hero,power,style,name:'Treino',stats:[1,1,1,1,1]})
for(let a=0;a<9;a++)for(let b=0;b<9;b++)for(let i=0;i<3;i++)for(let j=0;j<3;j++){
 for(const power of [60,155,299]){
  const x=duel(a,power,i),y=duel(b,power+C.stanceBonus+1,j)
  assert.equal(C.duel(x,y).score,0)
  assert.equal(C.duel(y,x).score,3)
  y.power=power
  assert.equal(C.duel(x,y).score,i===j?1:(i-j+3)%3===1?3:0)
 }
}
console.log('PvP · 6561 duelos verificados')
const fight=(team,f,power,kit,resets=30)=>{
 const mode=f===700?'boss':'tower',build={tower:f,power,resets}
 const g=H.create('0',team[0],100,kit,build,mode)
 team.slice(1).forEach((hero,i)=>H.add(g,String(i+1),hero,100,kit,build))
 H.start(g,'0',0)
 H.advance(g,300000)
 assert.ok(['won','lost'].includes(g.phase))
 for(const p of g.party){
  assert.ok(p.hp>=0&&p.hp<=p.cap&&p.mp>=0&&p.mp<=100)
  assert.ok(p.used.every((n,i)=>n<=kit[i]))
 }
 return g.phase==='won'
}
for(let f=0;f<700;f++){
 assert.equal(H.title(f),H.tiers[Math.floor(f/100)]+' · andar '+(1+f%100)+'/100')
 const team=f<400?[1,2,3,5]:f<600?[7,8,1,3]:[0,4,2,3]
 assert(fight(team,f,305,[0,0]),'andar '+f)
}
for(let h=0;h<9;h++)assert(fight([h,h],0,60,[0,0],0))
for(const f of [400,500,599,600,699,700]){
 assert.throws(()=>fight([1,2,3,5,6],f,305,[3,3]),/Falta/)
 assert.throws(()=>fight([0,4],f,305,[3,3]),/atacante/)
 if(f>=600)assert.throws(()=>fight([7,8,1],f,305,[3,3]),/Paladino/)
}
assert(fight([0,4,1],700,305,[3,3]))
assert(!fight([0,4,1],700,60,[3,3]))
const table={},group={}
for(let i=0;i<10000;i++){
 const f=i%5===0?700:rand(700)
 const n=f>=400?3+rand(3):2+rand(4)
 const team=Array.from({length:n},()=>rand(9))
 if(f>=400){
  team[0]=f>=600||rand(2)?0:7
  team[1]=f>=600||rand(2)?4:8
  team[2]=[1,2,3,5,6][rand(5)]
 }
 const idx=rand(3),p=[80,180,275][idx]+rand(28)
 const win=fight(team,f,p,[rand(4),rand(4)],f===700?30:rand(31))
 const tier=f===700?'Chefe':H.tiers[Math.floor(f/100)]
 const key=tier+' / '+idx
 for(const row of [table[key]??=[0,0],group[team.some(h=>[0,4,8].includes(h))?'apoio':'livre']??=[0,0]]){
  row[0]+=Number(win);row[1]++
 }
}
console.log(JSON.stringify({table,group}))
const v=C.starter(0,()=>String(rand(1e8)))
v.trail.total=4000
const rite={op:'rebirth',id:1,level:50,gold:32000,cores:1,fragments:16}
assert.throws(()=>C.change(v,{...rite,id:30}))
assert.throws(()=>C.change(v,{...rite,gold:31999}))
C.change(v,rite)
assert.equal(v.resets,1)
assert.throws(()=>C.change(v,rite))
assert.throws(()=>C.change(v,{op:'legacyRites',id:99}))
const t=C.make(2,3,'abc-777');v.items.push(t)
C.change(v,{op:'equip',id:t.id})
const [k,size]=C.affix(t)
assert.equal(C.enchants(v)[k],size)
C.change(v,{op:'off',id:t.id})
C.change(v,{op:'list',id:t.id,price:1900})
assert.equal(C.enchants(v)[k],0)
assert.throws(()=>C.change(v,{op:'equip',id:t.id}))
const areas=Array.from({length:16},()=>['Teste'])
new Function('areas','assert',read('motor.js')+`
s=fresh();s.book.fill(120)
for(let k=0;k<10;k++){s.party=[k];assert.ok(bonus(k)>0)}
s.party=[7,8];s.mp=1;s.life=maxLife()
assert.ok(manaMax()>100);tick();assert.ok(s.mp>3)
s.party=[5,9];s.life=20;s.haste=99;tick()
assert.ok(s.life>20&&s.doubleHit)
s.party=[];s.g=500000;const start=atk()
assert.ok(negotiate('buy',0));assert.ok(negotiate('wear',1));assert.ok(atk()>start)
for(let i=0;i<3;i++)assert.ok(negotiate('etch',1))
assert.ok(!negotiate('etch',1));assert.equal(bonus(0),11)
assert.ok(negotiate('wear',1));assert.equal(bonus(0),0)
assert.ok(negotiate('sell',1));assert.equal(s.g,500000-auraPrices[0]*15+140)
const a=archive();a.cards.fill(3);a.dust=9;a.cards[6]=2;a.cards[9]=1
assert.equal(nextFolio(0,1),2);assert.equal(nextFolio(0,2),3);assert.equal(nextFolio(0,0),0)
a.dust=4;assert.equal(nextFolio(0,1),3)
const xp=bonusXP(),gold=bonusGold()
s.boosters={start:100,xp:200,gold:200}
s.tickTime=120;assert.equal(bonusXP(),xp+25);assert.equal(bonusGold(),gold+30)
s.tickTime=200;assert.equal(bonusXP(),xp);assert.equal(bonusGold(),gold)
`)(areas,assert)
console.log('OK · 700 andares com formação por faixa, 10.000 grupos, arsenal, selos, cartas, aliados e bônus')
