from PIL import Image,ImageDraw,ImageFont
from math import sin,cos,pi
from pathlib import Path
import json,random
D='#100d22';G='#faba52';B='#8d4530';W='#fffad3';C='#67fff3';P='#ec93ff';R='#ff531c'
def sprite(k,t,attack,projectiles=True):
 im=Image.new('RGBA',(192,192));d=ImageDraw.Draw(im)
 a=2*pi*t/24;u=sin(a);b=cos(a);y=86+round(u*4)
 power=min(1,t/9,(23-t)/6) if attack else 0
 fire=attack and 10<=t<20
 def p(c,*xy):d.polygon([(96+v*x,y+z) for x,z in zip(xy[::2],xy[1::2])],fill=c)
 def l(c,w,*xy):d.line([(96+v*x,y+z) for x,z in zip(xy[::2],xy[1::2])],fill=c,width=w)
 def e(c,x,z,r,h=None):
  if h==None:h=r
  x=96+v*x;z+=y;d.ellipse((x-r,z-h,x+r,z+h),fill=c)
 def jewel(x,z,r,c):
  p(D,x-r-1,z,x,z-2*r-1,x+r+1,z,x,z+2*r+1);p(c,x-r,z,x,z-2*r,x+r,z,x,z+2*r);p(W,x-r,z,x,z-2*r,x,z);p('#723895',x,z,x+r,z,x,z+2*r)
 def star(x,z,r,c):
  l(c,1,x-r,z,x+r,z);l(c,1,x,z-r,x,z+r);e(W,x,z,1)
 v=1
 for j in range(26):
  x=81*sin(j*77);z=68-(j*61+t*6)%144
  if j%4: e([R,C,P][k],x,z,j%2)
  else:star(x,z,2,[R,C,P][k])
 if k==0:
  H='#6b1b36';M='#b5272b';F='#ffb52d';A='#362039'
  for v in [-1,1]:
   w=round(8*b-4*power)
   p(D,8,12,27,-27,65,-50+w,93,-68+w,83,-35+w,92,22+w,66,8+w,53,32,38,16,27,38)
   for j,(x,z,X,Z) in enumerate([(88,-55+w,88,15+w),(88,15+w,64,3+w),(64,3+w,52,26),(52,26,36,11)]):
    p(H,60,-39+w,x,z,X,Z);p(M,59,-34+w,x-3,z+1,X,Z-5)
    l(R,1,x,z-3,X,Z-4);l(A,3,60,-41+w,X,Z)
   l(A,8,12,10,33,-24,63,-46+w,88,-61+w);l(M,3,17,-6,33,-27,63,-49+w,88,-64+w)
   p(G,55,-43+w,65,-55+w,62,-42+w,51,-34+w);l(W,1,54,-41+w,64,-54+w)
   p(D,7,30,35,3,52,10,64,40,56,57,23,54)
   for j in range(3):
    x=32+j*6;z=11+j*10
    p(A,x-13,z+3,x+14,z-13,x+8,z+4,x+16,z+14,x-6,z+7);l(M,2,x-12,z+3,x+12,z-11);l(R,1,x-8,z+6,x+10,z+12)
   for j in range(3):
    x=34+j*10;z=50+abs(j-1)*3
    e(H,x,z-4,7);p(B,x-6,z,x,z-6,x+4,z,x+1,z+11,x-3,z+5);l(G,2,x-4,z,x,z-4,x+1,z+8)
  e(D,0,19,28,39)
  for j in range(6):
   z=j*7+2;r=24-j
   for v in [-1,1]:
    p(A,0,z, r,z-9,r-4,z+3,0,z+12);l(H,3,0,z+7,r-3,z-1);l(R,2,0,z+10,r-5,z+1);l(W,1,0,z+10,8,z+6)
  for j in range(5):
   for v in [-1,1]:l(R,2,0,12+j*7,15,4+j*7);l(G,1,0,12+j*7,7,8+j*7)
  y+=round(-9*power+ (10 if fire else 0))
  for v in [-1,1]:
   for j in range(3):
    z=-42+j*9;p(D,8,z,34,z-12,20,z+5,12,z+11);l(M,2,12,z+1,31,z-10)
   for j in range(25):
    h=j/24;x=17+20*sin(h*2.65);z=-32-h*36+8*sin(h*6)
    r=8-7*h;e(B,x,z,r+1);e(G if j%4 else '#c67527',x,z,r);e(W,x-1,z-r/2,r*.37)
  e(D,0,-24,20,21)
  for v in [-1,1]:
   p(H,0,-52,12,-40,23,-35,16,-12,0,-4)
   p(M,0,-48,8,-36,21,-34,12,-29,0,-31)
   p(D,3,-23,20,-31,13,-19);l(F,3,6,-23,16,-27);e(W,10,-24,1)
   l(R,1,1,-45,5,-34,18,-32)
   p(A,0,-25,12,-15,14,-6,0,-9);e(D,6,-13,2)
  gap=round(3+power*12);e(D,0,-6,13,gap)
  for x in range(-10,11,4):p(W,x-1,-6-gap/2,x+1,-6-gap/2,x,-2-gap/2)
  if power:e(F,0,-3,8*power);e(W,0,-3,5*power)
  if fire and projectiles:
   for c,f in [(R,1),(F,.72),(W,.38)]:
    for j in range(37,0,-1):
     x=j*.3*sin(j*.27+a*4);z=j*2-4;r=(4+j*.36)*(1+.2*sin(j+t*5))
     e(c,x,z,r*f)
 if k==1:
  N='#182750';M='#3455a0'
  for v in [-1,1]:
   for j in range(4):
    pts=[]
    for i in range(49):
     h=i/48;ang=h*5.1+a+v+j
     x=(31+j*14)*h+sin(ang)*16*h
     z=6+h*(61-34*j)+sin(ang+j)*16*h+power*16*h
     pts.append((x,z))
    for layer,c in enumerate([D,N,M,'#517be3']):
     for i,(x,z) in enumerate(pts):
      r=13-i*.21
      e(c,x,z-[0,0,.42,.66][layer]*r,[r+1,r,.48*r,.12*r][layer])
    for i in range(0,49,5):
     x,z=pts[i];r=13-i*.21;e('#068eac',x,z+r*.5,r*.29);e(C,x,z+r*.55,r*.16)
  for v in [-1,1]:
   p('#516398',0,-36,22,-31,28,-13,20,14,0,39)
   p('#b9c8eb',0,-36,20,-30,24,-10,16,15,0,35)
   p('#f8f1fe',0,-32,13,-25,16,-3,9,14,0,32)
   p(D,4,4,22,-7,16,5,8,7);l(C,2,13,-1,13,5);e(W,13,2,1)
   l(B,1,17,5,19,10,12,13,15,16,7,23)
   for x,z in [(30,-46),(18,-64),(0,-74)]:
    p(B,x-9,-27,x,z,x+9,-24,x,-18);p(G,x-7,-27,x,z+2,x+4,-26,x,-21);l(W,1,x-5,-28,x,z+4);jewel(x,-27,4,C)
   l(G,2,0,-21,20,-28,33,-20)
   for i in range(13):e(G,31+sin(a)*i*.3,-18+i*3,1)
   jewel(31+u*4,24,3,C)
  p(D,-11,-12,0,-18,11,-12,0,-7);e(C,0,-12,2+power*6,4);e(W,0,-12,1,4)
  if fire and projectiles:
   for v in [-1,1]:
    for j in range(6):
     x=12+j*13;h=round(max(0,1-abs(t-12-j)*.3)*60)
     p('#158bb7',x-8,71,x,68-h,x+9,71);p(C,x-6,70,x,68-h,x+2,64);l(W,1,x-5,67,x,69-h)
 if k==2:
  def ring(rot,tilt,front):
   pts=[]
   for i in range(101):
    theta=i*pi/100+(0 if front else pi);x=68*cos(theta);z=tilt*sin(theta)
    pts.extend([x*cos(rot)-z*sin(rot),z*cos(rot)+x*sin(rot)])
   for c,width in [(D,7),(B,5),(G,3),(W,1)]:l(c,width,*pts)
   for j in range(0,200,20):e(B,*pts[j:j+2],2);e(G,*pts[j:j+2],1)
  for v in [-1,1]:
   for j in range(3):
    x=18+j*18
    for i in range(15):e(G,x+u*i*.35,16+i*3-j*4,1,2);e(B,x+u*i*.35,16+i*3-j*4,0,1)
    jewel(x+5*u,64-4*j,4,P)
  v=1
  for j in [-1,1]:ring(j*.55+a,20+8*u,False)
  for r,c in [(49,D),(46,B),(44,G),(42,D),(37,'#49207d'),(32,'#8324ce'),(28,'#cc5afa')]:e(c,0,0,r)
  for i in range(64):
   h=i*pi/32+a;r=28+7*sin(h*17+t);l(P if i%2 else W,1,12*cos(h),12*sin(h),r*cos(h),r*sin(h))
  x=round(6*u*(1-power));e(W,x,0,13,28);p(D,x,-29,x+8,0,x,29,x-8,0)
  for j in [-1,1]:ring(j*.55+a,20+8*u,True)
  for j in range(8):
   h=j*pi/4-a;x=75*cos(h);z=69*sin(h);jewel(x,z,5,P);star(x-2,z-4,3,W)
  if power:e(P,0,0,15*power);e(W,0,0,10*power)
  if fire and projectiles:
   for j in range(6):
    h=j*pi/3+a
    for c,w in [('#9a38e3',8),(P,5),(W,2)]:l(c,w,0,0,78*cos(h),78*sin(h))
 return im
