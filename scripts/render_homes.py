import bpy,sys,math,random
from mathutils import Matrix,Vector
name,shot,W,H,SPP=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;G=Matrix();random.seed(7)
M={}
def rgb(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(k,col,rough=.6,metal=0,bump=0,scale=60,emit=0,trans=0):
    if k in M:return M[k]
    m=bpy.data.materials.new(k);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=rgb(col);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if emit:b.inputs['Emission Color'].default_value=rgb(col);b.inputs['Emission Strength'].default_value=emit
    if bump:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=6;co=n.new('ShaderNodeTexCoord');l.new(co.outputs['Object'],t.inputs['Vector']);u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.01;l.new(t.outputs[0],u.inputs['Height']);l.new(u.outputs[0],b.inputs['Normal'])
    if trans:
        o=n['Material Output'];mx=n.new('ShaderNodeMixShader');mx.inputs[0].default_value=trans;tl=n.new('ShaderNodeBsdfTranslucent');tl.inputs[0].default_value=rgb(col);l.new(b.outputs[0],mx.inputs[1]);l.new(tl.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],o.inputs[0])
    M[k]=m;return m
def wood(k,c1,c2,plank=True):
    m=bpy.data.materials.new(k);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=.42
    co=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.pi/2);l.new(co.outputs['Object'],mp.inputs[0])
    w=n.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=3;w.inputs['Detail'].default_value=8;sm=n.new('ShaderNodeMapping');sm.inputs['Scale'].default_value=(.7,14,14) if plank else (1.5,5,1.5);l.new(mp.outputs[0],sm.inputs[0]);l.new(sm.outputs[0],w.inputs['Vector'])
    r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.72;r.color_ramp.elements[0].color=rgb(c1);r.color_ramp.elements[1].color=rgb(c2);l.new(w.outputs[0],r.inputs[0])
    if plank:
        t=n.new('ShaderNodeTexBrick');t.inputs['Scale'].default_value=1;t.inputs['Brick Width'].default_value=1.25;t.inputs['Row Height'].default_value=.13;t.inputs['Mortar Size'].default_value=.0016;t.inputs['Color1'].default_value=(1,1,1,1);t.inputs['Color2'].default_value=(.74,.74,.74,1);t.inputs['Mortar'].default_value=(.3,.3,.3,1);l.new(mp.outputs[0],t.inputs['Vector'])
        x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;l.new(r.outputs[0],x.inputs[6]);l.new(t.outputs[0],x.inputs[7]);l.new(x.outputs[2],b.inputs['Base Color'])
    else:l.new(r.outputs[0],b.inputs['Base Color'])
    M[k]=m;return m
def fin(o,m,bev=0,seg=3):
    o.data.materials.append(m);sc.collection.objects.link(o)
    if bev:
        d=o.modifiers.new('b','BEVEL');d.width=bev;d.segments=seg;d.limit_method='ANGLE'
        for p in o.data.polygons:p.use_smooth=True
        w=o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def box(x,y,z,w,d,h,m,bev=.008,seg=3,rot=None):
    me=bpy.data.meshes.new('b');a,b,c=w/2,d/2,h/2
    v=[(i*a,j*b,k*c)for k in(-1,1)for j in(-1,1)for i in(-1,1)]
    me.from_pydata(v,[],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]);o=bpy.data.objects.new('b',me)
    o.matrix_world=G@Matrix.Translation((x,y,z+c))@(rot or Matrix());return fin(o,m,min(bev,a*.95,b*.95,c*.95),seg)
def cyl(x,y,z,r,h,m,r2=None,bev=.004,n=40,rot=None):
    r2=r if r2 is None else r2;me=bpy.data.meshes.new('c')
    v=[(math.cos(2*math.pi*i/n)*R,math.sin(2*math.pi*i/n)*R,Z)for R,Z in((r,-h/2),(r2,h/2))for i in range(n)]
    me.from_pydata(v,[],[(i,(i+1)%n,n+(i+1)%n,n+i)for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))]);o=bpy.data.objects.new('c',me);o.matrix_world=G@Matrix.Translation((x,y,z+h/2))@(rot or Matrix());return fin(o,m,bev,2)
def ball(x,y,z,s,m,rot=None):
    n,k=24,14;me=bpy.data.meshes.new('s');v=[(math.sin(math.pi*j/k)*math.cos(2*math.pi*i/n),math.sin(math.pi*j/k)*math.sin(2*math.pi*i/n),math.cos(math.pi*j/k))for j in range(k+1)for i in range(n)]
    me.from_pydata(v,[],[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n)for j in range(k)for i in range(n)]);o=bpy.data.objects.new('s',me);o.matrix_world=G@Matrix.Translation((x,y,z))@(rot or Matrix())@Matrix.Diagonal((*s,1));fin(o,m)
    for p in me.polygons:p.use_smooth=True
