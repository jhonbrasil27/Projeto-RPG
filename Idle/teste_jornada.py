"""Percorre a entrada real do treino local, com perfil descartável."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [390,1366]:
  p=b.new_page(viewport={'width':width,'height':844 if width==390 else 768})
  errors=[]
  p.on('pageerror',lambda exc:errors.append(str(exc)[:180]))
  p.set_default_timeout(15000)
  p.route('http://127.0.0.1/treino/',lambda route:route.fulfill(path=Path(__file__).with_name('Idle.html'),content_type='text/html; charset=utf-8'))
  p.goto('http://127.0.0.1/treino/',timeout=60000)
  p.click('#enter')
  p.fill('#avatarName','Solar')
  p.click('#createAvatar')
  p.wait_for_selector('#heroOpen')
  js=p.evaluate
  assert js("s.guided&&s.zoom===2&&document.body.scrollWidth===innerWidth")
  assert not p.is_visible('#talentOpen')
  p.click('#heroOpen')
  p.click('#heroPane .heroLinks button:nth-child(4)')
  p.check('#showDetails')
  assert p.is_visible('#statsDialog.detailed')
  p.click('[aria-label="Fechar status"]')
  p.click("#heroOpen")
  p.click('#heroPane .heroLinks button:nth-child(2)')
  p.click('#gearNav button:nth-child(3)')
  assert js('tab===1')
  js("closePane();s.lv=4;s.paused=true;commit()")
  p.click('#talentOpen')
  js('closePane();s.cycle=1;s.lv=40;journeyRewards();commit();openRebirth()')
  p.click('#nextGoal summary')
  assert '2/4' in p.inner_text('#nextGoal')
  p.click('#cancelRebirth')
  p.click('#moreOpen')
  p.click('#layoutSwitch')
  assert p.is_visible('#rmtOpen')
  p.reload(timeout=60000)
  p.click('#enter')
  p.wait_for_selector('#heroOpen')
  assert js('!s.guided&&s.journey===2&&supplies()[0].qty===10')
  assert not errors,errors
  print(width,'OK')
  p.close()
