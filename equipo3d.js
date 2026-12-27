// Máquinas y equipo en 3D. Cada pieza se ubica respecto del cuerpo (articulaciones J) y lo que se mueve va en gris claro.
// Aspecto inspirado en la sala de Smart Fit: torres negras bajas, tubo redondo, tapiz negro, ajustes amarillos y etiqueta con número.
// Medidas en centímetros aproximados. Ejercicios de lado miran a +X; los de frente miran a +Z.
F3.taller=function(T,M,G){
 const V3=(x,y,z=0)=>new T.Vector3(x,y,z),X=V3(1,0,0),Y=V3(0,1,0),Z=V3(0,0,1),B=new T.Matrix4,geos={};
 const pon=(g,m,p=G)=>{const x=new T.Mesh(g,m);x.castShadow=x.receiveShadow=true;p.add(x);return x};
 const cil=new T.CylinderGeometry(1,1,1,32),caja=new T.BoxGeometry(1,1,1),esf=new T.SphereGeometry(1,20,14);
 // Caja de cantos redondeados
 function redonda(w,h,d,r=Math.min(w,h,d)*.42){const k=[w,h,d,r].map(x=>x.toFixed(1)).join();if(geos[k])return geos[k];const e=Math.min(w,h,d);let[a,b,c]=d===e?[w,h,d]:h===e?[w,d,h]:[h,d,w];
  const R=Math.min(r,Math.min(a,b)*.3),bv=Math.min(r,c*.46),s=new T.Shape,x=a/2-bv,y=b/2-bv,q=Math.max(.2,R*1.6-bv*.4);s.moveTo(-x+q,-y);s.lineTo(x-q,-y);s.quadraticCurveTo(x,-y,x,-y+q);s.lineTo(x,y-q);s.quadraticCurveTo(x,y,x-q,y);s.lineTo(-x+q,y);s.quadraticCurveTo(-x,y,-x,y-q);s.lineTo(-x,-y+q);s.quadraticCurveTo(-x,-y,-x+q,-y);
  const g=new T.ExtrudeGeometry(s,{depth:c-2*bv,bevelThickness:bv,bevelSize:bv,bevelSegments:4,curveSegments:6});g.translate(0,0,-(c/2-bv));if(d!==e){if(h===e)g.rotateX(Math.PI/2);else g.applyMatrix4(new T.Matrix4().makeBasis(Y,Z,X))}return geos[k]=g}
 const orienta=(m,p,y,z)=>{const a=y.clone().normalize(),c=z.clone().addScaledVector(a,-z.dot(a)).normalize(),b=a.clone().cross(c);m.quaternion.setFromRotationMatrix(B.makeBasis(b,a,c));m.position.copy(p);return m};
 const cojin=(w,h,d,p,y=Y,z=Z,m=M.tapiz)=>orienta(pon(redonda(w,h,d),m),p,y,z);
 const medio=(a,b)=>a.clone().add(b).multiplyScalar(.5);
 function estira(x,a,b,r,z){const d=b.clone().sub(a),l=d.length()||.01;d.divideScalar(l);if(z){orienta(x,medio(a,b),d,z);x.scale.set(r,l,x.userData.g||r)}else{x.quaternion.setFromUnitVectors(Y,d);x.position.copy(medio(a,b));x.scale.set(r,l,r)}return x}
 // Tubo redondo de acero con puntas redondeadas
 const mueveP=(x,a,b,w)=>{estira(x,a,b,w*.52);const p=x.userData.p;p[0].position.copy(a);p[1].position.copy(b)};
 const perfil=(a,b,w=5,m=M.marco)=>{const x=pon(cil,m);x.userData.p=[0,1].map(()=>{const q=pon(esf,m);q.scale.setScalar(w*.52);return q});mueveP(x,a,b,w);return x};
 const tubo=(a,b,r=1.6,m=M.cromo,p=G)=>estira(pon(cil,m,p),a,b,r);
 const cable=(...p)=>p.slice(1).map((b,i)=>tubo(p[i],b,.5,M.cable));
 const rueda=(p,eje,r=6)=>{const g=new T.Group;for(const[a,h,m]of[[r,1.6,M.goma],[r*.8,2.6,M.gris],[r*.25,4,M.cromo]])pon(cil,m,g).scale.set(a,h,a);g.quaternion.setFromUnitVectors(Y,eje);g.position.copy(p);G.add(g);return g};
 const eje=(p,e,r=4.5,h=7)=>{const g=new T.Group;pon(cil,M.marco,g).scale.set(r,h,r);pon(cil,M.ajuste,g).scale.set(r*.42,h+1.6,r*.42);g.quaternion.setFromUnitVectors(Y,e);g.position.copy(p);G.add(g);return g};
 const rodillo=(r,l)=>{const g=new T.Group;const a=pon(cil,M.tapiz,g);a.scale.set(r,l-2.4,r);for(const s of[1,-1]){const b=pon(esf,M.tapiz,g);b.scale.set(r,2.2,r);b.position.y=s*(l/2-1.2);const c=pon(cil,M.cromo,g);c.scale.set(1.5,2,1.5);c.position.y=s*(l/2+1.4)}G.add(g);return g};
 const pieGoma=(...l)=>l.forEach(p=>{const x=pon(caja,M.goma);x.scale.set(8,2,8);x.position.copy(p).setY(1)});
 // Etiqueta de color con número, como las de la sala, y consola de la torre. Se dibujan en un lienzo
 const lienzos={},lamina=new T.PlaneGeometry(1,1);
 function pintado(k,w,h,f){if(lienzos[k])return lienzos[k];const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return lienzos[k]=new T.MeshStandardMaterial({map:t,roughness:.6})}
 const etiqueta=n=>{const[co,no]=grupoSF(n);return pintado('e'+n,96,400,(x,w,h)=>{x.fillStyle='#111';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 62px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(String(n).padStart(2,'0'),w/2,46);x.fillStyle=co;x.fillRect(0,88,w,h-88);x.fillStyle=co==='#ffb81c'?'#111':'#fff';x.translate(w/2,h/2+44);x.rotate(-Math.PI/2);x.font='bold 40px Arial';x.fillText(no,0,2,h-104)})};
 const consola=()=>pintado('c',256,96,(x,w,h)=>{x.fillStyle='#8d949c';x.fillRect(0,0,w,h);x.fillStyle='#ffb81c';x.beginPath();x.moveTo(14,18);x.lineTo(54,18);x.lineTo(34,56);x.fill();x.fillStyle='#22262b';x.fillRect(96,22,64,32);x.fillStyle='#dfe4e8';x.font='bold 24px Arial';x.fillText('0:00',102,46);x.fillStyle='#3a4047';for(let i=0;i<3;i++)x.fillRect(178,20+i*14,60,7);x.fillRect(16,72,222,5)});
 const placa=(g,m,w,h,x,y,z,rx=0)=>{const q=new T.Mesh(lamina,m);q.receiveShadow=true;q.scale.set(w,h,1);q.position.set(x,y,z);q.rotation.x=rx;g.add(q);return q};
 let nSF=0,marcoT=null;
 // Torre de placas. Baja: carcasa negra con ranura. Alta: arco de tubo con las placas a la vista. giro: hacia dónde mira el frente
 function torre(x,z,giro,h=150,sube=34){const g=new T.Group;g.position.set(x,0,z);g.rotation.y=giro;G.add(g);const en=(w,a,d,px,py,pz,m)=>{const q=pon(caja,m,g);q.scale.set(w,a,d);q.position.set(px,py,pz);return q},mt=marcoT||M.marco,mov=[];let mueve;
  if(h<190){h=Math.min(h,146);const b=pon(redonda(44,h-5,27,7),M.carcasa,g);b.position.set(0,h/2+2.5,-7);en(38,5,24,0,2.5,-7,M.goma);
   const c=pon(redonda(40,15,4,1.6),M.gris,g);c.position.set(0,h-9.5,6.2);c.rotation.x=-.24;placa(g,consola(),36,11.5,0,h-9,8.5,-.24);
   const y0=11,al=h-38,x0=6;en(13,al,1.2,x0,y0+al/2,6.8,M.goma);for(const s of[1,-1]){const q=pon(cil,M.cromo,g);q.scale.set(.55,al-2,.55);q.position.set(x0+s*4,y0+al/2,7.5)}
   const n=Math.floor(al*.6/4.1),cor=Math.floor(n*.55);for(let i=0;i<n;i++){const q=en(10.6,3.5,2.4,x0,y0+2.5+i*4.1,8,M.placa);if(i>=cor)mov.push(q)}
   const pin=en(3,1.7,4,x0,y0+2.5+cor*4.1,10,M.ajuste);mov.push(pin);const p0=mov.map(q=>q.position.y),tope=y0+2.5+n*4.1,lim=Math.max(6,y0+al-tope-2),ca=pon(cil,M.cable,g);
   mueve=k=>{const s=k*Math.min(sube,lim);mov.forEach((q,i)=>q.position.y=p0[i]+s);const a=tope+s-3,f=y0+al;ca.scale.set(.5,Math.max(.1,f-a),.5);ca.position.set(x0,(f+a)/2,8)};
   if(nSF)placa(g,etiqueta(nSF),8.5,35,-9.5,h*.6,7.4)}
  else{const top=h-20;for(const s of[1,-1]){const q=pon(cil,mt,g);q.scale.set(3.5,top,3.5);q.position.set(s*18,top/2,0);en(9,3,40,s*18,1.5,0,M.goma);const c=pon(cil,M.cromo,g);c.scale.set(1,h-22,1);c.position.set(s*7,h/2,0)}
   const ar=pon(geos.arco||=new T.TorusGeometry(18,3.5,12,28,Math.PI),mt,g);ar.position.set(0,top,0);en(36,5,8,0,6,0,mt);en(36,5,7,0,top-4,0,mt);en(31,h*.52,1,0,h*.3,-6,M.carcasa);
   const n=Math.floor((h*.5)/5.2),cor=Math.floor(n*.55);for(let i=0;i<n;i++){const q=en(27,4.5,9.5,0,11+i*5.2,0,M.placa);if(i>=cor)mov.push(q)}
   const pin=en(3.4,2.2,5,0,11+cor*5.2,6,M.ajuste),ca=pon(cil,M.cable,g);mov.push(pin);const p0=mov.map(q=>q.position.y),tope=11+n*5.2;
   mueve=k=>{const s=k*Math.min(sube,top-10-tope);mov.forEach((q,i)=>q.position.y=p0[i]+s);const a=tope+s-3;ca.scale.set(.6,top-6-a,.6);ca.position.set(0,(top-6+a)/2,0)};
   if(nSF)placa(g,etiqueta(nSF),6.4,34,-18,h*.55,3.9)}
  return{g,alto:h,mueve}}
 const disco=(p,e,r,an=4,m=M.disco)=>{const q=new T.Group;for(const[a,h,mm]of[[r,an,M.goma],[r*.93,an+.5,m],[r*.62,an+.9,M.goma],[r*.3,an+1.5,m],[2.6,an+2,M.cromo]])pon(cil,mm,q).scale.set(a,h,a);q.quaternion.setFromUnitVectors(Y,e);q.position.copy(p);G.add(q);return q};
 function barra(e,r,L=170){const q=new T.Group;G.add(q);const c=(a,b,rr,m)=>tubo(e.clone().multiplyScalar(a),e.clone().multiplyScalar(b),rr,m,q);c(-L/2,L/2,1.3,M.cromo);for(const s of[1,-1]){c(s*(L/2-28),s*L/2,2.3,M.cromo);for(const[rr,z]of[[r,-23],[r*.78,-18]]){const d=disco(e.clone().multiplyScalar(s*(L/2+z)),e,rr,4.4);q.add(d)}}return q}
 const hex=new T.CylinderGeometry(1,1,1,6);
 function mancuerna(){const q=new T.Group;G.add(q);pon(cil,M.cromo,q).scale.set(1.5,14,1.5);for(const s of[1,-1]){const a=pon(hex,M.goma,q);a.scale.set(6.6,8.5,6.6);a.position.y=s*10.5;const b=pon(cil,M.disco,q);b.scale.set(3.6,.5,3.6);b.position.y=s*14.8}return q}
 const rad=g=>g*Math.PI/180;

 // Banco: tapiz bajo el tronco y patas
 function banco(a,b,n,w=28,g=7){const d=b.clone().sub(a),l=d.length();cojin(w,l,g,medio(a,b),d,n)}
 function patas(x0,x1,y,z=20){perfil(V3(x0,y-3,0),V3(x1,y-3,0),6);for(const x of[x0+6,x1-6]){perfil(V3(x,y-4,0),V3(x,4,0),6);perfil(V3(x,3,-z),V3(x,3,z),5)}}
 const EMPUJE={inclinado:1,banca:1};
 F3.pilas={}; // ejercicio → descripción para pruebas
 return function(e,J0,J1,mov){
  nSF=+(SF[e.id]?.[0]||0);marcoT=e.eq.includes('poleas')&&e.an!=='jalon'?M.plata:null;
  const m=MOV[e.an],H=[],load=e.ld??m.load,fr=!!m.front,id=e.id,an=e.an,maq=e.eq.includes('maquinas'),L=J0.lados,h0=J0.hip,up=J0.up,F=J0.fr;
  const P=(a,f,z=0,J=J0)=>J.hip.clone().addScaledVector(J.up,a).addScaledVector(J.fr,f).add(fr?V3(z,0,0):V3(0,0,z)); // punto respecto del tronco
  const mango=(i,l=13)=>{const g=tubo(X,Y,1.9,M.goma);H.push(J=>{const j=J.lados[i],t=j.th.clone().multiplyScalar(l/2);estira(g,j.ma.clone().sub(t),j.ma.clone().add(t),1.9)});return g};
  const brazo=(a,b,w=4.5,mm=M.movil)=>{const x=perfil(X,Y,w,mm);H.push(J=>mueveP(x,typeof a==='function'?a(J):a,typeof b==='function'?b(J):b,w));return x};
  const pila=(x,z,g,h,s)=>{const t=torre(x,z,g,h,s);H.push((J,k)=>t.mueve(k));return t};
  const silla=(x0,x1,o={})=>{const y=h0.y-13.5;cojin(o.w||36,7,x1-x0,V3((x0+x1)/2,y,0).add(V3(0,0,0)),Y,X);perfil(V3((x0+x1)/2,y-3,0),V3((x0+x1)/2,5,0),8);return y};
  const espalda=(a,b,w=30,f=-15.5)=>cojin(w,b-a,7,P((a+b)/2,f),up,F);
  const base=(x0,x1,z0,z1)=>{for(const x of[x0,x1])perfil(V3(x,3,z0),V3(x,3,z1),6);perfil(V3(x0,3,(z0+z1)/2),V3(x1,3,(z0+z1)/2),6)};

  // ---- Máquinas de lado
  if(an==='prensa'){
   const d=V3(1,1,0).normalize(),n=V3(-1,1,0).normalize(),pie=J=>J.lados[0].to;
   cojin(42,62,9,P(33,-17),up,F);cojin(42,34,8,V3(h0.x+11,h0.y-12,0),V3(1,.16,0),Y);
   for(const s of[1,-1]){const a=V3(-32,10,s*37),b=V3(80,122,s*37);tubo(a,b,2.4,M.cromo);perfil(b.clone().add(V3(3,3,0)),V3(83,4,s*37),6);perfil(V3(83,4,s*37),V3(-46,4,s*37),6);perfil(V3(-46,4,s*37),P(56,-22,s*16),5);
    const man=tubo(V3(h0.x-2,h0.y-3,s*24),V3(h0.x+14,h0.y-3,s*24),1.8,M.goma);perfil(V3(h0.x+2,h0.y-4,s*24),V3(h0.x+2,5,s*24),4);
    const cor=pon(redonda(16,20,8),M.movil),bra=perfil(X,Y,5,M.movil),pega=tubo(X,Y,2.2),d1=disco(V3(0,0,0),Z,14,5),d2=disco(V3(0,0,0),Z,14,5);
    H.push(J=>{const p=pie(J).clone().setZ(0).addScaledVector(d,13),t=(p.x+p.y)/2+9,q=V3(t-21,t+21,s*37);orienta(cor,q,n,d);mueveP(bra,q,p.clone().setZ(s*26).addScaledVector(d,2),5);const u=q.clone().addScaledVector(d,2);estira(pega,u,u.clone().setZ(s*58),2.2);d1.position.copy(u).setZ(s*46);d2.position.copy(u).setZ(s*52)})}
   perfil(V3(83,125,-37),V3(83,125,37),6);perfil(V3(83,4,-37),V3(83,4,37),6);perfil(V3(-46,4,-37),V3(-46,4,37),6);perfil(V3(h0.x+8,h0.y-15,0),V3(h0.x+8,5,0),9);perfil(V3(-46,4,0),V3(83,4,0),6);
   const pl=pon(redonda(60,54,4,1.2),M.placaPie),tr=pon(redonda(66,10,7,2),M.movil);H.push(J=>{const p=pie(J).clone().setZ(0);orienta(pl,p.clone().addScaledVector(d,9.6).addScaledVector(n,5),n,d);orienta(tr,p.clone().addScaledVector(d,14).addScaledVector(n,2),n,d)})}
  else if(an==='prensahor'){
   cojin(36,56,8,P(30,-16.5),up,F);cojin(38,34,8,V3(h0.x+10,h0.y-13,0),V3(1,.12,0),Y);perfil(P(8,-22),P(50,-22),6);perfil(P(20,-22),V3(h0.x-16,6,0),7);perfil(V3(h0.x+8,h0.y-17,0),V3(h0.x+8,6,0),8);
   perfil(V3(h0.x-34,4,0),V3(J1.lados[0].to.x+30,4,0),7);for(const x of[h0.x-34,J1.lados[0].to.x+30])perfil(V3(x,3,-30),V3(x,3,30),6);for(const z of[1,-1])tubo(V3(h0.x+22,20,z*13),V3(J1.lados[0].to.x+30,20,z*13),2.2);perfil(V3(J1.lados[0].to.x+30,4,0),V3(J1.lados[0].to.x+30,20,0),7);perfil(V3(h0.x+22,4,0),V3(h0.x+22,20,0),6);
   const pl=pon(redonda(56,46,4,1.2),M.placaPie),ca=pon(redonda(20,10,34,2),M.movil);H.push(J=>{const j=J.lados[0],d=j.toe.clone().sub(j.to).setZ(0).normalize(),n=V3(d.y,-d.x,0);orienta(pl,j.to.clone().setZ(0).addScaledVector(d,5).addScaledVector(n,9.8),d,n);ca.position.set(j.to.x+15,25,0)});for(const z of[1,-1]){brazo(J=>V3(J.lados[0].to.x+13,28,z*10),J=>J.lados[0].to.clone().add(V3(12,8,0)).setZ(z*10),5);mango(z>0?0:1,13);const g=L[z>0?0:1].ma;perfil(g.clone().add(V3(0,-2,0)),V3(g.x,h0.y-16,g.z*.5),3.5)}
   pila(h0.x-6,-60,0,146,34);perfil(V3(h0.x-6,4,0),V3(h0.x-6,4,-54),6)}
  else if(an==='lumbarmaq'){
   silla(h0.x-14,h0.x+20);const lum=cojin(32,16,7,V3(h0.x-17,h0.y+4,0),Y,X);perfil(V3(h0.x-23,h0.y+8,0),V3(h0.x-23,4,0),7);perfil(V3(h0.x-40,4,0),V3(L[0].toe.x+16,4,0),7);const r=rodillo(6.5,42);H.push(J=>{r.position.copy(P(40,-18,0,J));r.quaternion.setFromUnitVectors(Y,Z)});
   for(const z of[29,-29]){const py=V3(h0.x-3,h0.y+3,z);eje(py,Z,6,6);perfil(py.clone(),V3(h0.x-23,h0.y-10,0),5);brazo(py,J=>P(40,-18,0,J).setZ(z),5.5);brazo(J=>P(40,-18,0,J).setZ(z),J=>P(40,-18,0,J).setZ(z*.7),3)}
   const q=pon(redonda(46,30,4,1.2),M.placaPie);orienta(q,V3(L[0].toe.x+1,L[0].toe.y-7,0),V3(.94,.34,0),V3(-.34,.94,0));perfil(V3(L[0].toe.x+4,L[0].toe.y-10,0),V3(L[0].toe.x+8,4,0),6);pila(h0.x-20,-62,0,146,30);perfil(V3(h0.x-20,4,0),V3(h0.x-20,4,-56),6)}
  else if(an==='tricpress'){
   silla(h0.x-18,h0.x+20);espalda(6,60,30);perfil(P(4,-22),P(58,-22),6);perfil(P(6,-22),V3(h0.x-22,4,0),7);base(h0.x-40,h0.x+34,-28,28);
   for(const i of[0,1]){const s=i?-1:1,py=V3(h0.x-30,h0.y+14,s*34);eje(py,Z,5.5,6);perfil(py.clone(),V3(h0.x-30,4,s*28),6);mango(i,15);brazo(py,J=>J.lados[i].ma.clone().add(V3(16,-3,0)).setZ(s*34),5.5);brazo(J=>J.lados[i].ma.clone().add(V3(16,-3,0)).setZ(s*34),J=>J.lados[i].ma.clone().add(V3(8,0,0)),4)}perfil(V3(h0.x-30,h0.y+4,-28),V3(h0.x-30,h0.y+4,28),6);pila(h0.x-28,-64,0,146,34);perfil(V3(h0.x-28,4,0),V3(h0.x-28,4,-58),6)}
  else if(an==='domasis'){
   const y=L[0].ma.y,z0=L[0].ma.z,zt=z0+30;for(const s of[1,-1]){perfil(V3(s*46,4,zt),V3(s*46,y+4,zt),7);perfil(V3(s*46,y+4,zt),V3(s*46,y,z0),5);perfil(V3(s*46,3,zt+16),V3(s*46,3,-40),6);tubo(V3(s*24,y,z0),V3(s*56,y-3,z0),2.1,M.goma)}tubo(V3(-46,y,z0),V3(46,y,z0),1.8);perfil(V3(-46,y+4,zt),V3(46,y+4,zt),6);perfil(V3(-46,3,zt+16),V3(46,3,zt+16),6);
   const pad=pon(redonda(44,9,32),M.tapiz);H.push(J=>pad.position.set(0,J.lados[0].ro.y-11,J.lados[0].ro.z-9));for(const s of[1,-1])brazo(V3(s*14,46,zt),J=>V3(s*14,J.lados[0].ro.y-17,J.lados[0].ro.z-2),5);perfil(V3(-46,46,zt),V3(46,46,zt),6);for(const s of[1,-1])cojin(20,4,18,V3(s*36,24,z0+10),Y,Z,M.placaPie);
   pila(-74,zt+2,Math.PI,146,30);perfil(V3(-46,4,zt+2),V3(-74,4,zt+2),6)}
  else if(an==='fondosasis'){
   const y=L[0].ma.y,x=L[0].ma.x;for(const s of[1,-1]){const z=s*Math.abs(L[0].ma.z);perfil(V3(x+48,4,z),V3(x+48,y+44,z),7);perfil(V3(x+48,y-1,z),V3(x+14,y,z),5);tubo(V3(x-14,y,z),V3(x+14,y,z),2.2,M.goma);perfil(V3(x-50,3,z),V3(x+58,3,z),6)}for(const q of[6,y+44])perfil(V3(x+48,q,-Math.abs(L[0].ma.z)),V3(x+48,q,Math.abs(L[0].ma.z)),6);
   const pad=pon(redonda(34,9,40),M.tapiz);H.push(J=>pad.position.set(J.lados[0].ro.x-9,J.lados[0].ro.y-11,0));brazo(V3(x+48,30,0),J=>V3(J.lados[0].ro.x-2,J.lados[0].ro.y-17,0),6);perfil(V3(x+48,30,-27),V3(x+48,30,27),6);pila(x+34,-62,0,146,34);perfil(V3(x+48,4,-27),V3(x+40,4,-56),6)}
  else if(an==='hack'){
   const U=up.clone(),b0=P(0,-24),v=(t,z)=>P(t,-26,z);
   for(const s of[1,-1]){tubo(v(-52,s*20),v(104,s*20),2.4,M.cromo);perfil(v(104,s*20).add(V3(-2,0,0)),V3(v(104,0).x-3,4,s*20),6);perfil(V3(v(104,0).x-3,4,s*20),V3(62,4,s*20),6)}
   perfil(v(104,-23),v(104,23),6);perfil(V3(62,4,-23),V3(62,4,23),6);
   const pie=L[0].to,pl=pon(redonda(58,46,4,1.2),M.placaPie);const nn=V3(-.34,.94,0).normalize();orienta(pl,V3(pie.x+5,pie.y-8.5,0),V3(.94,.34,0),nn);perfil(V3(pie.x+8,pie.y-12,0),V3(pie.x+8,4,0),10);
   const pad=pon(redonda(38,66,8),M.tapiz),cab=pon(redonda(24,16,7),M.tapiz),car=pon(redonda(46,58,4,1.2),M.movil),hs=[1,-1].map(s=>({s,h:pon(redonda(11,24,9),M.tapiz),b:perfil(X,Y,4,M.movil),d:disco(V3(0,0,0),Z,16,5),p:tubo(X,Y,2.2)}));
   H.push(J=>{const Q=(a,f,z=0)=>P(a,f,z,J);orienta(pad,Q(27,-16.5),J.up,J.fr);orienta(cab,Q(68,-15),J.up,J.fr);orienta(car,Q(27,-22),J.up,J.fr);for(const o of hs){const z=o.s*17;orienta(o.h,Q(57.5,-3,z),J.fr,J.up);mueveP(o.b,Q(59,-20,z),Q(59,4,z),4);const u=Q(20,-23,o.s*22);estira(o.p,u,u.clone().setZ(o.s*50),2.2);o.d.position.copy(u).setZ(o.s*42)}});mango(0,12);mango(1,12)}
  else if(an==='extcuad'||an==='femsentado'){
   const y=h0.y-13;cojin(38,46,8,V3(h0.x+17,y,0),X,Y);espalda(4,60,34);perfil(P(2,-20),P(56,-20),6);perfil(P(4,-20),V3(h0.x-14,5,0),6);
   base(h0.x-20,h0.x+44,-28,28);perfil(V3(h0.x+30,y-3,0),V3(h0.x+30,5,0),8);perfil(V3(h0.x-10,y-6,0),V3(h0.x+38,y-6,0),7);
   const ro=L[0].ro.clone(),pz=-25;eje(ro.clone().setZ(pz),Z,7,6);perfil(ro.clone().setZ(pz-4),V3(ro.x-6,5,pz-4),6);
   const s=id==='extcuad'?1:-1,pad=rodillo(5.4,40),ej=tubo(X,Y,1.5),pt=J=>{const j=J.lados[0],d=j.to.clone().sub(j.ro).normalize();return j.to.clone().addScaledVector(d,-6).addScaledVector(j.fp,s*9.6)};
   brazo(J=>J.lados[0].ro.clone().setZ(pz),J=>pt(J).setZ(pz),5.5);H.push(J=>{const p=pt(J).setZ(0);pad.position.copy(p);pad.quaternion.setFromUnitVectors(Y,Z);estira(ej,p.clone().setZ(pz-2),p.clone().setZ(22),1.5)});
   if(s<0){const q=rodillo(6,40);q.position.set(ro.x-9,ro.y+15.5,0);q.quaternion.setFromUnitVectors(Y,Z);perfil(V3(ro.x-9,ro.y+15.5,-25),V3(ro.x-9,ro.y-8,-25),5)}
   for(const z of[1,-1]){mango(z>0?0:1,14);perfil(V3(L[0].ma.x,L[0].ma.y-1,z*L[0].ma.z),V3(L[0].ma.x-2,y-6,z*L[0].ma.z),3.5);perfil(V3(L[0].ma.x-2,y-6,z*L[0].ma.z),V3(L[0].ma.x-2,y-6,0),3.5)}
   pila(h0.x-2,-58,0,142,38);perfil(V3(h0.x-2,4,-28),V3(h0.x-2,4,-54),6)}
  else if(an==='femtumbado'){
   const f=J0.fr,a=J0.hip.clone().addScaledVector(up,-34).addScaledVector(f,14.5),b=J0.hip.clone().addScaledVector(up,8).addScaledVector(f,14.5),c=J0.hip.clone().addScaledVector(up,62).addScaledVector(f,17);cojin(36,41,8,medio(a,b),up,f);const v=c.clone().sub(b);cojin(36,v.length()-2,8,medio(b,c),v,f);
   perfil(V3(c.x+6,c.y-6,0),V3(a.x,a.y-6,0),7);perfil(V3(c.x+14,c.y-7,0),V3(c.x+14,5,0),7);perfil(V3(a.x-8,a.y-7,0),V3(a.x-8,5,0),7);base(c.x+10,a.x-4,-28,28);
   const ro=L[0].ro.clone(),pz=-26;eje(ro.clone().setZ(pz),Z,7,6);perfil(ro.clone().setZ(pz-4),V3(ro.x,5,pz-4),6);const pad=rodillo(5.4,40),ej=tubo(X,Y,1.5),pt=J=>{const j=J.lados[0],d=j.to.clone().sub(j.ro).normalize();return j.to.clone().addScaledVector(d,-5).addScaledVector(j.fp,-10)};
   brazo(J=>J.lados[0].ro.clone().setZ(pz),J=>pt(J).setZ(pz),5.5);H.push(J=>{const p=pt(J).setZ(0);pad.position.copy(p);pad.quaternion.setFromUnitVectors(Y,Z);estira(ej,p.clone().setZ(pz-2),p.clone().setZ(22),1.5)});
   for(const i of[0,1]){mango(i,12);const q=L[i].ma;perfil(q.clone(),V3(q.x+6,c.y-6,q.z*.4),3.5)}pila(c.x+22,-54,0,138,38);perfil(V3(c.x+22,4,-28),V3(c.x+22,4,-50),6)}
  else if(id==='gemelomaq'){
   pila(50,-52,0,176,16);perfil(V3(47,4,0),V3(47,150,0),7);perfil(V3(47,4,0),V3(47,4,-48),6);perfil(V3(50,4,0),V3(-14,4,0),7);perfil(V3(-14,3,-30),V3(-14,3,30),6);const b=pon(redonda(20,12,54,2),M.placaPie);b.position.set(13,L[0].toe.y-8.5,0);perfil(V3(16,L[0].toe.y-14,-20),V3(16,L[0].toe.y-14,20),3);
   for(const i of[0,1]){const s=i?-1:1,p=pon(redonda(13,9,26),M.tapiz);const pt=J=>V3(J.lados[0].sho.x+1,J.lados[0].sho.y+11.5,s*17);H.push(J=>orienta(p,pt(J),Y,X));brazo(V3(47,148,s*17),J=>pt(J).add(V3(8,5,0)),5);mango(i,12);brazo(J=>pt(J).add(V3(18,6,0)),J=>J.lados[i].ma.clone().add(V3(3,0,0)),3.5)}tubo(V3(47,148,-22),V3(47,148,22),2.4)}
  else if(id==='thrustmaq'){
   const s=V3(-50,L[0].sho.y,0);cojin(48,30,9,V3(-51.5,46,0),V3(-.25,1,0),X);perfil(V3(-55,34,0),V3(-55,5,0),8);const pl=pon(redonda(50,46,4,1.2),M.placaPie);orienta(pl,V3(L[0].to.x+3,2.2,0),X,Y);perfil(V3(-55,4,0),V3(44,4,0),7);for(const z of[1,-1]){perfil(V3(-70,4,z*36),V3(44,4,z*36),6);perfil(V3(-66,4,z*36),V3(-66,40,z*36),6);eje(V3(-66,42,z*36),Z,5,8);const pt=J=>P(1,20,0,J).setZ(z*36);brazo(V3(-66,42,z*36),J=>pt(J).add(V3(16,2,0)),6);const d=disco(V3(0,0,0),Z,13,5),e2=tubo(X,Y,2.2);H.push(J=>{const p=pt(J).add(V3(14,2,0));estira(e2,p,p.clone().setZ(z*56),2.2);d.position.copy(p).setZ(z*46)})}for(const x of[-66,44])perfil(V3(x,4,-36),V3(x,4,36),6);
   const r=rodillo(7,56),t=tubo(X,Y,2);H.push(J=>{const p=P(1,20,0,J);r.position.copy(p);r.quaternion.setFromUnitVectors(Y,Z);estira(t,p.clone().setZ(-37),p.clone().setZ(37),2)})}
  else if(an==='hiper'){
   const d=L[0].ro.clone().sub(L[0].cd).normalize(),n=J1.fr;const p0=h0.clone().addScaledVector(d,12).setZ(0),nn=V3(-d.y,d.x,0);if(nn.x<0)nn.negate();const c=p0.clone().addScaledVector(nn,14);for(const s of[1,-1])cojin(17,28,9,c.clone().setZ(s*10.5),d,nn);
   const t=L[0].to,baj=t.clone().setZ(0).addScaledVector(nn,14);perfil(c.clone().addScaledVector(nn,5),t.clone().setZ(0).addScaledVector(nn,13),7);perfil(c.clone().addScaledVector(nn,6),V3(c.x+18,5,0),7);const pl=pon(redonda(46,28,4,1.2),M.placaPie);orienta(pl,t.clone().setZ(0).addScaledVector(d,9.5).addScaledVector(nn,5),nn,d);const r=rodillo(5,44);r.position.copy(t.clone().setZ(0).addScaledVector(d,-6).addScaledVector(nn,-9.5));r.quaternion.setFromUnitVectors(Y,Z);for(const s of[1,-1])perfil(r.position.clone().setZ(s*24),t.clone().setZ(s*24).addScaledVector(nn,10),4);perfil(t.clone().setZ(-24).addScaledVector(nn,10),t.clone().setZ(24).addScaledVector(nn,10),4);perfil(V3(t.x-12,3,0),V3(c.x+20,3,0),7);perfil(V3(t.x-4,3,0),t.clone().setZ(0).addScaledVector(nn,10),6);for(const x of[t.x-12,c.x+20])perfil(V3(x,3,-30),V3(x,3,30),6)}
  else if(an==='remomaq'){
   silla(h0.x-16,h0.x+18);const ch=P(33,20);cojin(28,32,8,ch,Y,X);perfil(ch.clone().add(V3(5,0,0)),V3(h0.x+52,ch.y,0),6);perfil(V3(h0.x+48,ch.y+46,0),V3(h0.x+48,4,0),7);perfil(V3(h0.x-16,4,0),V3(h0.x+60,4,0),7);perfil(V3(h0.x-16,3,-26),V3(h0.x-16,3,26),6);
   const py=V3(h0.x+48,ch.y+44,0);tubo(py.clone().setZ(-30),py.clone().setZ(30),2.4);for(const i of[0,1]){const s=i?-1:1;eje(py.clone().setZ(s*27),Z,5,6);mango(i,14);const cod=J=>J.lados[i].ma.clone().add(V3(9,9,0)).setZ(s*27);brazo(py.clone().setZ(s*27),cod,5);brazo(cod,J=>J.lados[i].ma.clone().add(V3(1,7,0)),3.5);brazo(cod,J=>J.lados[i].ma.clone().add(V3(1,-7,0)),2.5)}
   const pl=pon(redonda(52,18,3.4,1),M.placaPie);orienta(pl,V3(L[0].toe.x-1,L[0].toe.y-6,0),V3(.96,.28,0),Y);pila(h0.x+48,-58,0,150,34);perfil(V3(h0.x+48,4,0),V3(h0.x+48,4,-54),6)}
  else if(an==='pressmaq'){
   silla(h0.x-18,h0.x+20);espalda(4,64,32);perfil(P(0,-22),P(74,-22),7);perfil(P(0,-22),V3(h0.x-20,4,0),7);base(h0.x-46,h0.x+30,-28,28);
   const py=P(84,-14);perfil(P(72,-22),py.clone(),7);tubo(py.clone().setZ(-34),py.clone().setZ(34),2.4);for(const i of[0,1]){const s=i?-1:1;eje(py.clone().setZ(s*32),Z,5.5,6);mango(i,15);const cod=J=>J.lados[i].ma.clone().add(V3(3,0,0)).setZ(s*32);brazo(py.clone().setZ(s*32),cod,5.5);brazo(cod,J=>J.lados[i].ma.clone().add(V3(0,0,s*4)),3.5)}pila(h0.x-26,-62,0,158,34);perfil(V3(h0.x-26,4,0),V3(h0.x-26,4,-58),6)}
  else if(an==='curlmaq'||an==='tricmaq'){
   silla(h0.x-16,h0.x+15);const a=L[0].sho.clone().setZ(0),b=L[0].co.clone().setZ(0),d=b.clone().sub(a).normalize(),n=V3(-d.y,d.x,0);if(n.y<0)n.negate();const c=a.clone().addScaledVector(d,18).addScaledVector(n,-10.5);cojin(52,30,8,c,d,n);perfil(c.clone().addScaledVector(n,-5),V3(c.x+4,5,0),8);
   perfil(V3(h0.x-14,4,0),V3(c.x+34,4,0),7);perfil(V3(h0.x-14,3,-26),V3(h0.x-14,3,26),6);const pz=30;for(const s of[1,-1])perfil(c.clone().addScaledVector(n,-7).setZ(0),b.clone().addScaledVector(n,-7).setZ(s*pz),5);
   for(const s of[1,-1]){eje(b.clone().setZ(s*pz),Z,6,6);perfil(b.clone().addScaledVector(n,-7).setZ(s*pz),b.clone().setZ(s*pz),5);brazo(b.clone().setZ(s*pz),J=>J.lados[0].ma.clone().setZ(s*pz),5)}
   const g=tubo(X,Y,1.7,M.goma);H.push(J=>{const p=J.lados[0].ma;estira(g,p.clone().setZ(-pz),p.clone().setZ(pz),1.9)});pila(c.x+16,-60,0,140,34);perfil(V3(c.x+16,4,0),V3(c.x+16,4,-56),6)}
  else if(an==='crunchmaq'){
   silla(h0.x-18,h0.x+18);const pad=pon(redonda(32,34,8),M.tapiz);H.push(J=>orienta(pad,P(37,-16,0,J),J.up,J.fr));const py=V3(h0.x-2,h0.y+8,0),lum=cojin(30,18,7,V3(h0.x-16,h0.y+9,0),Y,X);perfil(V3(h0.x-22,h0.y+16,0),V3(h0.x-22,4,0),7);perfil(V3(h0.x-44,4,0),V3(h0.x+48,4,0),7);perfil(V3(h0.x+44,3,-26),V3(h0.x+44,3,26),6);
   for(const i of[0,1]){const s=i?-1:1,z=s*31;eje(py.clone().setZ(z),Z,6,6);perfil(py.clone().setZ(z),V3(h0.x-22,h0.y-4,0),5);const al=J=>P(56,-14,0,J).setZ(z);brazo(py.clone().setZ(z),al,5.5);brazo(al,J=>P(56,-18,0,J).setZ(0),5);brazo(al,J=>J.lados[i].ma.clone().add(V3(0,0,s*7)),3.5);mango(i,13)}
   const r=rodillo(5,38);r.position.set(L[0].to.x+9,L[0].to.y+7,0);r.quaternion.setFromUnitVectors(Y,Z);perfil(V3(r.position.x,r.position.y,-20),V3(r.position.x,4,-20),4);pila(h0.x-20,-62,0,146,30);perfil(V3(h0.x-20,4,0),V3(h0.x-20,4,-58),6)}
  // ---- Máquinas de frente
  else if(['hombromaq','pecdeck','latmaq','abduc'].includes(an)){
   const inv=id==='pecdeckinv',y=h0.y-13.5;cojin(38,7,40,V3(0,y,inv?-3:5));perfil(V3(0,y-3,2),V3(0,5,2),8);const s=inv?1:-1,zb=s*21;
   if(inv)cojin(28,40,8,P(32,21));else cojin(32,an==='abduc'?62:60,8,P(34,-16));perfil(V3(0,5,zb+s*2),V3(0,an==='abduc'?h0.y+64:160,zb+s*4),7);if(inv)perfil(P(32,24),V3(0,h0.y+32,zb+s*4),6);
   perfil(V3(0,4,-s*22),V3(0,4,s*56),7);perfil(V3(-32,3,-s*22),V3(32,3,-s*22),6);const xt=inv?60:-60;pila(xt,s*54,inv?Math.PI:0,164,an==='abduc'?24:42);perfil(V3(0,4,s*54),V3(xt,4,s*54),6);if(an==='pecdeck'){const q=pon(redonda(62,9,26,4),M.marco);q.position.set(0,161,(h0.z+zb)/2)}
   for(const i of[0,1]){const l=i?-1:1;
    if(an==='hombromaq'){const pv=V3(l*33,h0.y+44,zb-6);eje(pv,X,5.5,6);perfil(V3(0,h0.y+44,zb-4),pv,5);mango(i,14);const c=J=>J.lados[i].ma.clone().add(V3(l*9,0,0));brazo(pv,J=>c(J).add(V3(0,-1,-10)),5.5);brazo(J=>c(J).add(V3(0,-1,-12)),c,4.5)}
    if(an==='pecdeck'){const pv=V3(l*20,158,h0.z);perfil(V3(0,158,zb+s*4),V3(l*20,158,h0.z+zb*.2),6);eje(pv,Y,5.5,8);mango(i,20);const c=J=>J.lados[i].ma.clone().setY(150);brazo(pv.clone().setY(152),c,5.5);brazo(c,J=>J.lados[i].ma.clone().add(V3(0,9,0)),4)}
    if(an==='latmaq'){const pv=L[i].sho.clone().add(V3(l*1,0,-17));eje(pv,Z,6,6);perfil(V3(0,pv.y,zb),pv,5);const p=pon(redonda(9,24,12),M.tapiz),q=J=>{const j=J.lados[i],d=j.co.clone().sub(j.sho).normalize();const n=V3(l*Math.abs(d.y),Math.abs(d.x)*1,0).normalize();return[j.co.clone().addScaledVector(d,-2).addScaledVector(n,9),d,n]};H.push(J=>{const[a,d]=q(J);orienta(p,a,d,Z)});brazo(pv,J=>{const[a,d,n]=q(J);return a.clone().addScaledVector(n,3).setZ(pv.z)},5);brazo(J=>{const[a,d,n]=q(J);return a.clone().addScaledVector(n,3).setZ(pv.z)},J=>{const[a,d,n]=q(J);return a.clone().addScaledVector(n,3)},4);mango(i,12);brazo(J=>{const[a,d,n]=q(J);return a.clone().addScaledVector(n,3)},J=>J.lados[i].ma.clone(),3)}
    if(an==='abduc'){const d0=e.inv?-1:1,p=pon(redonda(8,24,20),M.tapiz),pv=V3(l*9,y-9,h0.z+6),q=J=>{const j=J.lados[i],d=j.ro.clone().sub(j.cd).normalize(),n=V3(l*d.z,0,-l*d.x).normalize().multiplyScalar(d0);return[j.ro.clone().addScaledVector(d,-5).addScaledVector(n,12.5),d,n]};eje(pv,Y,5,6);H.push(J=>{const[a,d]=q(J);orienta(p,a,Y,d)});const c=J=>{const[a,d,n]=q(J);return a.clone().addScaledVector(n,5)};brazo(J=>c(J).setY(y-9),c,5);brazo(pv,J=>c(J).setY(y-9),5);const pp=pon(redonda(13,4,30,1),M.placaPie);H.push(J=>{const t=J.lados[i].to;orienta(pp,V3(t.x+l*1,t.y-9.2,t.z+6),Y,V3(l*.1,0,1))});brazo(J=>c(J).setY(y-9),J=>{const t=J.lados[i].to;return V3(t.x+l*(d0>0?9:-3),t.y-9,t.z+2)},4);mango(i,13);const g=L[i].ma;perfil(g.clone(),V3(g.x,y-2,g.z-4),3.5);perfil(V3(g.x,y-2,g.z-4),V3(0,y-2,g.z-4),3.5)}}}
  // ---- Poleas
  else if(an==='jalon'){
   const y=h0.y-13.5,zt=54;cojin(36,7,36,V3(0,y,2));perfil(V3(0,y-3,2),V3(0,5,2),8);const r={position:V3(0,L[0].ro.y+14.5,L[0].ro.z-9)};for(const l of[1,-1]){const q=rodillo(6.5,27);q.position.set(l*15,r.position.y+1.5,r.position.z-1);q.quaternion.setFromUnitVectors(Y,V3(l,.12,-.16).normalize())}perfil(V3(0,r.position.y,r.position.z),V3(0,r.position.y,zt-6),5);perfil(V3(0,4,-20),V3(0,4,zt),7);perfil(V3(-30,3,-18),V3(30,3,-18),6);
   pila(0,zt,Math.PI,206,46);const zc=L[0].ma.z;for(const l of[1,-1])perfil(V3(l*13,199,zt),V3(l*3.5,211,zc-2),6);rueda(V3(0,203,zc),X,6);const c=tubo(X,Y,.6,M.cable);const g=[tubo(X,Y,1.6),tubo(X,Y,1.7,M.goma),tubo(X,Y,1.7,M.goma)],w=L[0].ma.x;
   H.push(J=>{const p=V3(0,J.lados[0].ma.y+4,zc),a=J.lados[0].ma,b=J.lados[1].ma;estira(c,V3(0,197,zc),p.clone().add(V3(0,2,0)),.6);estira(g[0],V3(w-14,p.y,zc),V3(-w+14,p.y,zc),1.6);const q=l=>[V3(l*(w-15),p.y,zc),V3(l*(w+13),p.y-7,zc)];estira(g[1],...q(1),1.7);estira(g[2],...q(-1),1.7)})}
  else if(e.eq.includes('poleas')){
   const cb=e.cb||m.cable,sit=an==='remosentado';
   const colu=(x,z,gi,yp,pol,dir)=>{pila(x,z,gi,204,40);const c=pon(redonda(9,15,9,1.5),M.movil);c.position.copy(pol).addScaledVector(dir,-8.5);const r=tubo(V3(0,0,0),V3(0,1,0),1.8);const a=pol.clone().addScaledVector(dir,-8.5);estira(r,a.clone().setY(6),a.clone().setY(198),1.8);rueda(pol,Math.abs(dir.x)>.5?Z:X,5)};
   if(an==='cruce'){for(const l of[1,-1]){const o=V3(l*74,186,-14);colu(l*106,-17,0,0,o,V3(-l,0,0));const c=tubo(X,Y,.6,M.cable),i=l>0?0:1;H.push(J=>{const a=J.lados[i].ma,d=o.clone().sub(a).normalize();estira(c,o,a.clone().addScaledVector(d,8),.6)});mango(i,12);for(const s of[1,-1]){const k=tubo(X,Y,.7);H.push(J=>{const j=J.lados[i],d=o.clone().sub(j.ma).normalize();estira(k,j.ma.clone().addScaledVector(d,9),j.ma.clone().addScaledVector(j.th,s*6),.7)})}}perfil(V3(-90,199,-17),V3(90,199,-17),7,M.plata);for(const l of[1,-1]){perfil(V3(l*124,186,-17),V3(l*136,3,-17),7,M.plata);tubo(V3(l*20,196,-17),V3(l*46,190,-17),1.8,M.goma)}}
   else{const lat=fr,o=lat?V3(-(cb[0]),180-cb[1],10):V3(cb[0]-120,Math.min(198,Math.max(10,180-cb[1])),0),dir=lat?V3(1,0,0):V3(-1,0,0);colu(o.x+(lat?-30:32),o.z-3,0,0,o,dir);const c=tubo(X,Y,.6,M.cable);
    if(lat){H.push(J=>{const a=J.lados[0].ma;estira(c,o,a.clone().addScaledVector(o.clone().sub(a).normalize(),7),.6)});mango(0,12)}
    else if(sit){const y=h0.y-13;cojin(34,54,7,V3(h0.x+4,y,0),X,Y);perfil(V3(h0.x-18,y-6,0),V3(o.x+20,y-6,0),7);perfil(V3(h0.x-14,y-6,0),V3(h0.x-14,4,0),7);perfil(V3(h0.x-14,3,-24),V3(h0.x-14,3,24),6);perfil(V3(L[0].to.x+12,y-6,0),V3(L[0].to.x+12,4,0),6);for(const s of[1,-1]){const q=pon(redonda(17,30,3.4,1),M.placaPie);const d=L[0].toe.clone().sub(L[0].to).normalize();const n=V3(d.y,-d.x,0);if(n.x<0)n.negate();orienta(q,L[0].to.clone().setZ(s*L[0].to.z).addScaledVector(d,5).addScaledVector(n,8.6),d,n);perfil(q.position.clone().addScaledVector(n,2),V3(L[0].to.x+14,y-4,0),4)}
     for(const i of[0,1])mango(i,12);const v=[1,-1].map(()=>tubo(X,Y,.9));H.push(J=>{const p=J.lados[0].ma.clone().setZ(0),q=p.clone().add(V3(13,0,0));estira(c,o,q,.6);v.forEach((x,i)=>estira(x,q,J.lados[i].ma.clone(),.9))})}
    else if(an==='patada'){const t=tubo(X,Y,1),b=pon(new T.TorusGeometry(5.4,1.9,8,20),M.goma);H.push(J=>{const j=J.lados[0],d=j.to.clone().sub(j.ro).normalize(),q=j.to.clone().addScaledVector(d,-6);b.position.copy(q);b.quaternion.setFromUnitVectors(Z,d);estira(c,o,q,.6)});for(const i of[0,1]){const g=L[i].ma;tubo(g.clone().setZ(g.z-7),g.clone().setZ(g.z+7),2,M.goma)}const g=L[0].ma;tubo(g.clone().setZ(-30),g.clone().setZ(30),1.8);for(const s of[1,-1])perfil(g.clone().setZ(s*22),V3(o.x+22,g.y,s*18),4,M.plata)}
    else if(an==='facepull'){const cu=[0,1].map(()=>[tubo(X,Y,1.3,M.cuerda),pon(esf,M.goma)]);H.push(J=>{const p=J.lados[0].ma.clone().setZ(0),q=p.clone().add(o.clone().sub(p).normalize().multiplyScalar(k0(J)));estira(c,o,q,.6);cu.forEach(([x,b],i)=>{const a=J.lados[i].ma,d=a.clone().sub(q).normalize(),f=a.clone().addScaledVector(d,6);estira(x,q,f,1.3);b.scale.setScalar(2.6);b.position.copy(f)})});function k0(J){return 14}}
    else{const g=tubo(X,Y,1.6),gg=[0,1].map(()=>tubo(X,Y,1.9,M.goma));H.push(J=>{const a=J.lados[0].ma.clone().setZ(0),z=Math.abs(J.lados[0].ma.z);estira(g,a.clone().setZ(-z-9),a.clone().setZ(z+9),1.5);gg.forEach((x,i)=>{const s=i?-1:1;estira(x,a.clone().setZ(s*(z-6)),a.clone().setZ(s*(z+8)),1.9)});estira(c,o,a,.6)})}}}
  // ---- Peso libre y barras
  else{
   if(an==='banca'){banco(P(64,-15.5),P(-14,-15.5),Y,28,8);const y=P(0,-19).y;patas(P(62,0).x,P(-10,0).x,y);if(id==='banca'){for(const s of[1,-1]){const x=J1.lados[0].ma.x-14,yy=J1.lados[0].ma.y-6;perfil(V3(x,4,s*52),V3(x,yy,s*52),6);perfil(V3(x-4,3,s*52),V3(x+26,3,s*52),6);const g=perfil(V3(x,yy-2,s*52),V3(x+9,yy-2,s*52),4,M.movil);perfil(V3(x+9,yy-2,s*52),V3(x+9,yy+5,s*52),3,M.movil)}perfil(V3(J1.lados[0].ma.x-14,14,-52),V3(J1.lados[0].ma.x-14,14,52),5)}}
   if(an==='inclinado'||an==='curlincl'){espalda(4,74,30);const y=h0.y-13;cojin(30,28,7,V3(h0.x+9,y,0),X,Y);perfil(V3(h0.x-34,3,0),V3(h0.x+26,3,0),6);perfil(P(44,-19),V3(P(44,-19).x+10,4,0),6);perfil(V3(h0.x+12,y-3,0),V3(h0.x+12,4,0),6);for(const x of[h0.x-34,h0.x+26])perfil(V3(x,3,-22),V3(x,3,22),6)}
   if(an==='aperturas'){const y=h0.y-15;cojin(28,8,92,V3(0,y,-34));perfil(V3(0,y-6,-74),V3(0,y-6,6),6);for(const z of[-70,2]){perfil(V3(0,y-6,z),V3(0,4,z),6);perfil(V3(-20,3,z),V3(20,3,z),5)}}
   if(an==='bulgara'){const p=m.A.f2;const y=180-p[1]-7;cojin(60,34,8,V3(p[0]-125,y-4,0),X,Y);for(const s of[1,-1]){perfil(V3(p[0]-125,y-7,s*22),V3(p[0]-125,4,s*22),5);perfil(V3(p[0]-139,3,s*22),V3(p[0]-111,3,s*22),5)}}
   if(an==='thrust'){const x=L[0].sho.x-5,y=J0.lados[0].sho.y-8;cojin(76,32,9,V3(x-8,y-5,0),X,Y);for(const s of[1,-1]){perfil(V3(x-8,y-9,s*28),V3(x-8,4,s*28),6);perfil(V3(x-22,3,s*28),V3(x+6,3,s*28),5)}}
   if(id==='smith'){const bx=J=>J.lados[0].ma.x,x=(J0.lados[0].ma.x+J1.lados[0].ma.x)/2;for(const s of[1,-1]){const z=s*62;tubo(V3(x,8,z),V3(x,206,z),2,M.cromo);perfil(V3(x-14,4,z),V3(x-14,210,z),7);for(const yy of[6,208])perfil(V3(x-14,yy,z),V3(x+(yy<9?52:0),yy,z),6);for(let q=40;q<190;q+=15)tubo(V3(x-14,q,z),V3(x-7,q,z),1.2,M.cromo);const c=pon(redonda(9,15,9,2),M.movil);H.push(J=>c.position.set(x,J.lados[0].ma.y,z))}for(const yy of[6,208])perfil(V3(x-14,yy,-62),V3(x-14,yy,62),6);if(nSF){placa(G,etiqueta(nSF),6.6,34,x-14,120,65.8)}}
   else if(an==='sentadilla'){const x=-48,y=150;for(const s of[1,-1]){perfil(V3(x,4,s*54),V3(x,200,s*54),7);perfil(V3(x-26,4,s*54),V3(x+66,4,s*54),6);perfil(V3(x+3,146,s*54),V3(x+13,146,s*54),5,M.ajuste);perfil(V3(x+13,146,s*54),V3(x+13,154,s*54),3.5,M.ajuste);perfil(V3(x,46,s*54),V3(x+66,46,s*54),5,M.ajuste);perfil(V3(x+66,46,s*54),V3(x+66,4,s*54),6)}for(const yy of[197,8])perfil(V3(x,yy,-54),V3(x,yy,54),7)}
   if(an==='gemelo'){const b=pon(redonda(26,12,58,2),M.placaPie);b.position.set(15,L[0].toe.y-8.5,0);const yy=b.position.y-6;if(yy>1){const q=pon(caja,M.goma);q.scale.set(24,yy,56);q.position.set(15,yy/2,0)}}
   if(an==='dominada'||an==='piernas'){const y=fr?L[0].ma.y:L[0].ma.y,S=(l,y,z)=>fr?V3(l,y,z):V3(z,y,l),pz=fr?L[0].ma.z:L[0].ma.x;for(const s of[1,-1]){perfil(S(s*64,4,pz),S(s*64,y+8,pz),7);perfil(S(s*64,3,pz-34),S(s*64,3,pz+34),6)}perfil(S(-64,y+8,pz),S(64,y+8,pz),6);tubo(S(-62,y,pz),S(62,y,pz),1.7);for(const s of[1,-1])tubo(S(s*(fr?31:12),y,pz),S(s*(fr?53:30),y,pz),2.1,M.goma)}
   if(an==='fondos'){const y=L[0].ma.y,x=L[0].ma.x;for(const s of[1,-1]){const z=s*Math.abs(L[0].ma.z);tubo(V3(x-26,y,z),V3(x+26,y,z),2);tubo(V3(x-10,y,z),V3(x+10,y,z),2.4,M.goma);for(const q of[-26,26]){perfil(V3(x+q,y+1,z),V3(x+q,4,z),6)}perfil(V3(x-40,3,z),V3(x+40,3,z),6)}perfil(V3(x-26,12,-Math.abs(L[0].ma.z)),V3(x-26,12,Math.abs(L[0].ma.z)),5)}
   if(an==='remoinv'){const{x,y}=L[0].ma;for(const s of[1,-1]){perfil(V3(x,4,s*56),V3(x,y+34,s*56),7);perfil(V3(x-26,3,s*56),V3(x+26,3,s*56),6);perfil(V3(x+3,y-4,s*56),V3(x+9,y-4,s*56),5,M.movil)}tubo(V3(x,y,-66),V3(x,y,66),1.6);perfil(V3(x,y+32,-56),V3(x,y+32,56),6);if(m.toe){const q=pon(redonda(24,18,50,2),M.placaPie);q.position.set(L[0].to.x+3,9,0);q.visible=L[0].to.y>18}}
   if(an==='nordico'){const r=rodillo(5.5,52),t=L[0].to;r.position.set(t.x+3,t.y+10,0);r.quaternion.setFromUnitVectors(Y,Z);for(const s of[1,-1])perfil(V3(t.x+3,t.y+10,s*28),V3(t.x+3,3,s*28),5);perfil(V3(t.x+3,3,-28),V3(t.x+3,3,28),5);cojin(50,44,4,V3(L[0].ro.x+2,2,0),X,Y)}
   if(['puente','crunch','plancha','flexion','pica'].includes(an)){const b=new T.Box3;for(const J of[J0,J1])for(const j of J.lados)for(const p of[j.sho,j.to,j.ma,j.co])b.expandByPoint(p);const q=pon(redonda(b.max.x-b.min.x+34,1.6,66,.7),M.colcha);q.position.set((b.max.x+b.min.x)/2+(an==='flexion'||an==='pica'||an==='plancha'?0:-10),.3,0)}
   if(load==='bar'||load==='sho'||load==='hip'){const r=an==='muerto'?22.4:/rumano|remobarra/.test(an)?18:16,q=barra(Z,r,id==='curlbarra'?120:172);H.push(J=>{const a=J.lados[0].ma;q.position.copy(load==='bar'||load==='sho'?a:P(2,15.5,0,J)).setZ(0)});if(load==='hip'){const c=pon(cil,M.tapiz,q);c.scale.set(4.6,44,4.6);c.quaternion.setFromUnitVectors(Y,Z)}}
   else if((load==='db'||load==='dbs')&&!(e.bw&&!e.eq.length)&&e.eq.includes('mancuernas')){
    if(an==='goblet'||an==='tricepsalto'){const q=mancuerna();H.push(J=>{const a=J.lados[0].ma.clone().setZ(0);if(an==='goblet')q.position.copy(a).add(V3(1,-7,0));else{const d=J.lados[0].ma.clone().sub(J.lados[0].co).setZ(0).normalize();q.quaternion.setFromUnitVectors(Y,d);q.position.copy(a).addScaledVector(d,9)}})}
    else for(const i of id==='remomanc'?[0]:[0,1]){const q=mancuerna();H.push(J=>{q.position.copy(J.lados[i].ma);q.quaternion.setFromUnitVectors(Y,J.lados[i].th)})}}
   if(id==='mochila'||id==='remomochila'){const g=new T.Group;G.add(g);const a=pon(redonda(24,34,16,6),M.tapiz,g);a.position.y=-26;const b=pon(redonda(18,16,6,2.6),M.disco,g);b.position.set(0,-32,9);for(const s of[1,-1]){const c=pon(new T.TorusGeometry(5,1,8,20,Math.PI),M.goma,g);c.position.set(0,-10,s*3)}H.push(J=>g.position.copy(J.lados[0].ma).add(V3(0,3,0)));g.rotation.y=Math.PI/2}
  }
  return(J,k)=>H.forEach(f=>f(J,k))}
};