names=['Varkor','Náuria','Orryx']
titles=['Sopro da Caldeira','Maré de Espinhos','Eclipse Radial']
def build():
 frames=[];index={}
 for k,name in enumerate(names):
  path=Path(name);path.mkdir(exist_ok=True)
  index[name]=dict(ataque=titles[k],quadros=24,fps=12,largura=192,altura=192,colunas=6,impacto=[10,19],arquivos={})
  for act in ['espera','especial']:
   sheet=Image.new('RGBA',(1152,768))
   for t in range(24):
    pic=sprite(k,t,act=='especial');bb=pic.getbbox()
    if min(bb)<1 or max(bb)>=192:print('corte',k,act,t,bb)
    sheet.paste(pic,(192*(t%6),192*(t//6)))
   sheet.save(path/(act+'.png'));index[name]['arquivos'][act]=str(path/(act+'.png'))
 Path('indice.json').write_text(json.dumps(index,indent=2,ensure_ascii=False))
 for t in range(48):
  bg=Image.new('RGB',(1152,456),'#100f1d');d=ImageDraw.Draw(bg)
  for k,name in enumerate(names):
   x=384*k;c=['#ff8848','#59eddf','#df99ff'][k]
   for j in range(155,0,-1):
    base=[(78,24,34),(12,54,73),(53,23,86)][k];color=tuple(int(10+v*(1-j/160)) for v in base)
    d.ellipse((x+192-j,188-j,x+192+j,188+j),fill=color)
   d.ellipse((x+92,304,x+292,327),fill='#09091a')
   pic=sprite(k,t%24,t>=24).resize((384,384),0);bg.paste(pic,(x,0),pic)
   for z,s,size in [(386,name.upper(),24),(416,titles[k],17)]:d.text((x+192,z),s,font=ImageFont.truetype('DejaVuSans.ttf',size),fill=c if size==24 else '#eee6fa',anchor='mm')
  frames.append(bg)
 frames[0].save('Chefes.gif',save_all=True,append_images=frames[1:],loop=0,duration=[80,80,90]*16,disposal=2)
if __name__=='__main__':build()