class at:
    def __init__(s,x,y,deg=0):s.m=Matrix.Translation((x,y,0))@Matrix.Rotation(math.radians(deg),4,'Z')
    def __enter__(s):
        global G;s.o=G;G=G@s.m
    def __exit__(s,*a):
        global G;G=s.o
P=dict(
 sillim=dict(fl=('#c9a77c','#e4c8a0'),wall='#f7f4ee',acc='#3f6f73',acc2='#efe3cf',fab='#d8d2c6',cab='#dfe4de',top='#d8b98f',tile='#e6e6e0',sun=(44,20)),
 nowon=dict(fl=('#a9805a','#cfa87c'),wall='#f4f0e9',acc='#b3554a',acc2='#e6d8c4',fab='#9aa39a',cab='#eee8dc',top='#8c6544',tile='#d9dcd8',sun=(46,-22)),
 mangwon=dict(fl=('#b98a5b','#dcb387'),wall='#f3efe8',acc='#c4714a',acc2='#e9dcc6',fab='#d9d0c2',cab='#f1ece3',top='#c99f6e',tile='#e4ddd2',sun=(52,24)),
 seongsu=dict(fl=('#8f8a84','#b3aea7'),wall='#ecebe8',acc='#e0a63c',acc2='#d5d8d6',fab='#8d959a',cab='#3d4144',top='#b48a5c',tile='#c9c8c4',sun=(40,-28)),
 eunpyeong=dict(fl=('#94663f','#bd8a5a'),wall='#f1e8da',acc='#5d7350',acc2='#d9b98c',fab='#b98a6c',cab='#c9ab85',top='#efe6d6',tile='#cfd8cf',sun=(36,30)),
 sangam=dict(fl=('#cbb091','#e6d2b6'),wall='#f6f5f2',acc='#7d8f9c',acc2='#efe4d4',fab='#eae5dc',cab='#fbfaf7',top='#e8e6e1',tile='#dddad3',sun=(48,-18)))[name]
FL=wood('fl',*P['fl']);WD=wood('wd','#ab7a4c','#bf8e5b',False);WL=mat('wall',P['wall'],.85,bump=.05,scale=90);CAP=mat('cap','#3a3633',.7);WH=mat('wh','#f7f6f3',.45);DK=mat('dk','#26262a',.4);MT=mat('mt','#b9bbbd',.25,1);BR=mat('br','#b98d4a',.3,1)
FAB=mat('fab',P['fab'],.95,bump=.5,scale=260);LIN=mat('lin','#f4f0e8',.95,bump=.4,scale=160);ACC=mat('acc',P['acc'],.92,bump=.4,scale=240);AC2=mat('ac2',P['acc2'],.95,bump=.5,scale=200);CAB=mat('cab',P['cab'],.5);TOP=mat('top',P['top'],.3);TIL=mat('til',P['tile'],.35);CUR=mat('cur','#fbf8f1',.9,trans=.62);GRN=mat('grn','#48683a',.5,trans=.15);GR2=mat('gr2','#6d8a4c',.5,trans=.15);TER=mat('ter','#b7694a',.8);CER=mat('cer','#efeae0',.3);SHD=mat('shd','#fff1d8',.9,emit=2.2)
HT=2.4
def wall(x0,y0,x1,y1,ops=()):
    hor=abs(y1-y0)<1e-6;L=(x1-x0)if hor else(y1-y0);t=.12;e=t/2-.003 if hor else t/2-.006
    def seg(a,b,z0,z1):
        if b-a<.01 or z1-z0<.01:return
        c=(a+b)/2;x,y=(x0+c,y0)if hor else(x0,y0+c);w,d=(b-a,t)if hor else(t,b-a)
        box(x,y,z0,w,d,z1-z0,WL,0)
        if z1>=HT-.01 and shot=='cut':box(x,y,HT,w,d,.012 if hor else .015,CAP,0)
        if z0<.01 and z1>.5:box(x,y,0,w+(0 if hor else .024),d+(.024 if hor else 0),.07,WH,.003)
    p=-e
    for o in sorted(ops):
        a,b,z0,z1,k=o;seg(p,a,0,HT);seg(a,b,0,z0);seg(a,b,z1,HT);p=b;c=(a+b)/2;x,y=(x0+c,y0)if hor else(x0,y0+c)
        with at(x,y,0 if hor else 90):
            w=b-a;F=WH if k!='door' else WD
            for sx in(-1,1):box(sx*(w/2-.025),0,z0,.05,.15,z1-z0,F,.004)
            box(0,0,z1-.05,w-.004,.146,.048,F,.004)
            if k=='win':
                box(0,0,z0+.002,w-.004,.146,.05,F,.004)
                for i in range(1,max(2,round(w/1.0))):box(-w/2+w*i/max(2,round(w/1.0)),0,z0,.045,.06,z1-z0,F,.004)
            if k=='door' :
                with at(-w/2+.05,0,78):box((w-.1)/2,0,.01,w-.1,.04,z1-.07,WD,.004);cyl(w-.18,.05,1.0,.022,.03,BR,rot=Matrix.Rotation(math.pi/2,4,'X'))
            if k=='main':box(0,0,.01,w-.1,.05,z1-.07,mat('md','#4b4a4d',.45),.004);box(w/2-.14,-.04,.95,.05,.03,.2,MT,.01)
    seg(p,L+e,0,HT)
