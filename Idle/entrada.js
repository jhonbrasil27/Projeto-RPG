let avatar,choiceHero=0,keys
const trialKey='eclipse-teste-01'
const accountFetch=(url,opts)=>fetch(url,{...opts,headers:{...opts.headers,'X-Eclipse-Profile':avatar.uid}})
function chooseHero(i){
 choiceHero=i
 for(const [j,b] of [...$('classes').children].entries())b.setAttribute('aria-pressed',j===i)
 $('roleName').textContent=classes[i]+' · '+['Defesa','Precisão','Área','Duelo','Suporte','Críticos','Dreno','Fúria','Suporte'][i]
 $('roleText').textContent=aboutArts[i]
}
function animateClass(){
 if($('creation').hidden||avatar)return
 const d=$('avatarPose').getContext('2d')
 d.clearRect(0,0,112,112)
 paintHero(d,choiceHero,56,99,110,false,[0,1,2,1][Math.floor(performance.now()/230)%4])
 requestAnimationFrame(animateClass)
}
function enterGame(found){
 if(avatar)return
 keys=trialKey+'-'+found.uid
 vaultKey=keys+'-cofre'
 const data=JSON.parse(localStorage.getItem(keys))
 if(data)s=data
 else{
  s=fresh();s.hero=found.hero;s.beginner=classes.map(()=>true);assignFree()
 }
 avatar=found
 migrateGear();selectParty()
 $('gate').hidden=true
 document.body.classList.remove('waiting')
 $('exitGame').textContent=hostedVault?'Sair da conta':'Voltar à entrada'
 $('exitGame').href=hostedVault?'/signout-with-chatgpt?return_to=/':location.href
 startWorld();initVault()
 advance();commit();draw();window.onpagehide=save
}
async function loginGame(create=false){
 if(avatar)return
 $('gateAlert').textContent=''
 const name=$('avatarName').value.normalize('NFC').trim().replace(/ +/g,' ')
 if(create&&!/^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ0-9 ]{2,15}$/.test(name)){
  $('gateAlert').textContent='Comece com uma letra. Use 3 a 16 letras, números ou espaços.'
  $('avatarName').focus();return
 }
 for(const id of ['enter','createAvatar','backLogin'])$(id).disabled=true
 try{
  let found
  if(hostedVault){
   const opts=create?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,hero:choiceHero})}:{}
   const r=await fetch('/perfil',{...opts,cache:'no-store',signal:AbortSignal.timeout(12000)})
   if(r.status===401){
    $('sso').hidden=false;$('enter').hidden=true
    $('welcome').hidden=false;$('creation').hidden=true
    return
   }
   const data=await r.json()
   if(!r.ok){$('gateAlert').textContent=data.error||'Tente entrar novamente.';return}
   found=data.profile
  }else{
   found=JSON.parse(localStorage.getItem(trialKey))
   if(create&&!found){
    found={name,hero:choiceHero,uid:serial()}
    localStorage.setItem(trialKey,JSON.stringify(found))
   }
  }
  if(found)return enterGame(found)
  $('welcome').hidden=true;$('creation').hidden=false
  chooseHero(choiceHero);animateClass()
 }catch(e){
  if(avatar)throw e
  $('gateAlert').textContent='Falha ao abrir o perfil. Confira a conexão e permita o armazenamento neste navegador.'
 }finally{for(const id of ['enter','createAvatar','backLogin'])$(id).disabled=false}
}
function bootLogin(){
 sheet('eclipse',gateArt)
 try{for(const k of ['idle1','eclipse-hunt-2','eclipse-hunt-2-backup','eclipse-arsenal-1'])localStorage.removeItem(k)}catch{}
 if(!hostedVault){$('enter').textContent='Entrar no treino';$('identity').textContent='Perfil local · Teste 01'}
 $('enter').onclick=()=>loginGame()
 $('classes').innerHTML=classes.map((title,i)=>`<button type=button onclick="chooseHero(${i})">${face(i)}${title}</button>`).join('')
 $('avatarName').oninput=()=>{$('gateAlert').textContent=''}
 $('creation').onsubmit=e=>{e.preventDefault();loginGame(true)}
 $('backLogin').onclick=()=>{$('creation').hidden=true;$('welcome').hidden=false;$('gateAlert').textContent=''}
}
