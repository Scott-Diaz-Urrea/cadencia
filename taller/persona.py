import numpy as np,json,base64,re,sys
MUJER='mujer' in sys.argv   # python persona.py [mujer]

V=[];F=[];G=[];VT=[];FT=[];g=''

for l in open('base.obj'):

    if l[:2]=='v ':V.append([float(x) for x in l.split()[1:4]])

    elif l[:2]=='g ':g=l.split()[1]

    elif l[:3]=='vt ':VT.append([float(x) for x in l.split()[1:3]])

    elif l[:2]=='f ':F.append([int(x.split('/')[0])-1 for x in l.split()[1:]]);FT.append([int(x.split('/')[1])-1 for x in l.split()[1:]]);G.append(g)

V=np.array(V)

def tg(f,k):

    for l in open(f):

        if l[0]!='#' and l.strip():

            a=l.split();V[int(a[0])]+=k*np.array([float(x) for x in a[1:4]])

if MUJER:
    for f in('caucasian','african','asian'):tg(f+'-female-young.target',{'caucasian':.5,'african':.2,'asian':.3}[f])
    tg('universal-female-young-maxmuscle-averageweight.target',.42);tg('universal-female-young-maxmuscle-minweight.target',.3);tg('universal-female-young-averagemuscle-minweight.target',.12);tg('propf.target',.5)
else:
  for f in('caucasian','african','asian'):tg(f+'-male-young.target',{'caucasian':.5,'african':.2,'asian':.3}[f])


  tg('universal-male-young-maxmuscle-averageweight.target',.52);tg('universal-male-young-maxmuscle-minweight.target',.48);tg('prop.target',.55)

S=json.load(open('default.mhskel'));JT=S['joints'];BN=S['bones'];W=json.load(open('default_weights.mhw'))['weights']

def jt(b,e):

    n=BN[b][e];return V[JT[n]].mean(0)

# escala: 172 unidades de alto, suelo en 0

body=sorted({i for f,q in zip(F,G) if q=='body' for i in f})

y0,y1=V[body][:,1].min(),V[body][:,1].max();k=172/(y1-y0);V=(V-[0,y0,0])*k

P={b:(jt(b,'head'),jt(b,'tail')) for b in BN}

HU=['pelvis','esp','pecho','cuello','cabeza']+[a+s for s in'LR' for a in('clav','ua0','ua1','fa0','fa1','mano','glu','mu0','mu1','pi0','pi1','pie','dedos')]

if MUJER:HU.append('cola')
def dest(b):

    s=b[-1] if b[-2:] in('.L','.R') else '';n=b[:-2] if s else b

    if n in('root','spine05'):return'pelvis'

    if n in('spine04','spine03'):return'esp'

    if n in('spine02','spine01','breast'):return'pecho'

    if n.startswith('neck'):return'cuello'

    m={'clavicle':'clav','shoulder01':'clav','upperarm01':'ua0','upperarm02':'ua1','lowerarm01':'fa0','lowerarm02':'fa1','wrist':'mano','pelvis':'glu','upperleg01':'mu0','upperleg02':'mu1','lowerleg01':'pi0','lowerleg02':'pi1','foot':'pie'}

    if n in m:return m[n]+s

    if n.startswith(('metacarpal','finger')):return'mano'+s

    if n.startswith('toe'):return'dedos'+s

    return'cabeza'

N=len(V);WM=np.zeros((N,len(HU)));FW={}

for b,l in W.items():

    d=HU.index(dest(b))

    for i,w in l:WM[int(i),d]+=w

    if b.startswith('finger'):

        a=np.zeros(N)

        for i,w in l:a[int(i)]=w

        FW[b]=a

nrm=lambda v:v/np.linalg.norm(v)

def rot(ax,t):

    x,y,z=nrm(ax);c,s=np.cos(t),np.sin(t);C=1-c

    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])

# mano cerrada: flexiona cada falange (cinemática directa con los pesos originales)

def cerrar(k):

    U=V.copy()

    for s in'LR':

        w=P['wrist.'+s][0];mid=P['finger3-1.'+s][0];idx=P['finger2-1.'+s][0];pin=P['finger5-1.'+s][0]

        y=nrm(mid-w);lat=nrm(idx-pin);pal=np.cross(y,lat);pal=nrm(pal)

        th=P['finger1-3.'+s][1]

        if np.dot(pal,th-w)<0:pal=-pal   # el pulgar queda del lado de la palma

        D=np.zeros((N,3))

        for f in range(1,6):

            T=np.eye(4);angs=(np.array([.95,1.35,.75]) if f>1 else np.array([.35,.45,.5]))*k

            prev=[]

            for q in range(1,4):

                b=f'finger{f}-{q}.{s}';o,t=P[b];d=nrm(t-o)

                ax=np.cross(d,pal) if f>1 else np.cross(d,nrm(pal*.9-lat*.75))

                R=np.eye(4);r=rot(ax,angs[q-1]);R[:3,:3]=r;R[:3,3]=o-r@o;T=T@R

                D+=FW[b][:,None]*((V@T[:3,:3].T+T[:3,3])-V)

        U=U+D

    return U

