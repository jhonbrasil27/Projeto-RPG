"""Fundos originais de arena. Rode python arenas.py com Pillow e NumPy."""
import random as rnd
import math
from math import pi, cos, sin
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent
W, H = 640, 360
rr, pick, rand = rnd.randint, rnd.choice, rnd.random
Y, X = np.mgrid[0:H,0:W]
INK = '#090c1d'
def palette(s): return ['#'+c for c in s.split()]
def poly(c,*coords): d.polygon(coords,c)
def box(c,x,y,x2,y2): d.rectangle((x,y,x2,y2),c)
def dot(c,x,y): d.point((x,y),c)
def line(c,*coords,w=1): d.line(coords,c,width=w)
def ring(c,x,y,r,h=None,fill=None,w=1):
    h=r if h is None else h
    d.ellipse((x-r,y-h,x+r,y+h),fill,outline=c,width=w)
def lamp(x,y,r,clr,p=1):
    x,y,r=round(x),round(y),round(r)
    x1,x2,y1,y2=max(0,x-r),min(W,x+r+1),max(0,y-r),min(H,y+r+1)
    if x1>=x2 or y1>=y2:return
    v=light[y1:y2,x1:x2]
    g=np.ogrid[y1-y:y2-y,x1-x:x2-x]
    m=np.sqrt(g[0]**2+g[1]**2)/r
    v+=np.maximum(0,1-m)[:,:,None]**2.4*np.array(clr)*p
def radial(x,y,r,a,s=1):
    return (round(x+r*cos(a)),round(y+s*r*sin(a)))
def shape(c,x,y,r,a,n,s=1,w=1):
    pts=[radial(x,y,r,a+2*pi*i/n,s) for i in range(n)]
    d.line(pts+[pts[0]],fill=c,width=w)
def gem(x,y,w,h,pal):
    a,b,c,f=pal
    poly(INK,x-w-2,y,x,y-h-3,x+w+2,y,x,y+h+3)
    poly(b,x-w,y,x,y-h,x+w,y,x,y+h)
    poly(a,x-w,y,x+w,y,x,y+h)
    poly(c,x-w,y,x,y-h,x+1,y,x,y+h-2)
    line(f,x-w+1,y-1,x,y-h+1,x+1,y-h+2)
    dot(f,x-1,y+1)
def spark(x,y,k=2):
    line(fire[2],x-k,y,x+k,y);line(fire[2],x,y-k-1,x,y+k+1)
    dot(fire[3],x,y)
def void():
    for j in range(800):
        x,y=rr(0,W),rr(0,H)
        if 47<x<590 and 75<y<308:continue
        if rand()<.07:spark(x,y,1)
        else: dot(pick(stone[2:]),x,y)
    for r in [142,154,245,266,320]:
        ring(stone[2],320,145,r)
    for x in (29,172,452,598):lamp(x,29,124,(70,18,145))
    for x in (7,631):lamp(x,260,113,(65,46,195))
