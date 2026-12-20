const L=new Function(require('node:fs').readFileSync(__dirname+'/torneio.js','utf8')+';return League')()
const assert=require('node:assert/strict')
// Rota com o maior saldo de vida por técnica final, incluindo poções e teto de vida.
for(let hero=0;hero<L.maxHP.length;hero++){
 for(let w=20458;w<20458+7000;w+=7){
  let states=[L.start(hero)]
  for(let n=1;n<=12;n++){
   const next=new Map()
   for(const r of states){
    const drink={...r}
    do{
     for(let m=0;m<3;m++){
      const test={...drink,record:[]}
      L.act(test,w,m)
      if(!test.hp)continue
      const key=3*test.flasks+m
      if((next.get(key)?.hp||0)<test.hp)next.set(key,test)
     }
    }while(L.act(drink,w,3))
   }
   states=[...next.values()]
  }
  assert.ok(states.length,'Semana '+w+' impossível para a classe '+hero)
 }
}
console.log('OK · 1.000 semanas com rota possível para cada classe')
