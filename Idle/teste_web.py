from servidor_teste import origin, url
from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path('../../../output')
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1440,'height':1160})
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:150]))
 p.set_default_timeout(45000)
 p.goto(url,timeout=60000)
 p.wait_for_timeout(1100);print(errors[:2],flush=True)
 def js(expr):return p.evaluate(expr)
 def nav(i):
  if not p.is_visible('#tabs'):p.click('#kitOpen')
  p.locator('#tabs button').nth(i).click()
 js('''()=>{s=fresh();s.seed=7;s.wins=8;s.a=8;s.w=11;s.lv=22;s.g=5600;s.book.fill(10);selectParty();training().xp=260;for(let i=0;i<3;i++){s.k[8]=i;for(let n=0;n<10;n++)loot()};s.k[8]=9;commit()}''')
 p.wait_for_timeout(1300);p.screenshot(path=out/'Imperio.png',full_page=True)
 p.click('#heroOpen');p.select_option('#classPick',label='Arqueira')
 assert js('s.gear.filter(Boolean).length===0')
 js('s.paused=true;training().xp=300;commit()')
 nav(5)
 for i in [0,0,0,1,2,2,2,3]:p.locator('.tree .cta').nth(i).click()
 p.locator('.tree button').nth(2).click();p.locator('.tree button').nth(8).click()
 p.select_option('#rune1','1')
 p.locator('.schools button').nth(1).click()
 p.locator('#panel').screenshot(path=out/'Talentos.png')
 nav(1);p.select_option('#sellMode','3')
 nav(2);p.select_option('#assist','2')
 p.click('#heroOpen');p.select_option('#classPick',label='Paladino')
 assert js('s.gear[4]&&s.gear[5]===0&&s.gear[6]===0')
 p.reload();p.click('#heroOpen');p.select_option('#classPick',label='Arqueira')
 p.click("#moreOpen");p.click("#layoutSwitch");p.click("#closePane")
 assert js('s.sale===2&&s.assist===2&&rune(1)===1&&training().path===1&&loadout().length===2')
 p.set_viewport_size({'width':390,'height':844})
 for i in range(6):
  nav(i);assert js('document.body.scrollWidth')==390,i
 for i in range(16):
  p.evaluate('i=>{s.a=i;s.boss=15;s.left=hp();commit()}',i);p.wait_for_timeout(50)
 assert not errors,errors[:3]
 print('OK')