VG=cerrar(1.);VR=cerrar(.28)

# marcos de reposo de cada hueso: origen, eje y (a lo largo), frente z

Fz=np.array([0,0,1.])

def mk(a,b,fr=Fz):

    y=b-a;L=np.linalg.norm(y);y=y/L;z=nrm(fr-y*np.dot(fr,y));x=np.cross(y,z);return[*map(float,np.concatenate([a,x,y,z])),float(L)]

R={}

hip=(P['upperleg01.L'][0]+P['upperleg01.R'][0])/2;sho=(P['upperarm01.L'][0]+P['upperarm01.R'][0])/2

R['pelvis']=mk(hip,hip+[0,1,0]);R['esp']=mk(P['spine04'][0],P['spine04'][0]+[0,1,0]);R['pecho']=mk(P['spine02'][0],P['spine02'][0]+[0,1,0]);R['cuello']=mk(P['neck01'][0],P['neck01'][0]+[0,1,0]);R['cabeza']=mk(P['head'][0],P['head'][0]+[0,1,0])

for s in'LR':

    q=lambda b,e=0:P[b+'.'+s][e]

    sh,el,wr,hp,kn,an=q('upperarm01'),q('lowerarm01'),q('wrist'),q('upperleg01'),q('lowerleg01'),q('foot')

    R['clav'+s]=mk(q('clavicle'),sh);R['ua0'+s]=R['ua1'+s]=mk(sh,el);R['fa0'+s]=R['fa1'+s]=mk(el,wr)

    mid=(q('finger3-1')+q('finger4-1'))/2;lat=q('finger2-1')-q('finger5-1');R['mano'+s]=mk(wr,mid,lat)

    R['glu'+s]=R['mu0'+s]=R['mu1'+s]=mk(hp,kn);R['pi0'+s]=R['pi1'+s]=mk(kn,an);toe=q('toe3-1');toe2=np.array([toe[0],an[1],toe[2]]);R['pie'+s]=mk(an,toe,np.array([0,1.,0]));R['dedos'+s]=mk(toe,q('toe3-1',1),np.array([0,1.,0]))

if MUJER:R['cola']=mk(P['head'][0],P['head'][0]+[0,1,0])
print('hip',hip.round(1),'sho',sho.round(1),P['upperarm01.L'][0].round(1));print({b:round(R[b][-1],1) for b in('ua0L','fa0L','mu0L','pi0L','manoL','clavL')},'cabeza',R['cabeza'][:3])

# ---- piezas: piel, short, zapatos, pelo, ojos

nor=np.zeros((N,3));BF=[f for f,q in zip(F,G) if q=='body']

def normales(U):

    n=np.zeros((N,3))

    for f in BF:

        a,b,c,d=(U[i] for i in f);m=np.cross(c-a,d-b)

        for i in f:n[i]+=m

    return n/np.maximum(1e-9,np.linalg.norm(n,axis=1))[:,None]

nor=normales(V)

dom=WM.argmax(1);c=lambda n:HU.index(n)

hd=R['cabeza'];kn=P['lowerleg01.L'][0][1];hy=hip[1]

EA=float(P['upperarm01.L'][0][0])/19.68
# ---- músculos por zona (ángulo alrededor del hueso: 0 al frente, 90 hacia afuera, 180 atrás)

MU=['','pecho','delA','delL','delP','dorsal','espalda','lumbar','biceps','triceps','antebrazo','abdomen','gluteo','cuads','isquios','aductor','gemelo']

st=lambda x,a,b,s:min(1,max(0,(x-a)/s+.5))*min(1,max(0,(b-x)/s+.5))

