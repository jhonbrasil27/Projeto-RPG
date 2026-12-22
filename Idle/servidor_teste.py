"""HTTP temporário para o HTML autônomo, sem transferir o jogo pelo canal do Playwright."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil
class GameHandler(BaseHTTPRequestHandler):
 def log_message(self,*a): pass
 def do_GET(self):
  if self.path!='/idle/':
   self.send_error(404)
   return
  page=Path(__file__).with_name('Idle.html')
  self.send_response(200)
  self.send_header('Content-type','text/html; charset=utf-8')
  self.end_headers()
  self.wfile.write(page.read_bytes().replace(b"bootLogin()\n</script>",b"bootLogin()\nownsGame=true;enterGame({name:'Teste',hero:0,uid:'local'})\n</script>"))
server=ThreadingHTTPServer(('127.0.0.1',0),GameHandler)
Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
url=origin+'/idle/'
