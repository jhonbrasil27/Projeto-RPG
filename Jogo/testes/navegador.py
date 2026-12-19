"""Playwright, Chromium. Serve a cópia local em memória, sem contato externo."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
shots = os.environ.get('CAPTURAS')
failures = []
def shot(tag):
    if shots:
        dest=Path(shots)
        dest.mkdir(exist_ok=True, parents=True)
        p.screenshot(path=dest/(tag+'.png'),animations='disabled')
def check(page):
    page.set_default_timeout(6500)
    page.on('pageerror', lambda e: failures.append(str(e)))
    page.route('**/*',lambda route: route.fulfill(path=root/'Eclipse.html',content_type='text/html; charset=utf-8') if route.request.url=='http://localhost:3000/' else route.abort())
def click(key):
    p.locator('[data-do="'+key+'"]').first.click()
def start():
    p.goto('http://localhost:3000/')
    p.wait_for_selector('[data-do=new]')
    p.evaluate('document.fonts.ready')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
    p=browser.new_page(viewport={'width':1280,'height':720})
    check(p)
    start()
    p.wait_for_timeout(550)
    shot('Inicio')
    click('how');click('auto');click('auto');click('back')
    click('audio');click('audio')
    click('new');click('mode1');click('hero2');click('begin');click('play')
    p.keyboard.down('a');p.wait_for_timeout(220);p.keyboard.up('a')
    p.keyboard.press('Shift');p.wait_for_timeout(190);p.keyboard.press('Escape')
    save=p.evaluate("JSON.parse(localStorage.getItem('eclipse-v1-save'))")
    assert save['s']['p']['x']<320 and save['s']['stats']['dashes']==1
    start();click('resume');click('play');p.wait_for_timeout(180);p.keyboard.press('Escape')
    assert p.evaluate("JSON.parse(localStorage.getItem('eclipse-v1-save')).s.tick")>save['s']['tick']
    click('how');click('back');click('exit');click('new');click('begin');click('new');click('home')
    p.evaluate("localStorage.setItem('eclipse-v1-save',JSON.stringify({s:{hero:7,phase:'play'}}))")
    start()
    assert not p.locator('[data-do=resume]').count()
    p.close()
    print('OK • Teclado, áudio, pausa, menu, ajuda, persistência, salvamento inválido')
    p=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
    check(p);start()
    for k in ['new','hero1','begin','play']:p.locator('[data-do="'+k+'"]').tap()
    p.locator('#skill').tap()
    box=p.locator('#stick').bounding_box()
    session=p.context.new_cdp_session(p)
    pt=dict(x=box['x']+box['width']*.87,y=box['y']+box['height']*.5)
    session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[pt]))
    p.wait_for_timeout(420)
    session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    shot('Toque')
    p.locator('[data-do=pause]').tap()
    assert p.evaluate("JSON.parse(localStorage.getItem('eclipse-v1-save')).s.p.x")>320
    p.close()
    print('OK • Toque, seleção, especial, movimento e pausa em modo móvel')
    # Avança o relógio visual e opera exclusivamente botões e teclado.
    # O observador captura a referência ao estado sem editar vida, posição ou itens.
    for hero in [1,0,2]:
        p=browser.new_page(viewport={'width':1120,'height':630})
        check(p)
        p.add_init_script('''let ms=0, queue=[]; Date.now=()=>73075;
          window.requestAnimationFrame=cb=>queue.push(cb);
          window.frame=()=>{ms+=1000/30+.001;const prev=queue;queue=[];prev.forEach(cb=>cb(ms))}''')
        start()
        p.evaluate("""()=>{
         const actual=Eclipse.step;
         Eclipse.step=(state,i)=>{window.s=state;actual(state,i)}
         window.clickUI=id=>document.querySelector('[data-do="'+id+'"]').click();
         window.press=(code,down=true)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
         window.tapKey=key=>{press(key);press(key,false)};
         window.actBot=()=>{
            const {p,enemies,hazards}=s;
            for(let k of ['KeyA','KeyD','KeyW','KeyS'])press(k,false);
            press('Space');
            if(!p.skillCd)tapKey('KeyQ');
            if(p.hp<.6*p.maxHp&&p.potions)tapKey('KeyE');
            let d=o=>Math.hypot(o.x-p.x,o.y-p.y);
            let target=enemies.slice().sort((a,b)=>d(a)-d(b))[0];
            let best=-Infinity,move;
            for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){
             const qx=Math.max(53,Math.min(587,p.x+x*25)),qy=Math.max(82,Math.min(304,p.y+y*25));
             let score=-Math.abs(Math.hypot(target.x-qx,target.y-qy)-p.range*.56-target.r);
             for(let h of hazards)if(Eclipse.inside(h,qx,qy,6))score-=150;
             if(score>best){best=score;move=[x,y]}
            }
            if(move[0])press(move[0]<0?'KeyA':'KeyD');
            if(move[1])press(move[1]<0?'KeyW':'KeyS');
            if(hazards.some(h=>h.delay<=5&&Eclipse.inside(h,p.x,p.y)))tapKey('ShiftLeft')
         };
        }""")
        p.evaluate("""n=>{clickUI('audio');clickUI('new');clickUI('hero'+n);clickUI('begin');clickUI('play');frame();frame()}""",hero)
        if hero==1:
            p.evaluate("()=>{for(let i=0;i<2500&&s.phase==='play';i++)frame()}")
            assert p.evaluate("s.phase")== 'lost'
            p.evaluate("()=>{clickUI('retry');frame();frame()}")
            assert p.evaluate("s.p.hp===s.p.maxHp")
            print('OK • Derrota e nova tentativa')
        for encounter in range(9):
            for milestone in ([72,10000] if encounter%3==2 else [10000]):
                phase=p.evaluate("""stop=>{
                   for(let k=0;k<stop&&s.phase==='play';k++){
                     if(k%4===0)actBot();
                     frame();
                   }
                   return s.phase
                }""",milestone)
                if hero==1 and milestone==72:shot('Chefe'+str(encounter//3))
            assert phase==('won' if encounter==8 else 'choice'),(hero,encounter,phase)
            if phase=='choice':
                if hero==1 and encounter==1:shot('Reliquias')
                p.evaluate("""()=>{
                  for(let id of ['rest','potion'])clickUI(id);
                  const i=s.choices.findIndex(v=>v.id==='power');
                  tapKey('Digit'+(i<0?1:i+1));
                  if(document.querySelector('[data-do=play]'))clickUI('play');
                  frame();frame()
                }""")
        assert p.evaluate("s.stats.bosses===3 && localStorage.getItem('eclipse-v1-save')===null && !!document.querySelector('[data-do=new]')")
        if hero==1:shot('Vitoria')
        print('OK • Vitória em nove encontros',p.evaluate('[Eclipse.heroes[s.hero].name,s.stats,s.tick]'))
        p.close()
    browser.close()
assert not failures,failures