def musc(i):

    p=V[i];s='L' if p[0]>0 else 'R';sg=1 if p[0]>0 else -1;d=HU[dom[i]];b=d.rstrip('LR');n=nor[i];o=[]

    def loc(b):

        r=np.array(R[b+s]);a,X,Y,Zz,L=r[:3],r[3:6],r[6:9],r[9:12],r[12];v=p-a;t=v@Y/L;q=v-(v@Y)*Y;return t,np.degrees(np.arctan2(q@X*(1 if (X[0]*sg)>0 else -1),q@Zz))

    ax=abs(p[0])/EA;y=p[1];sy=sho[1];hyy=hip[1]

    fr=n[2]

    if b in('ua0','ua1','clav','fa0'):

        t,a=loc('ua0')

        if t<.62 and (ax>14.5):

            w=st(t,-.35,.46,.12)

            o+=[('delA',w*st(a,-64,6,20)),('delL',w*st(a,6,118,20)),('delP',w*(st(a,118,200,22)+st(a,-200,-120,22)))]

        if b!='clav':o+=[('biceps',st(t,.36,.97,.12)*st(a,-78,66,24)),('triceps',st(t,.2,.93,.12)*(st(a,80,190,22)+st(a,-190,-88,22)))]

    if b in('fa0','fa1'):

        t,a=loc('fa0');o+=[('antebrazo',st(t,.02,.72,.16))]

    if b in('pecho','clav','esp','ua0','pelvis','glu','cuello'):

        o+=[('pecho',st(y,sy-22,sy+4.5,3.5)*(1 if fr>.12 else 0)*st(ax,.9,18.5,2.2))]

        if fr<.25:

            o+=[('espalda',max(st(y,sy-15,sy+9,4)*st(ax,.4,14.5-max(0,sy-8-y)*.9,3),st(y,sy+1,sy+13,3)*st(ax,.4,14,3)*(1 if fr<.15 else 0)))]

            o+=[('dorsal',st(y,sy-39,sy-8,4)*st(ax,max(1.2,3+(sy-22-y)*.05),22,2.4)*(1 if p[2]<sho[2]+4 else 0))]

            o+=[('lumbar',st(y,hyy+7,hyy+25,4)*st(ax,.5,6.5,2)*(1 if fr<0 else 0))]

        o+=[('abdomen',st(y,hyy+5,sy-21,4)*st(ax,.5,7.6,2.2)*(1 if fr>.3 else 0))]

    if b in('pelvis','glu','mu0','esp'):

        o+=[('gluteo',st(y,hyy-5,hyy+10,4)*st(ax,11.5,22,2.5)*(1 if fr<.62 else 0)),('gluteo',st(y,hyy-9.5,hyy+10,4)*st(ax,.6,19,2)*(1 if fr<.12 else max(0,1-(fr-.12)*5)))]

    if b in('mu0','mu1','glu','pi0'):

        t,a=loc('mu0')

        o+=[('cuads',st(t,.12,.97,.1)*st(a,-48,98,20)),('isquios',st(t,.24,.95,.1)*(st(a,118,200,18)+st(a,-200,-122,18))),('aductor',st(t,.06,.62,.1)*st(a,-118,-54,20))]

    if b in('pi0','pi1','mu1'):

        t,a=loc('pi0');o+=[('gemelo',st(t,.05,.56,.1)*(st(a,88,200,24)+st(a,-200,-80,24)))]

    if not o:return 0,0

    m,w=max(o,key=lambda x:x[1]);return(MU.index(m),w) if w>.04 else(0,0)

MM=[musc(i) if i in set(body) else (0,0) for i in range(N)] if False else None

bs=set(body);MM=[musc(i) if i in bs else(0,0) for i in range(N)]



# corte limpio de la ropa: un campo por prenda; los triángulos se parten justo en el borde

ey=P['eye.L'][0];VT=np.array(VT)

# relieve: qué tan hundido está cada vértice respecto de sus vecinos (marca los surcos entre músculos)

vec=[set() for _ in range(N)]

for f in BF:

    for x,y in zip(f,f[1:]+f[:1]):vec[x].add(y);vec[y].add(x)

# masa y definicion: cada musculo crece hacia afuera y se acentua el relieve (no en cara, manos ni pies)

bl=[i for i in body if vec[i]]

def suav(x,n):

    x=x.copy()

    for _ in range(n):

        q=x.copy()

        for i in bl:q[i]=x[i]*.4+x[list(vec[i])].mean(0)*.6

        x=q

    return x

# pesos de hombro, axila y cadera repartidos para que la piel no se quiebre al subir el brazo o sentarse

zonaS=WM[:,[c(x+s_) for x in('clav','ua0') for s_ in'LR']].sum(1)*(1-WM[:,c('cabeza')])*(1-WM[:,c('cuello')])

zonaC=WM[:,[c(x+s_) for x in('glu','mu0') for s_ in'LR']].sum(1)

def expande(z,n):

    z=(z>.12).astype(float)

    return suav(z,n)

mz_=np.clip(expande(zonaS,4)+.7*expande(zonaC,3),0,1)

WS=WM.copy()

for _ in range(9):

    q=WS.copy()

    for i in bl:

        if mz_[i]>.05:q[i]=WS[i]*(1-.55*mz_[i])+WS[list(vec[i])].mean(0)*.55*mz_[i]

    WS=q

