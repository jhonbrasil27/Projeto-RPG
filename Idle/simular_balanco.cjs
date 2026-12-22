// node simular_balanco.cjs [motor.js] [nº de contas] [semente] [compras|meta]
const fs=require('node:fs'),assert=require('node:assert/strict')
const engine=fs.readFileSync(process.argv[2]||__dirname+'/motor.js','utf8')
new Function('areas','count','offset','shop','assert',engine+`
{
 let smith,sales,contracts
 const oldForge=forge,oldLoot=loot
 forge=function(){const prev=s.g;oldForge();smith+=prev-s.g}
 loot=function(...args){const prev=s.g;oldLoot(...args);sales+=s.g-prev}
 console.log('conta;classe;min;resets;primeiro_min;mortes;fase_max;nivel;caca;contratos;vendas;forja;renascer;pocoes;loja;saldo;reserva;espera_adena_min')
 for(let i=0;i<count;i++){
  s=fresh();s.seed=offset+9811*i;s.hero=i%classes.length;s.forgeAuto=true;s.beginner=classes.map(()=>true);assignFree()
  let first=0,best=1,fees=0,flasks=0,purchases=0,waiting=0,earned=0
  smith=sales=contracts=0
  for(let t=1;t<=8000;t++){
   if(t%15===1&&!s.boss&&!s.rest){
    const prev=s.g,prior=sales
    claim();contracts+=s.g-prev-(sales-prior)
    for(const k of [0,1,3,2])train(k)
    if(shop){
     if(shop==='meta'&&!purchases&&goalKind()<0)planAura(0)
     for(let j=0;j<2;j++)if(supplies()[j].qty<3&&s.g>=fee()+10*vialTypes[j][1]&&buyVials(j,10))flasks+=10*vialTypes[j][1]
     if(!purchases&&s.g>=fee()+auraPrices[0]&&negotiate('buy',0))purchases=auraPrices[0]
    }
   }
   const prev=s.g,spent=smith,sold=sales
   tick()
   earned+=s.g-prev+(smith-spent)-(sales-sold)
   best=Math.max(best,s.a+1)
   if(unlocked()&&gathered()&&s.g<fee())waiting++
   if(eligible()){
    first||=t;fees+=fee()
    assert(ascend((i+s.cycle)%3))
   }
   if(t%4000===0){
    assert.equal(earned+contracts+sales-smith-fees-flasks-purchases,s.g)
    console.log([i,classes[s.hero],t*.015,s.cycle,(first*.015).toFixed(3),training().deaths,best,s.lv,earned,contracts,sales,smith,fees,flasks,purchases,s.g,forgeReserve(),(waiting*.015).toFixed(3)].join(';'))
   }
  }
 }
}
`)(Array.from({length:16},(_,i)=>['Mapa '+i]),Number(process.argv[3]||54),Number(process.argv[4]||12543),process.argv[5]||'',assert)
