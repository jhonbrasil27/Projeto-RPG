"""Interface da campanha com progressão de teste e cofre local."""
from servidor_teste import url
from playwright.sync_api import sync_playwright

with sync_playwright() as engine:
 browser=engine.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(1366,768),(390,844)]:
  p=browser.new_page(viewport={'width':w,'height':h})
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)[:160]))
  p.set_default_timeout(15000)
  p.goto(url,timeout=60000)
  js=p.evaluate
  p.wait_for_function('models.every(i=>i.naturalWidth)')
  js('''()=>{s.paused=true;s.cycle=100;s.g=800000;s.lv=120;s.completed=0;migrateGear();commit();bookPane(5)}''')
  p.locator('.fate .paths button').nth(1).click()
  assert js('vocation()===1')
  p.locator('.fate .paths button').nth(3).click()
  assert js('training().sigil===1')
  p.locator('.fate button').filter(has_text='Refino').click()
  assert js('training().polish===1&&s.g===550000')
  p.locator('.fate button').filter(has_text='Ativas').click()
  assert js('training().page')
  assert js("document.querySelector('.fate').scrollWidth<=document.querySelector('.fate').clientWidth+1")
  js('()=>{closePane();openVault(5)}')
  p.locator('#vaultContent').get_by_text('Abrir Provação').click()
  p.wait_for_selector('#league[open]')
  assert js("League.standard().join(',')==='2,2,2,2,2'")
  js("()=>{$('league').close();s.paused=false;commit()}")
  p.wait_for_timeout(1100)
  assert js('document.body.scrollWidth<=innerWidth')
  assert not errors,errors
  print(w,'OK · vocação, runa, refino, página de ativas, Provação e montaria')
  p.close()
 browser.close()