# el centro del cuerpo sigue simétrico y no mezcla pierna izquierda con derecha

for s_,sg in(('L',1),('R',-1)):

    cc=[c(x+s_) for x in('glu','mu0','mu1','clav','ua0')]

    for i in bl:

        if V[i][0]*sg<-.6:WS[i][cc]=0

WM[bl]=WS[bl]/WS[bl].sum(1)[:,None]

GF=.5 if MUJER else 1.
GAN={'pecho':1.1,'delA':1.15,'delL':1.35,'delP':1.1,'dorsal':1.25,'espalda':.6,'biceps':1.15,'triceps':1.2,'antebrazo':.5,'cuads':1.0,'isquios':.7,'gluteo':.5,'gemelo':.8}

g_=suav(np.array([GAN.get(MU[int(m)],0)*w for m,w in MM]),3)

fija=np.array([WM[i][[c('cabeza'),c('manoL'),c('manoR'),c('pieL'),c('pieR'),c('dedosL'),c('dedosR')]].sum()+.6*WM[i][c('cuello')] for i in range(N)])

lib=suav(np.clip(1-fija*1.6,0,1),2)*np.clip((V[:,1]-10)/6,0,1);lib[P['eye.L'][0][1]-9<V[:,1]]=0

DM=(V-suav(V,7))*((.6 if MUJER else 1.15)*lib)[:,None]+nor*(g_*GF*lib)[:,None]

esb=np.zeros(N,bool);esb[bl]=True;DM[~esb]=0

V=V+DM;VG=VG+DM;VR=VR+DM
if MUJER:   # la tela del top comprime y alisa: sin detalle debajo
    y_=V[:,1]-sho[1];zt=suav(((y_>-27)&(y_<-6)&(V[:,2]>sho[2]-1)&(np.abs(V[:,0])<float(P['upperarm01.L'][0][0])*1.02)&(WM[:,[c('mano'+s) for s in'LR']+[c('fa0'+s) for s in'LR']+[c('ua1'+s) for s in'LR']].sum(1)<.3)).astype(float),3)
    zt[np.setdiff1d(np.arange(N),bl)]=0
    for _ in range(26):
        q=V.copy()
        for i in bl:
            if zt[i]>.02:q[i]=V[i]*(1-.6*zt[i])+V[list(vec[i])].mean(0)*.6*zt[i]
        d_=q-V;V=q;VG=VG+d_;VR=VR+d_
    # superficie lisa y pareja en el busto: se reemplaza por una curva ajustada a su contorno
    bA=np.array([i for i in bl if zt[i]>.3 and V[i][2]>sho[2]+3])
    for sg in(1,-1):
        L_=bA[V[bA,0]*sg>3];ap=V[L_[V[L_,2].argmax()]].copy();ap[1]-=.6
        for ra,rb in((3.2,7.5),(4.6,9)):
            d=np.hypot(V[L_,0]-ap[0],V[L_,1]-ap[1]);m=(d>ra)&(d<rb);B_=lambda P:np.stack([np.ones(len(P)),P[:,0]-ap[0],P[:,1]-ap[1],(P[:,0]-ap[0])**2,(P[:,1]-ap[1])**2,(P[:,0]-ap[0])*(P[:,1]-ap[1])],1)
            k_=np.linalg.lstsq(B_(V[L_][m]),V[L_][m][:,2],rcond=None)[0];w_=np.clip((rb-d)/(rb-ra),0,1);w_=w_*w_*(3-2*w_)
            dz=(B_(V[L_])@k_-V[L_,2])*w_
            for Q_ in(V,VG,VR):Q_[L_,2]+=dz
nor=normales(V)

hund=np.zeros(N);U=V.copy()

bl=[i for i in body if vec[i]]

for paso in range(10):

    Q=U.copy()

    for i in bl:Q[i]=U[list(vec[i])].mean(0)

    U=Q

    if paso in(2,5,9):hund+=np.einsum('ij,ij->i',U-V,nor)/(1+paso*.35)

hund=np.clip(hund/1.1,-1,1)

fu={};rep=[];ruv=[]

def exp_(i,t):

    if(i,t) not in fu:fu[i,t]=len(rep);rep.append(i);ruv.append(VT[t])

    return fu[i,t]

BT=[[exp_(i,t) for i,t in zip(f,tt)] for f,tt,q in zip(F,FT,G) if q=='body']

A={'V':V[rep],'VG':VG[rep],'VR':VR[rep],'W':WM[rep],'n':nor[rep],'uv':np.array(ruv),'h':hund[rep],'mm':np.array([[m,w] for m,w in MM])[rep]}