def curtain(x,y,w,z1=2.25,amp=.035,deg=0):
    n=int(w*90);me=bpy.data.meshes.new('cu');v=[]
    for j in(0,1):
        for i in range(n+1):
            u=i/n;v.append(((u-.5)*w,math.sin(u*w*46)*amp*(1 if j else .8)+math.sin(u*9)*.012,.02 if j==0 else z1))
    me.from_pydata(v,[],[(i,i+1,n+2+i,n+1+i)for i in range(n)]);o=bpy.data.objects.new('cu',me);o.matrix_world=G@Matrix.Translation((x,y,0));fin(o,CUR)
    for p in me.polygons:p.use_smooth=True
def rod(x,y,w):cyl(x,y,2.25-w/2+.02,.012,w,BR,rot=Matrix.Rotation(math.pi/2,4,'Y'))
def cushion(x,y,z,s,m,tilt=-18,yaw=0):box(x,y,z,s,.15,s,m,.07,6,rot=Matrix.Rotation(math.radians(yaw),4,'Z')@Matrix.Rotation(math.radians(tilt),4,'X'))
def sofa(w=2.1):
    for sx in(-1,1):
        for sy in(-1,1):cyl(sx*(w/2-.12),sy*.32,0,.02,.13,WD)
    box(0,.01,.12,w-.03,.8,.16,FAB,.04,5);n=round(w/.8)
    for i in range(n):
        cw=(w-.36)/n;x=-w/2+.18+cw*(i+.5);box(x,-.05,.28,cw-.012,.72,.17,FAB,.055,6);box(x,.27,.42,cw-.012,.2,.42,FAB,.08,6,rot=Matrix.Rotation(math.radians(-8),4,'X'))
    for sx in(-1,1):box(sx*(w/2-.09),0,.13,.18,.86,.46,FAB,.06,6)
    box(0,.38,.13,w,.12,.62,FAB,.05,5);cushion(-w/2+.42,.08,.45,.42,ACC,-22,14);cushion(w/2-.45,.08,.45,.42,AC2,-22,-12)
def bed(w=1.4,l=2.0):
    box(0,0,.06,w+.06,l+.04,.2,WD,.015);box(0,l/2+.03,0,w+.12,.06,.95,WD,.02);box(0,0,.26,w,l,.2,LIN,.06,6)
    box(0,-.28,.3,w+.12,l-.52,.23,LIN,.09,7);box(0,-l/2+.42,.33,w+.15,.62,.225,ACC,.07,6);box(0,l/2-.68,.45,w+.1,.26,.1,LIN,.05,6)
    k=2 if w>1.2 else 1
    for i in range(k):
        x=0 if k==1 else(-1 if i==0 else 1)*w*.25
        box(x,l/2-.24,.5,.58,.4,.15,LIN,.07,7,rot=Matrix.Rotation(math.radians(24),4,'X'))
def plant(s=1.0,pot=None,n=46):
    cyl(0,0,0,.13*s,.26*s,pot or TER,r2=.17*s,bev=.012);cyl(0,0,.25*s,.15*s,.012,DK)
    for i in range(n):
        a=random.random()*6.28;t=random.uniform(.15,1);h=(.42+t*.75)*s;r=(.10+.30*math.sin(t*2.6))*s*random.uniform(.6,1.1)
        L=random.uniform(.12,.2)*s
        ball(math.cos(a)*r,math.sin(a)*r,h,(L,L*.42,.006),random.choice([GRN,GRN,GR2]),Matrix.Rotation(a,4,'Z')@Matrix.Rotation(random.uniform(-.9,.35),4,'Y')@Matrix.Rotation(random.uniform(-.5,.5),4,'X'))
    for i in range(5):
        a=i*1.3;cyl(math.cos(a)*.04*s,math.sin(a)*.04*s,.25*s,.008*s,.8*s,GRN,rot=Matrix.Rotation(.18,4,(math.sin(a),-math.cos(a),0)))
