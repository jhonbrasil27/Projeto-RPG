from servidor_teste import url
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('../../../output')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1366,'height':850})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:160]))
 js=p.evaluate
 p.set_default_timeout(12000)
 p.goto(url,timeout=60000)
 p.wait_for_function('landscapes.length===7&&landscapes.every(im=>im.naturalWidth>0)')
 js('s=fresh();s.paused=true;s.g=fee()+117;s.wins=16;s.lv=49;[rite().shards,rite().cores]=riteCost();commit()')
 p.click('#rebOpen')
 assert p.is_disabled('#acceptRebirth')
 assert 'Bosque Carmesim' in p.inner_text('#rebTitle')
 p.click('#cancelRebirth')
 for i in range(9):
  js('s.paused=true;s.g=fee()+117;s.lv=resetLevel();[rite().shards,rite().cores]=riteCost();commit()')
  p.click('#rebOpen')
  p.locator('#pactList button').nth((i+1)%3).click()
  if i==0:p.locator('#rebirth').screenshot(path=out/'Renascimento.png')
  if i==1:
   p.click('#cancelRebirth')
   assert js("s.cycle===1&&s.pacts.join()==='0,1,0'")
   p.click('#rebOpen')
   p.locator('#pactList button').nth(2).click()
  p.click('#acceptRebirth')
  assert js('s.cycle')==i+1
  assert js('stage()===1&&s.g===117&&s.lv===1&&s.wins===0&&s.pacts.reduce((a,b)=>a+b)===s.cycle')
  js("s.paused=true;travel(routeLimit()-1);commit()")
  assert js('s.a===0')
  if i==0:
   p.click('#routeOpen')
   assert p.locator('#map button').count()==17
   p.keyboard.press('Escape')
  js("""()=>{
    s.a=s.wins=routeLimit()-2
    s.lv=200;s.w=70;s.k[s.a]=req();huntToken().qty=tokenNeed()
    s.life=maxLife();challenge();parry();s.boss=2;s.left=1;tick()
    s.paused=true;commit()
  }""")
  assert js('s.a===routeLimit()-1&&s.wins===s.a&&stage()===17+s.cycle-1&&Number.isFinite(hp())')
  assert js('terrain(mapKind())[0].naturalWidth>0')
  if i==0:
   js("$('notice').hidden=true")
   p.wait_for_timeout(220)
   p.screenshot(path=out/'BosqueCarmesim.png')
 p.reload(timeout=60000)
 assert js("s.cycle===9&&s.pacts.join()==='3,3,3'&&stage()===25")
 assert not errors,errors
 print('OK · requisito de nível, cancelamento, bônus, nove expansões e recarga na fase 25')
 b.close()
