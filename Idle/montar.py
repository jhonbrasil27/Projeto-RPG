import json,base64,pathlib
def uri(p):return 'data:image/png;base64,'+base64.b64encode(pathlib.Path(p).read_bytes()).decode()
db=json.load(open('../Monstros/indice.json'))
areas=[]
for i,idx in zip('49 56 2 33 5 18 19 98'.split(),[[0,3,2],[3,1,0],[1,4,0],[0,1,4],[1,3,0],[2,7,8],[0,2,1],[0,1,7]]):
 a=[r for r in db['registros'] if i in r[5] and r[6]!=None]
 areas.append([next(x[1] for x in db['locais'] if x[0]==i),[[a[j][1],uri('../Monstros/Movimento/%02d/%s.png'%(a[j][6]%20,a[j][0]))] for j in idx]])
h=json.load(open('../Animacoes/indice.json'))['arquivos']
def font(n):return 'data:font/ttf;base64,'+base64.b64encode(pathlib.Path('../Jogo/fontes/'+n+'.ttf').read_bytes()).decode()
s=pathlib.Path('modelo.html').read_text().replace('FONT1',font('dm')).replace('FONT2',font('pixel')).replace('ASSETS',json.dumps([areas,[uri('../Animacoes/'+h[i]) for i in [22,79,127]],[uri('ilha.png')]+[uri('../Jogo/arte/arena%d.png'%j) for j in range(3)]]))
pathlib.Path('Idle.html').write_text(s)
