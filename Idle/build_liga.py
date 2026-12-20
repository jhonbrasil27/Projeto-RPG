"""Gera o módulo do servidor a partir de Idle.html, com imagens WebP para transporte."""
from pathlib import Path
import io, base64, re, json, sys, gzip, hashlib
from PIL import Image
root=Path(sys.argv[1])
(root/'dist/server').mkdir(parents=True,exist_ok=True)
(root/'drizzle').mkdir(exist_ok=True)
cache=Path(sys.argv[2]) if len(sys.argv)>2 else None
if cache: cache.mkdir(exist_ok=True,parents=True)
def compact(m):
 raw=base64.b64decode(m[1])
 key='vigilia-'+hashlib.sha256(raw).hexdigest()
 path=cache/(key+'.webp') if cache else None
 if path and path.exists(): payload=path.read_bytes()
 else:
  im=Image.open(io.BytesIO(raw))
  if im.width>1150 and abs(im.height-im.width)<100 and im.mode=='RGBA': im.thumbnail((640,640),Image.Resampling.LANCZOS)
  data=io.BytesIO()
  im.save(data,'WEBP',quality=78,method=4,lossless=im.width<620)
  payload=data.getvalue()
  if path:path.write_bytes(payload)
 return 'data:image/webp;base64,'+base64.b64encode(payload).decode('ascii')
game=re.sub('data:image/png;base64,([A-Za-z0-9+/=]+)',compact,Path('Idle.html').read_text())
worker='const GAME='+json.dumps(game,ensure_ascii=False)+';\n'+'\n'.join(Path(file).read_text() for file in ['cofre.js','torneio.js','contas.js','hordas.js','salas.js','worker.mjs'])
(root/'dist/server/index.js').write_text(worker)
(root/'drizzle/0000_liga.sql').write_bytes(Path('liga.sql').read_bytes())
(root/'drizzle/0001_cofre.sql').write_bytes(Path('cofre.sql').read_bytes())
(root/'drizzle/0002_grupos.sql').write_bytes(Path('grupos.sql').read_bytes())
print('Tamanho em bytes',len(worker.encode()),'gzip',len(gzip.compress(worker.encode(),3)))
