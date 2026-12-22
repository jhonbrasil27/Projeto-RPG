"""Gera um atlas portátil com a mesma arte e as colisões da versão compilada."""
import json,re,subprocess,sys
from pathlib import Path
bundle=Path('Idle.html').read_text().split('gateArt]=',1)[1]
assets,_=json.JSONDecoder().raw_decode(bundle)
names=[row[0] for row in assets[0]]
names+=re.findall("'([^']+)'",Path('motor.js').read_text().split('const newLands=')[1].split(']')[0])
assert len(names)==24,names
order=json.loads(Path('mundo.js').read_text().split('const scenes=')[1].splitlines()[0])
pics=assets[12]
grid=subprocess.check_output(['node','-e',"""new Function('areas',require('fs').readFileSync('motor.js','utf8')+';console.log(JSON.stringify(Array.from({length:24},(_,i)=>terrainGrid(i).free.join(""))))')([])"""],text=True)
s="""<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Eclipse • Atlas de caça</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;background:#0b1017;color:#f9f4df;max-width:1480px;padding:3vw;font:15px system-ui}small{letter-spacing:3px;color:#e3b270}h1{font:44px Georgia;margin:.24em 0}header,footer,nav{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px}p{color:#a8bac7}main{display:grid;grid-template-columns:repeat(4,1fr);gap:15px;margin:18px 0}
button{font:inherit;background:#182331;border:1px solid #364655;border-radius:7px;color:inherit;padding:9px 14px;cursor:pointer}button:hover,button[aria-pressed=true]{border-color:#eaba7d;color:#ffd995}main button{text-align:left;overflow:hidden;padding:0;position:relative}span{display:block;padding:12px;font-weight:600}b{color:#e4bd78;font:15px monospace;padding-right:10px}canvas{display:block;width:100%}dialog{width:min(1100px,98vw);padding:12px;border:1px solid #405365;border-radius:9px;background:#101824;color:inherit}dialog::backdrop{background:#010609dd}dialog canvas{max-height:68vh;object-fit:contain;margin:10px auto}strong{font:22px Georgia}footer{color:#b9ced7} @media(max-width:900px){main{grid-template-columns:repeat(2,1fr);gap:8px}span{font-size:13px;padding:8px}}@media(max-width:480px){main{grid-template-columns:1fr}}
</style>
<header><div><small>ECLIPSE &nbsp; / &nbsp; VIGÍLIA DAS CINZAS</small><h1>Atlas de caça</h1></div><nav><button aria-pressed=true>Todos · 24</button><button>Campanha · 16</button><button>Expansão · 8</button></nav></header>
<p>Abra uma região para ampliar o terreno e conferir por onde a patrulha pode passar.</p>
<main></main><dialog><header><strong></strong><button onclick="modal.close()">Fechar ×</button></header><canvas></canvas><footer><button onclick="move(-1)">←</button><label><input type=checkbox> Realçar caminhos acessíveis</label><button onclick="move(1)">→</button></footer></dialog>
<script>
const names=NAMES,scenes=SCENES,grid=GRID,images=PICS.map(src=>{let i=new Image();i.src=src;return i})
const modal=document.querySelector('dialog'),list=document.querySelector('main'),highlight=document.querySelector('input')
let selected=0,visible=[]
function draw(c,i,big=false){
 const n=scenes[i],k=(n-1)%4,im=images[Math.ceil(n/4)],w=im.width/(n?2:1),h=im.height/(n?2:1)
 c.width=big?1350:540;c.height=big?900:360
 let d=c.getContext('2d')
 d.drawImage(im,(n?k%2*w:0)+4,(n?(k>>1)*h:0)+4,w-8,h-8,0,0,c.width,c.height)
 if(big&&highlight.checked){
 d.fillStyle='#001327b0';d.beginPath();d.rect(0,0,c.width,c.height)
 for(let j=0;j<grid[i].length;j++)if(grid[i][j]==='1')d.rect((750+(j%90)*40)*1350/5100,(570+Math.floor(j/90)*2300/58)*900/3440,40*1350/5100,2300/58*900/3440)
 d.fill('evenodd')
 }
}
function show(i){selected=i;modal.querySelector('strong').textContent=(i+1)+' · '+names[i];draw(modal.querySelector('canvas'),i,true);if(!modal.open)modal.showModal()}
function move(v){show(visible[(visible.indexOf(selected)+v+visible.length)%visible.length])}
highlight.onchange=()=>show(selected)
onkeydown=e=>{if(modal.open&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowLeft'?-1:1)}
function fill(k){
 visible=[];list.replaceChildren()
 names.forEach((name,i)=>{if(k===1&&i>=16||k===2&&i<16)return;visible.push(i)
 let btn=document.createElement('button');btn.innerHTML='<canvas></canvas><span><b>'+String(i+1).padStart(2,'0')+'</b>'+name+'</span>';btn.onclick=()=>show(i);list.append(btn);draw(btn.firstChild,i)})
 document.querySelectorAll('nav button').forEach((b,j)=>{b.setAttribute('aria-pressed',j===k);b.onclick=()=>fill(j)})
}
Promise.all(images.map(i=>i.decode())).then(()=>fill(0))
</script></html>"""
Path(sys.argv[1] if len(sys.argv)>1 else 'Atlas-Eclipse.html').write_text(s.replace('NAMES',json.dumps(names)).replace('SCENES',json.dumps(order)).replace('GRID',grid).replace('PICS',json.dumps(pics)))