A={k:list(v) for k,v in A.items()};A['b']=list(rep);cor={}

edge={}

def corta(T,campo):

    dentro=[];fuera=[];fv={}

    def fc(i):

        if i not in fv:

            x=campo(i);fv[i]=x if abs(x)>1e-6 else 1e-6

        return fv[i]

    def cr(i,j):

        k=(min(i,j),max(i,j),id(campo))

        if k in edge:return edge[k]

        t=fc(i)/(fc(i)-fc(j));q=len(A['V'])

        A['b'].append(cor.setdefault((min(A['b'][i],A['b'][j]),max(A['b'][i],A['b'][j]),id(campo)),N+len(cor)))

        for n in('V','VG','VR','W','n','uv','h'):A[n].append(A[n][i]*(1-t)+A[n][j]*t)

        A['mm'].append(A['mm'][i] if t<.5 else A['mm'][j]);edge[k]=q;fv[q]=0;return q

    for t in T:

        s=[fc(i)>0 for i in t];n=sum(s)

        if n==3:dentro.append(t);continue

        if n==0:fuera.append(t);continue

        solo=(n==1);k=s.index(solo);i,j,l=t[k],t[(k+1)%3],t[(k+2)%3];p,q=cr(i,j),cr(i,l)

        (dentro if solo else fuera).append((i,p,q));(fuera if solo else dentro).extend([(p,j,l),(p,l,q)])

    return dentro,fuera

def cshort(i):

    p=A['V'][i];w=A['W'][i]

    if w[[c(x+s) for x in('ua0','ua1','fa0','fa1','mano') for s in'LR']].sum()>.3:return-5

    ab=p[2]+.7

    return min(hy+10.5+(ab*-.06 if ab>0 else min(3.2,-ab*.3))-p[1],p[1]-(hy-21+.12*(abs(p[0])-10)))

def ctop(i):
    p=A['V'][i];w=A['W'][i];ax=abs(p[0]);y=p[1]-sho[1]
    if w[[c(x+s) for x in('ua1','fa0','fa1','mano') for s in'LR']].sum()>.3:return-5
    sisa=HOM-3.2+max(0,-y-5)*.62-ax                        # deja libre el hombro
    if w[c('cabeza')]>.3:return-5
    u=min(1,max(0,(p[2]-sho[2]+5)/8));y0=-4.5-4.5*u*u*(3-2*u)  # escote en U: atrás más alto que adelante
    cue=((ax/6.8)**2-min(1,(y-y0)/5))*3.5
    return min(y+BAJO,sisa,cue)
def cpelo(i):

    p=A['V'][i]

    if A['W'][i][c('cabeza')]<.55:return-5

    y,z,x=p[1]-ey[1],p[2]-ey[2],abs(p[0])

    fr=5.9+.9*np.cos(min(1,x/6)*1.57)*-.6+max(0,-z-1.5)*0      # línea de la frente

    if z>-5.2-max(0,0):b=y-(fr-max(0,(x-4.6))*.2)

    else:b=y-(5.0-(-z-5.2)*1.15 if z>-9.2 else max(-6.2,.4-(-z-9.2)*1.9))

    if x>7.55 and -5.2<y<3 and -13<z<-5:b=min(b,-.2)        # orejas

    return b

def cpie(i):

    p=A['V'][i];w=A['W'][i];

    return CORTE-p[1] if w[[c(x+s) for x in('pie','dedos','pi0','pi1') for s in'LR']].sum()>.5 else -5

CORTE=20.2;HOM=float(P['upperarm01.L'][0][0]);BAJO=28.5

T=[t for f in BT for t in((f[0],f[1],f[2]),(f[0],f[2],f[3]))]

_,T=corta(T,cpie);SH_,T=corta(T,cshort)
TO_=[]
if MUJER:TO_,T=corta(T,ctop)
PI=T;nSH=len(SH_);SH_=SH_+TO_

borde={i for t in PI for i in t}

pos=[];posG=[];posR=[];sk=[];sw=[];mu=[];mw=[];uv=[];wd=[];oc=[];soldado={};tri=[[] for _ in range(7)];mp={}

def pon(p,g,r,w,m,u=(0,0),k=None,h=0):

    uv.append(u);wd.append(soldado.setdefault(k if k is not None else('u',len(pos)),len(soldado)));oc.append(int(128+h*127))

    pos.append(p);posG.append(g);posR.append(r);o=np.argsort(-w)[:4];x=w[o];x=x/max(1e-9,x.sum());q=np.round(x*255).astype(int);q[0]+=255-q.sum();sk.append(o);sw.append(q);mu.append(int(m[0]));mw.append(int(m[1]*255));return len(pos)-1

