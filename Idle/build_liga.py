"""Gera o módulo do servidor a partir de Idle.html, com imagens WebP para transporte."""
from pathlib import Path
import json, sys, gzip
root=Path(sys.argv[1])
(root/'dist/server').mkdir(parents=True,exist_ok=True)
(root/'drizzle').mkdir(exist_ok=True)
game=Path('Idle.html').read_text()
worker='const GAME='+json.dumps(game,ensure_ascii=False)+';\n'+'\n'.join(Path(file).read_text() for file in ['cofre.js','torneio.js','contas.js','hordas.js','salas.js','perfil.js','worker.mjs'])
(root/'dist/server/index.js').write_text(worker)
(root/'drizzle/0000_liga.sql').write_bytes(Path('liga.sql').read_bytes())
(root/'drizzle/0001_cofre.sql').write_bytes(Path('cofre.sql').read_bytes())
(root/'drizzle/0002_grupos.sql').write_bytes(Path('grupos.sql').read_bytes())
(root/'drizzle/0003_perfis.sql').write_bytes(Path('perfis.sql').read_bytes())
print('Tamanho em bytes',len(worker.encode()),'gzip',len(gzip.compress(worker.encode(),3)))
