const SOURCES={
 title:'arte/eclipse.png',
 hero0:'../Animacoes/Humanos/2 - Paladin/M.png',
 hero1:'../Animacoes/Elfos/2 - Silver Ranger/F.png',
 hero2:'../Animacoes/Elfos Negros/2 - Spellhowler/F.png'
};
['Náuria','Varkor','Orryx'].forEach((boss,i)=>{
 SOURCES['arena'+i]='arte/arena'+i+'.png';
 SOURCES['espera'+i]='../Chefes/'+boss+'/espera.png';
 SOURCES['especial'+i]='arte/preparo'+i+'.png';
});
[12,38,137,25,16,7,95,58,204,13,1141,823,4,21,592,28,3,36,15,8].forEach((id,i)=>{
 if(Eclipse.stages.some(s=>s.mobs.includes(i)))SOURCES['mob'+i]='../Monstros/Movimento/'+String(i).padStart(2,'0')+'/'+id+'.png';
});
