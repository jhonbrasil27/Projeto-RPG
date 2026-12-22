const partyTitles=[...classes,'Borin','Lyra','Gorun']
const arts=['Corte do sol','Flecha de jade','Raio astral','Dança de aço','Santuário','Lâmina oculta','Pacto espectral','Carnificina','Hino da guerra','Impacto da forja','Luz do bosque','Punho de pedra']
const aboutArts=[
 'Onda solar atinge inimigos próximos a cada 5 turnos na caça. +25% contra guardiões. A postura segura a posição e o reflexo pune inimigos próximos.',
 'Flechas de energia deixam uma trilha de jade. A saraivada cobre a área e o ricochete salta entre alvos.',
 'Projéteis arcanos e raios. A feiticeira combina meteoros e controle de área com gelo.',
 'Duas lâminas, golpes em sequência e uma postura para derrubar guardiões.',
 'Causa +28% de dano direto aos guardiões. Na torre, reforça a autocura dos aliados e socorre o mais ferido.',
 'Ganha furtividade com críticos. Finaliza alvos feridos ou desaparece em uma cortina de fumaça.',
 'Drena vida dos inimigos, espalha a peste e aprisiona grupos com grilhões espectrais.',
 'Troca defesa por ataques de machado. Quando ferido, pode optar por Carnificina ou Pele de ferro.',
 'A harpa adormece os adversários. Na torre, alterna ataques em área e cura coletiva.',
 'Especialista da mina. O minério melhora o dano da guilda contra chefes.',
 'Especialista do bosque. A seiva aumenta a renda de adena nas caçadas.',
 'Especialista do templo. Os cristais aceleram a recarga da Fúria.'
]
const portraitPos=i=>(i%3*50)+'% '+(i<3||i>=3&&i<6?0:100)+'%'
const atlasOf=i=>i>=3&&i<9?'var(--orders)':'var(--portraits)'
const face=(i,cl='')=>`<span class="face ${cl}" style="background-image:${atlasOf(i)};background-position:${portraitPos(i)}"></span>`
const skillIcon=k=>`<i class=actionArt style="background-position:${k%4*100/3}% ${Math.floor(k/4)*100/3}%"></i>`
let artHero=0
function showArt(i){
 artHero=i
 $('artTabs').innerHTML=partyTitles.map((n,j)=>`<button class="${j===i?'on':''}" onclick="showArt(${j})">${face(j)}${n}</button>`).join('')
 $('artFace').innerHTML=face(i)
 $('artName').textContent=partyTitles[i]
 $('artDesc').textContent=aboutArts[i]
 $('artMove').textContent=arts[i]
 $('artRole').textContent=i<9?'Classe jogável':'Companheiro da guilda'
 if(!$('gallery').open)$('gallery').showModal()
}
function previewAttack(i,t){
 const d=$('artCanvas').getContext('2d'),land=lands[i%3],im=heroes[i],enemy=big[i%3]
 d.imageSmoothingEnabled=false
 if(land.naturalWidth)d.drawImage(land,0,0,540,234)
 d.fillStyle='#05091660';d.fillRect(0,0,540,234)
 const frame=Math.floor(t*8)%8
 if(im.naturalWidth)d.drawImage(im,frame*80,(i<9?(caster(i)?10:9):i===10?10:9)*80,80,80,50,62,142,142)
 if(enemy.naturalWidth)d.drawImage(enemy,frame%6*192,Math.floor(frame/6)*192,192,192,324,24,188,188)
 if(i<9)attackFX(d,i,125,128,414,121,t,true)
 else companionFX(d,i-6,125,128,414,121,t)
}
function updateActions(){
 $('portraitCard').style.backgroundImage=atlasOf(s.hero)
 $('portraitCard').style.backgroundPosition=portraitPos(s.hero)
 $('artLabel').textContent=arts[s.hero]
 const nodes=[0,5,10,15]
 $('actionLine').innerHTML=nodes.map((n,i)=>{
  const learned=has(n),title=talent(n)[0],ready=s.events?.some(e=>e.tag===title)
  return `<button aria-label="${title}" onclick="goSkill(${n})" class="${learned?'':'dim'} ${ready?'lit':''}" title="${talent(n)[1]}">${skillIcon(affinity[s.hero]*4+i)}<span>${title}<small>${learned?(ready?'Ativada':'Aprendida'):'Aprender'}</small></span></button>`
 }).join('')
 const [a,b]=riteCost(),r=rite()
 $('stock').innerHTML=`<span>✦ Fragmentos <b>${Math.min(a,r.shards)}/${a}</b></span><span>◆ Núcleos <b>${Math.min(b,r.cores)}/${b}</b></span>`
}
function goSkill(n){picked=n;bookPane(5,true);$('masteries').scrollIntoView({block:'start'})}
const money=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
let counter=0,confirmTrade=null
function openStore(page=0){
 counter=page;confirmTrade=null
 if(!$('trade').open)$('trade').showModal()
 storeView()
}
function updateWallet(){
 $('wallet').textContent=num(s.g)+' adena'
 const line=$('shopBudget'),k=goalKind()
 if(line)line.textContent='Livre após o custo do reset · '+num(Math.max(0,s.g-fee()))+(k<0?'':' · '+sealsTrade[k][0]+' · '+num(auraReserve())+' / '+num(auraPrices[k])+' protegidas da forja automática')
 for(const btn of $('shelves').querySelectorAll('[data-buy]'))btn.disabled=s.g<auraPrices[btn.dataset.buy]||market().stored.length>=60
 if(confirmTrade&&confirmTrade.bill>0){
  const left=s.g-confirmTrade.bill
  $('dealLabel').textContent=confirmTrade.desc+' · '+num(confirmTrade.bill)+' adena · Saldo final '+num(left)+(left<fee()?' · Faltarão '+num(fee()-left)+' para renascer.':' · Custo do reset coberto.')
  if(confirmTrade.act==='forge'&&reserveWarning(confirmTrade.bill))$('dealLabel').textContent+=' '+reserveWarning(confirmTrade.bill)
  $('confirmDeal').disabled=left<0
 }
}
function chooseSavings(kind){
 if(!planAura(kind))return
 commit();storeView(goalKind()<0?'Meta cancelada. O saldo não mudou.':'Meta ativa. A compra exige confirmação.')
}
function storeView(message=''){
 const m=market()
 $('wallet').textContent=num(s.g)+' adena'
 $('tradeNote').textContent=message
 $('tradeTabs').innerHTML=['Meu cofre · '+m.stored.length,'Loja','Reservas RMT','Histórico'].map((n,i)=>`<button class="${i===counter?'on':''}" onclick="openStore(${i})">${n}</button>`).join('')
 const profile=[9,10,11,9][counter]
 $('trader').innerHTML=face(profile)+`<div><b>${partyTitles[profile]}</b><div>${[
 'Ative uma aura para ganhar o efeito visual e o atributo na campanha. Grave até +3. Vender ao NPC destrói a peça.',
 'Aura permanente para a campanha. Poupar protege da forja automática 20% da adena de caça até o preço da aura. A reserva do reset vem primeiro.',
 'Aqui você guarda uma intenção de venda em reais. Rascunhos privados, sem publicação, transferência ou pagamento.',
 'Últimas 12 movimentações deste salvamento.'
 ][counter]}</div></div>`
 if(counter<2){
  const active=m.stored.find(x=>x.serial===m.aura)
  $('trader').innerHTML+=`<aside class=forgeChoice><b>Arma +${s.w} → +${s.w+1}</b> · +12,5% ATQ neste ciclo <button onclick="tradeAsk('forge',0)" ${s.g<cost()?'disabled':''}>Forjar · ${num(cost())}</button><div class=mini>${active?sealsTrade[active.kind][0]+' · '+auraText(active.kind,active.rank):'Sem aura ativa'} · ${s.g<fee()?'Faltam '+num(fee()-s.g)+' para o reset':'Reset custa '+num(fee())}</div><div id=shopBudget class=mini></div></aside>`
 }
 const items=counter===1?sealsTrade.map((_,kind)=>({kind})):m.stored.filter(it=>counter===2?it.price&&!s.holds?.['aura'+it.serial]:!it.price).reverse()
 $('shelves').innerHTML=counter===3?m.ledger.map(msg=>`<div class=tradeRow>${msg}</div>`).join(''):items.map(it=>{
  const id=it.serial,wear=id===m.aura,[name,tint,price]=sealsTrade[it.kind]
  let buttons=counter===1?`<button data-buy="${it.kind}" onclick="tradeAsk('buy',${it.kind})" ${s.g<auraPrices[it.kind]||m.stored.length>=60?'disabled':''}>Comprar · ${num(auraPrices[it.kind])}</button><button onclick="chooseSavings(${it.kind})">${goalKind()===it.kind?'Cancelar meta':goalKind()>=0?'Trocar meta':'Poupar'}</button>`:counter===2?
  `<b>${money(it.price)}</b><button onclick="tradeAsk('cancel',${id})">Cancelar reserva</button>`:
  `<button onclick="tradeAsk('wear',${id})">${wear?'Remover aura':'Usar'}</button><button ${wear?'disabled':''} onclick="tradeAsk('sell',${id})">Vender · ${num(price)}</button><button ${wear?'disabled':''} onclick="tradeAsk('reserve',${id})">Reservar RMT</button>${etchPrice(it)?`<button onclick="tradeAsk('etch',${id})" ${s.g<etchPrice(it)?'disabled':''}>Gravar · ${num(etchPrice(it))}</button>`:''}`
  return `<div class=tradeRow style="--rare:${tint}">${skillIcon([0,5,8,9,3,10][it.kind])}<div class=itemMeta><strong>${name}${it.rank?' +'+it.rank:''}</strong><div class=trait>${auraText(it.kind,it.rank)}</div><div class=mini>${id?'#'+id+' · '+it.origin:'Revenda · '+num(price)+' adena'}${wear?' · Em uso':''}</div></div><div class=tradeBtns>${buttons}</div></div>`
 }).join('')
 if(!$('shelves').innerHTML)$('shelves').textContent=['Você ganha a primeira aura no primeiro abate.','', 'Nenhuma aura reservada. Use Reservar RMT no cofre.','Sem movimentações.'][counter]
 $('confirmDeal').disabled=false
 updateWallet()
 $('deal').hidden=!confirmTrade
 $('shelves').hidden=!!confirmTrade
}
function tradeAsk(act,key){
 if(act==='wear'||act==='cancel'){
  const done=negotiate(act,key)
  commit();storeView(done?'Atualizado.':'Operação indisponível.');return
 }
 const it=market().stored.find(v=>v.serial===key),kind=act==='buy'?key:it?.kind
 if(act!=='forge'&&!sealsTrade[kind])return
 const [name,,price]=sealsTrade[kind]||[]
 const bill=act==='forge'?cost():act==='etch'?etchPrice(it):act==='buy'?auraPrices[kind]:-price
 confirmTrade={act,key,bill}
 const next=act==='forge'?'':act==='etch'?auraText(kind,(it.rank||0)+1):auraText(kind,act==='buy'?0:it?.rank)
 const desc=act==='forge'?'Forjar arma +'+(s.w+1)+' · +12,5% ATQ até renascer':(act==='buy'?'Comprar ':act==='etch'?'Gravar ':act==='sell'?'Vender ':'Reservar ')+name+' · '+next
 confirmTrade.desc=desc+(act==='buy'?' · Revenda ao NPC por '+num(price)+' adena':'')
 $('dealLabel').textContent=confirmTrade.desc+(act==='reserve'?' para venda futura':' · '+num(Math.abs(bill))+' adena · Saldo final '+num(s.g-bill))
 $('priceWrap').hidden=act!=='reserve'
 $('askBRL').value=''
 $('confirmDeal').textContent=act==='reserve'?'Salvar rascunho':act==='sell'?'Confirmar venda':act==='buy'?'Confirmar compra':'Confirmar melhoria'
 storeView()
}
$('confirmDeal').onclick=()=>{
 if(!confirmTrade)return
 const {act,key}=confirmTrade
 const str=$('askBRL').value.trim(),cents=Math.round(Number(str.replace(',','.'))*100)
 if(act==='reserve'&&(!/^\d{1,6}([,.]\d{1,2})?$/.test(str)||!cents)){
  $('tradeNote').textContent='Informe um valor entre R$ 0,01 e R$ 999.999,99, sem separador de milhar.';return
 }
 const done=act==='forge'?cost()===confirmTrade.bill&&s.g>=cost()&&(forge(),true):negotiate(act,key,cents)
 confirmTrade=null
 if(done){counter=act==='reserve'?2:0;commit()}
 storeView(done?(act==='reserve'?'Reserva salva neste navegador.':'Negociação concluída com a guilda.'):'Confira seu saldo ou a disponibilidade da peça.')
}
for(const id of ['trade','gallery'])$(id).onclose=()=>{commit()}
function huntMeter(){
 const r=s.run??={kills:0,time:0,xp:0,gold:0,taken:0}
 const seconds=Math.floor(.9*r.time)
 const rows=[['Tempo',Math.floor(seconds/60)+'m '+seconds%60+'s'],['Derrotados',num(r.kills)],['Experiência',num(r.xp)],['XP/h',num(Math.round(r.xp*4000/Math.max(1,r.time)))],['Adena da caça',num(r.gold)],['Dano recebido',num(r.taken)]]
 if(groupBonus())rows.push(['Bônus',groupBonus()])
 $('huntData').innerHTML=rows.map(([key,val])=>`<div class=row><span>${key}</span><b>${val}</b></div>`).join('')
}
function clearMeter(){s.run=null;commit()}
function cutIn(d,h,title,t){
 if(!(h<3?atlasPeople:atlasOrders).naturalWidth)return
 d.save();d.setTransform(1,0,0,1,0,0)
 d.globalAlpha=unitTime(t*9)*unitTime((.92-t)*5)
 d.translate(0,d.canvas.height-156);d.scale(.76,.76)
 d.beginPath();d.moveTo(0,0);d.lineTo(356,0);d.lineTo(297,120);d.lineTo(0,120);d.closePath();d.clip()
 d.fillStyle='#081329ed';d.fillRect(0,0,360,122)
 d.drawImage(h<3?atlasPeople:atlasOrders,h%3*512+18,(h>=6?512:0)+16,476,320,0,0,180,121)
 lineFX(d,[0,0,356,0,297,120,0,120],magic[h],6)
 d.textAlign='left';d.font='bold 19px dm';d.fillStyle=magic[h];d.fillText(title,184,64,130)
 d.font='bold 12px dm';d.fillStyle='#f3edff';d.fillText('TÉCNICA',184,40)
 d.restore()
}