def table(r=.42,h=.38,m=None):
    cyl(0,0,h-.035,r,.035,m or WD,bev=.01)
    for i in range(3):
        a=i*2.094;cyl(math.cos(a)*r*.62,math.sin(a)*r*.62,0,.02,h-.03,WD)
def chair():
    box(0,0,.43,.42,.42,.045,AC2,.02,4)
    for sx in(-1,1):
        cyl(sx*.18,-.18,0,.016,.44,WD);cyl(sx*.18,.19,0,.016,.8,WD)
    box(0,.2,.6,.4,.03,.2,WD,.015,4)
def dining(w=1.2,d=.75,n=2):
    box(0,0,.7,w,d,.035,WD,.012)
    for sx in(-1,1):
        for sy in(-1,1):cyl(sx*(w/2-.07),sy*(d/2-.07),0,.025,.7,WD,r2=.03)
    for i in range(n):
        x=(i-(n-1)/2)*.58
        with at(x,.55):chair()
        with at(x,-.55,180):chair()
    vase(0,0,.735)
def vase(x,y,z):
    cyl(x,y,z,.05,.2,CER,r2=.035,bev=.015)
    for i in range(9):
        a=i*.7;ball(x+math.cos(a)*.09,y+math.sin(a)*.09,z+.3+.05*(i%3),(.06,.028,.005),GR2,Matrix.Rotation(a,4,'Z')@Matrix.Rotation(-.7,4,'Y'))
def lamp(h=1.5):cyl(0,0,0,.14,.025,BR);cyl(0,0,0,.011,h,BR);cyl(0,0,h-.02,.2,.26,SHD,r2=.13,bev=0)
def pendant(x,y,z=1.55):
    if shot!='cut':cyl(x,y,z,.006,HT-z,DK)
    cyl(x,y,z,.19,.17,mat('pd',P['acc'],.4),r2=.05,bev=.006);ball(x,y,z+.03,(.05,.05,.05),SHD)
def shelf(w=.9,h=1.5):
    for sx in(-1,1):box(sx*w/2,0,0,.025,.3,h,WD,.004)
    for i in range(5):box(0,0,i*(h-.03)/4,w,.3,.025,WD,.004)
    cs=['#c4714a','#e9dcc6','#4e5b66','#d8a94a','#f0ece4','#7b8a6b']
    for i in range(4):
        x=-w/2+.05;z=i*(h-.03)/4+.025
        while x<w/2-.12:
            if random.random()<.72:
                t=random.uniform(.02,.045);hh=random.uniform(.17,.27);box(x+t/2,0,z,t-.002,.19,hh,mat('bk%d'%random.randrange(6),random.choice(cs),.7),.002);x+=t
            else:cyl(x+.07,0,z,.05,.14,CER,r2=.035,bev=.01);x+=.17
def kitchen(w=2.4,hood=True,fr=True):
    k=round(w/.6);u=w/k
    for i in range(k):
        x=-w/2+u*(i+.5);box(x,0,.08,u-.006,.6,.76,CAB,.004);box(x,-.31,.76,.16,.015,.012,BR,.004);box(x,.13,1.42,u-.006,.34,.72,CAB,.004)
    box(0,.02,0,w,.5,.08,DK,0);box(0,-.01,.84,w+.02,.63,.035,TOP,.006);box(0,.305,.875,w,.012,.545,TIL,0)
    box(-w/2+.75,-.02,.876,.5,.36,.006,MT,.002);cyl(-w/2+.75,.2,.875,.013,.26,MT);cyl(-w/2+.75,.12,1.125,.011,.17,MT,rot=Matrix.Rotation(math.pi/2,4,'X'))
    box(w/2-.45,-.02,.876,.56,.44,.008,DK,.004);cyl(w/2-.56,.02,.885,.1,.11,CER,bev=.012);box(-.05,.12,.876,.26,.18,.02,WD,.006,rot=Matrix());cyl(.12,.15,.876,.045,.16,TER,bev=.01);box(0,.08,1.405,w-.1,.03,.012,SHD,0)
    if fr:box(w/2+.36,.0,0,.66,.66,1.75,mat('fr','#e4e5e4',.3,.3),.015);box(w/2+.36,-.335,.75,.64,.01,.006,DK,0)
def bath(w,d):
    box(0,0,.001,w-.12,d-.12,.012,TIL,0);box(-w/2+.36,d/2-.42,0,.36,.5,.4,WH,.1,6);box(-w/2+.36,d/2-.15,.38,.4,.16,.38,WH,.03);box(w/2-.42,d/2-.27,.6,.5,.38,.16,WH,.05,5);box(w/2-.42,d/2-.27,0,.44,.34,.6,WD,.006);box(w/2-.42,d/2-.075,1.1,.5,.02,.7,mat('mir','#dfe6ea',.03,1),.004);box(0,-d/2+.75,.0,w-.14,.02,1.9,mat('gl','#e8f0f0',.1,trans=.7),0)
