"""Regressão do jogo local, sem acesso ao site ou a dados de jogadores."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import tempfile, shutil
from functools import partial
from playwright.sync_api import sync_playwright

with tempfile.TemporaryDirectory() as temp,sync_playwright() as pw:
 shutil.copy('Idle.html',Path(temp)/'index.html')
 http=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=temp))
 Thread(target=http.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 ctx=b.new_context()
 url='http://127.0.0.1:%s/'%http.server_port
 errors=[]
 def tab():
  p=ctx.new_page()
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(10000)
  p.goto(url);p.click('#enter')
  return p
 p=tab();p.fill('#avatarName','Solaria');p.click('#createAvatar')
 p.wait_for_selector('#huntOpen');js=p.evaluate
 print('inicio',js('[s.hero,s.lv,s.turn,!!decodeState(localStorage[keys])]'),errors)
 assert js('!!decodeState(localStorage[keys])')
 q=tab()
 q.wait_for_selector('#gateAlert:not(:empty)')
 assert 'outra aba' in q.inner_text('#gateAlert')
 q.close()
 for dlg in ['statsDialog','trade','gallery']:
  before=js('s.turn')
  js("()=>{$('"+dlg+"').showModal();s.t-=3600000;advance()}")
  p.wait_for_function('!catching')
  print(dlg,before,js('s.turn'),errors)
  assert js('s.turn')>=before+4000
  js("$('"+dlg+"').close()")
 js('()=>{s.g=998877;s.forgeAuto=false;s.paused=true;save()}')
 p.reload();p.click('#enter');p.wait_for_selector('#huntOpen')
 print('reloaded',js('s.g'))
 assert js('s.g>=998877')
 js("()=>{localStorage[keys+'-backup']=localStorage[keys]; localStorage[keys]='{}';window.onpagehide=null}")
 p.reload();p.click('#enter');p.wait_for_selector('#restoreGame')
 p.click('#restoreGame');p.wait_for_load_state();p.click('#enter');p.wait_for_selector('#huntOpen')
 print('restore',js('[s.g,s.lv,s.paused]'));assert js("s.g>=998877")
 js("()=>{localStorage[keys]='invalid';localStorage.removeItem(keys+'-backup');window.onpagehide=null}")
 p.reload();p.click('#enter');p.wait_for_selector('#restartGame')
 p.once('dialog',lambda d:d.accept());p.click('#restartGame');p.wait_for_load_state();p.click('#enter');p.wait_for_selector('#huntOpen')
 assert js('s.lv===1')
 js("()=>{s.t-=28800000;advance()}")
 p.wait_for_selector('#processing[open]')
 p.wait_for_function('!catching',timeout=35000)
 assert js('s.turn>=32000')
 print('8h',js('[s.turn,s.lv,s.wins,s.camp]'),errors)
 assert not errors,errors
 b.close();http.shutdown()
