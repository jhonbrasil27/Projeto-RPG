from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path('../../../output')
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1440,'height':1020})
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:150]))
 p.set_default_timeout(45000)
 p.route('**/idle/',lambda r:r.fulfill(path='Idle.html',content_type='text/html'))
 p.goto('http://localhost:3000/idle/')
 p.evaluate('''()=>{s=fresh();s.hero=0;s.lv=16;s.w=9;s.a=5;s.wins=5;s.paused=true;s.g=740;s.life=maxLife();s.k[5]=5;commit()}''')
 p.click('#statOpen')
 p.select_option('#amount','5')
 for i in [0,1,1,2,3,3,4]:p.click('#plus'+str(i))
 p.locator('#statsDialog').screenshot(path=out/'Status.png')
 p.click('#setStats')
 assert p.evaluate('spent(attributes())===35')
 p.click('#pause')
 p.wait_for_timeout(1800)
 p.screenshot(path=out/'CampoAmpliado.png')
 p.click('#groupOpen')
 p.locator('#raidPick button').nth(1).click()
 p.click('#begin')
 p.wait_for_function('raid.round===3')
 p.locator('#raids').screenshot(path=out/'Grupo.png')
 p.locator('[data-lane="2"]').click()
 assert p.evaluate('raid.lane===2')
 box=p.locator('#raidCanvas').bounding_box()
 for x,lane in [(444,0),(466,1),(816,1),(835,2)]:
  p.mouse.click(box['x']+x/1280*box['width'],box['y']+box['height']*.75)
  assert p.evaluate('raid.lane')==lane
 p.click('#leave')
 for width in [1440,1024,768,390,360]:
  p.set_viewport_size({'width':width,'height':900})
  r=p.evaluate('''()=>{s.paused=true;const coords=[]
   for(let i=0;i<24;i++){
    s.boss=i%4?0:12;s.rest=i%4===1?12:0;field().ambush=i%4===2;s.meter=(i*31)%100;s.flash=i%2?'Teste':null;s.events=i%2?[{tag:'Reflexo'}]:[];training().slots=i%2?[1,3]:[];render()
    coords.push(['fight','boost','tabs'].map(n=>Math.round($(n).getBoundingClientRect().top)))
   }
   s.boss=0;s.rest=0;commit()
   return [document.body.scrollWidth,new Set(coords.map(v=>v.join())).size,coords[0],coords[1]]
  }''')
  print(width,r,flush=True)
  assert r[0]<=width and r[1]==1
  if width==390:
   p.click('#groupOpen');p.locator('#raids').screenshot(path='../../party-m.png');p.click('#leave')
   p.click('#statOpen');p.locator('#statsDialog').screenshot(path='../../status-m.png');p.keyboard.press('Escape')
 assert not errors,errors[:4]
 print('OK')