def ver(i,z,off):

    if(i,z) not in mp:

        d=A['n'][i];d=d/max(1e-9,np.linalg.norm(d))*off;mp[i,z]=pon(A['V'][i]+d,A['VG'][i]+d,A['VR'][i]+d,A['W'][i],A['mm'][i],A['uv'][i],(A['b'][i],z,off),A['h'][i])

    return mp[i,z]

for z,L,off in((0,PI,0),(1,SH_,.7)):

    for t in L:

        tri[z]+=[ver(i,z,off) for i in t]

        if z==3 or z and any(i in borde for i in t):tri[0]+=[ver(i,0,0) for i in t]

        if any(i in borde for i in t) and off>.3:   # canto de la tela

            e=[i for i in t if i in borde]

            if len(e)==2:

                k=[t.index(x) for x in e];x,y=(e if (k[1]-k[0])%3==1 else e[::-1]);u=(z,off),(z+10,-.3);tri[z]+=[ver(y,*u[0]),ver(x,*u[0]),ver(x,*u[1]),ver(y,*u[0]),ver(x,*u[1]),ver(y,*u[1])]



# piezas de MakeHuman ajustadas al cuerpo (.mhclo): zapatillas, pelo, cejas y ojos

def prenda(ruta,z):

    vs=[];esc=[1,1,1];mod=False

    for l in open(ruta+'.mhclo',encoding='utf8'):

        a=l.split()

        if not a:continue

        if a[0] in('x_scale','y_scale','z_scale'):

            e='xyz'.index(a[0][0]);esc[e]=abs(V[int(a[1])][e]-V[int(a[2])][e])/float(a[3])

        elif a[0]=='verts':mod=True

        elif mod and a[0].isdigit():

            vs.append(([int(a[0])]*3,[1,0,0],[0,0,0]) if len(a)<9 else([int(x) for x in a[:3]],[float(x) for x in a[3:6]],[float(x) for x in a[6:9]]))

        elif mod and vs:mod=False

    vt=[];caras=[]

    for l in open(ruta+'.obj'):

        if l[:3]=='vt ':vt.append([float(x) for x in l.split()[1:3]])

        elif l[:2]=='f ':caras.append([(int(x.split('/')[0])-1,int(x.split('/')[1])-1) for x in l.split()[1:]])

    esc=np.array(esc);PP=[];WW=[]

    for i,w,o in vs:

        PP.append(sum(V[a]*b for a,b in zip(i,w))+np.array(o)*esc);x=np.maximum(sum(WM[a]*b for a,b in zip(i,w)),0)

        if x.sum()<1e-6 or z in(3,4,5,6):x=np.zeros(len(HU));x[c('cabeza')]=1

        WW.append(x)

    if MUJER and z==3:   # la cola de caballo cuelga de su propio hueso
        pa=list(range(len(vs)))
        def rz(x):
            while pa[x]!=x:x=pa[x]
            return x
        for f in caras:
            for q in f[1:]:pa[rz(q[0])]=rz(f[0][0])
        gr={}
        for i in range(len(vs)):gr.setdefault(rz(i),[]).append(i)
        QP=np.array(PP);cl=[i for g in gr.values() if QP[g][:,1].min()<148 for i in g];yT=QP[cl][:,1].max();print('cola',len(cl),yT)
        R['cola']=mk(np.array([0,yT-1.2,QP[cl][:,2].max()-1.2]),np.array([0,yT,QP[cl][:,2].max()-1.2]))
        for i in cl:
            w=min(1,max(0,(yT-.6-QP[i][1])/3));WW[i][:]=0;WW[i][c('cola')]=w;WW[i][c('cabeza')]=1-w
    print(ruta,len(vs),'y',round(min(p[1] for p in PP),1),round(max(p[1] for p in PP),1),esc.round(3));m={}

    for f in caras:

        q=[]

        for i,t in f:

            if(i,t) not in m:m[i,t]=pon(PP[i],PP[i],PP[i],WW[i],(0,0),vt[t],(ruta,i))

            q.append(m[i,t])

        tri[z]+=[q[0],q[1],q[2]]+([q[0],q[2],q[3]] if len(q)>3 else [])

MZ='../mhz/x/'

prenda(MZ+'clothes/shoes06/shoes06',2);prenda(MZ+('hair/ponytail01/ponytail01' if MUJER else 'hair/short01/short01'),3);prenda(MZ+'eyes/low-poly/low-poly',4);prenda(MZ+'eyebrows/eyebrow001/eyebrow001',5);prenda(MZ+'eyelashes/eyelashes01/eyelashes01',6)

pos=np.array(pos);Q=180.

b64=lambda a:base64.b64encode(a.tobytes()).decode()

