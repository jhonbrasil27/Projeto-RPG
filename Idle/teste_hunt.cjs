const assert=require('node:assert/strict')
const areas=Array.from({length:16},()=>['Zona',[['A'],['B'],['C']]])
eval(require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
let total=0
for(let n=0;n<1296;n++){
 let r=[0,1,2,3].map(i=>Math.floor(n/6**i)%6)
 if(r.reduce((a,b)=>a+b)!==12)continue
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){
 s=fresh();training().xp=500
 r.forEach((v,k)=>{while(v--)train(k)})
 slot(i);slot(j)
 if(loadout().length!==2)continue
 total++;assert.equal(points(),0)
 for(let t=0;t<30;t++)tick()
 assert(Number.isFinite(s.life)&&s.life>=0)
 respec();assert.equal(points(),12)
 }
}
console.log('12 pontos e duas ativas',total);assert(total>1000)
s=fresh();s.life=1;training().kite=false;field().m[0].x=390;field().m[0].y=225;tick();assert.equal(s.rest,12)
for(let i=0;i<12;i++)tick()
assert.equal(s.life,maxLife())
s.wins=16;s.lv=resetLevel();[rite().shards,rite().cores]=riteCost();s.g=fee();training().xp=10;train(0);slot(0);ascend();assert.deepEqual(loadout(),[0])
`)
