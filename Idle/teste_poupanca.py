from servidor_teste import url
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [390,1366]:
  p=b.new_page(viewport={'width':width,'height':820})
  p.set_default_timeout(10000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)[:120]))
  p.goto(url)
  p.wait_for_selector('#marketOpen',state='attached')
  p.evaluate('s=fresh();s.paused=true;s.g=9000;commit();openStore(1)')
  p.get_by_text('Poupar',exact=True).first.click()
  assert p.evaluate('goalKind()===0&&s.g===9000')
  assert p.evaluate("$('trade').scrollWidth<=$('trade').clientWidth+1")
  p.locator('[data-buy="0"]').click()
  assert '31.000' in p.inner_text('#dealLabel')
  p.evaluate('s.g=45000;commit()')
  assert 'coberto' in p.inner_text('#dealLabel')
  p.click('#confirmDeal')
  assert p.evaluate('s.g===37000&&goalKind()===-1&&market().stored.length===1')
  assert not errors,errors
  p.close()
 print('OK · poupança, saldo ao vivo e confirmação em celular e desktop')