dif=np.where(np.abs(np.array(posG)-pos).max(1)>.004)[0]

eye=[P['eye.'+s][0].round(2).tolist() for s in'LR']

out={'huesos':HU,'reposo':[[round(x,4) for x in R[h]] for h in HU],'mus':MU,'q':Q,'ojos':eye,'top':MUJER,'cad':hip.round(3).tolist(),'homX':round(float(P['upperarm01.L'][0][0]),2),'homY':round(float(sho[1]),2),

 'pos':b64((pos*Q).round().astype('<i2')),'ih':b64(dif.astype('<u2')),'pg':b64((np.array(posG)[dif]*Q).round().astype('<i2')),'pr':b64((np.array(posR)[dif]*Q).round().astype('<i2')),

 'sk':b64(np.array(sk).astype('u1')),'sw':b64(np.array(sw).astype('u1')),'mu':b64(np.array(mu).astype('u1')),'mw':b64(np.array(mw).astype('u1')),'uv':b64((np.array(uv)*32767).round().clip(0,32767).astype('<u2')),'wd':b64(np.array(wd).astype('<u2')),'oc':b64(np.array(oc).astype('u1')),'gr':[len(t) for t in tri],'tri':b64(np.array(sum(tri,[])).astype('<u2'))}

s='// Cuerpo humano: malla base de MakeHuman (dominio público, CC0), con proporciones, ropa y zonas musculares calculadas para Cadencia.\n// Generado; no editar a mano.\n'+('const PERSONA_M=' if MUJER else 'const PERSONA=')+json.dumps(out,separators=(',',':'))+';\n'

open('persona_m.js' if MUJER else 'persona.js','w',encoding='utf8').write(s);print(len(pos),'vértices',[len(t)//3 for t in tri],len(s)//1024,'KB')





from PIL import Image,ImageFilter

import io

# relieve fino: surcos entre músculos pintados sobre la piel (abdomen, muslo, brazo, gemelo)

TR=1024;hx=np.zeros((TR,TR));cub=np.zeros((TR,TR),bool)

gs=lambda x,w:np.exp(-(x/w)**2);en=lambda x,a,b,s:1/(1+np.exp(-(x-a)/s))/(1+np.exp((x-b)/s))

def surco(p,n,zn,sg):

    h=np.zeros(len(p));ax=np.abs(p[:,0]);t=(p[:,1]-hip[1])/(sho[1]-hip[1])

    if zn=='tronco':

        fr=en(n[:,2],.3,9,.07);u=t+.0035*ax          # las inserciones suben hacia afuera

        semi=4.6+3.2*np.clip((t-.02)/.3,0,1)

        h-=fr*en(t,.07,.57,.015)*(.8*gs(ax,.8)+.62*gs(ax-semi,1.15))

        for q,k in((.27,.55),(.385,.68),(.49,.62)):h-=fr*k*gs(u-q,.0135)*en(ax,.6,semi-.4,.3)

        # serrato: dedos en diagonal en el costado

        d=t*47-(ax-9)*-.75;h-=.24*en(t,.52,.7,.02)*en(ax,10.2,15.5,.4)*en(n[:,2],-.15,.85,.08)*gs((d%3.6)-1.8,.62)

        # columna y borde de los lumbares

        at=en(-n[:,2],.3,9,.07);h-=at*en(t,.12,.9,.03)*.3*gs(ax,.9)+at*en(t,.1,.42,.03)*.45*gs(ax-6.6,1.1)

    else:

        s_='L' if sg>0 else 'R';r=np.array(R[{'muslo':'mu0','pierna':'pi0','brazo':'ua0'}[zn]+s_]);v=p-r[:3];L=r[12];k=v@r[6:9]/L;q=v-np.outer(v@r[6:9],r[6:9]);sx=1 if r[3]*sg>0 else -1

        a=np.degrees(np.arctan2(q@r[3:6]*sx,q@r[9:12]));da=lambda c:(a-c+180)%360-180

        if zn=='muslo':

            h-=.7*en(k,.3,.86,.04)*gs(da(30-14*(k-.5)),7)+.75*en(k,.45,.88,.04)*gs(da(-24+20*(k-.6)),7)+.45*en(k,.3,.9,.04)*gs(da(100),8)+.5*en(k,.3,.9,.05)*gs(da(180),8)

        if zn=='pierna':

            h-=.7*en(k,.08,.46,.03)*gs(da(180),8)+.7*gs(k-(.5-.0009*np.abs(da(180))),.022)*(np.abs(da(180))<75)+.4*en(k,.1,.75,.05)*gs(da(22),8)

        if zn=='brazo':

            h-=.6*en(k,.42,.92,.04)*(gs(da(76),9)+gs(da(-84),9))+.55*en(k,.4,.74,.03)*gs(da(172),10)+.6*en(k,.05,.42,.04)*(gs(da(22),7)+gs(da(112),7))+.5*gs(k-.47+.0011*np.abs(da(66)),.03)*(np.abs(da(66))<75)

    return h

ZN={'pecho':'tronco','esp':'tronco','pelvis':'tronco','mu0':'muslo','mu1':'muslo','pi0':'pierna','pi1':'pierna','ua0':'brazo','ua1':'brazo'}

for f,tt,q in zip(F,FT,G):

    if q!='body':continue

    b=HU[int(WM[f].sum(0).argmax())];zn=ZN.get(b if b in ZN else b[:-1])

    if not zn:continue

    for T_ in((0,1,2),(0,2,3)):

        P3=V[[f[i] for i in T_]];N3=nor[[f[i] for i in T_]];uvs=np.array([VT[tt[i]] for i in T_])*[TR,-TR]+[0,TR]

        x0,y0_=np.floor(uvs.min(0)-1).astype(int);x1,y1_=np.ceil(uvs.max(0)+1).astype(int);x0,y0_=max(0,x0),max(0,y0_);x1,y1_=min(TR,x1),min(TR,y1_)

        if x1<=x0 or y1_<=y0_:continue

        gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0_,y1_)+.5);M_=np.array([[uvs[1][0]-uvs[0][0],uvs[2][0]-uvs[0][0]],[uvs[1][1]-uvs[0][1],uvs[2][1]-uvs[0][1]]])

        de=np.linalg.det(M_)

        if abs(de)<1e-9:continue

        w=np.linalg.inv(M_)@np.stack([gx.ravel()-uvs[0][0],gy.ravel()-uvs[0][1]]);B=np.stack([1-w[0]-w[1],w[0],w[1]],1);ok=(B>-.06).all(1)

        if not ok.any():continue

        B=B[ok];xi=(gx.ravel()[ok]-.5).astype(int);yi=(gy.ravel()[ok]-.5).astype(int)

        hx[yi,xi]=surco(B@P3,B@N3,zn,1 if P3[:,0].mean()>0 else -1);cub[yi,xi]=True

