"""Apenas o cofre local recebe um vestígio de teste. Não chama o jogo online."""
from servidor_teste import url
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('../../../output')
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1366,'height':768})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:180]))
 p.set_default_timeout(12000)
 js=p.evaluate
 p.goto(url,timeout=60000)
 p.wait_for_function('!hostedVault && vaultState?.v && landscapes.every(i=>i.naturalWidth>0)')
 js("s=fresh();s.t=Date.now();commit()")
 p.wait_for_timeout(1330)
 assert js("$('shade').hidden&&!document.querySelector('dialog[open]')&&!document.body.innerText.includes('Alvorada')")
 p.screenshot(path=out/'MapaLivre.png')
 p.click('#huntOpen')
 assert p.is_visible('#huntPlan')
 p.screenshot(path=out/'AbasCaca.png')
 p.click('#huntOpen')
 assert not p.is_visible('#huntPlan')
 p.click('#fight',position={'x':240,'y':240})
 assert js('explorer().pin[0]<explorer().x')
 p.wait_for_function('explorer().ox>explorer().x')
 p.keyboard.press('ArrowRight')
 assert js('explorer().pin[0]>explorer().x')
 p.click('#radar',position={'x':4,'y':8})
 assert js('JSON.stringify(explorer().pin)===JSON.stringify(terrainGrid().snap(99,200))')  # o canto noroeste tem uma casa e uma encosta
 js('s.paused=true;commit()')
 for width in (1366,1024,768,390,320):
  p.set_viewport_size({'width':width,'height':812})
  p.wait_for_timeout(100)
  assert js("document.body.scrollWidth===innerWidth&&$('fight').clientWidth===innerWidth")
  for k in ['hero','route','hunt','talent','kit','bag','archive','more']:
   p.click('#'+k+'Open')
   assert js("!!currentPane && $('drawer').getBoundingClientRect().right<=innerWidth")
   p.keyboard.press('Escape')
   assert js("!currentPane")
  if width==390:p.screenshot(path=out/'MapaCelular.png')
 p.set_viewport_size({'width':1366,'height':768})
 js("""()=>{s=fresh();s.paused=true;for(let i=0;i<16;i++){
  s.completed=i;commit();const [im,x,y,w,h]=terrain(region());if(!im.naturalWidth||w<700)throw Error('mapa '+i)}
  s=fresh();const v=vaultState.v;v.trail.at=Date.now()-20000
  Cofre.change(v,{op:'explore',qty:1,id:v.trail.total},Date.now(),()=>0,serial)
  localStorage.setItem(vaultKey,JSON.stringify(v));s.paused=true;commit()}""")
 p.reload(timeout=60000)
 p.wait_for_function('explorer().star')
 js('s.completed=1;s.t=Date.now();s.paused=false;commit()')
 p.wait_for_selector('#discovered')
 assert js("s.blessing&&vaultState.v.dawn===1")
 p.click('#discovered button:first-child')
 p.click('#moreOpen');p.click('#layoutSwitch');p.click('#closePane')
 p.click('#rmtOpen')
 p.select_option('#goods','dawn')
 p.fill('#goodsPrice','15,50')
 p.click('#goodsSave');p.click('.askVault .cta')
 assert js('!s.blessing&&vaultState.v.holds.dawn.price===1550')
 p.locator('.marketLine').get_by_text('Cancelar',exact=True).click();p.click('.askVault .cta')
 assert js('s.blessing&&!vaultState.v.holds.dawn')
 assert not errors,errors[:2]
 print('OK · 16 mapas, 5 larguras, movimento, coleta, persistência e reserva local')
 b.close()
