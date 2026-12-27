import numpy as np,json,base64,re
V=[];F=[];G=[];g=''
for l in open('base.obj'):
    if l[:2]=='v ':V.append([float(x) for x in l.split()[1:4]])
    elif l[:2]=='g ':g=l.split()[1]
    elif l[:2]=='f ':F.append([int(x.split('/')[0])-1 for x in l.split()[1:]]);G.append(g)
V=np.array(V)
def tg(f,k):
    for l in open(f):
        if l[0]!='#' and l.strip():
            a=l.split();V[int(a[0])]+=k*np.array([float(x) for x in a[1:4]])
for f in('caucasian','african','asian'):tg(f+'-male-young.target',{'caucasian':.5,'african':.2,'asian':.3}[f])
tg('universal-male-young-maxmuscle-averageweight.target',.62);tg('universal-male-young-averagemuscle-averageweight.target',.38);tg('prop.target',.55)
S=json.load(open('default.mhskel'));JT=S['joints'];BN=S['bones'];W=json.load(open('default_weights.mhw'))['weights']
def jt(b,e):
    n=BN[b][e];return V[JT[n]].mean(0)
# escala: 172 unidades de alto, suelo en 0
body=sorted({i for f,q in zip(F,G) if q=='body' for i in f})
y0,y1=V[body][:,1].min(),V[body][:,1].max();k=172/(y1-y0);V=(V-[0,y0,0])*k
P={b:(jt(b,'head'),jt(b,'tail')) for b in BN}
HU=['pelvis','esp','pecho','cuello','cabeza']+[a+s for s in'LR' for a in('clav','ua0','ua1','fa0','fa1','mano','glu','mu0','mu1','pi0','pi1','pie','dedos')]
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
# ---- músculos por zona (ángulo alrededor del hueso: 0 al frente, 90 hacia afuera, 180 atrás)
MU=['','pecho','delA','delL','delP','dorsal','espalda','lumbar','biceps','triceps','antebrazo','abdomen','gluteo','cuads','isquios','aductor','gemelo']
st=lambda x,a,b,s:min(1,max(0,(x-a)/s+.5))*min(1,max(0,(b-x)/s+.5))
def musc(i):
    p=V[i];s='L' if p[0]>0 else 'R';sg=1 if p[0]>0 else -1;d=HU[dom[i]];b=d.rstrip('LR');n=nor[i];o=[]
    def loc(b):
        r=np.array(R[b+s]);a,X,Y,Zz,L=r[:3],r[3:6],r[6:9],r[9:12],r[12];v=p-a;t=v@Y/L;q=v-(v@Y)*Y;return t,np.degrees(np.arctan2(q@X*(1 if (X[0]*sg)>0 else -1),q@Zz))
    ax=abs(p[0]);y=p[1];sy=sho[1];hyy=hip[1]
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
ey=P['eye.L'][0]
A={'V':V,'VG':VG,'VR':VR,'W':WM,'n':nor,'mm':np.array([[m,w] for m,w in MM])}
A={k:list(v) for k,v in A.items()};edge={}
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
        for n in('V','VG','VR','W','n'):A[n].append(A[n][i]*(1-t)+A[n][j]*t)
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
    return min(hy+10.5+ab*-.06-p[1],p[1]-(hy-21+.12*(abs(p[0])-10)))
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
    return 8.6-p[1] if w[[c(x+s) for x in('pie','dedos','pi0','pi1') for s in'LR']].sum()>.5 else -5
T=[t for f in BF for t in((f[0],f[1],f[2]),(f[0],f[2],f[3]))]
_,T=corta(T,cpie);SH_,T=corta(T,cshort);PE,PI=corta(T,cpelo)
def cceja(i):
    p=A['V'][i]
    if A['W'][i][c('cabeza')]<.55 or p[2]<ey[2]-1:return-5
    x=abs(p[0])-ey[0];y=p[1]-ey[1]-1.95+.05*(x-.4)**2
    return min((.42-.07*max(0,x))-abs(y),2.3-x,x+2.0)
