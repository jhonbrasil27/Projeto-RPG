const fs=require('node:fs')
const H=new Function(fs.readFileSync(__dirname+'/hordas.js','utf8')+';return Horda')()
const profiles=['Sem apoio','Com paladino','Com mago de cura','Com barda']
console.log('Perfil;Jogadores;Testes;Vitórias;Taxa;Abates médios;Cura média;Duração média (s)')
for(const [i,label] of profiles.entries())for(let n=2;n<=5;n++){
 let wins=0,kills=0,healing=0,turns=0
 for(let j=1;j<=625;j++){
  let seed=Math.imul(j,2654435761)>>>0
  const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const kit=()=>[Math.floor(roll()*4),Math.floor(roll()*4)]
  const build={tower:Math.floor(roll()*400),power:80+Math.floor(roll()*220),resets:Math.floor(roll()*31)}
  const g=H.create('Líder',[3,0,4,8][i],100,kit(),build)
  while(g.party.length<n){
   const h=[1,2,3,5,6,7][Math.floor(roll()*6)]
   H.add(g,'P'+g.party.length,h,100,kit(),build)
  }
  H.start(g,'Líder',0)
  H.advance(g,300000)
  wins+=Number(g.phase==='won');kills+=g.kills;healing+=g.party.reduce((s,p)=>s+p.heals,0);turns+=g.turn
 }
 console.log([label,n,625,wins,(100*wins/625).toFixed(1)+'%',(kills/625).toFixed(1),Math.round(healing/625),(turns/625*H.period/1000).toFixed(1)].join(';'))
}
