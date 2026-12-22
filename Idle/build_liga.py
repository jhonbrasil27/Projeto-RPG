"""Gera o módulo do servidor a partir de Idle.html, com imagens WebP para transporte."""
from pathlib import Path
import json, sys, gzip
root=Path(sys.argv[1])
(root/'dist/server').mkdir(parents=True,exist_ok=True)
(root/'drizzle').mkdir(exist_ok=True)
game=Path('Idle.html').read_text()
import re,hashlib
media={}
def asset(m):
 mime,body=m.groups()
 key='/midia/'+hashlib.sha256(body.encode()).hexdigest()[:24]
 media[key]=[mime,body]
 return key
game=re.sub(r'data:(image/webp|font/ttf);base64,([A-Za-z0-9+/=]+)',asset,game)
print('HTML publicado',len(game.encode()),'arquivos separados',len(media))
worker='const MEDIA='+json.dumps(media)+';const GAME='+json.dumps(game,ensure_ascii=False)+';\n'+'\n'.join(Path(file).read_text() for file in ['cofre.js','torneio.js','contas.js','trocas.js','hordas.js','salas.js','perfil.js','worker.mjs'])
(root/'dist/server/index.js').write_text(worker)
(root/'drizzle/0000_liga.sql').write_bytes(Path('liga.sql').read_bytes())
(root/'drizzle/0001_cofre.sql').write_bytes(Path('cofre.sql').read_bytes())
(root/'drizzle/0002_grupos.sql').write_bytes(Path('grupos.sql').read_bytes())
(root/'drizzle/0003_perfis.sql').write_bytes(Path('perfis.sql').read_bytes())
(root/'drizzle/0004_trocas.sql').write_bytes(Path('trocas.sql').read_bytes())
print('Tamanho em bytes',len(worker.encode()),'gzip',len(gzip.compress(worker.encode(),3)))