def desk(w=1.1):
    box(0,0,.7,w,.55,.03,WD,.008)
    for sx in(-1,1):box(sx*(w/2-.04),0,0,.03,.5,.7,DK,.004)
    box(0,.12,.75,.5,.02,.32,DK,.006);box(0,.14,.73,.16,.12,.012,DK,.004);cyl(w/2-.15,.1,.73,.04,.1,TER,bev=.008)
    with at(0,-.45,180):chair()
def rug(w,d,m=None):box(0,0,.002,w,d,.014,m or AC2,.006)
def art(x,y,z,w,h,deg,c):
    with at(x,y,deg):box(0,0,z,w,.025,h,WD,.004);box(0,-.014,z+.03,w-.06,.004,h-.06,mat('ar'+c,'#f3ede1',.8),0);cyl(0,-.018,z+h*.33,w*.23,.003,mat('ac'+c,c,.8),rot=Matrix.Rotation(math.pi/2,4,'X'),bev=0);box(w*.05,-.0195,z+.1,w*.34,.002,h*.26,mat('ad'+c,P['acc'],.8),0)
def nights():box(0,0,.12,.42,.36,.34,WD,.01);cyl(.02,0,.46,.05,.14,CER,bev=.02);cyl(.02,0,.6,.12,.16,SHD,r2=.08,bev=0)
def floor(w,d):box(w/2,d/2,-.05,w+.12,d+.12,.05,FL,0)
def closet(w):
    k=round(w/.5)
    for i in range(k):box(-w/2+w/k*(i+.5),0,.04,w/k-.006,.58,2.1,CAB,.004);box(-w/2+w/k*(i+.5)+.18*(1 if i%2==0 else-1),-.3,.95,.012,.02,.22,BR,.004)
C={}
if name=='sillim':
    X,Y=3.4,6.0;floor(X,Y)
    wall(0,Y,X,Y,[(.6,2.8,.7,2.15,'win')]);wall(0,0,X,0,[(1.9,2.75,0,2.1,'main')]);wall(0,0,0,Y);wall(X,0,X,Y);wall(1.5,0,1.5,1.9,[(1.1,1.8,0,2.05,'door')]);wall(0,1.9,1.5,1.9)
    with at(.62,4.85):bed(1.05)
    with at(2.2,4.3):rug(1.5,1.9)
    with at(3.02,5.2,-90):desk(1.05)
    with at(3.07,1.45,-90):kitchen(1.2)
    with at(.32,2.6,90):closet(1.0)
    with at(3.2,3.7,-90):shelf(.7,1.5)
    with at(1.5,5.6):plant(.75,CER)
    with at(.75,.95):bath(1.5,1.9)
    curtain(.5,5.82,.45);curtain(2.9,5.82,.45);rod(1.7,5.82,2.9);art(.07,4.6,1.35,.7,.5,90,'#d98f5c')
    C=dict(a=((2.45,1.7,1.35),(1.4,5.7,.9),18),b=((1.75,5.35,1.4),(2.5,1.2,.95),18),cut=((1.7,2.9),X,Y))
if name=='nowon':
    X,Y=7.4,7.0;floor(X,Y)
    wall(0,Y,X,Y,[(.6,3.3,.35,2.2,'win'),(4.6,6.6,.7,2.15,'win')]);wall(0,0,X,0,[(2.6,3.45,0,2.1,'main'),(4.8,6.4,.8,2.1,'win')]);wall(0,0,0,Y);wall(X,0,X,Y)
    wall(3.9,0,3.9,Y,[(2.6,3.4,0,2.05,'door'),(3.8,4.6,0,2.05,'door')]);wall(3.9,3.6,X,3.6);wall(1.75,0,1.75,1.9,[(1.1,1.8,0,2.05,'door')]);wall(0,1.9,1.75,1.9)
    with at(3.42,5.75,-90):sofa(1.9)
    with at(1.9,5.6):rug(2.2,2.0);table(.42,.36);vase(.05,.05,.36)
    with at(.3,5.6,90):box(0,0,.1,1.4,.36,.42,WD,.01);box(0,.05,.56,1.05,.04,.62,DK,.008)
    with at(.45,6.55):plant(1.1)
    with at(.4,3.05,90):kitchen(1.2)
    with at(2.35,3.35):dining(1.0,.7,1)
    pendant(2.35,3.35);curtain(.45,6.82,.55);curtain(3.45,6.82,.5);rod(1.95,6.82,3.5)
    with at(5.6,5.75):bed(1.5)
    with at(4.45,6.55):nights()
    with at(7.08,4.6,-90):closet(1.5)
    curtain(4.5,6.82,.45);curtain(6.75,6.82,.45)
    with at(7.03,1.6,-90):desk(1.2)
    with at(4.3,.35):plant(.8,CER)
    with at(5.4,3.3):shelf(1.1,1.5)
    with at(5.6,1.7):rug(1.7,1.6)
    with at(.87,.95):bath(1.75,1.9)
    art(3.83,5.75,1.2,.9,.62,-90,'#cf9a5b')
    C=dict(a=((1.0,2.3,1.35),(2.4,6.7,.9),19),b=((4.35,3.95,1.4),(6.2,6.5,.75),19),cut=((3.7,3.4),X,Y))
