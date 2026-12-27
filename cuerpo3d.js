// Cuerpo en 3D: usa las mismas poses de datos.js (MOV) y las lleva a volumen. Si no hay WebGL o la
// biblioteca no carga, la app sigue con la figura plana de figura.js.
var F3=window.F3={listo:false,pick:null};
F3.iniciar=function(){
 if(F3.listo||!window.THREE)return F3.listo;
 const T=THREE,V3=(x,y,z=0)=>new T.Vector3(x,y,z),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let R;try{R=new T.WebGLRenderer({antialias:true,alpha:true})}catch{return false}
 R.outputEncoding=T.sRGBEncoding;R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 const lienzo=R.domElement;lienzo.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';lienzo.setAttribute('role','img');
 const S=new T.Scene,cam=new T.PerspectiveCamera(27,1,10,2000);
 S.add(new T.HemisphereLight(0xffffff,0x4a3f42,.5));
 const sol=new T.DirectionalLight(0xfff6ec,.78);sol.position.set(150,230,90);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);sol.shadow.radius=5;sol.shadow.bias=-.0012;sol.shadow.normalBias=.6;Object.assign(sol.shadow.camera,{left:-150,right:150,top:190,bottom:-60,near:20,far:700});S.add(sol,sol.target);
 const contra=new T.DirectionalLight(0xdfe8ff,.42);contra.position.set(-160,120,-160);S.add(contra);
 const piso=new T.Mesh(new T.CircleGeometry(150,64),new T.ShadowMaterial({opacity:.3}));piso.rotation.x=-Math.PI/2;piso.receiveShadow=true;S.add(piso);

 const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.52,metalness:0,...o});
 const M={base:mat(0xe9e2dd,{roughness:.6}),art:mat(0xc9bfba),m1:mat(0xffb300,{emissive:0xff9000,emissiveIntensity:.22,roughness:.38}),m5:mat(0xffe6a0,{roughness:.45}),negro:mat(0x1d1a1b,{roughness:.42}),acero:mat(0xc9ccd1,{roughness:.25,metalness:.55}),cojin:mat(0x2b2628,{roughness:.8}),aro:mat(0xffffff,{roughness:.4})};
 const caja=new T.BoxGeometry(1,1,1),cil=new T.CylinderGeometry(1,1,1,40),esf=new T.SphereGeometry(1,28,20);
 const malla=(g,m,p)=>{const x=new T.Mesh(g,m);x.castShadow=true;x.receiveShadow=true;p.add(x);return x};
 const cuerpo=new T.Group,equipo=new T.Group;S.add(cuerpo,equipo);

 // ---- Piezas del cuerpo: y a lo largo del segmento, z hacia el frente, x hacia el lado
 const torno=(p,ez=1)=>{const g=new T.LatheGeometry(new T.SplineCurve(p.map(q=>new T.Vector2(q[1],q[0]))).getPoints(28).map(q=>new T.Vector2(Math.max(.01,q.x),q.y)),36);g.scale(1,1,ez);return g};
 const G3={
  torso:torno([[-9,.1],[-7,9],[-1,14.6],[5,14.8],[15,12.2],[24,13],[35,16.2],[43,16.4],[49,11.5],[53,6],[62,4.9]],.62),
  brazo:torno([[-4,.1],[-3,3.4],[2,5],[12,4.7],[23,3.7],[29,3.5],[31,.1]]),ante:torno([[-2,.1],[0,3.5],[7,4.2],[16,3.4],[25,2.4],[28,.1]]),
  muslo:torno([[-6,.1],[-3,6.4],[5,8.2],[20,7.3],[34,5.4],[42,4.9],[45,.1]]),pierna:torno([[-3,.1],[0,4.7],[10,5.1],[22,4],[34,2.9],[42,3],[45,.1]])
 };
 const musculos=[];
 const pieza=(g,L)=>{const q=new T.Group;q.L=L;malla(g,M.base,q);cuerpo.add(q);return q};
 const mus=(q,k,x,y,z,a,b,c,lado)=>{const m=malla(esf,M.base,q);m.position.set(x,y,z);m.scale.set(a,b,c);m.userData={mus:k,x,lado};musculos.push(m);return m};
 const bola=r=>{const m=malla(esf,M.art,cuerpo);m.scale.setScalar(r);return m};
 const tor=pieza(G3.torso,50);
 for(const s of[1,-1]){
  {const h=malla(esf,M.base,tor);h.position.set(s*11.5,46,-.4);h.rotation.z=-s*.32;h.scale.set(10.5,5.8,6.6)}mus(tor,'pecho',s*7,38.5,6,8.8,6.6,3.3);mus(tor,'dorsal',s*10,28,-4.4,6.2,13,5.6);
  mus(tor,'espalda',s*5.2,41,-6.6,6,8.5,3.9);mus(tor,'espalda',s*7,49.5,-1.6,6.6,3.6,4);
  mus(tor,'lumbar',s*3.6,12,-6.4,3,9.5,2.7);mus(tor,'gluteo',s*7,-1.5,-5.6,7.4,8,6.4);mus(tor,'gluteo',s*11.6,3,-.8,4.6,6.4,6);
  for(const y of[7,14,21,28])mus(tor,'abdomen',s*3.1,y,6.1,3.2,3.5,2.3);
 }
 const cab=new T.Group;{const m=malla(esf,M.base,cab);m.scale.set(7.9,10,9.3);const j=malla(esf,M.base,cab);j.scale.set(6.3,7,7);j.position.set(0,-4.6,1.9);for(const s of[1,-1]){const o=malla(esf,M.base,cab);o.scale.set(1.2,2.6,1.8);o.position.set(s*7.9,-1,-.5)};cuerpo.add(cab)}
 const lado=()=>{const o={br:pieza(G3.brazo,29),an:pieza(G3.ante,27),mu:pieza(G3.muslo,42),pi:pieza(G3.pierna,42),co:bola(3.9),ro:bola(5.2),mn:bola(2.9),pie:new T.Group};
  mus(o.br,'delL',3.2,3.2,0,3.9,8.4,4.6,1);mus(o.br,'delA',.6,3,3.1,4.2,8.2,3.6);mus(o.br,'delP',.6,3,-3.1,4.2,8.2,3.6);
  mus(o.br,'biceps',0,16.5,2.3,3.5,8.6,3.1);mus(o.br,'triceps',0,15.5,-2.5,3.8,9.8,3.2);mus(o.an,'antebrazo',0,8,.4,4.5,8.8,4.3);{const h=malla(esf,M.base,o.an);h.position.set(0,29.5,.6);h.scale.set(3,5.4,4)}
  mus(o.mu,'cuads',0,19,3.1,6,17.5,5.6);mus(o.mu,'cuads',3.4,29,2.2,3.3,9,4.2);mus(o.mu,'cuads',-3.2,31,2.4,3.2,7.5,4);
  mus(o.mu,'isquios',2.4,22,-3.2,4.2,16,4.7);mus(o.mu,'isquios',-2.4,22,-3.2,4,16,4.6);mus(o.mu,'aductor',-5,13,.4,4.2,13,5.4,1);
  mus(o.pi,'gemelo',2.1,12,-2.5,3.1,10,3.7);mus(o.pi,'gemelo',-2.1,12.5,-2.5,3.1,10.5,3.7);
  const p=malla(esf,M.base,o.pie);p.scale.set(4,9.6,3.2);p.position.set(0,6.5,0);cuerpo.add(o.pie);return o};
 const L2=[lado(),lado()];

 const B=new T.Matrix4;
 function poner(q,a,b,fr,fuera){const y=b.clone().sub(a),l=y.length()||1;y.divideScalar(l);const z=fr.clone().addScaledVector(y,-fr.dot(y));if(z.lengthSq()<1e-4)z.set(.01,0,1).addScaledVector(y,-y.z);z.normalize();const x=y.clone().cross(z);
  B.makeBasis(x,y,z);q.quaternion.setFromRotationMatrix(B);q.position.copy(a);if(q.L)q.scale.y=q.L===50?1:l/q.L;
  if(fuera){const s=Math.sign(x.dot(fuera))||1;for(const c of q.children)if(c.userData.lado)c.position.x=c.userData.x*s}}
 function ik3(o,f,l1,l2,polo){const d=f.clone().sub(o);let L=d.length()||.01;const u=d.divideScalar(L);L=Math.min(L,l1+l2-.02);const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a));
  const p=polo.clone().addScaledVector(u,-polo.dot(u));if(p.lengthSq()<1e-5)p.set(0,1,0).addScaledVector(u,-u.y);p.normalize();return[o.clone().addScaledVector(u,a).addScaledVector(p,h),o.clone().addScaledVector(u,L)]}
 const giro=(a,b,s)=>V3(-(b.y-a.y)*s,(b.x-a.x)*s,0); // frente de un miembro que cuelga, en el plano lateral

 const BOCABAJO={flexion:1,plancha:1,femtumbado:1},SENTADO={jalon:1,latmaq:1,hombromaq:1,pecdeck:1,abduc:1};
 const ZMANO={goblet:3,tricepsalto:4,triceps:6,crunch:9,remosentado:5,facepull:10,muerto:21,rumano:21,banca:25,remobarra:22,militar:21,piernas:20,remoinv:22,plancha:12,crunchmaq:10,sentadilla:23,hack:20,thrust:22,hiper:8};
 const REST={remomanc:1,remomochila:1};
 // Devuelve las articulaciones en 3D de un ejercicio en el punto k (0 estirado, 1 contraído)
 function joints(e,k){
  const M2=MOV[e.an];if(e.inv)k=1-k;const P=pose(M2,k),W=(q,z)=>V3(q[0]-120,180-q[1],z),J={lados:[]};
  if(M2.front){
   const solo=e.id==='lateralpolea';
   const sen=SENTADO[e.an],off=sen?(180-M2.A.p[1])-49:0,tl=M2.tl||50,c=Math.min(1,tl/50),s=Math.sqrt(1-c*c)*(e.an==='aperturas'?-1:1);
   const hip=V3(0,180-P.hip[1]-off,e.an==='pajaro'?-22:0),up=V3(0,c,s);J.hip=hip;J.up=up;J.fr=V3(0,-s,c);J.off=off;const sh=hip.clone().addScaledVector(up,50);
   for(const l of[1,-1]){
    const fu=V3(l,0,0),sho=sh.clone().add(V3(l*17,0,0)),g=q=>V3(l*(q[0]-120),180-q[1]-off,sho.z);let co,ma;
    if(e.an==='pecdeck'||e.an==='cruce'){const th=rad(mz(8,106,k)),f=e.an==='cruce'?rad(mz(4,42,k)):0;ma=sho.clone().add(V3(l*50*Math.cos(th)*Math.cos(f),-50*Math.sin(f)-(f?0:2),50*Math.sin(th)*Math.cos(f)));[co,ma]=ik3(sho,ma,29,27,V3(l*.8,-.5,e.an==='cruce'?-.6:-.3))}
    else if(M2.A.a){const PP=solo&&l<0?pose(M2,0):P;co=g(PP.codo);ma=g(PP.mano);if(e.an==='lateral'||e.an==='latmaq'){co.z+=5;ma.z+=9}}
    else{const h=g(P.mano);h.z+=e.an==='jalon'?11:e.an==='abduc'?14:e.an==='dominada'?2:3;const b=M2.eb||[-1,.3];[co,ma]=ik3(sho,h,29,27,V3(l*b[0],-b[1],e.an==='jalon'||e.an==='dominada'?-.35:.35))}
    const cd=hip.clone().add(V3(l*8,0,0));let ro,to;
    if(sen){const a=e.an==='abduc'?rad(mz(4,42,k)):rad(10);ro=cd.clone().add(V3(l*42*Math.sin(a),0,42*Math.cos(a)));to=ro.clone().add(V3(0,-42,2))}
    else if(e.an==='aperturas')[ro,to]=ik3(cd,V3(l*17,6,46),42,42,V3(0,1,.4));
    else{const f=g(P.tob);f.z=hip.z*0+(e.an==='pajaro'?-6:e.an==='dominada'?-16:0);[ro,to]=ik3(cd,f,42,42,V3(l*.15,0,1))}
    J.lados.push({sho,co,ma,cd,ro,to,fu,toe:to.clone().add(V3(l*3,e.an==='dominada'?-9:-3,13)),fb:e.an==='pajaro'?J.fr.clone():V3(0,.15,1),fp:V3(0,sen?1:.05,sen?.05:1)})}
   return J}
  const sg=BOCABAJO[e.an]?-1:1,hip=W(P.hip,0),sh=W(P.sho,0);J.hip=hip;J.up=sh.clone().sub(hip).normalize();J.fr=V3(J.up.y*sg,-J.up.x*sg,0);J.off=0;
  const toe2=M2.toe||[P.tob[0]+13,P.tob[1]+4];
  for(const l of[1,-1]){
   const fu=V3(0,0,l),zh=ZMANO[e.an]??17,sho=W(P.sho,l*17);let co=W(P.codo,l*mz(17,zh,.5)),ma=W(P.mano,l*zh);
   const cd=W(P.hip,l*8);let ro=W(P.rod,l*9.5),to=W(P.tob,l*10),toe=M2.A.l?to.clone().add(giro(ro,to,sg).normalize().multiplyScalar(11)).add(to.clone().sub(ro).normalize().multiplyScalar(3)):M2.load==='plat'?to.clone().add(V3(-9,9,0)):W(toe2,l*12);
   if(e.an==='facepull'||e.an==='banca'||e.an==='inclinado'||e.an==='militar'||e.an==='flexion'||e.an==='remoinv'){const m=ma.clone().sub(sho).length();const polo=co.clone().sub(sho.clone().add(ma).multiplyScalar(.5));polo.z=l*(e.an==='facepull'?24:Math.max(6,polo.length()*.75));if(m<56)[co,ma]=ik3(sho,ma,29,27,polo)}
   if(l<0){
    if(P.at){ro=W(P.at[0],-10);to=W(P.at[1],-11);toe=to.clone().add(V3(M2===MOV.bulgara?-10:7,M2===MOV.bulgara?-6:-7,0))}
    if(REST[e.id])[co,ma]=ik3(sho,ro.clone().add(V3(0,7,2)),29,27,V3(-.6,.2,-.8));
    if(e.id==='puente'){const d=J.up.clone().negate();ro=cd.clone().addScaledVector(d,42);to=ro.clone().addScaledVector(d,41);toe=to.clone().add(V3(5,11,0))}
    if(e.id==='gemelolibre'){const f=cd.clone().add(V3(-20,-70,0));[ro,to]=ik3(cd,f,42,42,V3(1,0,0));toe=to.clone().add(V3(4,-11,0))}
    if(e.id==='prensauna'){[ro,to]=ik3(cd,V3(cd.x+58,8,-12),42,42,V3(0,1,0));toe=to.clone().add(V3(13,-3,0))}}
   J.lados.push({sho,co,ma,cd,ro,to,fu,toe,fb:giro(sho,co,sg),fa:giro(co,ma,sg),fm:giro(cd,ro,l<0&&(e.id==='puente')?1:sg),fp:giro(ro,to,sg)})}
  return J}
 // Postura anatómica para el mapa muscular
 function anatomia(){const J={hip:V3(0,89,0),up:V3(0,1,0),fr:V3(0,0,1),off:0,lados:[]};
  for(const l of[1,-1]){const sho=V3(l*17,139,0),co=V3(l*27,112,-1),ma=V3(l*34,86,5),cd=V3(l*8,89,0),ro=V3(l*11,47.5,1),to=V3(l*13,6,-2);J.lados.push({sho,co,ma,cd,ro,to,fu:V3(l,0,0),toe:V3(l*17,3,11),fb:V3(0,0,1),fp:V3(0,0,1)})}return J}
 function vestir(J){
  poner(tor,J.hip,J.hip.clone().add(J.up),J.fr);const c=J.hip.clone().addScaledVector(J.up,70).addScaledVector(J.fr,1.5);poner(cab,c,c.clone().add(J.up),J.fr);
  J.lados.forEach((j,i)=>{const o=L2[i];poner(o.br,j.sho,j.co,j.fb,j.fu);poner(o.an,j.co,j.ma,j.fa||j.fb);poner(o.mu,j.cd,j.ro,j.fm||(j.fp.y>.5?V3(0,1,.1):V3(0,.1,1)),j.fu);poner(o.pi,j.ro,j.to,j.fm?j.fp:V3(0,.05,1));
   o.co.position.copy(j.co);o.ro.position.copy(j.ro);o.mn.position.copy(j.ma);poner(o.pie,j.to,j.toe,V3(0,1,.01))})}

 // ---- Equipo
 const linea=(g,a,b,r,m)=>{const x=malla(cil,m,g);tende(x,a,b,r);return x};
 const Y=V3(0,1,0);function tende(x,a,b,r){const d=b.clone().sub(a),l=d.length()||.01;x.scale.set(r,l,r);x.position.copy(a).addScaledVector(d,.5);x.quaternion.setFromUnitVectors(Y,d.divideScalar(l))}
 const disco=(g,p,eje,r,an=4)=>{const q=new T.Group;const a=malla(cil,M.negro,q);a.scale.set(r,an,r);const b=malla(cil,M.aro,q);b.scale.set(r*.42,an+.8,r*.42);const c=malla(cil,M.acero,q);c.scale.set(2.2,an+3,2.2);q.quaternion.setFromUnitVectors(Y,eje);q.position.copy(p);g.add(q);return q};
 const barra=(largo,eje,r)=>{const q=new T.Group;linea(q,eje.clone().multiplyScalar(-largo/2),eje.clone().multiplyScalar(largo/2),1.3,M.acero);for(const s of[1,-1])for(const[d,z]of[[r,0],[r*.8,5]])disco(q,eje.clone().multiplyScalar(s*(largo/2-13+z)),eje,d);equipo.add(q);return q};
 const mancuerna=eje=>{const q=new T.Group;linea(q,eje.clone().multiplyScalar(-9),eje.clone().multiplyScalar(9),1.4,M.acero);for(const s of[1,-1]){const a=malla(cil,M.negro,q);a.scale.set(5.6,7,5.6);a.quaternion.setFromUnitVectors(Y,eje);a.position.copy(eje).multiplyScalar(s*9)}equipo.add(q);return q};
 let act=null,mover=null;
 const X=V3(1,0,0),Z=V3(0,0,1);
 function armar(e){
  equipo.clear();mover=null;if(!e)return;const m=MOV[e.an],load=e.ld??m.load,fr=!!m.front,H=[];const J0=joints(e,0);
  for(const p of m.props||[]){const a=V3(p[0]-120,180-p[1]-J0.off,0),b=V3(p[2]-120,180-p[3]-J0.off,0),d=b.clone().sub(a),l=d.length(),x=malla(caja,1?(Math.abs(d.x)<1&&l>30||e.pt==='traV'||e.id==='piernas'?M.acero:M.cojin):0,equipo);
   const poste=Math.abs(d.x)<1&&l>30,tubo=['dominada','piernas','remoinv','fondos'].includes(e.an);if(e.an==='aperturas'){x.visible=false;continue}
   if(tubo){equipo.remove(x);if(fr)linea(equipo,a,b,1.8,M.acero);else if(!poste)linea(equipo,V3((a.x+b.x)/2,a.y,-34),V3((a.x+b.x)/2,a.y,34),1.8,M.acero);if(e.an==='fondos'&&!poste){equipo.children.pop();for(const s of[1,-1]){linea(equipo,V3(a.x-14,a.y,s*17),V3(b.x+10,b.y,s*17),1.9,M.acero);for(const q of[-10,14])linea(equipo,V3(q,0,s*17),V3(q,a.y,s*17),1.9,M.acero)}}
    if(e.an==='remoinv'&&!poste)for(const s of[1,-1])linea(equipo,V3((a.x+b.x)/2,0,s*34),V3((a.x+b.x)/2,a.y+16,s*34),2.2,M.acero);continue}
   x.scale.set(poste?6:5.5,l+(poste?0:3),poste?14:26);x.quaternion.setFromUnitVectors(Y,d.normalize());x.position.copy(a).add(b).multiplyScalar(.5);if(!poste&&!/gemelo/.test(e.an)){x.position.addScaledVector(J0.fr.clone().setZ(0),e.an==='remomaq'&&p[0]>105?0:-5)}}
  if(e.an==='aperturas'){const x=malla(caja,M.cojin,equipo);x.scale.set(22,6,92);x.position.set(0,38,-36);const y=malla(caja,M.acero,equipo);y.scale.set(8,36,60);y.position.set(0,18,-36)}
  if(SENTADO[e.an]){const x=malla(caja,M.cojin,equipo);x.scale.set(30,6,30);x.position.set(0,38,4);const y=malla(caja,M.acero,equipo);y.scale.set(8,36,8);y.position.set(0,18,0);if(e.an!=='jalon'){const r=malla(caja,M.cojin,equipo);const s=e.inv?1:-1;r.scale.set(24,54,6);r.position.set(0,74,s*13)}else linea(equipo,V3(-20,58,24),V3(20,58,24),4,M.cojin)}
  if(e.an==='dominada'){for(const s of[1,-1])linea(equipo,V3(s*66,0,0),V3(s*66,199,0),2.4,M.acero)}
  if(load==='bar'||load==='sho'||load==='hip'){const q=barra(150,Z,/muerto|rumano|remobarra/.test(e.an)?16.5:19);H.push(J=>{const j=J.lados[0];q.position.copy(load==='bar'?j.ma:load==='sho'?j.sho:J.hip);q.position.z=0;if(load==='sho')q.position.addScaledVector(J.fr,-8).addScaledVector(J.up,3);if(load==='hip')q.position.addScaledVector(J.fr,12)})}
  else if((load==='db'||load==='dbs')&&!(e.bw&&!e.eq.length)&&!/polea/i.test(e.id)){
   if(e.an==='goblet'||e.an==='tricepsalto'){const q=mancuerna(Y);H.push(J=>{q.position.copy(J.lados[0].ma);q.position.z=0;q.position.y+=e.an==='goblet'?0:-4})}
   else for(const i of REST[e.id]?[0]:[0,1]){const q=mancuerna(fr&&!/presshombro/.test(e.an)?Z:/curl|inclinado|presshombro/.test(e.an)?(fr?X:Z):X);H.push(J=>q.position.copy(J.lados[i].ma))}}
  if(load==='lat'){const q=new T.Group;linea(q,V3(-52,0,0),V3(52,0,0),1.5,M.acero);equipo.add(q);const c=linea(equipo,V3(0,0,0),Y,.55,M.negro);const alto=V3(0,196,11);H.push(J=>{q.position.set(0,J.lados[0].ma.y,J.lados[0].ma.z);tende(c,q.position,alto,.55)});const tr=malla(caja,M.acero,equipo);tr.scale.set(8,8,50);tr.position.set(0,200,-10)}
  const cb=e.cb||m.cable;
  if(cb&&(load==='cab'||/polea/i.test(e.id))){for(const i of fr&&e.id!=='lateralpolea'?[0,1]:[0]){const o=fr?V3((i?-1:1)*Math.abs(cb[0]>120?cb[0]-120:cb[0]),180-cb[1],0):V3(cb[0]-120,180-cb[1],0);o.y=Math.max(8,Math.min(o.y,206));const c=linea(equipo,o,Y,.6,M.negro),p=disco(equipo,o,fr?Z:Z,5,3);linea(equipo,V3(o.x+(o.x<0?-6:6),0,0),V3(o.x+(o.x<0?-6:6),212,0),3,M.acero);
    const b=linea(equipo,o,Y,1.4,M.acero);H.push(J=>{const a=J.lados[i].ma.clone();if(!fr)a.z=0;tende(c,o,a,.6);if(fr)tende(b,a.clone().add(V3(0,0,-5)),a.clone().add(V3(0,0,5)),1.4);else{const z=Math.max(6,Math.abs(J.lados[0].ma.z)+3);tende(b,V3(a.x,a.y,-z),V3(a.x,a.y,z),1.5)}})}}
  if(load==='plat'){const q=malla(caja,M.acero,equipo);q.scale.set(62,5,54);q.rotation.z=rad(135)*1;const d=V3(1,1,0).normalize();H.push(J=>q.position.copy(J.lados[0].to).setZ(0).addScaledVector(d,7));for(const s of[1,-1]){linea(equipo,V3(-10,8,s*34),V3(96,114,s*34),2.4,M.acero);const p=disco(equipo,V3(0,0,0),Z,15);H.push(J=>p.position.copy(J.lados[0].to).addScaledVector(d,16).setZ(s*36))}}
  if(load==='ankle'){const q=malla(cil,M.cojin,equipo);H.push(J=>{const j=J.lados[0],n=j.fp.clone().normalize().multiplyScalar(e.id==='extcuad'?7:-7);const a=j.to.clone().add(n).setZ(-19).addScaledVector(j.ro.clone().sub(j.to).normalize(),5),b=a.clone().setZ(19);tende(q,a,b,4.4)})}
  // Manillas y torre de placas: se levantan con el movimiento, como en la máquina real
  const pila=e.eq.includes('maquinas')&&!['prensa','prensauna','hack','hiper','thrustmaq'].includes(e.id);
  if(pila){const px=fr?0:-78,pz=fr?-52:-46,n=9;for(const s of[1,-1])linea(equipo,V3(px+(fr?s*13:0),0,pz+(fr?0:s*13)),V3(px+(fr?s*13:0),fr?196:150,pz+(fr?0:s*13)),1.8,M.acero);const t=malla(caja,M.acero,equipo);t.scale.set(fr?34:10,6,fr?10:34);t.position.set(px,fr?197:151,pz);
   for(let i=0;i<n;i++){const q=malla(caja,i===5?M.m1:M.negro,equipo);q.scale.set(fr?22:13,5,fr?13:22);const y=5+i*5.8;H.push((J,k)=>q.position.set(px,y+(i>=5?k*(fr?52:34):0),pz))}}
  if(['hombromaq','pecdeck','remomaq','curlmaq','tricmaq'].includes(e.an)||e.id==='pressmaq')for(const i of[0,1]){const b=linea(equipo,V3(0,0,0),Y,1.7,M.negro);H.push(J=>{const a=J.lados[i].ma,d=fr&&e.an!=='pecdeck'?X:Y;tende(b,a.clone().addScaledVector(d,-7),a.clone().addScaledVector(d,7),1.8)})}
  if(e.id==='mochila'||e.id==='remomochila'){const q=malla(caja,M.cojin,equipo);q.scale.set(16,20,13);H.push(J=>q.position.copy(J.lados[0].ma).add(V3(0,-12,0)))}
  mover=(J,k)=>H.forEach(f=>f(J,k));
 }
 // ---- Cámara
 let az=0,az0=0,arr=0,host=null,modo='',enc={c:V3(0,80,0),r:100},sucio=true,raf=0,ultK=-1,ultE=null;
 function encuadre(e){const b=new T.Box3;if(!e)b.set(V3(-36,0,-10),V3(36,172,10));else for(const k of[0,.5,1]){const J=joints(e,k);b.expandByPoint(J.hip.clone().addScaledVector(J.up,82));b.expandByPoint(J.hip);for(const j of J.lados)for(const p of[j.sho,j.co,j.ma,j.ro,j.to,j.toe])b.expandByPoint(p);const ld=e.ld??MOV[e.an].load;if(ld==='bar'||ld==='sho'||ld==='hip'){const q=ld==='bar'?J.lados[0].ma:ld==='sho'?J.lados[0].sho:J.hip;for(const s of[1,-1]){b.expandByPoint(V3(q.x,q.y+20,s*78));b.expandByPoint(V3(q.x-14,q.y,s*78));b.expandByPoint(V3(q.x+14,q.y,s*78))}}if(ld==='plat')b.expandByPoint(J.lados[0].to.clone().add(V3(30,34,45)))}
  b.min.y=Math.min(b.min.y,0);b.expandByScalar(8);b.min.y=-6;const c=b.getCenter(V3(0,0,0)),s=b.getSize(V3(0,0,0));return{c,h:s.y,w:Math.hypot(s.x,s.z*.7)}}
 function camara(asp,a,en){const t=Math.tan(rad(13.5)),d=Math.max(en.h/2/t,en.w/2/t/asp)*1.06+20;cam.aspect=asp;cam.position.set(en.c.x+d*Math.sin(a)*.985,en.c.y+d*.17,en.c.z+d*Math.cos(a)*.985);cam.lookAt(en.c);cam.updateProjectionMatrix()}
 function pintarMus(m){for(const q of musculos)q.material=m[q.userData.mus]===1?M.m1:m[q.userData.mus]?M.m5:M.base}
 function usar(e){act=e;modo='ej';armar(e);pintarMus(e.m);enc=encuadre(e);az0=MOV[e.an].front?(e.inv||e.pt==='traV'||e.an==='pajaro'?rad(e.an==='pajaro'?-35:148):rad(-24)):rad(BOCABAJO[e.an]?-24:30);if(MOV[e.an].front&&e.eq.includes('maquinas')&&(e.inv||e.pt==='traV'))az0=rad(118);if(e.id==='abduc')az0=rad(125);arr=0;ultK=-1}
 const actualiza=k=>{const J=joints(act,k);vestir(J);mover?.(J,k)};
 F3.poner=(e,k)=>{if(modo!=='ej'||act!==e)usar(e);if(k!==ultK){ultK=k;actualiza(k);sucio=true}};
 F3.anatomia=m=>{if(modo!=='an'){armar(null);act=null;modo='an';vestir(anatomia());enc=encuadre(null);az0=rad(24);arr=0}pintarMus(m);sucio=true};
 F3.montar=h=>{if(host===h)return;host=h;h.append(lienzo);h.classList.add('con3d');sucio=true;if(!raf)raf=requestAnimationFrame(lazo)};
 F3.soltar=()=>{host=null;cancelAnimationFrame(raf);raf=0;lienzo.remove()};
 F3.color=o=>{M.m1.color.set(o.m1);M.m1.emissive.set(o.e||o.m1);M.m5.color.set(o.m5);sucio=true};
 let an=0,al=0,lento=0,prev=0;function lazo(t){if(!host||!host.isConnected){raf=0;host=null;return}raf=requestAnimationFrame(lazo);
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;if(w!==an||h!==al){an=w;al=h;R.setSize(w,h,false);sucio=true}
  const giroN=az0+arr+(quieto||toma?0:Math.sin(t/3400)*(modo==='an'?.5:.2));if(!sucio&&Math.abs(giroN-az)<.0004)return;az=giroN;sucio=false;camara(w/h,az,enc);R.render(S,cam);
  // Equipos sin tarjeta gráfica: baja la calidad en vez de trabarse
  if(prev&&t-prev>90&&t-prev<1500&&++lento===12){R.setPixelRatio(1);R.shadowMap.enabled=false;sol.castShadow=false;an=0}prev=t}
 // Arrastrar gira; un toque corto elige músculo
 let toma=null;lienzo.addEventListener('pointerdown',e=>{toma={x:e.clientX,y:e.clientY,a:arr+az-az0-arr,b:arr,m:0};arr=az-az0;toma.b=arr;try{lienzo.setPointerCapture(e.pointerId)}catch{}});
 lienzo.addEventListener('pointermove',e=>{if(!toma)return;toma.m=Math.max(toma.m,Math.hypot(e.clientX-toma.x,e.clientY-toma.y));arr=toma.b-(e.clientX-toma.x)*.011;sucio=true});
 const suelta=e=>{if(!toma)return;const m=toma.m;toma=null;if(e.type==='pointerup'&&m<7&&modo==='an'&&F3.pick){const r=lienzo.getBoundingClientRect(),rc=new T.Raycaster;rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=rc.intersectObjects(cuerpo.children,true).find(q=>q.object.userData.mus);if(h)F3.pick(h.object.userData.mus)}};
 lienzo.addEventListener('pointerup',suelta);lienzo.addEventListener('pointercancel',suelta);
 // ---- Miniaturas: el mismo cuerpo, una foto por ejercicio
 const fotos={};let R2=null;
 F3.mini=e=>{const c=e.id+M.m1.color.getHexString();if(fotos[c])return fotos[c];
  if(!R2){try{R2=new T.WebGLRenderer({antialias:true,alpha:true})}catch{return''}R2.outputEncoding=T.sRGBEncoding;R2.setSize(280,280,false)}
  const g={act,modo,enc,az0,arr,ultK};const p2=piso.visible;piso.visible=false;usar(e);actualiza(.3);camara(1,az0,enc);R2.render(S,cam);const u=fotos[c]=R2.domElement.toDataURL('image/webp',.86);
  piso.visible=p2;if(g.modo==='ej'){usar(g.act);actualiza(Math.max(0,g.ultK))}else if(g.modo==='an'){modo='';F3.anatomia(ultM)}Object.assign(g);az0=g.az0;arr=g.arr;enc=g.enc;ultK=g.ultK;sucio=true;return u};
 let ultM={};const an0=F3.anatomia;F3.anatomia=m=>{ultM=m;an0(m)};
 return F3.listo=true;
};
