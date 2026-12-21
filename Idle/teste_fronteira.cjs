const assert=require('node:assert/strict')
const areas=Array.from({length:16},(_,i)=>['Área '+i])
new Function('areas','assert',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
s=fresh();s.hero=0;s.seed=115;s.auto=true;s.beginner=classes.map(()=>false)
for(let i=0;i<12000 && s.wins<7;i++)tick()
assert.equal(s.wins,7)
s.auto=false
const checkpoint=JSON.stringify(s)
function session(a){
 s=JSON.parse(checkpoint)
 travel(a)
 s.run={time:0,kills:0,gold:0,xp:0,taken:0}
 for(let k=0;k<4000;k++)tick()
 return {fase:a+1,abates:s.run.kills,xp:s.run.xp,adena:s.run.gold,total:s.g-JSON.parse(checkpoint).g}
}
const low=session(2), high=session(7)
console.log({low,high})
assert(high.xp>low.xp&&high.total>low.total)
s=JSON.parse(checkpoint)
s.g=500;s.camp=true;s.auto=false;s.boss=0;s.rest=0
tick()
assert(s.w>0&&s.auto&&s.forgeAuto&&!s.camp)
s=JSON.parse(checkpoint)
const end=s.t+4000*900
catchup(end)
const normal=JSON.stringify(s)
s=JSON.parse(checkpoint)
while(s.t<end)catchup(end,100)
assert(JSON.stringify(s)===normal)
console.log('OK · fronteira, acampamento e retorno em lotes')
`)(areas,assert)
