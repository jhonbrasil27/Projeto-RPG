// Todas as combinações de classe e postura, alternando atacante e defensor.
const assert=require('node:assert/strict'),fs=require('node:fs')
const C=new Function(fs.readFileSync(__dirname+'/cofre.js','utf8')+';return Cofre')()
assert.deepEqual(C.stance,['Assalto','Muralha','Finta'])
assert.equal(C.stanceBonus,10)
const counters=[2,0,1]
let count=0
console.log('Diferença de força | Vitórias do mais fraco (ou primeiro em igualdade) | Empates | Derrotas')
for(const gap of [0,1,5,9,10,11,20,80,180]){
 const tally=[0,0,0,0]
 for(const power of [60,155,299])for(let hero=0;hero<9;hero++)for(let enemy=0;enemy<9;enemy++){
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const a=Object.freeze({hero,power,style:i}),b=Object.freeze({hero:enemy,power:power+gap,style:j})
   const x=C.duel(a,b),y=C.duel(b,a)
   const first=power+(counters[i]===j?10:0),second=power+gap+(counters[j]===i?10:0)
   assert.deepEqual(x.power,[power,power+gap])
   assert.deepEqual(x.effective,[first,second])
   assert.equal(x.score,first>second?3:first===second?1:0)
   assert.equal(y.score,x.score===1?1:3-x.score)
   assert.deepEqual(y.caps,[x.caps[1],x.caps[0]])
   assert.deepEqual(y.turns,x.turns.map(([a,b,c,d,e,f])=>[b,a,d,c,f,e]))
   tally[x.score]++
   count+=2
  }
 }
 console.log([gap,tally[3],tally[1],tally[0]].join(' | '))
}
console.log(count+' duelos com simetria verificada')
