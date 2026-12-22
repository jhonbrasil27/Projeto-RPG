let ownsGame=false,releaseGame,lastSaved=null,backupAt=0
function loseGame(){
 if(!ownsGame)return
 ownsGame=false
 releaseGame?.()
 if(avatar)location.reload()
}
function takeGame(){
 if(ownsGame)return true
 if(!navigator.locks){ownsGame=true;return true}
 return new Promise((resolve,reject)=>{
  navigator.locks.request('eclipse-active-'+(hostedVault?'online':'local'),{ifAvailable:true},lock=>{
   if(!lock){resolve(false);return}
   ownsGame=true
   return new Promise(end=>{releaseGame=end;resolve(true)})
  }).catch(reject)
 })
}
window.addEventListener('storage',e=>{
 if(ownsGame&&avatar&&(!e.key||e.key===keys||(!hostedVault&&e.key===trialKey)))loseGame()
})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
function decodeState(raw,profile){
 try{
  const x=JSON.parse(raw)
  if(!x||typeof x!=='object'||Array.isArray(x))return null
  if(profile)return typeof x.uid==='string'&&x.uid.length&&typeof x.name==='string'&&Number.isInteger(x.hero)&&classes[x.hero]?x:null
  if(!['lv','hero','wins','a','cycle','turn','w','t','seed','g','x'].every(k=>Number.isSafeInteger(x[k])&&x[k]>=0))return null
  if(!classes[x.hero]||x.lv<1||x.t<1||x.cycle>100000||x.wins>N+x.cycle||x.a>x.wins)return null
  if(!['k','book','gear','bag','party','log'].every(k=>Array.isArray(x[k])))return null
  if(![...x.gear,...x.bag].every(it=>!it||Number.isInteger(it.j)&&slots[it.j]&&Number.isFinite(it.v)))return null
  return x
 }catch{return null}
}
function recovery(key,profile=false){
 const copy=localStorage.getItem(key+'-backup')
 $('recoverGame').hidden=false
 $('welcome').hidden=false;$('creation').hidden=true
 $('gateAlert').textContent='Progresso ilegível. O registro original será preservado antes de qualquer alteração.'
 $('restoreGame').hidden=!decodeState(copy,profile)
 const repair=async value=>{
  if(!ownsGame)return
  try{
   const bad=localStorage.getItem(key)
   if(bad!==null)localStorage.setItem(key+'-danificado-'+Date.now(),bad)
   if(value)localStorage.setItem(key,value)
   else localStorage.removeItem(key)
   location.reload()
  }catch{$('gateAlert').textContent='Sem espaço para guardar a cópia. Libere espaço e tente de novo.'}
 }
 $('restoreGame').onclick=()=>repair(copy)
 $('restartGame').onclick=()=>{if(confirm('Recomeçar a campanha no nível 1? Uma cópia do registro atual ficará neste navegador.'))repair(null)}
}
let avatar,choiceHero=0,keys
const trialKey='eclipse-teste-01'
const accountFetch=(url,opts)=>fetch(url,{...opts,headers:{...opts.headers,'X-Eclipse-Profile':avatar.uid}})
function chooseHero(i){
 choiceHero=i
 for(const [j,b] of [...$('classes').children].entries())b.setAttribute('aria-pressed',j===i)
 $('roleName').textContent=classes[i]+' · '+['Defesa','Precisão','Área','Duelo','Suporte','Críticos','Dreno','Fúria','Suporte'][i]
 $('roleText').textContent=([0,4,6,8].includes(i)?'Indicada para iniciantes':[1,5,7].includes(i)?'Exige mais atenção':'Dificuldade média')+' · '+aboutArts[i]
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
 lastSaved=localStorage.getItem(keys)
 const data=decodeState(lastSaved,false)
 if(lastSaved!==null&&!data)return recovery(keys)
 if(data)s=data
 else{
  s=fresh();s.autoQuest=true;s.hero=found.hero;s.beginner=classes.map(()=>true);assignFree()
 }
 try{migrateGear();selectParty();maxLife();atk();archive();training();supplies()}catch{return recovery(keys)}
 s.guided??=true
 s.zoom??=2
 avatar=found
 $('gate').hidden=true
 document.body.classList.remove('waiting')
 $('exitGame').textContent=hostedVault?'Sair da conta':'Voltar à entrada'
 $('exitGame').href=hostedVault?'/signout-with-chatgpt?return_to=/':location.href
 startWorld();initVault()
 window.onpagehide=()=>{save();ownsGame=false;releaseGame?.()}
 advance();commit();draw()
}
async function loginGame(create=false){
 for(const load of deferredImages.splice(0))load()
 if(avatar)return
 $('gateAlert').textContent=''
 const name=$('avatarName').value.normalize('NFC').trim().replace(/ +/g,' ')
 if(create&&!/^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ0-9 ]{2,15}$/.test(name)){
  $('gateAlert').textContent='Comece com uma letra. Use 3 a 16 letras, números ou espaços.'
  $('avatarName').focus();return
 }
 for(const id of ['enter','createAvatar','backLogin'])$(id).disabled=true
 try{
  if(!await takeGame()){
   $('gateAlert').textContent='Jogo aberto em outra aba. Feche a outra aba e tente de novo.'
   return
  }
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
   const raw=localStorage.getItem(trialKey)
   found=decodeState(raw,true)
   if(raw!==null&&!found)return recovery(trialKey,true)
   if(create&&!found){
    found={name,hero:choiceHero,uid:serial()}
    localStorage.setItem(trialKey,JSON.stringify(found))
   }
  }
  if(found){
   if(!hostedVault)localStorage.setItem(trialKey+'-backup',JSON.stringify(found))
   return enterGame(found)
  }
  $('welcome').hidden=true;$('creation').hidden=false
  chooseHero(choiceHero);animateClass()
 }catch(e){
  if(avatar)throw e
  $('gateAlert').textContent='Falha ao abrir o perfil. Confira a conexão e permita o armazenamento neste navegador.'
 }finally{if(!avatar&&$('recoverGame').hidden)loseGame();for(const id of ['enter','createAvatar','backLogin'])$(id).disabled=false}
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
