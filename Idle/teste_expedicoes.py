"""Valida o retorno e as escolhas econômicas em um perfil descartável."""
from servidor_teste import url
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [390,1366]:
  p=b.new_page(viewport={'width':width,'height':820})
  p.set_default_timeout(30000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)[:160]))
  p.goto(url,timeout=60000)
  js=p.evaluate
  p.click('#flaskOpen')
  assert p.input_value('#refillRate')=='0'
  p.select_option('#refillRate','2')
  p.click('#huntOpen')
  assert p.is_checked('#autoQuest')
  js('closePane();s.t-=1800000;advance()')
  p.wait_for_function('!catching',timeout=60000)
  js('s.paused=true;commit()')
  p.click('#huntOpen')
  assert p.is_visible('#trip')
  assert js('s.lastTrip.k>0&&s.lastTrip.q>0&&s.lastTrip.spent>0&&s.lastTrip.xp>0')
  assert js("document.body.scrollWidth===innerWidth&&$('trip').scrollWidth<=$('trip').clientWidth+1")
  p.click('#trip summary')
  assert not p.is_visible('#trip .returns')
  p.click('#trip summary')
  assert p.is_visible('#trip .returns')
  before=js('[s.g,s.quest,s.lastTrip,s.refillRate]')
  p.reload(timeout=60000);p.click('#huntOpen')
  assert js('[s.g,s.quest,s.lastTrip,s.refillRate]')==before
  js('closePane();s.g=fee()+8000;s.lv=resetLevel();s.rest=0;s.boss=0;planAura(0);market().savedFifths=40000;commit();openStore(1)')
  p.locator('[data-buy="0"]').click()
  assert 'Revenda ao NPC por 140' in p.inner_text('#dealLabel')
  js('openStore(1)')
  bill=js('[s.g-cost(),s.w+1]')
  p.click('.forgeChoice button')
  assert 'meta de aura' in p.inner_text('#dealLabel')
  p.click('#confirmDeal')
  assert js('[s.g,s.w]')==bill
  assert not errors,errors
  print(width,'OK',before[2],flush=True)
  p.close()
