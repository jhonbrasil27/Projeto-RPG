import json,base64,pathlib
import io,sys,hashlib
from pathlib import Path
from PIL import Image
cache=Path(sys.argv[1]) if len(sys.argv)>1 else None
if cache:cache.mkdir(exist_ok=True,parents=True)
def uri(p):
 raw=Path(p).read_bytes()
 small=p in ['campos.png','fronteira.png','retratos.png','ordens.png']
 reduced=small or p.startswith('especies')
 key='jornada-v1-'+hashlib.sha256(raw).hexdigest()
 path=cache/(key+'.webp') if cache else None
 if path and path.exists(): payload=path.read_bytes()
 else:
  im=Image.open(io.BytesIO(raw))
  if im.width>1150 and abs(im.height-im.width)<100 and im.mode=='RGBA': im.thumbnail((640,640),Image.Resampling.LANCZOS)
  if small: im.thumbnail((900,600),Image.Resampling.LANCZOS)
  if p.startswith('especies'):im.thumbnail((512,512),Image.Resampling.LANCZOS)
  data=io.BytesIO()
  im.save(data,'WEBP',quality=68 if im.width<900 else 62,method=5,lossless=False)
  payload=data.getvalue()
  if path:path.write_bytes(payload)
 return 'data:image/webp;base64,'+base64.b64encode(payload).decode('ascii')
areas=[[name] for name in [
 'Costa de Nácar','Bosque dos Fios','Enseada das Vozes','Desfiladeiro Rubro',
 'Forte da Alvorada','Claustro Cinzento','Pântano das Lanternas','Torre do Ocaso',
 'Vale da Raiz Antiga','Trono Partido','Estreito das Geadas','Fundição dos Titãs',
 'Cripta das Máscaras','Forja do Alvorecer','Bastião das Cinzas','Coroa do Sol'
]]
h=json.load(open('../Animacoes/indice.json'))['arquivos']
def font(n):return 'data:font/ttf;base64,'+base64.b64encode(pathlib.Path('../Jogo/fontes/'+n+'.ttf').read_bytes()).decode()
s=pathlib.Path('modelo.html').read_text().replace('FONT1',font('dm')).replace('FONT2',font('pixel')).replace('ASSETS',json.dumps([areas,[uri('../Animacoes/'+h[i]) for i in [22,79,127,20,50,105,42,148,75,168,61,144]],uri('campos.png'),[uri('../Chefes/'+n+'/espera.png') for n in ['Náuria','Varkor','Orryx']],uri('fronteira.png'),uri('arsenal.png'),uri('tecnicas.png'),uri('reliquias.png'),uri('retratos.png'),uri('ordens.png'),[uri('../Jogo/arte/arena%d.png'%i) for i in range(3)],[uri('../Chefes/'+n+'/especial.png') for n in ['Náuria','Varkor','Orryx']],[uri(n+'.png') for n in ['travessia','horizontes','confins','ruinas','coroas','legados','santuarios']],[uri(n+'.png') for n in ['legiao','andarilhos','trovadores','fauna']],[uri('especies%d.png'%i) for i in range(6)],uri('eclipse.png')]))
for name,path in [('motor','motor.js'),('interface','interface.js'),('musica','../Jogo/audio.js'),('tema','tema.css'),('grupo','grupo.js'),('fx','efeitos.js'),('salao','salao.js'),('torneio','torneio.js'),('liga','liga.js'),('cofre','cofre.js'),('permanentes','permanentes.js'),('reservas','reservas.js'),('mundo','mundo.js'),('hordas','hordas.js'),('vigilia','vigilia.js'),('entradaCSS','entrada.css'),('entradaHTML','entrada.html'),('trocasUI','trocas_ui.js'),('entrada','entrada.js'),('bestiario','bestiario.js')]:
 s=s.replace('/*'+name+'*/',pathlib.Path(path).read_text())
pathlib.Path('Idle.html').write_text(s)
