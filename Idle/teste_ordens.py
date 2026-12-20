from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path('../../../output')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1440,'height':1000})
 errors=[]
 p.on('pageerror',lambda e:(print('ERROR',str(e)[:135],flush=True),errors.append(str(e)[:120])))
 p.set_default_timeout(65000)
 p.route('**/idle/',lambda r:r.fulfill(path='Idle.html',content_type='text/html'))
 p.goto('http://localhost:3000/idle/')
 js=p.evaluate
 p.wait_for_function('atlasOrders.naturalWidth>0&&heroes.every(i=>i.naturalWidth>0)&&!!vaultState?.v')
 js('s.paused=true;commit()')
 assert js('classes.length===9')
 for i in range(9):
  p.select_option('#classPick',index=i)
  assert js('s.hero')==i
  js("tab=5;s.flash='Teste';commit();showArt(s.hero)")
  p.wait_for_timeout(75)
  assert js('artHero===s.hero&&disciplines[s.hero].length===4')
  if i==4:p.locator('#gallery').screenshot(path=out/'NoveClasses.png')
  p.keyboard.press('Escape')
  js("tab=0;s.flash=null;commit()")
 p.select_option('#huntPlan','focus')
 p.select_option('#huntSlot','3')
 assert js('s.targetSlot===3')
 p.select_option('#huntPlan','prep')
 assert js("s.goal==='prep'")
 p.click('#vaultOpen')
 p.locator('#vaultNav button').nth(3).click()
 p.click('.vipBox .cta')
 p.click('.askVault .cta')
 assert js('paidVIP()&&vaultState.v.pass.price===990')
 p.locator('#eternal').screenshot(path=out/'PlanoVIP.png')
 p.locator('#vaultNav button').nth(2).click()
 p.select_option('#goods','shards')
 p.fill('#goodsQty','4');p.fill('#goodsPrice','1,99')
 p.click('#goodsSave');p.click('.askVault .cta')
 assert js('vaultState.v.shards===4&&vaultState.v.holds.shards.price===199')
 js('awardCard(0);showVault()')
 p.select_option('#goods','card0')
 p.fill('#goodsPrice','4,99');p.click('#goodsSave');p.click('.askVault .cta')
 assert js('s.holds.card0.price===499&&archive().cards[0]===0')
 p.locator('#eternal').screenshot(path=out/'Reservas.png')
 js("confirmGood('card0',true);completeVault()")
 assert js('archive().cards[0]===1')
 for width in (360,390,768,1440):
  p.set_viewport_size({'width':width,'height':850})
  for i in range(5):
   p.locator('#vaultNav button').nth(i).click()
   assert js("$('eternal').scrollWidth<=$('eternal').clientWidth+1"),(width,i)
  p.keyboard.press('Escape')
  assert js('document.body.scrollWidth<=innerWidth'),width
  p.click('#vaultOpen')
 p.keyboard.press('Escape')
 p.click('#leagueOpen')
 for h in range(9):
  js('i=>{trainingRun=null;leaguePanel();syncLeague("start",i)}',h)
  assert js('trainingRun.hero')==h
  p.wait_for_timeout(60)
 assert not errors,errors[:3]
 print('OK · classes, artes, planos, VIP, reservas e 4 larguras')
 b.close()
