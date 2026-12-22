// Ensaios sintéticos dos cinco confrontos finais. Não substituem a progressão normal.
const assert=require('node:assert/strict')
const areas=Array.from({length:16},(_,i)=>['Região '+i])
new Function('areas','assert',require('fs').readFileSync(__dirname+'/motor.js','utf8')+`
let results=[]
for(const reset of [5,10,25,50,75,100]){
 for(let hero=0;hero<9;hero++)for(let path=0;path<3;path++){
  for(let stage=11;stage<=15;stage++){
   let won=0,dead=0,timeout=0
   for(let seed=1;seed<=20;seed++){
    s=fresh();s.hero=hero;s.cycle=reset;s.completed=0;s.seed=seed*9743383
    s.a=s.wins=stage;s.lv=100+15*reset;s.w=23;s.beginner=classes.map(()=>true)
    migrateGear();assignFree()
    training().r=[4,3,2,3];training().slots=[1,3]
    assert(changeFate('specialty',path))
    s.k[stage]=req();huntToken().qty=tokenNeed();challenge()
    assert.equal(s.boss,15)
    for(let i=0;i<15&&s.boss;i++)tick()
    assert(Number.isFinite(s.life)&&s.life>=0&&Number.isFinite(s.g)&&Number.isFinite(s.damage))
    if(s.wins>stage)won++
    else if(s.rest)dead++
    else timeout++
   }
   results.push([reset,classes[hero],vocations[hero][path],guardianRules[stage-11][0],won,dead,timeout])
  }
 }
}
console.log('Renascimentos;Classe;Vocação;Guardião;Vitórias;Mortes;Tempo esgotado')
for(const r of results)console.log(r.join(';'))
`)(areas,assert)
