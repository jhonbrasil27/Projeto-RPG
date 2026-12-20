# Teste de interface do HTML autônomo sem gravar dados de competição.
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('../../../output')
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1366,'height':768})
 errors=[]
 p.on('pageerror',lambda exc:errors.append(str(exc)[:180]))
 p.set_default_timeout(20000)
 p.route('**/idle/',lambda r:r.fulfill(path='Idle.html',content_type='text/html'))
 p.goto('http://localhost:3000/idle/')
 js=p.evaluate
 p.click('#risk')
 assert js('s.risky')
 js('s.paused=true;s.k[0]=req();commit()')
 assert p.is_disabled('#boss')
 js('huntToken().qty=tokenNeed();commit()')
 assert not p.is_disabled('#boss')
 p.click('#leagueOpen')
 p.wait_for_function("heroes[0].naturalWidth&&lands[0].naturalWidth")
 p.locator('.moves button').first.click()
 turn=js('s.turn')
 for i in range(12):
  if js('playing().hp<33&&playing().flasks>0'):p.click('#potion')
  if i==3:
   p.wait_for_timeout(800)
   p.screenshot(path=out/'Liga.png')
  p.locator('.counter[data-move]').click()
 assert js('playing().done&&playing().hp>0&&playing().score>1200')
 assert turn==js('s.turn')
 p.locator('.moves button').last.click()
 for i in [390,360,768,1024,1366]:
  p.set_viewport_size({'width':i,'height':825})
  assert js("$('league').scrollWidth<=$('league').clientWidth+1")
  assert js("document.body.scrollWidth<=innerWidth")
 p.keyboard.press('Escape')
 js('s=fresh();s.wins=3;s.a=2;s.camp=true;s.g=200;s.paused=true;commit()')
 p.click('#returnCamp')
 assert js('!s.camp&&s.forgeAuto&&s.shelter===75&&s.a===3')
 js('s.life=1;s.paused=false;s.field=null;field().age=15;tick();s.paused=true;commit()')
 assert js('s.rest>0&&s.losses.length===1')
 p.click('#fallLog')
 assert 'Emboscada' in p.inner_text('#lossRows')
 assert not errors,errors[:3]
 print('OK · campanha e treino, 12 encontros, 5 tamanhos, acampamento e morte')