if name=='mangwon':
    X,Y=8.6,5.8;floor(X,Y)
    wall(0,Y,X,Y,[(.7,3.7,.25,2.2,'win'),(5.5,7.6,.7,2.15,'win')]);wall(0,0,X,0);wall(0,0,0,Y,[(1.95,2.85,0,2.1,'main')]);wall(X,0,X,Y,[(.6,2.0,.8,2.1,'win')])
    wall(4.4,0,4.4,Y,[(1.98,2.62,0,2.05,'door'),(2.86,3.66,0,2.05,'door')]);wall(4.4,2.74,X,2.74);wall(2.9,0,2.9,1.85);wall(2.9,1.85,4.4,1.85,[(.35,1.05,0,2.05,'door')])
    with at(3.86,4.4,-90):sofa(2.1)
    with at(2.2,4.35):rug(2.3,1.9);table(.45,.36);vase(.1,.05,.36);box(-.16,-.12,.36,.24,.17,.025,ACC,.004)
    with at(.5,5.15):plant(1.25)
    with at(.32,3.75,90):box(0,0,.12,1.5,.38,.38,CAB,.01);box(0,.05,.52,1.1,.04,.64,DK,.008);vase(-.6,0,.5)
    with at(4.0,5.5):lamp()
    with at(1.05,.4,180):kitchen(1.8)
    with at(1.55,1.95):dining(.95,.65,1)
    pendant(1.55,1.95);curtain(.55,5.62,.75);curtain(3.85,5.62,.7);rod(2.2,5.62,4.0)
    with at(6.6,4.55):bed(1.5)
    with at(5.45,5.4):nights()
    with at(8.28,3.8,-90):closet(1.5)
    curtain(5.35,5.62,.6);curtain(7.75,5.62,.6)
    with at(8.2,1.35,-90):desk()
    with at(5.2,.35):shelf()
    with at(6.6,1.3):rug(1.6,1.3)
    with at(4.75,2.2):plant(.7)
    with at(3.65,.92):bath(1.5,1.85)
    art(4.33,4.75,1.15,.55,.72,-90,'#e0a75c');art(4.33,4.05,1.15,.55,.72,-90,'#7d8f86')
    C=dict(a=((.45,2.35,1.22),(3.0,5.4,.92),20),b=((4.85,2.98,1.35),(7.4,5.1,.7),20),cut=((4.3,2.7),X,Y))
if name=='seongsu':
    X,Y=4.0,6.6;floor(X,Y)
    wall(0,Y,X,Y,[(.35,3.65,.12,2.25,'win')]);wall(0,0,X,0,[(1.95,2.8,0,2.1,'main')]);wall(0,0,0,Y);wall(X,0,X,Y);wall(1.65,0,1.65,2.2,[(1.35,2.05,0,2.05,'door')]);wall(0,2.2,1.65,2.2)
    with at(1.12,5.05,90):bed(1.35)
    with at(2.7,4.6):rug(1.7,2.2)
    with at(3.6,5.35,-90):desk(1.2)
    with at(3.3,3.65):table(.33,.45);vase(0,0,.45)
    with at(3.67,1.55,-90):kitchen(1.8)
    with at(.35,6.2):plant(1.15,CER)
    with at(.34,3.0,90):closet(1.0)
    with at(.3,4.0):nights()
    with at(3.55,6.25):lamp(1.45)
    with at(.83,1.1):bath(1.65,2.2)
    curtain(.28,6.42,.5);curtain(3.75,6.42,.45);rod(2,6.42,3.9);art(3.93,4.55,1.2,.6,.8,-90,'#e0a63c');art(.07,5.0,1.3,.9,.6,90,'#b5563c')
    C=dict(a=((2.75,2.0,1.35),(1.75,6.2,.95),19),b=((2.45,6.15,1.4),(2.75,1.2,.9),19),cut=((2,3.3),X,Y))
