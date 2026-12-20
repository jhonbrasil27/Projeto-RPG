"""Dois clientes Chromium isolados, identidades simuladas e o handler D1 sobre SQLite."""
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('../../../output')
out.mkdir(exist_ok=True,parents=True)
node=subprocess.Popen(['node','servidor_pt.cjs'],stdout=subprocess.PIPE,text=True)
try:
 url=node.stdout.readline().strip()
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  errors=[]
  players=[]
  for alias,h in [('TesteA',0),('TesteB',4)]:
   p=b.new_context(viewport={'width':1366,'height':768},extra_http_headers={'x-test':alias}).new_page()
   p.on('pageerror',lambda e:errors.append(str(e)[:180]))
   p.set_default_timeout(10000)
   p.goto(url,timeout=60000)
   p.wait_for_function('models.every(i=>i.naturalWidth>0)&&!vaultBusy')
   p.evaluate("h=>{s=fresh();s.lv=99;s.hero=h;s.paused=true;s.g=5000;commit()}",h)
   p.click('#groupOpen')
   assert p.is_disabled('#createHall') and p.is_disabled('#practiceHall')
   p.click('#closeHall')
   p.evaluate("s.lv=100;commit()")
   p.click('#groupOpen')
   p.wait_for_function('!roomBusy')
   players.append(p)
  a,h=players
  a.click('#createHall')
  a.wait_for_function("room?.code")
  code=a.evaluate('room.code')
  h.fill('#joinCode',code)
  h.click('#joinHall')
  h.wait_for_function("room?.game.party.length===2")
  a.wait_for_function("room?.game.party.length===2")
  assert a.evaluate('room.me')!=h.evaluate('room.me')
  a.click('#beginWave')
  for p in players:p.wait_for_function("room.game.phase==='battle'")
  assert a.evaluate('room.code')==h.evaluate('room.code')
  h.wait_for_function('room.game.turn>=2')
  h.click('#burstWave')
  a.wait_for_function("room.game.party[1].action==='burst'||room.game.party[1].cd>0")
  a.click('#blockWave')
  a.wait_for_function("room.game.barrier>0")
  assert a.evaluate('room.game.party[1].heals>0')
  a.screenshot(path=out/'GrupoOnline.png')
  h.set_viewport_size({'width':390,'height':844})
  h.screenshot(path=out/'GrupoCelular.png')
  assert h.evaluate("$('hall').scrollWidth<=$('hall').clientWidth+1")
  h.click('#closeHall');h.click('#groupOpen')
  h.wait_for_function('room?.game.phase==="battle"')
  h.click('#leaveHall')
  a.wait_for_function("room.game.party[1].left")
  a.click('#leaveHall')
  assert not errors,errors[:2]
  print('OK · dois clientes, entrada 99/100, mesma sala, cura à distância, barreira, celular, reconexão e saída')
  b.close()
finally:
 node.terminate()
 node.wait()
