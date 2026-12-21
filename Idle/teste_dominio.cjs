const areas=Array.from({length:16},()=>['Teste',[['A'],['B'],['C']]])
const assert=require('node:assert/strict')
new Function('areas','assert',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
function setup(hero){
 s=fresh();s.seed=371;s.hero=hero;s.a=5;s.auto=false;s.events=[];s.links=[];s.rings=[]
 const f=field()
 f.m.forEach((m,i)=>{m.x=400+i*17;m.y=220+i*4})
 return f
}
const f=setup(0);stance(true);tick()
assert.equal(f.x,384);assert.equal(f.y,224);assert(guarded())
assert.equal(s.events.filter(e=>e.tag==='Reflexo').length,2)
assert(f.m[3].life<mobHP(3))
const mitigated=s.hit;stance(false);tick()
assert(!guarded());assert(f.x!==384||f.y!==224)
setup(0);training().kite=false;tick();assert(s.hit>mitigated)
switchHero(1);assert(!guarded())
setup(1);s.turn=3;volley();assert.equal(s.links.length,2)
assert.equal(new Set(s.links.map(k=>k[2])).size,2)
const g=setup(1);s.turn=5;g.m[8].x=730;volley()
assert(!g.m[8].life&&g.m[1].life<mobHP(1))
const m=setup(2);s.turn=5;volley()
assert.equal(s.events.filter(e=>e.tag==='Meteoro').length,9)
assert(m.m.slice(1).every(u=>u.life<mobHP(u.n)))
setup(2);s.turn=6;volley();assert(s.field.m.slice(0,8).every(u=>u.bind===8));assert(!s.field.m[8].bind)
setup(2);s.turn=5;s.w=60;volley()
assert.equal(kills(),8);assert.equal(s.book.reduce((a,b)=>a+b),8)
assert.equal(s.field.m.length,1)
assert.equal(training().xp,8)
setup(0);training().xp=120
unlock(3);assert(!has(3));unlock(1);unlock(3);unlock(2);unlock(4)
assert(has(3)&&!has(4))
s.wins=N;s.lv=resetLevel();[rite().shards,rite().cores]=riteCost();s.g=fee();ascend();assert(has(3)&&!has(4))
for(let h=0;h<3;h++)for(let k=0;k<4;k++)for(let side=1;side<=2;side++){
 setup(h);training().xp=120
 for(const n of [k*5,k*5+side,k*5+side+2]){unlock(n);assert(has(n))}
 stance(true)
 for(let i=0;i<100;i++){tick();assert(Number.isFinite(s.g+s.damage+s.life+s.left))}
}
console.log('OK • 60 nós, contato, defesa, ricochete, dano em área, abates, renascimento')
`)(areas,assert)
