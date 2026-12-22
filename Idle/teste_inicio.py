import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('../../../output')
out.mkdir(exist_ok=True,parents=True)
node=subprocess.Popen(['node','servidor_inicio.cjs'],stdout=subprocess.PIPE,text=True)
try:
 url=node.stdout.readline().strip()
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  p=b.new_page(viewport={'width':1366,'height':768})
  errors=[]
  p.set_default_timeout(12000)
  p.on('pageerror',lambda e:errors.append(str(e)[:150]))
  js=p.evaluate
  p.add_init_script("""localStorage.setItem('eclipse-hunt-2','{"lv":100,"g":40000}');localStorage.setItem('outra-app','intacta')""")
  p.goto(url,timeout=60000)
  p.wait_for_function("models.every(i=>i.naturalWidth)&&beastSheets.every(i=>i.naturalWidth)")
  assert js("!avatar&&!localStorage.getItem('eclipse-hunt-2')&&localStorage.getItem('outra-app')==='intacta'")
  assert not p.is_visible('#world')
  p.screenshot(path=out/'InicioOficial.png')
  p.click('#enter')
  p.wait_for_selector('#sso')
  p.set_extra_http_headers({'x-ficticio':'teste-01'})
  p.reload(timeout=60000)
  p.click('#enter')
  p.wait_for_selector('#avatarName')
  assert p.locator('#classes button').count()==9
  p.fill('#avatarName','<abc>')
  p.click('#createAvatar')
  assert p.is_visible('#gateAlert')
  p.fill('#avatarName','Aurora')
  p.locator('#classes button').nth(1).click()
  p.wait_for_timeout(400)
  p.screenshot(path=out/'CriarPersonagem.png')
  for width in [320,390,760,1024]:
   p.set_viewport_size({'width':width,'height':844})
   assert js("$('gate').scrollWidth===innerWidth && $('creation').scrollWidth<=$('creation').clientWidth+1"),width
   if width==390:p.screenshot(path=out/'CriacaoCelular.png')
  p.set_viewport_size({'width':1366,'height':768})
  p.click('#createAvatar')
  p.wait_for_function("vaultState?.v?.account==='Aurora'&&s.hero===1")
  assert js("s.lv===1&&s.g===0&&s.cycle===0&&stage()===1&&avatar.name==='Aurora'")
  p.wait_for_timeout(1320)
  p.screenshot(path=out/'PrimeiraCaca.png')
  js("s.paused=true;commit()")
  js("s.paused=false;const box=supplyCache();walkTo(box.x,box.y);commit()")
  p.wait_for_timeout(160)
  p.screenshot(path=out/'Trilha.png')
  p.wait_for_function('s.foundCaches?.[0]')
  assert js("supplies().every(v=>v.qty===2)")
  assert not p.is_visible('#faunaOpen')
  p.click('#moreOpen')
  p.click('#layoutSwitch')
  p.click('#closePane')
  p.click('#faunaOpen')
  assert p.locator('#guideGrid button').count()==55
  js("""()=>{for(let i=0;i<55;i++)for(let n=0;n<2;n++){
   const frame=beastFrame(i,n)
   if(!frame||frame[3]<45||frame[4]<45)throw Error('sprite '+i)
  }}""")
  p.locator('[data-beast="1"]').click()
  p.screenshot(path=out/'Bestiario.png')
  p.select_option('#guideZone','-2')
  assert p.locator('#guideGrid button').count()==7
  for z in range(16):
   p.select_option('#guideZone',str(z))
   assert p.locator('#guideGrid button').count()==4
  p.keyboard.press('Escape')
  js('''()=>{
   const heights=[]
   const el=document.createElement('canvas');el.width=240;el.height=175
   const d=el.getContext('2d',{willReadFrequently:true})
   const measure=()=>{
    const data=d.getImageData(0,0,240,175).data
    let top=175,bottom=0
    for(let k=3;k<data.length;k+=4)if(data[k]>145){
     const y=Math.floor(k/960)
     top=Math.min(top,y);bottom=Math.max(bottom,y)
    }
    d.clearRect(0,0,240,175)
    return bottom-top+1
   }
   for(let i=0;i<9;i++)for(let f=0;f<4;f++){
    paintHero(d,i,120,145,76,false,f);heights.push(measure())
   }
   const max=Math.max(...heights)
   if(max<40)throw Error('Herói ausente')
   for(let i=0;i<55;i++)for(let f=0;f<(i<48?2:4);f++){
    paintFoe(d,i,120,145,i<48?77:99,false,f)
    const h=measure()
    if(h<=max)throw Error('Altura da criatura '+i+' = '+h+' vs '+max)
   }
  }''')
  js('s.paused=true;s.g=100;commit()')
  p.reload(timeout=60000)
  assert not p.is_visible('#world')
  p.click('#enter')
  p.wait_for_function("avatar&&s.g===100&&s.hero===1&&s.paused")
  assert not errors,errors
  print('OK · entrada, cadastro, retorno, 55 ilustrações, 16 filtros, 7 elites, layout e isolamento')
  b.close()
finally:
 node.terminate()
 node.wait()