CE,PI=corta(PI,cceja)
borde={i for t in PI for i in t}
pos=[];posG=[];posR=[];sk=[];sw=[];mu=[];mw=[];tri=[[] for _ in range(6)];mp={}
def pon(p,g,r,w,m):
    pos.append(p);posG.append(g);posR.append(r);o=np.argsort(-w)[:4];x=w[o];x=x/max(1e-9,x.sum());q=np.round(x*255).astype(int);q[0]+=255-q.sum();sk.append(o);sw.append(q);mu.append(int(m[0]));mw.append(int(m[1]*255));return len(pos)-1
def ver(i,z,off):
    if(i,z) not in mp:
        d=A['n'][i];d=d/max(1e-9,np.linalg.norm(d))*off;mp[i,z]=pon(A['V'][i]+d,A['VG'][i]+d,A['VR'][i]+d,A['W'][i],A['mm'][i] if z%10!=3 else(0,0))
    return mp[i,z]
for z,L,off in((0,PI,0),(1,SH_,.7),(3,PE,.55),(3,CE,.12)):
    for t in L:
        tri[z]+=[ver(i,z,off) for i in t]
        if z==3 or z and any(i in borde for i in t):tri[0]+=[ver(i,0,0) for i in t]
        if any(i in borde for i in t) and off>.3:   # canto de la tela
            e=[i for i in t if i in borde]
            if len(e)==2:
                k=[t.index(x) for x in e];x,y=(e if (k[1]-k[0])%3==1 else e[::-1]);u=(z,off),(z+10,-.3);tri[z]+=[ver(y,*u[0]),ver(x,*u[0]),ver(x,*u[1]),ver(y,*u[0]),ver(x,*u[1]),ver(y,*u[1])]
for f,q in zip(F,G):
    if q in('helper-l-eye','helper-r-eye'):
        w=np.zeros(len(HU));w[c('cabeza')]=1;a=[]
        for i in f:
            if(i,4) not in mp:mp[i,4]=pon(V[i],V[i],V[i],w,(0,0))
            a.append(mp[i,4])
        tri[4]+=[a[0],a[1],a[2],a[0],a[2],a[3]]
for q in('helper-l-eye','helper-r-eye'):
    vs=np.array(sorted({i for f,g in zip(F,G) if g==q for i in f}));ce=(V[vs].max(0)+V[vs].min(0))/2;rz=(V[vs].max(0)-V[vs].min(0))[0]/2;print('ojo',ce.round(2),rz.round(2),V[vs].max(0)[2])
    w=np.zeros(len(HU));w[c('cabeza')]=1;ro=.6;fz=V[vs].max(0)[2]-ce[2];zz=fz-.1
    ct=pon(ce+[0,0,fz+.04],ce+[0,0,fz+.04],ce+[0,0,fz+.04],w,(0,0));an=[pon(*[ce+[ro*np.cos(k*np.pi/8),ro*np.sin(k*np.pi/8),zz+.05]]*3,w,(0,0)) for k in range(16)]
    for k in range(16):tri[3]+=[ct,an[k],an[(k+1)%16]]
# zapatillas: secciones a lo largo del pie
PW=np.array([[0,.6],[.03,2.5],[.1,3.7],[.25,4.1],[.42,4.1],[.6,4.8],[.74,5.2],[.87,4.6],[.95,3.2],[1,.8]]);PH=np.array([[0,6.5],[.03,8.6],[.1,10.6],[.2,11],[.34,10.4],[.45,8.6],[.6,6.7],[.75,5.4],[.88,4.4],[.96,3.4],[1,2.4]])
from numpy import interp
def curva(P,t):
    x=np.linspace(0,1,201);y=interp(x,P[:,0],P[:,1]);k=np.ones(13)/13;return float(interp(t,x,np.convolve(np.pad(y,6,'edge'),k,'valid')))
