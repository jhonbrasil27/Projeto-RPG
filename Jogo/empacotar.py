"""Gera a versão portátil, sem servidor ou dependências de rede."""
import base64,json,subprocess,sys
from pathlib import Path
from mimetypes import guess_type
root=Path(__file__).resolve().parent
def file(name):
 return (root/name).read_text(encoding="utf-8")
def uri(name):
 mime=guess_type(name)[0] or "application/octet-stream"
 return "data:"+mime+";base64,"+base64.b64encode((root/name).read_bytes()).decode()
def build(dest):
 data=json.loads(subprocess.check_output(["node","-e","const Eclipse=require('./engine.js');"+file('assets.js')+"console.log(JSON.stringify(SOURCES))"],cwd=root))
 page=file('index.html')
 css=file('estilo.css')
 for name in ('fontes/dm.ttf','fontes/pixel.ttf'):
  css=css.replace('url('+name+')','url('+uri(name)+')')
 page=page.replace('<link rel="stylesheet" href="estilo.css">','<style>'+css+'</style>')
 for name in ['engine','audio','assets','render','game']:
  script=file(name+'.js') if name!='assets' else 'const SOURCES='+json.dumps({k:uri(v) for k,v in data.items()})+';'
  page=page.replace('<script src="'+name+'.js"></script>','<script>'+script+'</script>')
 for lic in ['dmsans','pixelifysans']:
  page+='\n<!-- '+file('fontes/'+lic+'-OFL.txt').replace('--','—')+' -->'
 dest.parent.mkdir(exist_ok=True,parents=True)
 dest.write_text(page,encoding='utf-8')
 print(dest,dest.stat().st_size,'bytes')
if __name__=='__main__':build(Path(sys.argv[1]) if len(sys.argv)>1 else root/'Eclipse.html')