def molten():
    for y in range(-3,361,4):
        for x in range(-7,650,7):
            if 45<x<590 and 75<y<308:continue
            i=int(1.5+sin(x/24+y/23)+.87*sin(y/10+x/44)+.48*rand())
            line(fire[max(0,min(i,3))],x-rr(0,6),y+rr(-1,2),x+rr(3,10),y,w=rr(2,5))
    for j in range(250):
        x,y=rr(0,W),rr(0,H)
        if 45<x<590 and 75<y<308:continue
        r=rr(2,11)
        pts=[radial(x,y,rr(r//2,r),a*pi/4,.58) for a in range(8)]
        d.polygon(pts,fill=stone[1]);d.line(pts[4:],fill=stone[3])
        d.line(pts[:5],fill=INK)
def forest():
    for y in range(70):
        box((7+y//6,22+y//2,42+y//2),0,y,W,y)
    for i in range(70):
        x=rr(-24,650)
        w=rr(3,12)
        c=pick(stone[:3])
        line(c,x,77,x+4,29,x+rr(-7,18),-5,w=w)
        for j in range(3):
            y=rr(25,70)
            line(c,x,y,x+rr(-24,24),y-14,w=2)
    for x in range(0,W,20):bush(x,rr(18,68),rr(12,24))
    for i in range(1600):
        x,y=rr(0,W),rr(75,H)
        if 47<x<592 and y<312:continue
        line(pick(stone[1:5]),x,y,x+rr(2,11),y)
def bush(x,y,r):
    greens=palette('071524 0a2633 0b3c42 155052 1c6766 297e74 46a07a')
    ring(greens[0],x,y,r,int(r*.8),greens[0])
    for i in range(16):
        a=rand()*pi*2
        u,v=radial(x,y,r*rand(),a,.63)
        k=rr(0,1)+(v<y)
        w=rr(3,max(4,int(r*.58)))
        ring(greens[k],u,v,w,w*.75,greens[k])
        for j in range(12):
            xx,yy=rr(-w,w),rr(-int(w*.8),0)
            line(greens[k+rr(1,3)],u+xx,v+yy,u+xx+2,v+yy-1,w=rr(1,2))
        dot(greens[6],u+1,v-4)
def chain(x,y,x2,y2,slack):
    n=max(1,round(math.hypot(x-x2,y-y2)/6))
    for q in range(n+1):
        t=q/n
        u,v=round(x+(x2-x)*t),round(y+(y2-y)*t+4*t*(1-t)*slack)
        ring(INK,u,v,4,6,INK)
        ring(metal[1],u,v,2,4)
        line(metal[2],u-2,v-2,u,v-4)
        line(metal[0],u,v-1,u,v+4,w=2)
def block(x,y,w,h,t=0):
    box(stone[0],x,y,x+w-1,y+h-1)
    box(stone[2+t],x+1,y+1,x+w-2,y+h-3)
    line(stone[3+t],x+1,y+2,x+w-3,y+2)
    line(stone[4+t],x+1,y+1,x+w-4,y+1)
    line(stone[1+t],x+2,y+h-4,x+w-2,y+h-4,x+w-2,y+3)
    for _ in range(max(1,w*h//60)):
        u,v=rr(x+1,x+w-4),rr(y+3,y+h-4)
        line(stone[rr(1,3)+t],u,v,u+2,v)
def pillar(x,y,h,r=11,lighted=True):
    a=y-h
    box(INK,x-r-2,a,x+r+2,y)
    for t,v in [(2,-r),(3,-r+2),(4,-r+4),(2,-r+7),(3,0),(1,5)]:
        box(stone[t],x+v,a,x+r-1,y)
    for i in [-6,-2,3,7]:
        line(INK,x+i,a,x+i,y-5)
        line(stone[4],x+i+1,a+3,x+i+1,y-18)
    for v in (a+6,y-16):block(x-r-1,v,r*2+3,8)
    for v in (a,y-10):block(x-r-4,v,r*2+9,10,1)
    if lighted:
        gem(x,(y+a)//2,3,6,metal)
    if stage==0:
        bush(x-r,a+1,6)
        for _ in range(4):
            xx=x+rr(-r,r)
            for yy in range(a,a+rr(7,22),3):
                xx+=rr(-1,1)
                line('#276357',xx,yy,xx+1,yy+3,w=2)
                line('#47936b',xx,yy,xx-2,yy+1)
def gateway():
    for y in (40,53,66):
        for x in range(-14+(y%2)*14,W,28):
            block(x,y,28,13,rr(0,1))
    for x in (39,157,242,398,483,601):
        pillar(x,76,rr(49,80))
    for x in [98,192,447,541]:
        box(INK,x-15,39,x+15,71)
        ring(INK,x,39,15,19,INK)
        for r in [16,19,21]:
            d.arc((x-r,39-r-4,x+r,39+r+4),180,360,stone[rr(2,4)],width=3)
        for a in [-1,1]:
            block(x-21 if a<0 else x+16,40,7,30)
        if stage==0:
            for u in range(-13,14):
                v=rr(28,59)
                line(pick(stone[3:6]),x+u,v,x+u,74)
                if u%4==0:line(fire[1],x+u,v,x+u,v+8)
            for q in range(45):dot(pick(fire[:3]),x+rr(-15,15),rr(70,74))
        elif stage==1:
            for u in range(-13,14):line(pick(fire[:3]),x+u,rr(46,54),x+u,71)
            for u in range(-12,13,6):line(INK,x+u,26,x+u,71,w=3)
            lamp(x,62,53,(188,39,5))
        else:
            for q in range(33):dot(pick(fire[:3]),x+rr(-12,12),rr(27,69))
            gem(x,51,5,9,fire)
            lamp(x,52,32,glow)
    if stage==0:
        for x in range(-14,657,25):
            if abs(x-320)>45:
                bush(x,rr(-5,19),rr(11,24))
    elif stage==1:
        for j in [0,1]:
            xx=0 if j==0 else 640
            chain(xx,-4,xx+(1 if j==0 else -1)*154,11,32)
            chain(xx+(1 if j==0 else -1)*167,-4,xx+(1 if j==0 else -1)*272,28,27)
    for r,a in [(55,0),(52,3),(50,1),(46,4),(44,0),(39,2),(37,0),(35,3),(33,0)]:
        ring(stone[a],320,58,r,r,stone[a])
    for j in range(17):
        a=j*pi/16
        line(metal[1],*radial(320,58,40,-a),*radial(320,58,49,-a),w=2)
        if j%2==0:gem(*radial(320,58,46,-a),3,4,fire)
    for a in [-1,1]:
        x=320+a*50
        pillar(x,73,39,7,False)
        gem(x,32,5,10,fire)
        lamp(x,32,29,glow)
    if stage==0:
        ring(fire[1],320,54,30,31,fire[0])
        ring(fire[3],320,51,25,26,fire[2])
        ring(INK,320,47,21,22,stone[1])
        for q in range(90):dot(pick(fire),rr(302,338),rr(32,72))
        for a in [-1,1]:
            line(metal[2],320,59,320+a*12,48,320+a*14,32,w=2)
        gem(320,50,8,17,fire)
    if stage==1:
        for a in [-1,1]:
            poly(stone[2],320,37,320+a*31,28,320+a*19,49,320+a*13,69,320,62)
            poly(metal[0],320+a*20,41,320+a*41,31,320+a*49,8,320+a*28,29)
            line(metal[2],320+a*22,33,320+a*38,26,320+a*49,8,w=2)
            line(fire[2],320+a*4,50,320+a*21,41,w=3)
            line(fire[3],320+a*5,50,320+a*12,46)
            poly(fire[1],320,56,320+a*10,60,320+a*18,76,320,76)
        gem(320,32,5,11,fire)
    if stage==2:
        for a in range(3):shape(metal[2],320,48,31,a*pi/5,4)
        for r in [22,16,10]:ring(fire[2],320,48,r)
        gem(320,48,10,22,fire)
    lamp(320,51,82,glow)
def ground():
    global d
    bg=Image.new('RGB',(W,H),tile[0])
    old=d;d=ImageDraw.Draw(bg)
    if stage==0:
        for row,y in enumerate(range(57,346,19)):
            x=-10
            while x<W:
                w=pick([19,31,38,38,43,55])
                t=pick([1,2,2,2,2,3])
                box(tile[t],x+1,y,x+w-1,y+17)
                line(tile[t+1],x+2,y,x+w-3,y)
                line(tile[1],x+1,y+16,x+w-2,y+16)
                if rand()<.36:
                    xx=x+rr(3,w-3)
                    line(tile[0],xx,y,xx+2,y+3,xx,y+6,xx+3,y+8)
                for _ in range(rr(1,7)):
                    u,v=rr(x,x+w-7),rr(y+1,y+15)
                    line(tile[pick([1,2,3,4])],u,v,u+rr(1,5),v)
                x+=w
    else:
        for col in range(-1,19):
            for row in range(-2,30):
                y=row*13+14;x=col*40+row%2*20
                t=pick([1,2,2,2,3])
                for h,c in [(12,t+1),(11,t)]:
                    poly(tile[c],x-19,y,x,y-h,x+19,y,x,y+12)
                    if stage==2:
                        dot(metal[0],x,y-12)
                if rand()<.28:
                    line(tile[1],x-5,y,x+7,y-8)
    for i in range(1250):
        u,v=rr(0,W),rr(66,340)
        line(pick([tile[1],tile[0],tile[4]]),u,v,u+rr(0,2),v)
    for x,y in [(rr(54,586),pick([81,305])) for i in range(35)]+[(pick([49,590]),rr(85,305)) for i in range(31)]:
        if stage==0:
            for q in range(45):
                xx=x+rr(-17,17);yy=y+rr(-8,8)
                line(pick(['#114042','#153a3e','#194746','#23604f']),xx,yy,xx+rr(1,4),yy-rr(0,1),w=rr(1,3))
        elif stage==1:
            for q in range(13):
                xx=x+rr(-14,14);yy=y+rr(-11,11)
                ring(INK,xx,yy,rr(1,3),rr(1,2),tile[1])
        else:
            dot(fire[2],x,y)
    if stage==1:
        for j in range(21):
            u=rr(65,565);v=pick([80,306]);s=1 if v==80 else -1
            for _ in range(rr(3,8)):
                q,r=u+rr(-9,9),v+s*rr(1,6)
                line(INK,u,v,q,r,w=3)
                line(pick(['#903531','#673431']),u,v,q,r)
                u,v=q,r
    if stage==2:
        for x in (42,598):
            for z in range(83,260,22):
                ring(tile[4],x,192,z,round(z*.8))
        for _ in range(180):
            u,v=rr(55,585),rr(82,304)
            dot(pick(['#70679f','#584f8a','#393966']),u,v)
    dust=tile[5]
    for i in [0,5,9]:
        d.rectangle((53+i,82+i,587-i,304-i),outline=tile[4 if i else 5])
    for x in [66,574]:
        for y in [95,291]:
            shape(dust,x,y,8,0,4)
            shape(dust,x,y,13,0,4)
    # Inlaid floor medallion
    x,y=320,193
    if stage==0:
        ring(dust,x,y,80,60)
        for i in range(16):
            a=i*pi/8
            pts=[radial(x,y,r,a+j,.75) for r,j in [(44,-.2),(67,-.15),(99,0),(72,0),(44,.2)]]
            d.line(pts+[pts[0]],dust)
        for i in range(3):
            cx,cy=radial(x,y,22,i*pi*2/3+.5,.75)
            ring(dust,cx,cy,24,18)
            ring(dust,cx,cy,20,15)
    if stage==1:
        for q in range(2):
            shape(dust,x,y,89,q*pi/4+pi/4,4,.75,2)
            shape(dust,x,y,96,q*pi/4+pi/4,4,.75)
            shape(dust,x,y,42,q*pi/4+pi/4,4,.75,2)
        shape(dust,x,y,23,0,8,.75)
    if stage==2:
        for j in range(6):
            shape(dust,x,y,104,j*pi/6,3,.75)
        for r in [32,40,72,110,128]:ring(dust,x,y,r,int(r*.75))
        for j in range(4):
            cx,cy=radial(x,y,86,j*pi/2+.5,.75)
            ring(dust,cx,cy,12,9,tile[1]);ring(dust,cx,cy,8,6)
        shape(dust,x,y,37,0,4,.75);shape(dust,x,y,40,pi/4,4,.75)
    for r in [13,46,49,60,63]:ring(dust,x,y,r,round(r*.75))
    for j in range(64):
        a=pi*j/32
        line(dust,*radial(x,y,52,a,.75),*radial(x,y,57 if j%2 else 55,a,.75))
        if j%8==0:
            cx,cy=radial(x,y,55,a,.75)
            ring(dust,cx,cy,5,4,tile[1])
            shape(dust,cx,cy,3,0,4)
    shape(dust,x,y,9,0,4)
    d=old
    im.paste(bg.crop((51,79,590,307)),(51,79))
def edges():
    for x in [28,590]:
        for y in range(74,319,19):block(x,y,23,19,rr(0,1))
        for y in range(89,299,46):
            pillar(x+11,y+33,38,9,False)
        line(metal[1],x+19 if x==28 else x+2,76,x+19 if x==28 else x+2,307)
    for x in range(28,605,28):block(x,307,28,14)
    for x in range(18,620,27):block(x,320,27,15)
    for x in range(31,590,16):
        if abs(x-320)>55:line(metal[1],x,74,x+10,74)
    for y in [75,310]:
        for i in range(5):
            x=278+i*2
            yy=y-4*i if y==75 else y+4*i
            box(stone[1],x,yy,640-x,yy+3)
            line(stone[3],x+2,yy,638-x,yy)
            for j in range(3):dot(stone[5],rr(x,638-x),yy)
        for x in (265,374):gem(x,y+3,4,6,fire)
    for x in (43,598):
        for y in (93,194,296):
            ring(INK,x,y,12,7,stone[2])
            ring(metal[1],x,y-5,11,6,stone[1])
            ring(metal[2],x,y-8,9,5,metal[0])
            ring(INK,x,y-9,7,4,INK)
            for j in range(7):
                u=x+rr(-6,6);v=y-rr(16,30)
                poly(pick(fire[:3]),u-2,y-8,u+rr(-2,4),v,u+3,y-8)
            poly(fire[3],x-3,y-9,x,y-22,x+4,y-9)
            for _ in range(6):
                dot(fire[2],x+rr(-10,10),y-rr(25,38))
            lamp(x,y-15,74,glow,.92)
            lamp(x,y-15,21,glow,.82)
    for x in [116,208,427,541]:
        for y in (75,316):
            gem(x,y,4,7,fire)
            lamp(x,y,33,glow,.55)
    if stage==0:
        for j in range(75):
            x,y=pick([(rr(0,640),rr(327,369)),(rr(-4,14),rr(61,340)),(rr(623,645),rr(74,352))])
            bush(x,y,rr(8,25))
        for i in range(25):
            bush(i*28,rr(346,359),rr(16,21))
        for i in range(22):
            xx=rr(10,W-10)
            if abs(xx-320)<63:continue
            for yy in range(6,rr(27,62),4):
                xx+=rr(-1,1)
                line('#08242e',xx,yy,xx-1,yy+6,w=3)
                a=pick([-1,1]);u=xx+a*4
                poly('#0e4542',xx,yy,u,yy-2,u,yy+3,xx,yy+6)
                line('#2e8870',xx,yy+2,u,yy)
        for i in range(84):
            xx,yy=pick([(rr(53,587),pick([85,301])),(pick([56,584]),rr(97,298))])
            for j in range(4):
                x1=xx+rr(-13,13);y1=yy+rr(-8,8)
                v=pick([-1,1])
                line('#102b36',x1,y1,x1+v*3,y1-3,w=3)
                line(pick(['#195151','#246458','#1c584b']),x1,y1-1,x1+v*3,y1-4,w=2)
                dot('#568e56',x1+v*3,y1-4)
        for j in range(53):
            x,y=rr(25,600),rr(60,325)
            if 97<x<543 and 119<y<267:continue
            dot(metal[3],x,y);lamp(x,y,8,(112,150,22),.65)
    elif stage==1:
        for x in [10,632]:
            for y in range(97,346,24):
                if rand()<.42:continue
                poly(INK,x-16,y+8,x-9,y-16,x+11,y-26,x+15,y+8)
                line(metal[0],x-8,y-15,x+10,y-24,x+13,y+6,w=3)
        for j in range(45):
            x,y=rr(0,W),rr(80,H)
            if 45<x<590 and y<318:continue
            lamp(x,y,42,glow,.6)
        for x in [110,518]:
            chain(x-49,320,x+48,320,32)
    else:
        for x in [10,628]:
            for y in [147,246,344]:
                gem(x,y,8,18,fire);lamp(x,y,41,glow,.83)
        for x in [39,155,221,413,488,605]:
            gem(x,330,6,12,metal)
            lamp(x,332,42,glow,.63)
def render(k):
    global stage,stone,tile,metal,fire,im,d,light,glow
    stage=k
    rnd.seed(1701+k)
    stone=palette(['081322 0b202c 173941 20505a 337978 62a792','130f21 231726 392533 57343a 865048 b2755d','100d25 211937 322a51 463a70 68559a 917cc5'][k])
    tile=palette(['122936 183640 193943 1b3c44 21444a 2e5759','231721 302029 35252b 37272d 452c32 5b3533','17132c 221d3c 252140 282342 362b56 4b3967'][k])
    metal=palette(['424343 887246 be9f5a ffe998','71302c a7502f ed8d46 ffd988','583353 9c5e62 f9aa5d fff5a7'][k])
    fire=palette(['0d5562 14b797 61ffe5 c7fffc','ad2920 eb5227 ffab25 fff79a','5f339f ad5bed ecabff fff5fe'][k])
    glow=[(0,132,126),(201,57,6),(129,42,177)][k]
    im=Image.new('RGB',(W,H),INK);d=ImageDraw.Draw(im)
    light=np.zeros((H,W,3),float)
    [forest,molten,void][k]()
    gateway();ground();edges()
    lamp(320,186,164,glow,.134)
    vignette=1-.13*((X-320)/320)**2-.1*((Y-184)/180)**2
    pixels=np.array(im)*vignette[:,:,None]+np.round(light*.55)*1.8
    Image.fromarray(pixels.clip(0,255).astype('uint8')).save(ROOT/f'arena{k}.png')
if __name__=='__main__':
    for stage in range(3):render(stage)
