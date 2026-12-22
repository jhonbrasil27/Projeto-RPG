const assert=require('node:assert/strict')
new Function('areas','assert',require('node:fs').readFileSync(__dirname+'/motor.js','utf8')+`
s=fresh()
s.lv=60
journeyRewards()
assert.equal(s.journey,undefined)
s.cycle=1
s.lv=19
journeyRewards()
assert.equal(s.journey,0)
s.lv=20
journeyRewards()
assert.deepEqual(supplies().map(v=>v.qty),[10,10])
const before=archive().dust
s.lv=55
journeyRewards()
assert.equal(s.journey,3)
assert.equal(archive().dust,before+15)
s.lv=60
journeyRewards()
s=JSON.parse(JSON.stringify(s))
journeyRewards()
assert.equal(s.journey,4)
assert.equal(archive().dust,before+45)
assert.deepEqual(supplies().map(v=>v.qty),[10,10])
s.g=fee();s.lv=resetLevel();[rite().shards,rite().cores]=riteCost()
s.guided=true;s.zoom=2
assert(ascend())
assert.equal(s.lv,1)
assert.equal(s.cycle,2)
assert.equal(s.guided,true)
assert.equal(s.zoom,2)
assert.equal(s.journey,4)
`)(Array.from({length:16},()=>['Mapa']),assert)