for s,sg in(('L',1),('R',-1)):
    an=P['foot.'+s][0];to=P['toe3-1.'+s][0];ax=nrm(np.array([to[0]-an[0],0,to[2]-an[2]]));lat=np.array([ax[2],0,-ax[0]]);o=np.array([an[0],0,an[2]])-ax*7.6;LL=29.5;NS,NC=30,28
    for capa in(0,1):   # 0 capellada, 1 suela
        idx=[]
        for a in range(NS+1):
            t=.5-.5*np.cos(np.pi*a/NS);w=curva(PW,t);h=curva(PH,t);fila=[];pun=max(0,(t-.78))**2*28
            for b in range(NC):
                th=2*np.pi*b/NC;cx,sy=np.cos(th),np.sin(th);X=np.sign(cx)*abs(cx)**.75;Yy=np.sign(sy)*abs(sy)**.8
                if capa==0:x=w*X*(.98 if sy<.3 else 1-.22*(sy-.3)*(h/8));y=max(1.2,1.2+(h-1.2)*max(0,Yy));zz=t*LL
                else:x=(w+.55)*np.sign(cx)*abs(cx)**.35;y=0 if sy<0 else 2.5+1.2*max(0,.35-t);zz=(t-.5)*(LL+1.2)+LL/2
                p=o+ax*zz+lat*x*sg+np.array([0,y+pun*(1 if capa or y<3 else .5),0]);wt=np.zeros(len(HU));k=min(1,max(0,(t-.62)/.16));wt[c('pie'+s)]=1-k;wt[c('dedos'+s)]=k;fila.append(pon(p,p,p,wt,(0,0)))
            idx.append(fila)
        for a in(0,NS):
            for b in range(1,NC-1):
                q=[idx[a][0],idx[a][b],idx[a][b+1]]
                if (a==0)==(sg<0):q=q[::-1]
                tri[2 if capa==0 else 5]+=q[::-1]
        for a in range(NS):
            for b in range(NC):
                q=[idx[a][b],idx[a][(b+1)%NC],idx[a+1][(b+1)%NC],idx[a+1][b]]
                if sg<0:q=q[::-1]
                tri[2 if capa==0 else 5]+=[q[0],q[1],q[2],q[0],q[2],q[3]]
pos=np.array(pos);Q=180.
b64=lambda a:base64.b64encode(a.tobytes()).decode()
dif=np.where(np.abs(np.array(posG)-pos).max(1)>.004)[0]
eye=[P['eye.'+s][0].round(2).tolist() for s in'LR']
out={'huesos':HU,'reposo':[[round(x,4) for x in R[h]] for h in HU],'mus':MU,'q':Q,'ojos':eye,'cad':hip.round(3).tolist(),'homX':round(float(P['upperarm01.L'][0][0]),2),'homY':round(float(sho[1]),2),
 'pos':b64((pos*Q).round().astype('<i2')),'ih':b64(dif.astype('<u2')),'pg':b64((np.array(posG)[dif]*Q).round().astype('<i2')),'pr':b64((np.array(posR)[dif]*Q).round().astype('<i2')),
 'sk':b64(np.array(sk).astype('u1')),'sw':b64(np.array(sw).astype('u1')),'mu':b64(np.array(mu).astype('u1')),'mw':b64(np.array(mw).astype('u1')),'gr':[len(t) for t in tri],'tri':b64(np.array(sum(tri,[])).astype('<u2'))}
s='// Cuerpo humano: malla base de MakeHuman (dominio público, CC0), con proporciones, ropa y zonas musculares calculadas para Cadencia.\n// Generado; no editar a mano.\nconst PERSONA='+json.dumps(out,separators=(',',':'))+';\n'
open('persona.js','w',encoding='utf8').write(s);print(len(pos),'vértices',[len(t)//3 for t in tri],len(s)//1024,'KB')

for n in('foot.L','toe3-1.L','upperleg01.L','clavicle.L','lowerleg01.L','wrist.L','finger3-1.L'):print(n,P[n][0].round(1),P[n][1].round(1))
tp=[P[f'finger{i}-3.L'][1] for i in(2,3,4,5)]
r=np.array(R['manoL']);
for n,U in(('puño',VG),('rel',VR),('base',V)):
    ii=np.where(FW['finger3-3.L']>.5)[0];q=U[ii].mean(0)-r[:3];ip=np.where(FW['finger3-1.L']>.7)[0];h=U[ip].mean(0)-r[:3];th=P['finger1-3.L'][1]-r[:3]
    print(n,'punta',[(q@r[j:j+3]).round(1) for j in(3,6,9)],'falange1',[(h@r[j:j+3]).round(1) for j in(3,6,9)],'pulgar',[(th@r[j:j+3]).round(1) for j in(3,6,9)])
