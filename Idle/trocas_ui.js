function openBarter(){
 if(document.getElementById('barter'))return
 const d=document.createElement('dialog')
 d.id='barter'
 d.style.cssText='width:490px;max-height:88dvh;overflow:auto;color:#efedf4'
 d.innerHTML=`<style>
 #barter label{display:block;margin:8px 0;color:#bccbe3}
 #barter select,#barter input{display:block;width:100%;margin-top:4px}
 #barter input{font:16px monospace;letter-spacing:1px;background:#101624;color:white;padding:10px;border:1px solid #526685;border-radius:6px}
 #barter p{margin:7px 0}#barter section{padding:12px;margin:12px 0;background:#101624}
 #barter [role=status]{color:#ffd17b}#barter button{white-space:normal}
 </style><div class=row><h2>Troca direta</h2><button>Fechar</button></div>
 <p role=status></p><div class=tradeBody></div>`
 document.body.append(d)
 d.querySelector('button').onclick=()=>d.close()
 d.onclose=()=>{d.remove();if(hostedVault)refreshVault()}
 d.showModal()
 const status=d.querySelector('[role=status]'),body=d.querySelector('.tradeBody')
 if(!hostedVault){
  status.textContent='As trocas exigem duas contas no servidor online. O cofre desta partida local fica neste dispositivo.'
  return
 }
 const el=(parent,tag,text)=>{
  const node=document.createElement(tag)
  if(text)node.textContent=text
  parent.append(node)
  return node
 }
 const button=(parent,text,action)=>{
  const btn=el(parent,'button',text)
  btn.onclick=action
  return btn
 }
 const select=(parent,label,options)=>{
  const menu=el(el(parent,'label',label),'select')
  for(const text of options)menu.add(new Option(text))
  return menu
 }
 const label=t=>Cofre.itemLabel(t)+' +'+t.plus+' · '+Cofre.names[t.q]
 function detail(panel,item){
  el(panel,'b',label(item)).style.color=vaultColors[item.q]
  el(panel,'p',describeAffix(item))
 }
 function picker(panel,items){
  const list=select(panel,'Você entrega',items.map(label)),info=el(panel,'p')
  const current=()=>items[list.selectedIndex]
  list.onchange=()=>{info.textContent=describeAffix(current())}
  list.onchange()
  return current
 }
 const terms=o=>Cofre.slotNames[o.slot]+' · '+Cofre.names[o.min]+' ou superior'
 async function request(cmd){
  const opts=cmd?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(cmd)}:{}
  const r=await accountFetch('/trocas',{...opts,cache:'no-store',signal:AbortSignal.timeout(12000)})
  const data=await r.json()
  if(!r.ok)throw Error(data.error||'Entre na sua conta para trocar.')
  return data
 }
 async function run(cmd){
  body.inert=true
  status.textContent='Consultando o cofre…'
  try{
   const result=await request(cmd)
   if(cmd?.op==='accept')await refreshVault()
   const data=cmd&&!result.offer?await request():result
   body.replaceChildren()
   status.textContent=result.message||(result.code?'Proposta criada. Compartilhe o código em privado.':'')
   if(data.offer)review(data)
   else home(data)
  }catch(e){
   status.textContent=e.name==='Error'?e.message:'Conexão interrompida. Confira o cofre antes de repetir.'
   body.replaceChildren()
   button(body,'Atualizar',()=>run())
  }finally{body.inert=false}
 }
 function home({mine,items,rev}){
  const lookup=el(body,'section')
  const field=el(el(lookup,'label','Código recebido'),'input')
  field.placeholder='16 letras e números'
  field.autocomplete='off'
  const inspect=()=>run({op:'inspect',code:field.value.trim().toUpperCase()})
  field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();inspect()}}
  button(lookup,'Consultar proposta',inspect)
  const panel=el(body,'section')
  if(mine){
   el(panel,'h3','Sua proposta')
   detail(panel,mine.item)
   el(panel,'p','Pedido · '+terms(mine))
   const code=el(el(panel,'label','Código da troca'),'input')
   code.readOnly=true;code.value=mine.code;code.onclick=()=>code.select()
   button(panel,'Copiar código',async()=>{
    try{await navigator.clipboard.writeText(mine.code);status.textContent='Código copiado.'}
    catch{code.select();status.textContent='Copie o código selecionado.'}
   })
   el(panel,'p',mine.active?'Válida até '+new Date(mine.expires).toLocaleString('pt-BR'):'Peça alterada ou indisponível. Cancele para criar outra proposta.')
   button(panel,'Cancelar proposta',()=>run({op:'cancel',code:mine.code}))
  }else{
   el(panel,'h3','Criar proposta')
   if(items.length){
    const current=picker(panel,items)
    const slot=select(panel,'Você pede',Cofre.slotNames)
    const min=select(panel,'Raridade mínima',Cofre.names.slice(1))
    el(panel,'p','Por 24 horas, quem tiver o código pode concluir a troca com qualquer peça que atenda ao pedido. Deixe sua peça livre e sem alterações.')
    button(panel,'Gerar código',()=>run({op:'create',rev,id:current().id,slot:slot.selectedIndex,min:min.selectedIndex+1}))
   }else el(panel,'p','Abra um baú ou guarde uma peça no cofre. Peças iniciais, equipadas ou reservadas ficam protegidas.')
  }
  button(body,'Atualizar',()=>{refreshVault();run()})
 }
 function review({offer,items,rev}){
  const panel=el(body,'section')
  el(panel,'h3','Você recebe de '+offer.name)
  detail(panel,offer.item)
  el(panel,'p','Pedido · '+terms(offer))
  if(items.length){
   const current=picker(panel,items)
   el(panel,'p','A troca é definitiva e cancela qualquer proposta sua com esta peça.')
   button(panel,'Confirmar troca',()=>run({op:'accept',code:offer.code,rev,id:current().id}))
  }else el(panel,'p','Você não tem uma peça livre que atenda ao pedido.')
  button(body,'Voltar',()=>run())
 }
 run()
}