hx=np.clip(hx,-1,0);rel=Image.fromarray(((hx+1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.1))

def img(f,t,q=80,alfa=False):

    a=Image.open(MZ+f).convert('RGBA' if alfa else 'RGB').resize((t,t),Image.LANCZOS)

    if f.startswith('skins'):

        # tono parejo: quita las manchas grandes de luz y color, conserva poros, venas y vello

        x=np.asarray(a).astype(float);m=np.asarray(a.resize((256,256)).filter(ImageFilter.GaussianBlur(9)).resize((t,t),Image.BICUBIC)).astype(float)

        obj=np.array([214,164,134.]);x=x*np.clip(obj/np.maximum(m,20),.72,1.55)**.82

        g_=np.asarray(rel.filter(ImageFilter.GaussianBlur(2)).resize((t,t),Image.BICUBIC)).astype(float)[...,None]/255-1

        x=x*(1+g_*np.array([.2,.27,.3]));a=Image.fromarray(np.clip(x,0,255).astype('u1'))

    o=io.BytesIO();a.save(o,'WEBP',quality=q,method=6);print(f,len(o.getvalue())//1024,'KB');return'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()

o=io.BytesIO();rel.filter(ImageFilter.GaussianBlur(1.6)).save(o,'WEBP',quality=88,method=6);rel.save('rel.png');print('relieve',len(o.getvalue())//1024,'KB')

if MUJER:
    tx={'piel':img('skins/young_asian_female/young_lightskinned_female_diffuse3.png',1536,82),'relieve':'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(),'pelo':img('hair/ponytail01/ponytail01_diffuse.png',640,72,True)}
    open('persona_m.js','a',encoding='utf8').write('const PERSONA_TEX_M='+json.dumps(tx)+';\n');sys.exit()
tx={'piel':img('skins/young_asian_male/young_lightskinned_male_diffuse3.png',1536,82),'relieve':'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(),'zap':img('clothes/shoes06/shoes06_diffuse.png',512),'pelo':img('hair/short01/short01_diffuse.png',640,72,True),'ojo':img('eyes/materials/brown_eye.png',256),'ceja':img('eyebrows/eyebrow001/eyebrow001.png',256,80,True),'pest':img('eyelashes/eyelashes01/eyelashes01.png',256,80,True)}

open('persona_tex.js','w',encoding='utf8').write('// Texturas de MakeHuman (dominio público, CC0). Generado; no editar a mano.\nconst PERSONA_TEX='+json.dumps(tx)+';\n')

