"""Duas identidades descartáveis no servidor de teste em memória, sem contas externas."""
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

seed="""
 if(req.url==='/perfil' && r.status===201){
  const who=headers.get('x-ficticio')
  const item={id:'teste-'+who,slot:0,q:3,plus:2}
  if(who==='Luna')item.relic=1
  app.sql.prepare("UPDATE vaults SET data=json_insert(data,'$.items[#]',json(?)) WHERE player=?").run(JSON.stringify(item),who)
 }
"""
server=Path('servidor_inicio.cjs').read_text().replace(' res.writeHead',seed+' res.writeHead')
proc=subprocess.Popen(['node','-e',server],stdout=subprocess.PIPE,text=True)
try:
 url=proc.stdout.readline().strip()
 errors=[]
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  def create(name,width):
   p=b.new_page(viewport={'width':width,'height':844},extra_http_headers={'x-ficticio':name})
   p.set_default_timeout(20000)
   p.on('pageerror',lambda e:errors.append(str(e)[:180]))
   p.goto(url,timeout=60000)
   p.click('#enter');p.fill('#avatarName',name);p.click('#createAvatar')
   p.wait_for_function("vaultState?.v?.account&& !vaultBusy")
   p.click('#moreOpen');p.locator('#fullMenu').get_by_text('Trocas',exact=True).click()
   return p
  a=create('Luna',390)
  a.get_by_text('Gerar código',exact=True).click()
  code=a.locator('#barter input[readonly]').input_value()
  assert len(code)==16
  c=create('Orion',1366)
  c.fill('#barter input',code)
  c.get_by_text('Consultar proposta',exact=True).click()
  c.wait_for_selector('#barter .tradeBody h3')
  c.get_by_text('Confirmar troca',exact=True).wait_for()
  assert 'Lâmina da Caldeira' in c.inner_text('#barter')
  c.get_by_text('Confirmar troca',exact=True).click()
  c.wait_for_function("vaultState.v.items.some(t=>t.id==='teste-Luna'&&t.relic===1)")
  for page in [a,c]:
   page.click('#barter button')
   page.wait_for_function("!vaultBusy")
   page.click('#moreOpen');page.locator('#fullMenu').get_by_text('Guildas',exact=True).click()
   page.fill('#teamTag','SOL')
   page.once('dialog',lambda d:d.accept())
   page.get_by_text('Participar',exact=True).click()
   page.wait_for_selector('.beacons')
   assert page.locator('.beacon').count()==3
  assert a.evaluate("vaultState.v.items.some(t=>t.id==='teste-Orion')")
  assert not errors,errors
  print('OK · troca de relíquia e ingresso na guilda em duas contas')
  b.close()
finally:
 proc.terminate();proc.wait()