if name=='eunpyeong':
    X,Y=6.6,5.4;floor(X,Y)
    wall(0,Y,X,Y,[(.6,2.9,.55,2.15,'win'),(4.1,5.9,.75,2.1,'win')]);wall(0,0,X,0,[(5.4,6.2,.9,1.9,'win')]);wall(0,0,0,Y,[(1.9,2.75,0,2.1,'main')]);wall(X,0,X,Y)
    wall(3.6,0,3.6,Y,[(2.6,3.4,0,2.05,'door')]);wall(3.6,2.3,X,2.3);wall(5.1,0,5.1,2.3,[(.4,1.1,0,2.05,'door')]);
    with at(1.75,4.15):rug(2.6,1.9);dining(1.35,.8,2)
    pendant(1.75,4.15,1.5)
    with at(1.35,.4,180):kitchen(1.8)
    with at(3.4,4.75,-90):shelf(.9,1.6)
    with at(.45,4.95):plant(1.15)
    with at(3.25,2.95):plant(.75)
    with at(.35,3.3,90):box(0,0,.1,1.0,.36,.6,WD,.01);vase(-.25,0,.7);cyl(.2,0,.7,.07,.2,TER,bev=.02)
    curtain(.4,5.24,.5);curtain(3.05,5.24,.55);rod(1.75,5.24,3.1)
    with at(5.1,4.3):bed(1.4)
    with at(6.27,3.0,-90):closet(1.0)
    with at(4.05,5.0):nights()
    with at(4.35,1.15):bath(1.5,2.3)
    with at(5.95,1.95):shelf(1.0,1.4)
    art(.07,4.3,1.25,.7,.9,90,'#d8a94a')
    C=dict(a=((.5,1.35,1.4),(2.3,5.1,1.0),19),b=((3.95,2.6,1.4),(5.8,5.1,.75),19),cut=((3.3,2.7),X,Y))
if name=='sangam':
    X,Y=10.4,6.6;floor(X,Y)
    wall(0,Y,X,Y,[(.7,2.9,.6,2.15,'win'),(4.1,6.9,.08,2.25,'win'),(8.0,9.8,.7,2.15,'win')]);wall(0,0,X,0,[(2.35,3.2,0,2.1,'main'),(8.2,9.7,.8,2.1,'win')]);wall(0,0,0,Y);wall(X,0,X,Y)
    wall(3.6,3.3,3.6,Y,[(.15,.95,0,2.05,'door')]);wall(0,3.3,3.6,3.3);wall(2.0,0,2.0,3.3,[(2.2,2.95,0,2.05,'door')]);wall(7.4,0,7.4,Y,[(2.4,3.2,0,2.05,'door'),(3.6,4.4,0,2.05,'door')]);wall(7.4,3.4,X,3.4)
    with at(6.88,5.3,-90):sofa(2.2)
    with at(5.4,5.2):rug(2.5,2.2);table(.5,.34,WH);vase(.1,.1,.34)
    with at(3.92,5.55,90):box(0,0,.12,1.9,.36,.34,WD,.01);box(0,.05,.5,1.3,.04,.74,DK,.008);vase(-.8,0,.46)
    with at(4.05,6.2):plant(1.3,CER)
    with at(7.05,3.95):lamp()
    with at(5.2,.4,180):kitchen(2.4,fr=True)
    with at(5.5,2.35):dining(1.5,.8,2)
    pendant(5.15,2.35);pendant(5.85,2.35)
    curtain(3.95,6.42,.6);curtain(7.05,6.42,.5);rod(5.5,6.42,3.6)
    with at(1.7,5.35):bed(1.6)
    with at(.5,6.15):nights()
    with at(1.2,3.68,180):closet(2.0)
    curtain(.6,6.42,.5);curtain(3.0,6.42,.5)
    with at(9.2,5.4):bed(1.1)
    with at(7.8,5.9):shelf(.6,1.3)
    with at(10.05,1.8,-90):desk(1.3)
    with at(8.4,.35):shelf(1.2,1.6)
    with at(8.8,1.8):rug(1.7,1.5)
    with at(1.0,1.65):bath(2.0,3.3)
    art(7.33,5.65,1.2,.6,.8,-90,'#c98f6a');art(7.33,4.9,1.2,.6,.8,-90,'#7d8f9c')
    C=dict(a=((4.05,3.25,1.25),(6.0,6.3,.95),19),b=((5.5,6.2,1.35),(5.2,1,.85),19),cut=((5.2,3.3),X,Y))
