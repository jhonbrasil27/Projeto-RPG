import json,base64,pathlib
def uri(p):return 'data:image/png;base64,'+base64.b64encode(pathlib.Path(p).read_bytes()).decode()
db=json.load(open('../Monstros/indice.json'))
areas=[]
for i,idx in zip('49 56 2 33 5 18 19 98 103 112 134 143 208 164 186 191'.split(),[[0,3,2],[3,1,0],[1,4,0],[0,1,4],[1,3,0],[2,7,8],[0,2,1],[0,1,7],[2,3,4],[1,2,8],[0,1,6],[1,5,7],[0,6,10],[3,8,11],[7,11,13],[0,7,11]]):
 a=[r for r in db['registros'] if i in r[5] and r[6]!=None]
 areas.append([next(x[1] for x in db['locais'] if x[0]==i),[[a[j][1],uri('../Monstros/Movimento/%02d/%s.png'%(a[j][6]%20,a[j][0]))] for j in idx]])
h=json.load(open('../Animacoes/indice.json'))['arquivos']
def font(n):return 'data:font/ttf;base64,'+base64.b64encode(pathlib.Path('../Jogo/fontes/'+n+'.ttf').read_bytes()).decode()
s=pathlib.Path('modelo.html').read_text().replace('FONT1',font('dm')).replace('FONT2',font('pixel')).replace('ASSETS',json.dumps([areas,[uri('../Animacoes/'+h[i]) for i in [22,79,127,20,50,105,42,148,75,168,61,144]],uri('campos.png'),[uri('../Chefes/'+n+'/espera.png') for n in ['Náuria','Varkor','Orryx']],uri('fronteira.png'),uri('arsenal.png'),uri('tecnicas.png'),uri('reliquias.png'),uri('retratos.png'),uri('ordens.png'),[uri('../Jogo/arte/arena%d.png'%i) for i in range(3)],[uri('../Chefes/'+n+'/especial.png') for n in ['Náuria','Varkor','Orryx']],[uri(n+'.png') for n in ['travessia','horizontes','confins','ruinas','coroas']],[uri(n+'.png') for n in ['legiao','andarilhos','trovadores','fauna']]]))
for name,path in [('motor','motor.js'),('interface','interface.js'),('musica','../Jogo/audio.js'),('tema','tema.css'),('grupo','grupo.js'),('fx','efeitos.js'),('salao','salao.js'),('torneio','torneio.js'),('liga','liga.js'),('cofre','cofre.js'),('permanentes','permanentes.js'),('reservas','reservas.js'),('mundo','mundo.js'),('hordas','hordas.js'),('vigilia','vigilia.js')]:
 s=s.replace('/*'+name+'*/',pathlib.Path(path).read_text())
pathlib.Path('Idle.html').write_text(s)
