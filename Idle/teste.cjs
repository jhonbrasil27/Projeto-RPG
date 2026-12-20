const assert=require('node:assert/strict')
const areas=Array.from({length:16},()=>['Zona',[['A'],['B'],['C']]])
new Function("areas","assert",require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
const times=[],counts=Array(GATE+1).fill(0)
for(let i=0;i<Number(process.argv[2]||100);i++){
 s=fresh();s.seed=i;s.hero=i%3;s.smart=true
 for(let j=0;j<60&&!gateClosed();j++){
 catchup(s.t+27000)
 if(i%4){
 claim();while(s.g>=cost())forge()
 if(!s.party.length&&s.book[0]>=3)s.party=[0]
 }
 assert(s.g>=0&&s.bag.length<=48&&s.a<=s.wins)
 }
 counts[s.wins]++
 if(gateClosed()){times.push(s.turn*.9);const available=eligible();ascend();assert.equal(s.cycle,Number(available))}
}
console.log(counts,times.length,times.sort((a,b)=>a-b)[Math.floor(times.length/2)])
s=fresh();assert.equal(catchup(s.t+36000000),32000)
s.paused=true;assert.equal(catchup(s.t+90000),0)
`)(areas,assert)
new Function("areas","assert",require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
s=fresh();guild().jobs=[0,0,2];catchup(s.t+81000)
assert.deepEqual(guild().stock,[5,0,3])
upgrade(0);s.wins=16;s.g=fee();ascend()
assert.equal(guild().rank[0],1)
`)(areas,assert)