XC=dict(mangwon=dict(c=((3.0,5.0,1.4),(1.2,.6,.9),19),d=((4.85,.75,1.4),(8.1,1.7,.75),19)),sangam=dict(c=((3.3,3.75,1.4),(1.3,6.1,.7),19),d=((7.75,3.0,1.4),(10.1,1.1,.75),19)),eunpyeong=dict(c=((2.95,5.0,1.4),(1.2,.6,.9),19)),seongsu=dict(c=((1.45,3.3,1.35),(3.7,6.0,.85),19)))
C.update(XC.get(name,{}))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background']
def light(t,loc,e,**k):
    d=bpy.data.lights.new('l',t);d.energy=e
    for a,b in k.items():setattr(d,a,b)
    o=bpy.data.objects.new('l',d);o.location=loc;sc.collection.objects.link(o);return o
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
def look(p,t):co.location=p;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
el,az=P['sun']
if shot=='cut':
    bg.inputs[0].default_value=rgb('#f7f3ec');bg.inputs[1].default_value=.75
    (cx,cy),a,b=C['cut'];cam.lens=70;s=max(a/ (W/H) if W/H<1.3 else a/(W/H),b*.95);s=max(a/(W/H),b);D=s*2.95+3.2;look((cx+D*.10,cy-D*.46,D*.88),(cx,cy-.05,.35))
    box(cx,cy,-.12,80,80,.05,mat('gd','#f3ede3',.9),0)
    su=light('SUN',(0,0,9),2.6,angle=.06);su.rotation_euler=(math.radians(38),math.radians(24),0)
else:
    box(X/2,Y/2,HT,X+.2,Y+.2,.06,mat('ce','#faf9f6',.9),0)
    bg.inputs[0].default_value=rgb('#dbe8f2');bg.inputs[1].default_value=2.6
    su=light('SUN',(0,0,9),7,angle=.012,color=(1,.9,.76));d=Vector((math.sin(math.radians(az))*math.cos(math.radians(el)),-math.cos(math.radians(az))*math.cos(math.radians(el)),-math.sin(math.radians(el))));su.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    for i in range(16):
        h=random.uniform(2,9);box(-22+i*3.6,Y+26+random.uniform(0,12),-7 if name in('seongsu','sangam') else -4,random.uniform(2.4,3.4),4,h,mat('bd%d'%(i%3),['#d9cfc4','#c9c2ba','#e3ddd4'][i%3],.9),0)
    p,t,f=C[shot];cam.lens=f;cam.sensor_width=36;cam.sensor_fit='HORIZONTAL';look(p,t);co.rotation_euler[0]=math.radians(81)
    lx,ly=(p[0]+t[0])/2,(p[1]+t[1])/2;o=light('AREA',(lx,ly,HT-.05),26,size=2.2,color=(1,.95,.88))
if shot=='cut':
    from bpy_extras.object_utils import world_to_camera_view as wc
    import json
    sc.render.resolution_x=W;sc.render.resolution_y=H;bpy.context.view_layer.update()
    RM=dict(mangwon=[('거실',2.2,4.3,4.4,3.4,0),('주방',1.5,1.1,2.9,1.9,0),('욕실',3.65,.9,1.5,1.85,None),('방 1',6.5,4.3,4.2,3.0,1),('방 2',6.5,1.4,4.2,2.7,None)],seongsu=[('방',2.1,4.5,4.0,4.4,0),('주방',2.8,1.4,2.3,2.2,1),('욕실',.8,1.1,1.6,2.2,None)],eunpyeong=[('거실',1.8,3.9,3.6,3.4,0),('주방',1.7,1.1,3.6,2.0,None),('방',5.1,3.9,3.0,3.1,1),('욕실',4.35,1.1,1.5,2.3,None),('창고',5.85,1.1,1.5,2.3,None)],sillim=[('방',1.7,4.3,3.4,3.9,0),('주방',2.6,1.4,1.8,1.8,1),('욕실',.75,.95,1.5,1.9,None)],nowon=[('거실',1.9,5.6,3.9,2.9,0),('주방',1.6,3.1,3.9,2.0,None),('방 1',5.6,5.3,3.5,3.4,1),('방 2',5.6,1.7,3.5,3.6,None),('욕실',.87,.95,1.75,1.9,None)],sangam=[('거실',5.5,5.1,3.8,3.0,0),('주방',5.3,1.7,3.8,3.6,1),('방 1',1.8,5.0,3.6,3.3,None),('방 2',8.9,5.1,3.0,3.2,None),('방 3',8.9,1.7,3.0,3.4,None),('욕실',1.0,1.7,2.0,3.3,None)])[name]
    json.dump([[a,round(100*wc(sc,co,Vector((x,y,.3))).x,1),round(100-100*wc(sc,co,Vector((x,y,.3))).y,1),w,d,ph]for a,x,y,w,d,ph in RM],open(f'/tmp/out/{name}.json','w'),ensure_ascii=False)
sc.render.engine='CYCLES';c=sc.cycles;c.samples=SPP;c.use_denoising=True;c.max_bounces=7;c.diffuse_bounces=5;c.sample_clamp_indirect=6;c.use_adaptive_sampling=True;c.adaptive_threshold=.03
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.55 if shot!='cut' else .35
sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=86;sc.render.filepath=f'/tmp/out/{name}-{shot}.jpg';bpy.ops.render.render(write_still=True)
