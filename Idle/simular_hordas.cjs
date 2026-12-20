const fs=require('node:fs')
const H=new Function(fs.readFileSync(__dirname+'/hordas.js','utf8')+';return Horda')()
const profiles=['Só automático','Ataque prioritário','Reação ocasional','Grupo coordenado']
console.log('Perfil;Jogadores;Testes;Vitórias;Taxa;Abates médios;Cura média;Duração média (s)')
for(const [i,label] of profiles.entries())for(let n=2;n<=5;n++){
 let wins=0,kills=0,healing=0,turns=0
 for(let j=1;j<=625;j++){
  let seed=j+n*891
  const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const kit=()=>[Math.floor(roll()*4),Math.floor(roll()*4)]
  const g=H.create('Mago',4,100,kit())
  while(g.party.length<n){
   const h=[0,1,2,3,5,6,7,8][Math.floor(roll()*8)]
   H.add(g,'P'+g.party.length,h,100,kit())
  }
  H.start(g,'Mago',0)
  while(g.phase==='battle'){
   for(const p of g.party){
    if(!i||!p.hp||p.cd||p.mp<30)continue
    const r=roll()
    if(p.hero===4){
     if(g.party.some(q=>q.hp&&q.hp/q.cap<.7)&&r<[0,.3,.43,.92][i])H.order(g,p.name,'burst')
    }else if(g.round%5===3&&r<[0,0,.3,.9][i]&&!g.party.some(q=>q.action==='block'))H.order(g,p.name,'block')
    else if(i===1&&r<.34||i===2&&r<.08||i===3&&g.round===0&&r<.62)H.order(g,p.name,'burst')
   }
   H.advance(g,g.due)
  }
  wins+=Number(g.phase==='won');kills+=g.kills;healing+=g.party[0].heals;turns+=g.turn
 }
 console.log([label,n,625,wins,(100*wins/625).toFixed(1)+'%',(kills/625).toFixed(1),Math.round(healing/625),(turns/625*H.period/1000).toFixed(1)].join(';'))
}
