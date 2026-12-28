// Persona en 3D (persona.js) que hace las poses de datos.js (MOV), con el equipo de equipo3d.js. Si no hay WebGL
// o la biblioteca no carga, la app sigue con la figura plana de figura.js.
var F3=window.F3={listo:false,pick:null};
F3.iniciar=function(){
 if(F3.listo||!window.THREE)return F3.listo;
 const T=THREE,V3=(x,y,z=0)=>new T.Vector3(x,y,z),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let R;try{R=new T.WebGLRenderer({antialias:true,alpha:true})}catch{return false}
 R.outputEncoding=T.sRGBEncoding;R.debug.checkShaderErrors=false;const DPR=Math.min(2,devicePixelRatio||1);R.setPixelRatio(DPR);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 const lienzo=R.domElement;lienzo.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';lienzo.setAttribute('role','img');lienzo.setAttribute('aria-label','Persona en 3D que muestra el movimiento');
 const S=new T.Scene,cam=new T.PerspectiveCamera(24,1,10,3000);
 {// Reflejos de estudio para el cromo y la piel
  const q=new T.Scene,g=new T.BoxGeometry(1,1,1),c=(k,x,y,z,a,b,d)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:new T.Color(k,k,k)}));m.position.set(x,y,z);m.scale.set(a,b,d);q.add(m)};q.background=new T.Color(.42,.43,.46);c(5,0,9,0,9,.2,9);c(3,9,3,4,.2,7,5);c(2,-9,3,-3,.2,7,7);c(.12,0,-6,0,30,.2,30);const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(q,.03).texture;pm.dispose()}
 S.add(new T.HemisphereLight(0xffffff,0x9a8f88,.28));
 const sol=new T.DirectionalLight(0xfff3e2,.95);sol.position.set(150,250,140);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.radius=4;sol.shadow.bias=-.0006;sol.shadow.normalBias=.9;Object.assign(sol.shadow.camera,{left:-170,right:170,top:210,bottom:-80,near:20,far:750});S.add(sol,sol.target);
 const contra=new T.DirectionalLight(0xd8e6ff,.55);contra.position.set(-170,130,-170);S.add(contra);
 const piso=new T.Mesh(new T.CircleGeometry(420,64),new T.ShadowMaterial({opacity:.2}));piso.rotation.x=-Math.PI/2;piso.receiveShadow=true;S.add(piso);
{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),g=x.createRadialGradient(256,256,40,256,256,250);g.addColorStop(0,'rgba(96,106,120,.34)');g.addColorStop(.45,'rgba(96,106,120,.2)');g.addColorStop(1,'rgba(96,106,120,0)');x.fillStyle=g;x.fillRect(0,0,512,512);
  x.globalCompositeOperation='source-atop';x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=1.5;for(let i=0;i<=512;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.moveTo(0,i);x.lineTo(512,i);x.stroke()}let n=7;for(let i=0;i<2600;i++){n=n*16807%2147483647;const a=n%512;n=n*16807%2147483647;x.fillStyle=i%3?'rgba(255,255,255,.2)':'rgba(30,36,44,.2)';x.fillRect(a,n%512,1.4,1.4)}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;const q=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));q.rotation.x=-Math.PI/2;q.position.y=-.4;q.renderOrder=-1;S.add(q);S.userData.piso=q}
 const mat=(c,o={})=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.5,metalness:0,envMapIntensity:.8,...o});
 const M={ribete:mat(0x0c0d0f,{roughness:.8}),muro:mat(0xc9ced5,{roughness:.92}),marco:mat(0x1d1f22,{roughness:.36,metalness:.3}),tapiz:mat(0x2f3236,{roughness:.6}),movil:mat(0x555c65,{roughness:.32,metalness:.55}),rojo:mat(0xc4121f,{roughness:.3}),blanco:mat(0xe9ecef,{roughness:.7}),ajuste:mat(0xffb400,{roughness:.36}),plata:mat(0x878e97,{roughness:.3,metalness:.6}),cromo:mat(0xe4e8ec,{roughness:.16,metalness:.95,envMapIntensity:1.25}),goma:mat(0x121417,{roughness:.72}),gris:mat(0x5a6068,{roughness:.4,metalness:.4}),placa:mat(0x4b5057,{roughness:.36,metalness:.45}),carcasa:mat(0x1a1c1f,{roughness:.44,metalness:.12}),placaPie:mat(0x3d4147,{roughness:.6,metalness:.2}),cable:mat(0x111317,{roughness:.5}),disco:mat(0x44494f,{roughness:.5,metalness:.2}),cuerda:mat(0x2a2d33,{roughness:.9}),colcha:mat(0x565c64,{roughness:.9})};
 let sucio=true;const equipo=new T.Group;S.add(equipo);

 // ---- Cuerpo: malla continua con huesos puestos a mano
 const MUJ=F3.quien==='mujer'&&typeof PERSONA_M!=='undefined',PZ=MUJ?PERSONA_M:PERSONA,TX=MUJ?{...PERSONA_TEX,...PERSONA_TEX_M}:PERSONA_TEX,PX=PZ.reposo[PZ.huesos.indexOf('pieL')],lee=(s,A)=>new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),HU=PZ.huesos,GR=PZ.gr.slice();let ih=lee(PZ.ih,Uint16Array),tri=lee(PZ.tri,Uint16Array),mu=lee(PZ.mu,Uint8Array),mw=lee(PZ.mw,Uint8Array),oc=lee(PZ.oc,Uint8Array),wd=lee(PZ.wd,Uint16Array),uv=Float32Array.from(lee(PZ.uv,Uint16Array),x=>x/32767);
 let pos0=Float32Array.from(lee(PZ.pos,Int16Array),x=>x/PZ.q),mano={puno:lee(PZ.pg,Int16Array),suelta:lee(PZ.pr,Int16Array)},NV=pos0.length/3,ski=lee(PZ.sk,Uint8Array),skw=lee(PZ.sw,Uint8Array);
 // Piel y ropa con cuatro veces más triángulos: cada lado se parte y el punto nuevo sigue la curva del cuerpo
 {const nT=GR[0]+GR[1],nW=wd.reduce((a,b)=>Math.max(a,b),0)+1,N=new Float32Array(nW*3);
  for(let i=0;i<nT;i+=3){const[a,b,c]=[tri[i]*3,tri[i+1]*3,tri[i+2]*3],p=pos0,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];for(const q of[tri[i],tri[i+1],tri[i+2]]){const w=wd[q]*3;N[w]+=uy*vz-uz*vy;N[w+1]+=uz*vx-ux*vz;N[w+2]+=ux*vy-uy*vx}}
  for(let i=0;i<nW;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;N[i*3]/=l;N[i*3+1]/=l;N[i*3+2]/=l}
  const P=Array.from(pos0),U=Array.from(uv),MU=Array.from(mu),MW=Array.from(mw),OC=Array.from(oc),WD=Array.from(wd),SI=Array.from(ski),SW=Array.from(skw),IH=Array.from(ih),PU=Array.from(mano.puno),PR=Array.from(mano.suelta),em=new Map,ew=new Map,hi=new Map;ih.forEach((v,j)=>hi.set(v,j));let nw=nW,n=NV;
  const medioV=(a,b)=>{if(a>b)[a,b]=[b,a];const k=a*65536+b;let m=em.get(k);if(m!==undefined)return m;m=n++;em.set(k,m);const wa=wd[a]*3,wb=wd[b]*3,d=[0,0,0],e=[0,1,2].map(c=>pos0[b*3+c]-pos0[a*3+c]),da=(e[0]*N[wa]+e[1]*N[wa+1]+e[2]*N[wa+2])/4,db=(e[0]*N[wb]+e[1]*N[wb+1]+e[2]*N[wb+2])/4,co=N[wa]*N[wb]+N[wa+1]*N[wb+1]+N[wa+2]*N[wb+2],f=co>.2?.8:0;
   for(let c=0;c<3;c++){d[c]=f*(db*N[wb+c]-da*N[wa+c]);P.push((pos0[a*3+c]+pos0[b*3+c])/2+d[c])}
   U.push((uv[a*2]+uv[b*2])/2,(uv[a*2+1]+uv[b*2+1])/2);const g=mu[a]===mu[b]?a:mw[a]>=mw[b]?a:b;MU.push(mu[g]);MW.push(mu[a]===mu[b]?(mw[a]+mw[b])/2:mw[g]/2);OC.push((oc[a]+oc[b])/2);
   const lo=Math.min(wd[a],wd[b])*65536+Math.max(wd[a],wd[b]);let w=ew.get(lo);if(w===undefined)ew.set(lo,w=nw++);WD.push(w);
   const o={};for(const v of[a,b])for(let i=0;i<4;i++)o[ski[v*4+i]]=(o[ski[v*4+i]]||0)+skw[v*4+i];const l=Object.entries(o).sort((x,y)=>y[1]-x[1]).slice(0,4),t=l.reduce((x,y)=>x+y[1],0)||1;for(let i=0;i<4;i++){SI.push(l[i]?+l[i][0]:0);SW.push(l[i]?l[i][1]*255/t:0)}
   if(hi.has(a)||hi.has(b)){IH.push(m);for(const[M,X]of[[mano.puno,PU],[mano.suelta,PR]])for(let c=0;c<3;c++){const v=q=>hi.has(q)?M[hi.get(q)*3+c]:pos0[q*3+c]*PZ.q;X.push((v(a)+v(b))/2+d[c]*PZ.q)}}return m};
  const Tn=[];for(let i=0;i<nT;i+=3){const a=tri[i],b=tri[i+1],c=tri[i+2],x=medioV(a,b),y=medioV(b,c),z=medioV(c,a);Tn.push(a,x,z,x,b,y,z,y,c,x,y,z)}for(let i=nT;i<tri.length;i++)Tn.push(tri[i]);
  GR[0]*=4;GR[1]*=4;NV=n;tri=Uint32Array.from(Tn);pos0=Float32Array.from(P);uv=Float32Array.from(U);mu=Uint8Array.from(MU);mw=Uint8Array.from(MW);oc=Uint8Array.from(OC);wd=Uint32Array.from(WD);ski=Uint8Array.from(SI);skw=Float32Array.from(SW);ih=Uint32Array.from(IH);mano.puno=Float32Array.from(PU);mano.suelta=Float32Array.from(PR)}
 const geo=new T.BufferGeometry,pos=new T.BufferAttribute(pos0.slice(),3),colr=new T.BufferAttribute(new Float32Array(NV*3),3);
 geo.setAttribute('position',pos);geo.setAttribute('color',colr);geo.setAttribute('uv',new T.BufferAttribute(uv,2));const nrm=new T.BufferAttribute(new Float32Array(NV*3),3);geo.setAttribute('normal',nrm);geo.setAttribute('skinIndex',new T.BufferAttribute(ski,4));geo.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(skw,x=>x/255),4));geo.setIndex(new T.BufferAttribute(tri,1));
 const zona=new Uint8Array(NV);{let o=0;GR.forEach((n,z)=>{geo.addGroup(o,n,z);for(let i=o;i<o+n;i++)zona[tri[i]]=z;o+=n})}
 // La caña del calcetín queda por fuera de la pantorrilla
 for(let i=0;i<NV;i++){const y=pos0[i*3+1];if((zona[i]===2&&y>9||zona[i]===0)&&y<24){const u=Math.min(1,Math.max(0,(y-9)/9)),k=zona[i]?1+.15*u:.93,cx=Math.sign(pos0[i*3])*(PX[0]-.3);pos0[i*3]=cx+(pos0[i*3]-cx)*k;pos0[i*3+2]=PX[2]-.86+(pos0[i*3+2]-PX[2]+.86)*k}}
 // El calcetín gira con el pie abajo y con la pierna arriba: así no se sale de la zapatilla al doblar el tobillo
 {const si=geo.attributes.skinIndex.array,sw=geo.attributes.skinWeight.array,pa=new Map,f=x=>{while(pa.has(x))x=pa.get(x);return x},o=GR[0]+GR[1],n=GR[2],alto=new Map,sua=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};for(let i=o;i<o+n;i+=3)for(const k of[1,2]){const a=f(wd[tri[i]]),b=f(wd[tri[i+k]]);if(a!==b)pa.set(b,a)}
  for(let i=0;i<NV;i++)if(zona[i]===2){const r=f(wd[i]);alto.set(r,Math.max(alto.get(r)||0,pos0[i*3+1]))}
  for(let i=0;i<NV;i++)if(zona[i]===2){const y=pos0[i*3+1],z=pos0[i*3+2],s=pos0[i*3]>0?'L':'R',media=alto.get(f(wd[i]))>14,d=media?0:sua(9.5,18.5,z),m=media?1-sua(8.5,18,y):1-d,j=i*4;if(media&&y<9&&z>5)pos0[i*3+2]=5+(z-5)*.35;si[j]=HU.indexOf('pie'+s);sw[j]=m;si[j+1]=HU.indexOf('pi1'+s);sw[j+1]=media?1-m:0;si[j+2]=HU.indexOf('dedos'+s);sw[j+2]=d;sw[j+3]=0}}
 // Normales soldadas: la costura de la textura no se nota
 const NW=wd.reduce((a,b)=>Math.max(a,b),0)+1,sum=new Float32Array(NW*3);
 function normales(){sum.fill(0);const p=pos.array,n=nrm.array;for(let i=0;i<tri.length;i+=3){const a=tri[i]*3,b=tri[i+1]*3,c=tri[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const v of[tri[i],tri[i+1],tri[i+2]]){const w=wd[v]*3;sum[w]+=x;sum[w+1]+=y;sum[w+2]+=z}}
  for(let i=0;i<NV;i++){const w=wd[i]*3,l=Math.hypot(sum[w],sum[w+1],sum[w+2])||1;n[i*3]=sum[w]/l;n[i*3+1]=sum[w+1]/l;n[i*3+2]=sum[w+2]/l}nrm.needsUpdate=true}
 const tex=k=>{const t=new T.Texture,i=new Image;t.encoding=T.sRGBEncoding;t.anisotropy=4;F3.espera.push(new Promise(ok=>{i.onload=()=>{t.image=i;t.needsUpdate=true;sucio=true;ok()};i.onerror=ok}));i.src=TX[k];return t};
 F3.espera=[];const pm=(r,o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:r,envMapIntensity:.5,...o});
 const piel=new T.SkinnedMesh(geo,[pm(.5,{map:tex('piel'),bumpMap:tex('relieve'),bumpScale:.6}),pm(.88),pm(.72,{map:tex('zap')}),pm(.62,{map:tex('pelo'),alphaTest:.3,alphaToCoverage:true,side:T.DoubleSide}),pm(.12,{map:tex('ojo'),emissiveMap:tex('ojo'),emissive:new T.Color(.32,.33,.35)}),pm(.8,{map:tex('ceja'),transparent:true,depthWrite:false}),pm(.9,{map:tex('pest'),transparent:true,depthWrite:false,side:T.DoubleSide})]);piel.castShadow=piel.receiveShadow=true;piel.frustumCulled=false;S.add(piel);
 // El músculo que trabaja se hincha y enrojece al contraerse (uK: 0 estirado, 1 contraído)
 const act3=new T.BufferAttribute(new Float32Array(NV),1),uK={value:.5};geo.setAttribute('act',act3);
 // Piel: manchas leves, poros y borde cálido de sombra. Short: trama, franja lateral, pretina y dobladillo
 const Y1=(()=>{let a=1e9,b=-1e9,xc=0,zc=0,n=0;for(let i=0;i<NV;i++)if(zona[i]===1&&pos0[i*3+1]<PZ.cad[1]+20){const y=pos0[i*3+1];a=Math.min(a,y);b=Math.max(b,y);if(Math.abs(pos0[i*3])>14){zc+=pos0[i*3+2];n++}}return[a,b,zc/(n||1)]})(),RUIDO='float hs(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
 const caja=z=>{let a=1e9,b=-1e9,s=0,n=0,lo=1e9;for(let i=0;i<NV;i++)if(zona[i]===z){const y=pos0[i*3+1];a=Math.min(a,y);b=Math.max(b,y);s+=pos0[i*3+2];n++}return[a,b,s/(n||1)]},cp=caja(3),YP=[0,(cp[0]+cp[1])/2,cp[2]],YO=caja(4),uPi={value:new T.Color(.54,.25,.155)};
 piel.material.slice(0,2).forEach((m,z)=>{m.customProgramCacheKey=()=>'cuerpo'+z;m.onBeforeCompile=q=>{q.uniforms.uK=uK;q.vertexShader='attribute float act;uniform float uK;varying float vA;varying vec3 vP;varying vec3 vN0;\n'+q.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+objectNormal*act*(uK*1.5-.3);vA=act;vP=position;vN0=normal;');
  let f='uniform float uK;varying float vA;varying vec3 vP;varying vec3 vN0;\n'+RUIDO+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vec3(1.)+vA*(uK-.45)*vec3(.3,-.6,-.6);float cx=length(fwidth(vP));'+(z?
   `float tr=sin(vP.y*9.+vP.x*5.)*sin(vP.x*9.-vP.z*9.);diffuseColor.rgb*=1.+.16*tr*(1.-smoothstep(.12,.4,cx));
    float af=max(cx,.02),fr=(1.-smoothstep(.95-af,.95+af,abs(vP.z-(${Y1[2].toFixed(2)}))))*smoothstep(.55,.62,vN0.x*sign(vP.x));
    float ab=step(vP.y,${(Y1[1]+2).toFixed(2)}),pr=ab*smoothstep(${(Y1[1]-3.6).toFixed(2)}-af,${(Y1[1]-3.6).toFixed(2)}+af,vP.y),pe=1.-smoothstep(${(Y1[0]+2.6).toFixed(2)}-af,${(Y1[0]+2.6).toFixed(2)}+af,vP.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.65,.7),fr*ab*(1.-pr)*.85);diffuseColor.rgb*=1.-.28*max(pr*(.7+.3*sin(vP.y*6.)),pe*.6);`:
   `float r1=ru(vP*.22),r2=ru(vP*.9+7.),r3=ru(vP*5.);diffuseColor.rgb*=mix(vec3(.95,.92,.9),vec3(1.05,1.04,1.03),r1*.6+r2*.4);diffuseColor.rgb*=1.+(r3-.5)*.1*(1.-smoothstep(.08,.3,cx));`));
  f=f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(z?'':'roughnessFactor=clamp(roughnessFactor+.05+(r2-.5)*.16+(r3-.5)*.14,.3,.9);')).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+(z?'':'{float nl=dot(normal,directionalLights[0].direction),w=smoothstep(-.4,.02,nl)*(1.-smoothstep(.02,.45,nl)),bo=pow(1.-saturate(dot(normal,geometry.viewDir)),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*(vec3(.2,.055,.03)*w+vec3(.1,.075,.06)*bo);}'));q.fragmentShader=f}});
 // Pelo: hebras de luz y sombra en vez de una superficie lisa
 {const m=piel.material[3];m.customProgramCacheKey=()=>'pelo';m.onBeforeCompile=q=>{q.vertexShader='varying vec3 vP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
  q.fragmentShader='varying vec3 vP;\n'+RUIDO+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 hp=vP-vec3(0.,${YP[1].toFixed(2)},${YP[2].toFixed(2)});float an=atan(hp.x,hp.z+2.),al=hp.y;vec3 hc=vec3(hp.x*4.2+sin(hp.z*.9)*.5,al*.22,hp.z*.35),hl=vec3(sin(an)*24.,al*.26,cos(an)*24.);float tp=smoothstep(3.,6.5,al);
   float h1=mix(ru(hl),ru(hc),tp),h2=mix(ru(hl*2.3+9.),ru(hc*vec3(2.4,1.,1.)+9.),tp),he=h1*.6+h2*.4;diffuseColor.rgb*=mix(.5,1.8,smoothstep(.2,.82,he));`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(dFdx(he),dFdy(he),0.)*-.9);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.78,.5,he);')}}
 // Párpado: la piel baja sobre el ojo al pestañear
 const uB={value:0};{const m=piel.material[4];m.customProgramCacheKey=()=>'ojo';m.onBeforeCompile=q=>{q.uniforms.uB=uB;q.uniforms.uPi=uPi;q.vertexShader='varying vec3 vP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
  q.fragmentShader='varying vec3 vP;uniform float uB;uniform vec3 uPi;float pa;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   pa=smoothstep(-.03,.03,vP.y-mix(${(YO[1]+1).toFixed(3)},${(YO[0]-1).toFixed(3)},uB));diffuseColor.rgb=mix(diffuseColor.rgb,uPi,pa);`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.6,pa);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-pa;')}}
 const rest={},hues=HU.map((n,i)=>{const r=PZ.reposo[i],v=j=>V3(r[j],r[j+1],r[j+2]),m=new T.Matrix4().makeBasis(v(3),v(6),v(9)).setPosition(v(0));rest[n]={o:v(0),q:new T.Quaternion().setFromRotationMatrix(m),L:r[12],inv:m.clone().invert()};const b=new T.Bone;b.matrixAutoUpdate=false;return b});
 const idx=Object.fromEntries(HU.map((n,i)=>[n,i]));piel.bind(new T.Skeleton(hues,HU.map(n=>rest[n].inv)),new T.Matrix4);
 const lin=h=>new T.Color(h).convertSRGBToLinear(),BASE=[0xe9d3c6,0x272b33,0xffffff,0xe6cdb8,0xc4dde6,0x4e3f36,0x2a201c].map(lin),ROJO=lin(0xff2a2a),MEDIO=lin(0xff9a7c),ROPA=lin(0xc41527),BASE0=BASE.map(c=>c.clone());
 // Tono de piel, pelo y ropa que elige la persona
 let asp={};const TONO={clara:[1.12,1.13,1.16],media:[1,1,1],morena:[.74,.66,.6],oscura:[.42,.34,.3]},PELO={negro:[1,1,1],castano:[4.6,2.4,1.35],rubio:[9.5,6.4,3.3],cano:[6.5,6.8,7.4]},PELOM={negro:[.3,.27,.3],castano:[.85,.85,.92],rubio:[2.7,2.6,2.2],cano:[1.9,2.7,4.2]},SHORT={negro:0x272b33,azul:0x1c3f8f,verde:0x1d5b45,gris:0x767d87};
 F3.aspecto=a=>{asp=a||{};const t=TONO[asp.piel]||TONO.media,p=(MUJ?PELOM:PELO)[asp.pelo||'negro'],pc=PELO[asp.pelo||'negro'];const x=(i,m)=>BASE[i].setRGB(BASE0[i].r*m[0],BASE0[i].g*m[1],BASE0[i].b*m[2]);x(0,t);x(3,p);x(5,pc.map(v=>Math.min(3,v)));BASE[1].copy(lin(SHORT[asp.ropa]||SHORT.negro));uPi.value.setRGB(.54*t[0],.25*t[1],.155*t[2]);pintarMus(modo==='ej'&&act?act.m:ultM);sucio=true};
 // Degradado del corte: la piel junto al pelo se oscurece
 const barba=new Float32Array(NW);{const H=[];for(let i=0;i<NV;i++)if(zona[i]===3)H.push(pos0[i*3],pos0[i*3+1],pos0[i*3+2]);let y0=1e9;for(let i=1;i<H.length;i+=3)y0=Math.min(y0,H[i]);const g=new Map,K=(x,y,z)=>x*4096+y*64+z+1e6,c=v=>Math.floor(v/4.6);for(let i=0;i<H.length;i+=3){const k=K(c(H[i]),c(H[i+1]),c(H[i+2]));(g.get(k)||g.set(k,[]).get(k)).push(i)}
  for(let i=0;i<NV;i++)if(zona[i]===0&&pos0[i*3+1]>y0-3){const[x,y,z]=[pos0[i*3],pos0[i*3+1],pos0[i*3+2]];let d=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let e=-1;e<2;e++)for(const h of g.get(K(c(x)+a,c(y)+b,c(z)+e))||[])d=Math.min(d,Math.hypot(H[h]-x,H[h+1]-y,H[h+2]-z));const v=Math.min(1,Math.max(0,1-(d-.2)/4.4));barba[wd[i]]=Math.max(barba[wd[i]],v**1.5*(z>6?.3:1))}}
 let manoAct='';function ponMano(k){if(k===manoAct)return;manoAct=k;const a=pos.array;a.set(pos0);const s=mano[k];if(s)for(let j=0;j<ih.length;j++)for(let c=0;c<3;c++)a[ih[j]*3+c]=s[j*3+c]/PZ.q;pos.needsUpdate=true;normales()}
 const costura=i=>{const y=pos0[i*3+1],s=(a,b)=>{const x=Math.min(1,Math.max(0,(y-a)/(b-a)));return x*x*(3-2*x)};return Math.abs(pos0[i*3])>30?1:Math.min(1,1-s(Y1[0]-9,Y1[0]-3)+s(Y1[0]+3,Y1[0]+10))*Math.min(1,1-s(Y1[1]-10,Y1[1]-4)+s(Y1[1]+2,Y1[1]+9))};
 // El color del músculo se difumina por la malla para que el borde no se vea dentado
 let veci=null;function pintarMus(m){const a=colr.array,c=new T.Color;let u=new Float32Array(NW),d=new Float32Array(NW);for(let i=0;i<NV;i++){const v=m[PZ.mus[mu[i]]];if(v&&(zona[i]===0||zona[i]===1&&(pos0[i*3+1]>Y1[1]+4||/glu|cua|isq|adu/.test(PZ.mus[mu[i]])))){const x=mw[i]/255;if(v===1)u[wd[i]]=Math.max(u[wd[i]],x);else d[wd[i]]=Math.max(d[wd[i]],x)}}
  if(!veci){const n=new Uint32Array(NW+1),G=GR[0]+GR[1],T3=new Uint32Array(G);for(let i=0;i<G;i++)n[(T3[i]=wd[tri[i]])+1]+=2;for(let i=0;i<NW;i++)n[i+1]+=n[i];const l=new Uint32Array(G*2),p=n.slice();for(let i=0;i<G;i+=3)for(let k=0;k<3;k++){const w=T3[i+k];l[p[w]++]=T3[i+(k+1)%3];l[p[w]++]=T3[i+(k+2)%3]}veci={n,l}}
  // Solo se recorre el músculo y la orilla que va creciendo, no el cuerpo entero
  const dif=x=>{const{n,l}=veci,en=new Uint8Array(NW);let L=[];const mete=w=>{if(!en[w]&&n[w+1]>n[w]){en[w]=1;L.push(w)}};for(let w=0;w<NW;w++)if(x[w])mete(w);let y=x.slice();for(let k=0;k<15;k++){for(let i=0,m=L.length;i<m;i++){const w=L[i];for(let q=n[w];q<n[w+1];q++)mete(l[q])}for(const w of L){let s=0;for(let q=n[w];q<n[w+1];q++)s+=x[l[q]];y[w]=x[w]*.45+s/(n[w+1]-n[w])*.55}[x,y]=[y,x]}return x};u=dif(u);d=dif(d);
  const sv=x=>{x=Math.min(1,Math.max(0,(x-.12)/.62));return x*x*(3-2*x)};
  for(let i=0;i<NV;i++){const z=zona[i];c.copy(BASE[z]);if(z<2){c.lerp(z?ROPA:MEDIO,sv(d[wd[i]])*(z?.38:.8));c.lerp(z?ROPA:ROJO,sv(u[wd[i]])*.95);const h=(oc[i]-128)/127;c.multiplyScalar(h>0?1-h*.46:1-h*.16);if(!z)c.multiplyScalar(1-.62*barba[wd[i]])}a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;act3.array[i]=z<2?Math.max(sv(u[wd[i]]),sv(d[wd[i]])*.4)*costura(i):0}colr.needsUpdate=act3.needsUpdate=true}
 const Q=()=>new T.Quaternion,B4=new T.Matrix4,uno=V3(1,1,1);
 const marco=(y,z)=>{const a=y.clone().normalize(),c=z.clone().addScaledVector(a,-z.dot(a));if(c.lengthSq()<1e-6)c.set(.3,.2,1).addScaledVector(a,-c.dot(a));c.normalize();return Q().setFromRotationMatrix(B4.makeBasis(a.clone().cross(c),a,c))};
 const hueso=(n,o,q,s=1)=>hues[idx[n]].matrixWorld.compose(o,q,s===1?uno:V3(1,s,1));
 const torsion=(q,p,d)=>{const r=q.clone().multiply(p.clone().invert());let t=2*Math.atan2(r.x*d.x+r.y*d.y+r.z*d.z,r.w);return t>Math.PI?t-2*Math.PI:t<-Math.PI?t+2*Math.PI:t};
 const gira=(d,t,q)=>Q().setFromAxisAngle(d,t).multiply(q),ejeY=q=>V3(0,1,0).applyQuaternion(q);
 const hipR=V3(...PZ.cad),KT=LARGO.t/(PZ.homY-PZ.cad[1]);
 // Reloj deportivo redondo en la muñeca izquierda
 const reloj=new T.Group;{const p=(g,m,...s)=>{const x=new T.Mesh(g,m);x.castShadow=true;x.scale.set(...s);reloj.add(x);return x},c=new T.CylinderGeometry(1,1,1,32);
  p(new T.TorusGeometry(1,.09,10,40),M.goma,2.75,3.3,9).rotation.set(0,0,0);for(const[r,h,m,x]of[[2.3,1,M.marco,2.95],[2.1,1.15,M.cromo,2.95],[1.85,1.25,M.carcasa,2.95]]){const q=p(c,m,r,h,r);q.rotation.z=Math.PI/2;q.position.x=x}
  const e=document.createElement('canvas');e.width=e.height=128;const x=e.getContext('2d');x.fillStyle='#0b0d10';x.fillRect(0,0,128,128);x.strokeStyle='#ff4b3e';x.lineWidth=8;x.beginPath();x.arc(64,64,50,-1.6,2.6);x.stroke();x.fillStyle='#fff';x.font='bold 40px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('128',64,62);const t=new T.CanvasTexture(e);t.encoding=T.sRGBEncoding;const d=new T.Mesh(new T.CircleGeometry(1.7,32),new T.MeshBasicMaterial({map:t}));d.rotation.y=Math.PI/2;d.position.x=3.62;reloj.add(d);S.add(reloj)}
 // Sombra de contacto bajo pies y manos que tocan el suelo
 const huella=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(16,20,28,.75)');g.addColorStop(.62,'rgba(16,20,28,.42)');g.addColorStop(1,'rgba(16,20,28,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);return[0,1,2,3].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.position.y=.15;S.add(m);return m})})();
 const pisar=J=>J.lados.forEach((j,i)=>{for(const[q,a,b,x,y]of[[huella[i],j.to,j.toe,42,25],[huella[i+2],j.ma,j.ma,27,24]]){const h=q===huella[i]?Math.min(a.y-6,b.y-2):a.y-3,o=1-Math.max(0,h)/9;q.visible=o>.03;if(!q.visible)continue;q.material.opacity=o;q.position.x=(a.x+b.x)/2;q.position.z=(a.z+b.z)/2;q.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);q.scale.set(x,1,y)}});let aire=.5,fase=0;
 // Lleva las articulaciones J a los huesos
 function vestir(J){
  const upP=J.upP||J.up,frP=J.frP||J.fr,qp=marco(upP,frP),qc=marco(J.up,J.fr),qe=qp.clone().slerp(qc,.5),n0=J.hip.clone();
  const local=n=>{const o=rest[n].o.clone().sub(hipR);o.y*=KT;return o},sc=J.hip.clone().addScaledVector(J.up,LARGO.t);
  hueso('pelvis',n0,qp,KT);
  const lc=local('pecho'),oc=J.upP?J.sc.clone().add(V3(0,lc.y-LARGO.t,lc.z).applyQuaternion(qc)):n0.clone().add(lc.applyQuaternion(qc)),le=local('esp');
  const oe=n0.clone().add(le.clone().applyQuaternion(qp));if(J.upP)oe.lerp(oc.clone().add(le.clone().sub(local('pecho')).applyQuaternion(qe)),.5);
  hueso('esp',oe,qe,KT);hueso('pecho',oc,qc,KT);hues[idx.pecho].matrixWorld.scale(V3(1+.012*aire,1,1+.045*aire));pisar(J);
  const cu=J.cu||J.up,cf=J.cf||J.fr,qh=marco(cu,cf),qn=qc.clone().slerp(qh,.5),on=oc.clone().add(local('cuello').sub(local('pecho')).applyQuaternion(qc));hueso('cuello',on,qn);
  hueso('cabeza',on.clone().add(rest.cabeza.o.clone().sub(rest.cuello.o).applyQuaternion(qn)),qh);
  // Cola de caballo: cae con la gravedad sin atravesar la cabeza ni la banca, y se mece al trotar
  if(idx.cola!==undefined){const oh=on.clone().add(rest.cabeza.o.clone().sub(rest.cuello.o).applyQuaternion(qn)),g=V3(0,-1,0).applyQuaternion(qh.clone().invert()),v=V3(g.x*.8,g.y-.35*Math.max(0,g.z)+1.2*Math.max(0,-g.z),-.14-.02*Math.max(0,-g.y));if(/corre|salto|camina|eliptica|flexionmont/.test(act?.an||'')){const w=act.an==='corre'?1:.5;v.x+=.22*w*Math.sin(2*Math.PI*fase+.6);v.z-=.16*w*(1+Math.sin(4*Math.PI*fase))}v.normalize();
   hueso('cola',oh.add(rest.cola.o.clone().sub(rest.cabeza.o).applyQuaternion(qh)),qh.clone().multiply(Q().setFromUnitVectors(V3(0,-1,-.12).normalize(),v)))}
  const izq=J.up.clone().cross(J.fr);
  for(const j of J.lados){const s=j.sho.clone().sub(J.sc||sc).dot(izq)>0?'L':'R',r=n=>rest[n+s];
   // brazo
   const du=j.co.clone().sub(j.sho).normalize(),sube=Math.max(0,du.dot(J.up)),baja=Math.max(0,-du.dot(J.up)),sho=j.sho.clone().addScaledVector(J.up,sube*4.5-baja*2.6).addScaledVector(izq,(s==='L'?-1:1)*(sube*2+baja*1.3));
   const ocl=oc.clone().add(rest['clav'+s].o.clone().sub(hipR).sub(rest.pecho.o.clone().sub(hipR)).applyQuaternion(qc)),dc=sho.clone().sub(ocl);hueso('clav'+s,ocl,marco(dc,J.fr),dc.length()/r('clav').L);
   const th=j.th.clone().normalize(),fa0=j.ma.clone().sub(j.co).normalize();let yh=(j.mf||fa0).clone();yh.addScaledVector(th,-yh.dot(th)).normalize();const qm=marco(yh,th),palma=V3(s==='L'?1:-1,0,0).applyQuaternion(qm);
   const W=j.mf?j.ma.clone().addScaledVector(yh,-7).addScaledVector(palma,-2):j.ma.clone().addScaledVector(yh,-9).addScaledVector(palma,-3).addScaledVector(th,-1);
   const da=W.clone().sub(j.co),la=da.length();da.normalize();const lu=j.co.distanceTo(sho);du.copy(j.co).sub(sho).normalize();
   // el plano del codo: hacia donde se dobla el antebrazo queda el bíceps
   const dobla=da.clone().addScaledVector(du,-da.dot(du)),f=j.fb.clone().addScaledVector(du,-j.fb.dot(du)).normalize(),z=dobla.clone().addScaledVector(f,Math.max(0,.22-dobla.length())+.001).normalize(),qu=marco(du,z);
   const x=V3(1,0,0).applyQuaternion(qu),qf=marco(da,x.clone().cross(da));
   const libre=(n,d)=>{const q=qc.clone().multiply(r(n).q),y=ejeY(q);return Q().setFromUnitVectors(y,d).multiply(q)};
   const qs=libre('ua0',du),tu=torsion(qu,qs,du);hueso('ua0'+s,sho,gira(du,tu*.35,qs),lu/r('ua0').L);hueso('ua1'+s,sho,gira(du,tu*.9,qs),lu/r('ua1').L);
   const nm=qf.clone().multiply(r('fa0').q.clone().invert()).multiply(r('mano').q),tm=torsion(qm,nm,da);hueso('fa0'+s,j.co,gira(da,tm*.15,qf),la/r('fa0').L);hueso('fa1'+s,j.co,gira(da,tm*.62,qf),la/r('fa1').L);hueso('mano'+s,W,qm);
   if(s==='L'){const x=palma.clone().negate();x.addScaledVector(da,-x.dot(da)).normalize();reloj.quaternion.setFromRotationMatrix(B4.makeBasis(x,da.clone().cross(x),da));reloj.position.copy(W).addScaledVector(da,-2.6)}
   // pierna
   const dp0=j.toe.clone().sub(j.to).normalize(),es=j.ro.clone().sub(j.to).normalize(),zp=es.clone().addScaledVector(dp0,-es.dot(dp0)).normalize(),to=j.to.clone().addScaledVector(zp,2.7);
   const dm=j.ro.clone().sub(j.cd),lm=dm.length(),dp=to.clone().sub(j.ro),lp=dp.length();dm.normalize();dp.normalize();
   const dr=dp.clone().addScaledVector(dm,-dp.dot(dm)).negate(),fm=(j.fm||J.fr).clone();fm.addScaledVector(dm,-fm.dot(dm)).normalize();const qmu=marco(dm,dr.clone().addScaledVector(fm,Math.max(0,.3-dr.length())+.001).normalize()),xm=V3(1,0,0).applyQuaternion(qmu),qpi=marco(dp,xm.clone().cross(dp));
   const qpr=qp.clone().multiply(r('mu0').q),qms=Q().setFromUnitVectors(ejeY(qpr),dm).multiply(qpr),tt=torsion(qmu,qms,dm);
   hueso('glu'+s,j.cd,qpr.clone().slerp(qms,.38));hueso('mu0'+s,j.cd,gira(dm,tt*.4,qms),lm/r('mu0').L);hueso('mu1'+s,j.cd,gira(dm,tt*.95,qms),lm/r('mu1').L);
   hueso('pi0'+s,j.ro,qpi,lp/r('pi0').L);hueso('pi1'+s,j.ro,qpi,lp/r('pi1').L);
   const qpie=marco(dp0,zp);hueso('pie'+s,to,qpie);const lp2=r('pie').L,ot=to.clone().addScaledVector(dp0,lp2);
   const pl=V3(dp0.x,0,dp0.z),dd=j.ded||(dp0.y<-.45&&j.toe.y<14&&pl.length()>.2?pl.normalize():null);const base=qpie.clone().multiply(r('pie').q.clone().invert()).multiply(r('dedos').q);
   hueso('dedos'+s,ot,dd?marco(dd,j.ded&&dd.x<0?V3(0,1,0):zp.clone().add(V3(0,1,0))):base)}
 }
 function ik3(o,f,l1,l2,polo){const d=f.clone().sub(o);let L=d.length()||.01;const u=d.divideScalar(L);L=Math.min(L,l1+l2-.05);const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a));
  const p=polo.clone().addScaledVector(u,-polo.dot(u));if(p.lengthSq()<1e-5)p.set(0,1,0).addScaledVector(u,-u.y);p.normalize();return[o.clone().addScaledVector(u,a).addScaledVector(p,h),o.clone().addScaledVector(u,L)]}
 const giro=(a,b,s)=>V3(-(b.y-a.y)*s,(b.x-a.x)*s,0),HB=PZ.homX,CD=10.5,{ua:UA,fa:FA}=LARGO;

 const BOCABAJO={superman:1,flexionrod:1,flexionincl:1,flexionmont:1,hiperinv:1,birddog:1,flexion:1,pica:1,plancha:1,femtumbado:1},SENTADO={torso:1,jalon:1,latmaq:1,hombromaq:1,pecdeck:1,abduc:1};
 const ZMANO={superman:17,flexionrod:27,flexionincl:26,flexionmont:22,fondosbanco:24,sumo:6,suelopress:32,pullover:6,sentfrontal:23,hombromancsent:31,piernassuelo:25,crunchbici:13,pared:26,corre:21,bicirec:27,encogebarra:26,hiperinv:25,burro:12,trap:28,landpress:5,pullthrough:5,escaladora:27,skierg:17,cerradosmith:19,remotlibre:4,remoancho:32,remosmith:30,remoalto:25,remobajo:27,remodisco:22,remot:23,pullmaq:19,pressincl:25,pressdecl:25,militarsent:29,hombrosmith:29,encogesmith:25,gemelosent:13,gluteomaq:17,femuna:20,beltsquat:20,capitana:21,remoergo:15,bici:21,eliptica:20,camina:24,scott:16,inclsmith:36,encoge:27,frontal:20,frances:17,birddog:18,subida:27,crunchpolea:9,goblet:7,tricepsalto:6,triceps:9,crunch:13,remosentado:6,facepull:8,muerto:27,rumano:26,banca:36,remobarra:30,militar:27,piernas:24,remoinv:32,plancha:16,crunchmaq:18,sentadilla:38,hack:23,thrust:30,hiper:10,nordico:12,extcuad:25,femsentado:25,prensa:24,femtumbado:20,fondos:27,flexion:27,pica:27,remomaq:19,pressmaq:22,curlmaq:19,tricmaq:19,inclinado:27,gemelo:27,granjero:27,zancada:27,bulgara:27,prensahor:23,tricpress:26,fondosasis:27,patada:15,curl:23,curlincl:25,brazorecto:20,puente:27};
 const ZCODO={superman:27,flexionrod:34,flexionincl:34,flexionmont:26,fondosbanco:27,sumo:22,suelopress:42,pullover:18,sentfrontal:21,crunchbici:34,bicirec:28,hiperinv:34,burro:17,trap:29,landpress:26,pullthrough:21,escaladora:29,skierg:23,cerradosmith:26,remotlibre:27,remoancho:40,remosmith:38,remoalto:29,remobajo:26,remot:32,pullmaq:20,pressincl:39,pressdecl:36,militarsent:31,gemelosent:24,gluteomaq:24,femuna:25,beltsquat:26,capitana:21,remoergo:24,bici:26,eliptica:26,camina:23,inclsmith:45,frances:19,crunchpolea:20,tricpress:29,fondosasis:29,patada:22,flexion:34,pica:36,banca:46,inclinado:42,militar:24,facepull:46,remoinv:42,sentadilla:30,hack:30,pressmaq:36,crunch:34,crunchmaq:26,remobarra:34,tricepsalto:17,goblet:17,remosentado:22,remomaq:24,plancha:20,triceps:20,tricmaq:19,curlmaq:19};
 const REST={patadatri:1,remomanc:1,remomochila:1};
 // Hacia dónde apunta el pulgar: define el agarre (prono, supino o neutro)
 const AF={pared:1,corre:1,bicirec:1,trap:1,escaladora:1,remotlibre:1,bici:1,camina:1,encoge:1,subida:1,prensahor:1,tricpress:1,fondosasis:1,granjero:1,zancada:1,bulgara:1,gemelo:1,remomanc:1,fondos:1,prensa:1,extcuad:1,femsentado:1},ARRIBA={burro:1,landpress:1,pallof:1,lenador:1,remoalto:1,remobajo:1,capitana:1,eliptica:1,torso:1,remosentado:1,remomaq:1,facepull:1,plancha:1,cruce:1,pecdeck:1},SUP={curl:1,curlincl:1,curlmaq:1};
 const MANO={sentfrontal:'suelta',superman:'plana',flexionrod:'plana',flexionincl:'plana',flexionmont:'plana',pullover:'suelta',sumo:'suelta',crunchbici:'suelta',piernassuelo:'plana',pared:'suelta',salto:'suelta',deadbug:'suelta',multicadera:'puno',sissy:'suelta',ghd:'suelta',crunchdecl:'suelta',camina:'suelta',tricpoleaalto:'puno',birddog:'plana',planchalat:'plana',crunch:'suelta',nordico:'suelta',hiper:'suelta',lumbarmaq:'suelta',goblet:'suelta',tricepsalto:'suelta',flexion:'plana',pica:'plana',puente:'plana'};
 function pulgar(e,l,J){const a=e.an;if(e.id==='jalonsupino')return V3(l,0,0);if(e.id==='airbike')return V3(0,1,0);if(e.id==='remoancho'||e.id==='curlinverso'||e.an==='encoge'&&e.ld==='bar')return V3(0,0,-l);if(e.id==='jalonneutro')return V3(0,0,-1);if(MOV[a].front){if(a==='aperturas')return J.up.clone();return ARRIBA[a]?V3(0,1,0):/lateral|latmaq|pajaro|abduc/.test(a)?V3(0,0,1):V3(-l,0,0)}
  if(e.id==='sentadillalibre')return V3(0,1,0);if(a==='frances'||NEUTRO[e.id]){const j=J.tm;return giro(j[0],j[1],1)}if(a==='crunchpolea')return J.up.clone().negate();if(a==='goblet')return V3(-1,.2,-l*.5);if(PECHO[a]||a==='sentfrontal')return V3(J.up.x,J.up.y,0);if(e.id==='gemelomaq')return V3(0,0,-l);return AF[a]&&!e.an.startsWith('thr')?V3(1,0,0):ARRIBA[a]?V3(0,1,0):V3(0,0,SUP[a]?l:-l)}
 const PECHO={hiper:1,lumbarmaq:1,sissy:1,ghd:1,crunchdecl:1},NEUTRO={patadatri:1,pullthrough:1,martillo:1,triccuerda:1,tricpoleaalto:1,curlcuerda:1};
 const ANCHO={sumo:[27,23],sentfrontal:[16,15],beltsquat:[17,17],sentadilla:[17,17],goblet:[18,17],muerto:[13,13],hack:[13,13],prensa:[15,14],thrust:[13,13]};
// Los omóplatos acompañan: adelante o arriba al estirar, atrás o abajo al contraer
 const ESC={remomaq:[3.5,-2.5],remoalto:[3,-2],remobajo:[3,-2.5],remot:[3.5,-2.5],remotlibre:[3,-2.5],remoergo:[3.5,-2],remosentado:[4,-2.5],remobarra:[3,-2.5],remomanc:[3.5,-2.5],remoinv:[3,-2],facepull:[2.5,-2]},ESCV={jalon:[3.5,-1.5],dominada:[3.5,-1.5],domasis:[3.5,-1.5]};
 // Plancha lateral: cuerpo de costado, un hombro sobre el otro
 function dePlancha(){const up=V3(-.957,.29,0),fr=V3(0,0,1),iz=up.clone().cross(fr),hip=V3(4,31,0),J={hip,up,fr,off:0,sc:hip.clone().addScaledVector(up,LARGO.t),lados:[]};
  for(const l of[1,-1]){const sho=J.sc.clone().addScaledVector(iz,l*HB),cd=hip.clone().addScaledVector(iz,l*CD);let co,ma;if(l<0){co=V3(sho.x,4.5,1);ma=co.clone().add(V3(-4,-.5,33))}else{ma=cd.clone().addScaledVector(up,8).add(V3(0,5,5));[co,ma]=ik3(sho,ma,UA,FA,V3(.2,1,-.5))}
   const ro=cd.clone().addScaledVector(up,-41).addScaledVector(iz,-l*5),to=ro.clone().addScaledVector(up,-41).addScaledVector(iz,-l*1.5).add(V3(0,0,l*4));to.y=Math.max(to.y,7);J.lados.push({sho,co,ma,cd,ro,to,toe:to.clone().add(V3(3,-1,13)),fb:V3(0,0,1),fm:fr,mf:l<0?V3(0,0,1):null,th:l<0?V3(1,0,0):V3(-1,0,0)})}return J}
 // Trote y saltos: el cuerpo sube y baja
 const amorti=k=>5*Math.max(0,1-Math.sin(Math.PI*k)*2.4);
 function brinco(e,M,k){if(e.an!=='corre'&&e.an!=='salto')return pose(M,k);const P=pose(M,k),d=e.an==='corre'?2.6*Math.cos(4*Math.PI*(k-.2)):-7*Math.sin(Math.PI*k);for(const n of['hip','sho','codo','mano','cad'].concat(e.an==='salto'?['rod','tob']:[]))P[n]=[P[n][0],P[n][1]+d];if(e.an==='salto')for(const n of['hip','sho','codo','mano','cad'])P[n]=[P[n][0],P[n][1]+amorti(k)];return P}
 // Remadora: primero piernas, después torso y al final brazos
 function remada(M,k){const c=(a,b)=>suave(Math.min(1,Math.max(0,(k-a)/(b-a)))),p=mz2(M.A.p,M.B.p,c(0,.7)),t=mz(M.A.t,M.B.t,c(.3,.85)),s=pol(p,LARGO.t,t),a=c(.5,1),q={p,t,h:[s[0]+mz(56.5,15,a),mz(108,112,a)],f:M.A.f};return pose({...M,A:q,B:q},0)}
 const TRAS=e=>e.an==='sentadilla'||e.an==='buenosdias'||e.id==='zancadasmith'||e.id==='bulgarasmith'||e.id==='gemelosmith';
 // Devuelve las articulaciones en 3D de un ejercicio en el punto k (0 estirado, 1 contraído)
 function joints(e,k){
  if(e.an==='planchalat')return dePlancha();const M2=MOV[e.an];if(e.inv)k=1-k;const P=e.an==='remoergo'?remada(M2,k):brinco(e,M2,k),W=(q,z)=>V3(q[0]-120,180-q[1],z),J={lados:[]};
  if(M2.front){
   const dom=/^dom/.test(e.an),solo=e.id==='lateralpolea',sen=SENTADO[e.an],off=sen?(180-M2.A.p[1])-49.5:0,tl=M2.tl||LARGO.t,c=Math.min(1,tl/LARGO.t),s=Math.sqrt(1-c*c)*(e.an==='aperturas'?-1:1);
   const hip=V3(0,180-P.hip[1]-off,e.an==='pajaro'?-22:0),up=V3(0,c,s);J.hip=hip;J.up=up;J.fr=V3(0,-s,c);J.off=off;const sh=hip.clone().addScaledVector(up,LARGO.t);J.sc=sh;
   for(const l of[1,-1]){
    const sho=sh.clone().add(V3(l*HB,ESCV[e.an]?mz(...ESCV[e.an],k):0,0)),g=q=>V3(l*(q[0]-120+HB-17),180-q[1]-off,sho.z);let co,ma;
    if(e.an==='pecdeck'||e.an==='cruce'){const th=rad(mz(8,e.an==='cruce'?108:100,k)),f=e.id==='pajaropolea'?rad(-3):e.id==='cruceb'?rad(mz(40,-10,k)):e.id==='crucemedio'?rad(mz(-2,7,k)):e.an==='cruce'?rad(mz(-6,40,k)):0,r=e.an==='cruce'?56:54;ma=sho.clone().add(V3(l*r*Math.cos(th)*Math.cos(f),-r*Math.sin(f)-(e.an==='cruce'?0:2),r*Math.sin(th)*Math.cos(f)));if(l*ma.x<5)ma.x=l*5;[co,ma]=ik3(sho,ma,UA,FA,V3(l*.8,-.5,e.an==='cruce'?-.6:-.3))}
    else if(M2.A.a){const PP=solo&&l<0?pose(M2,0):P;co=g(PP.codo);ma=g(PP.mano);if(e.an==='lateral'||e.an==='latmaq'){co.z+=5;ma.z+=11}if(solo&&l>0){ma.z+=8}}
    else{const h=g(P.mano);if(e.id==='jalonneutro')h.x=l*7;if(e.id==='jalonsupino')h.x=l*16;h.z+=e.an==='jalon'?13:e.an==='torso'?20:e.an==='abduc'?16:dom?3:4;const b=M2.eb||[-1,.3];if(e.an==='pallof')h.set(l*3.5,sho.y-13,sho.z+mz(16,53,k));if(e.an==='lenador')h.set(l*3.5,sho.y+mz(27,-40,k),sho.z+mz(44,38,k));[co,ma]=e.an==='abduc'?ik3(sho,h,UA,FA,V3(l*.75,-.1,-.8)):e.id==='jalonsupino'?ik3(sho,h,UA,FA,V3(l*.35,-1,.5)):ik3(sho,h,UA,FA,V3(l*b[0],-b[1],e.an==='jalon'||dom?-.35:.35))}
    if(e.id==='multicadera')[co,ma]=ik3(sho,V3(l*17,hip.y+15,33),UA,FA,V3(l*.8,-1,-.4));
    const cd=hip.clone().add(V3(l*CD,0,0));let ro,to;
    if(sen){const a=e.an==='abduc'?rad(mz(5,40,k)):rad(10);ro=cd.clone().add(V3(l*42*Math.sin(a),0,42*Math.cos(a)));to=ro.clone().add(V3(0,-42.5,2))}
    else if(e.an==='aperturas')[ro,to]=ik3(cd,V3(l*19,6,46),42,42,V3(0,1,.4));
    else if(e.an==='domasis'){ro=cd.clone().add(V3(l*2,-41.5,6));to=ro.clone().add(V3(0,1,-42))}
    else{const tb=e.an==='abducpolea'&&l<0?pose(M2,0).tob:P.tob,f=g(tb);f.x=l*(tb[0]-120+2);f.z=e.an==='pajaro'?-6:e.an==='dominada'?-20:0;[ro,to]=ik3(cd,f,42,42,V3(l*.15,0,1))}
    J.lados.push({sho,co,ma,cd,ro,to,toe:e.an==='domasis'?to.clone().add(V3(l*2,-11,-8)):to.clone().add(V3(l*3,e.an==='dominada'?-12:-4,e.an==='dominada'?6:13)),fb:e.an==='pajaro'?J.fr.clone().add(V3(0,0,.5)):/lateral|latmaq/.test(e.an)?V3(0,.35,1):V3(0,.15,1),fm:sen?V3(0,1,.1):null,th:pulgar(e,l,J)})}
   if(e.an==='torso'||e.an==='lenador'){const a=rad(mz(-40,40,k)),Y=V3(0,1,0),g=v=>v.applyAxisAngle(Y,a);J.upP=J.up.clone();J.frP=J.fr.clone();g(J.fr);for(const j of J.lados){for(const n of['sho','co','ma'])g(j[n].sub(J.sc)).add(J.sc);g(j.fb);g(j.th)}}
   return J}
  const sg=BOCABAJO[e.an]?-1:1,hip=W(P.hip,0),sh=W(P.sho,0);J.hip=hip;J.sc=sh;J.up=sh.clone().sub(hip).normalize();J.fr=V3(J.up.y*sg,-J.up.x*sg,0);J.off=0;
  if(e.an==='crunch'||e.an==='crunchmaq'){const a=pose(M2,0),b=W(a.sho,0).sub(W(a.hip,0)).normalize();J.upP=b.lerp(J.up,e.an==='crunch'?.12:.3).normalize();J.frP=V3(J.upP.y,-J.upP.x,0)}
  // Con el tronco inclinado la vista acompaña un poco al frente, sin quebrar el cuello
  if(!BOCABAJO[e.an]&&J.fr.x>0&&J.up.y>-.2&&J.up.y<.93&&/sentadilla|goblet|muerto|trap|pullthrough|rumano|remo(barra|manc)|patadatri|sumo|buenosdias|sentfrontal|zancada|bulgara/.test(e.an)){const q=.32*(1-J.up.y);J.cu=J.up.clone().addScaledVector(J.fr,-q*1.2).normalize();J.cf=V3(J.cu.y,-J.cu.x,0)}
  if(BOCABAJO[e.an]){J.cu=J.up.clone().addScaledVector(J.fr,-.18).normalize();J.cf=V3(-J.cu.y,J.cu.x,0)}
  if(/crunch/.test(e.an)){J.cu=J.up.clone().addScaledVector(J.fr,.25).normalize();J.cf=V3(J.cu.y,-J.cu.x,0)}
  if(e.an==='lumbarmaq'||e.an==='crunchpolea'){const b=e.an==='lumbarmaq'?W(pose(M2,1).sho,0).sub(W(pose(M2,1).hip,0)).normalize():W(pose(M2,0).sho,0).sub(W(pose(M2,0).hip,0)).normalize();J.upP=b.lerp(J.up,.4).normalize();J.frP=V3(J.upP.y,-J.upP.x,0)}
  const toe2=M2.toe||[P.tob[0]+13,P.tob[1]+4],an=ANCHO[e.an]||[11,12];
  for(const l of[1,-1]){
   const jun=e.id==='cerrada',zh=jun?10:ZMANO[e.id]??ZMANO[e.an]??20,zc=jun?25:ZCODO[e.id]??ZCODO[e.an]??Math.max(HB+2,zh-2),sho=W(P.sho,l*HB);if(ESC[e.an]&&!(REST[e.id]&&l<0))sho.addScaledVector(J.fr,mz(...ESC[e.an],k));if(e.an==='encoge')sho.addScaledVector(J.up,mz(-1.5,7,k)).addScaledVector(J.fr,-1);let co=W(P.codo,l*zc),ma=W(P.mano,l*zh),mf=null;
   const xs={encogebarra:9,cerradosmith:-32,remosmith:3,encogesmith:7,hombrosmith:-13,bancasmith:-32,inclsmith:-29,rumanosmith:3}[e.id];if(xs)ma.x=xs;if(e.id==='triccuerda')ma.z=l*mz(7,15,k);if(e.id==='curlcuerda')ma.z=l*10;if(e.an==='encoge')ma.y=sho.y-(e.ld==='bar'?56:57.5);
   if(TRAS(e)){ma=sh.clone().addScaledVector(J.fr,-10.5).addScaledVector(J.up,4).setZ(l*(e.an==='sentadilla'?zh:38));[co,ma]=ik3(sho,ma,UA,FA,V3(0,-1,l*.35).addScaledVector(J.fr,-.5))}
   else if(e.id==='gemelomaq'){ma=sho.clone().add(V3(27,2,l*2));[co,ma]=ik3(sho,ma,UA,FA,V3(0,-1,l*.4))}
   else if(e.id==='sentadillalibre'){const a=rad(mz(4,-72,k));ma=sho.clone().add(V3(56*Math.cos(a),56*Math.sin(a),l*-3));[co,ma]=ik3(sho,ma,UA,FA,V3(0,-1,l*.6))}
   else if(e.an==='crunchpolea'){ma=sh.clone().addScaledVector(J.up,17).addScaledVector(J.fr,13).setZ(l*9);[co,ma]=ik3(sho,ma,UA,FA,J.fr.clone().addScaledVector(J.up,-1).setZ(l*.5))}
   else if(e.an==='birddog'&&l>0){const a=rad(mz(270,172,k));ma=sho.clone().add(V3(55*Math.cos(a),55*Math.sin(a),0));if(k<.02)ma.y=3;[co,ma]=ik3(sho,ma,UA,FA,V3(.3,-.4,.5));mf=V3(-1,mz(0,.12,k),0)}
   else if(e.an==='crunch'||e.an==='crunchbici'){ma=sh.clone().addScaledVector(J.up,20).addScaledVector(J.fr,2).setZ(l*11);[co]=ik3(sho,ma,UA,FA,V3(0,.3,l).addScaledVector(J.up,.4))}
   else if(e.an==='sentfrontal'){ma=sh.clone().addScaledVector(J.up,2+l*.8).addScaledVector(J.fr,12).setZ(-l*13);[co,ma]=ik3(sho,ma,UA,FA,J.fr.clone().addScaledVector(J.up,.15).setZ(l*.25))}
   else if(PECHO[e.an]){ma=sh.clone().addScaledVector(J.up,-9).addScaledVector(J.fr,14).setZ(-l*8);[co]=ik3(sho,ma,UA,FA,V3(0,0,l*.8).addScaledVector(J.up,-1))}
   else if(e.an==='crunchmaq'){ma=sh.clone().addScaledVector(J.up,8).addScaledVector(J.fr,14).setZ(l*24);[co,ma]=ik3(sho,ma,UA,FA,J.fr.clone().addScaledVector(J.up,-.8).setZ(l*.2))}
   else if(!M2.A.a){const polo=co.clone().sub(sho.clone().add(ma).multiplyScalar(.5));[co,ma]=ik3(sho,ma,UA,FA,polo)}
   if(/^(flexion|pica)/.test(e.an))mf=V3(-1,0,0);if(e.an==='birddog'&&!mf)mf=V3(-1,0,0);J.tm=[co,ma];
   const cd=W(P.hip,l*CD);let ro=W(P.rod,l*an[0]),to=W(P.tob,l*an[1]),toe=M2.A.l?to.clone().add(giro(ro,to,sg).normalize().multiplyScalar(13)).add(to.clone().sub(ro).normalize().multiplyScalar(4)):M2.load==='platv'?to.clone().add(V3(1.5,14,l*2)):M2.load==='plat'?to.clone().add(V3(-6.5,12.5,l*2)):W(toe2,l*(an[1]+(e.an==='sumo'?8:2))),ded=/flexion|pica|plancha/.test(e.an)?V3(-1,0,0):null;
   if(l<0){
    if(P.at){ro=W(P.at[0],-11);to=W(P.at[1],-11.5);const em=M2===MOV.bulgara;toe=to.clone().add(em?V3(-13,-4,0):V3(5,-13,0));if(!em)ded=V3(1,0,0)}
    if(e.an==='patada'){[ro,to]=ik3(cd,V3(cd.x+3,6,-13),42,42,V3(1,0,0));toe=to.clone().add(V3(13,-4,-2))}
    if(REST[e.id]){ma=V3(25,46.5,-23);[co,ma]=ik3(sho,ma,UA,FA,V3(-.6,.2,-.8));mf=V3(1,-.12,0)}
    if(e.id==='puente'){const d=J.up.clone().negate();ro=cd.clone().addScaledVector(d,42);to=ro.clone().addScaledVector(d,41);toe=to.clone().add(V3(5,13,0))}
    if(e.id==='gemelolibre'){const f=cd.clone().add(V3(-20,-70,0));[ro,to]=ik3(cd,f,42,42,V3(1,0,0));toe=to.clone().add(V3(4,-13,0))}
    if(e.id==='prensauna'){[ro,to]=ik3(cd,V3(cd.x+58,8,-14),42,42,V3(0,1,0));toe=to.clone().add(V3(13,-4,0))}}
   // Pierna de apoyo en las máquinas de una pierna
   if(l<0&&(e.an==='gluteomaq'||e.an==='femuna')){[ro,to]=ik3(cd,V3(cd.x+(e.an==='femuna'?0:3),6,-13),42,42,V3(1,0,0));toe=to.clone().add(V3(13,-4,-2))}
   if(e.id==='remouna'&&l<0){ma=ro.clone().lerp(cd,.45).add(V3(0,10,-2));[co,ma]=ik3(sho,ma,UA,FA,V3(-.6,.1,-.8));mf=V3(1,-.15,0)}
   // Cardio: pies y manos en ciclo, un lado opuesto al otro
   const fi=2*Math.PI*(k+(l>0?0:.5));
   if(e.id==='airbike'){ma=sho.clone().add(V3(37-11*Math.sin(fi),-24,l*1));[co,ma]=ik3(sho,ma,UA,FA,V3(-.2,-1,l*.5))}
   if(e.an==='escaladora'){const u=(k+(l>0?0:.5))%1,q=Math.max(0,(u-.6)/.4),b=u<.6?1-u/.6:suave(q);[ro,to]=ik3(cd,V3(-8+22*b,40+22*b+(u>=.6?9*Math.sin(Math.PI*q):0),l*11),42,42,V3(1,.1,0));toe=to.clone().add(V3(13,-4,l))}
   if(e.an==='bici'){const q=V3(-6+16*Math.sin(fi),30+16*Math.cos(fi),l*12);[ro,to]=ik3(cd,q.clone().add(V3(-6,8,0)),42,42,V3(1,.2,0));toe=to.clone().add(V3(13,-5+2*Math.sin(fi),l))}
   if(e.an==='eliptica'){[ro,to]=ik3(cd,V3(cd.x+4+21*Math.sin(fi),25+7*Math.cos(fi),l*11),42,42,V3(1,0,0));toe=to.clone().add(V3(13,-4-3*Math.cos(fi),l));ma=sho.clone().add(V3(38-13*Math.sin(fi),-15,l*2));[co,ma]=ik3(sho,ma,UA,FA,V3(-.2,-1,l*.4))}
   if(e.an==='camina'){const g=rad(-92-27*Math.cos(2*Math.PI*(k+(l>0?0:.5))-.3)),b=g+rad(62);co=sho.clone().add(V3(UA*Math.cos(g),UA*Math.sin(g),l*3));ma=co.clone().add(V3(FA*Math.cos(b),FA*Math.sin(b),-l*3))}
   const gr=(o,L,a)=>o.clone().add(V3(L*Math.cos(rad(a)),L*Math.sin(rad(a)),0)),pierna=(w,v,t=90)=>{ro=gr(cd,42,w);to=gr(ro,42,v);toe=gr(to,13,v+t)};
   if(e.an==='deadbug'){if(l>0)[co,ma]=ik3(sho,gr(sho,55,mz(92,171,k)),UA,FA,V3(0,-.3,l));else pierna(mz(92,8,k),mz(0,6,k),mz(80,50,k))}
   if(/^(puente|piernassuelo)$/.test(e.an))[co,ma]=ik3(sho,ma,UA,FA,V3(0,.12,l));if(e.an==='superman')mf=V3(-1,mz(0,.3,k),0);
   if(e.an==='superman')toe=gr(to,13,mz(-22,-12,k));
   if(e.an==='crunchbici'){const b=l>0?k:1-k;pierna(mz(26,112,b),mz(17,-10,b),60)}
   if(e.an==='flexionmont'){const b=l>0?k:1-k;[ro,to]=ik3(cd,V3(mz(62,16,b),12+mz(0,9,b)+9*Math.sin(Math.PI*b),l*11),42,42,V3(-1,.12,0));toe=to.clone().add(V3(-1,-8,0))}
   if(e.id==='extuna'&&l<0){const q=pose(M2,0);ro=W(q.rod,-11);to=W(q.tob,-12);toe=to.clone().add(giro(ro,to,sg).normalize().multiplyScalar(13))}
   if(e.an==='bicirec'){[ro,to]=ik3(cd,V3(26+16*Math.sin(fi)-10.7,47+16*Math.cos(fi),l*12),42,42,V3(0,1,0));toe=to.clone().add(V3(7,11,l))}
   if(e.an==='corre'){const u=(k+(l>0?0:.5))%1,a=u<.4,q=a?0:(u-.4)/.6,x=a?mz(12,-24,u/.4):mz(-24,12,suave(q)),y=a?22+(u>.28?(u-.28)*50:0):22+6*(1-q)+30*Math.sin(Math.PI*Math.min(1,q*1.02))*(1-.35*q),g=rad(-98-34*Math.cos(2*Math.PI*u-.3));[ro,to]=ik3(cd,V3(cd.x+x,y,l*9),42,42,V3(1,0,0));toe=gr(to,13.6,a?(u>.28?-17-(u-.28)*230:-17):-17-72*Math.sin(Math.PI*Math.min(1,.18+q*.82)));toe.z+=l*2;co=sho.clone().add(V3(UA*Math.cos(g),UA*Math.sin(g),l*4));ma=co.clone().add(V3(FA*Math.cos(g+rad(84)),FA*Math.sin(g+rad(84)),-l*6))}
   // Arrodillado: el empeine queda en el suelo
   if(e.an==='birddog'||e.an==='crunchpolea'){const s=e.an==='birddog'?1:-1;let a=0;if(s>0&&l<0){a=k;const w=rad(mz(-90,3,k)),v=rad(mz(0,2,k));ro=cd.clone().add(V3(42*Math.cos(w),42*Math.sin(w),0));to=ro.clone().add(V3(42*Math.cos(v),42*Math.sin(v),0))}toe=to.clone().add(V3(s*mz(12.5,7,a),mz(-3.5,-11,a),0))}
   // Gemelo en prensa: la rodilla queda casi recta y la punta del pie mueve la plataforma
   if(e.id==='gemeloprensa'){const q=Math.SQRT1_2,w=rad(mz(-16,34,k)),x=14*Math.sin(w),y=14*Math.cos(w);[ro,to]=ik3(cd,V3(33,88,l*12),42,42,V3(-.3,1,0));toe=to.clone().add(V3((x-y)*q,(x+y)*q,l*2));if(l>0)J.base=to.clone().add(V3((x-4.2-26)*q,(x-4.2+26)*q,0))}
   if(e.an==='subida'&&l<0){const u=Math.min(1,k*1.25),x=mz(-22,3,suave(u)),y=mz(7,41,suave(Math.min(1,u*1.5)))+9*Math.sin(Math.PI*u);[ro,to]=ik3(cd,V3(x,y,-11),42,42,V3(1,0,0));toe=to.clone().add(V3(13,-4-6*Math.sin(Math.PI*u),0))}
   // Paseo: paso completo por ciclo; el pie apoyado retrocede y el otro avanza por el aire
   if(e.an==='granjero'||e.an==='camina'){const b0=e.an==='camina'?16:0,u=(k+(l>0?0:.5))%1,a=u<.6,q=a?0:(u-.6)/.4,x=a?mz(15,-15,u/.6):mz(-15,15,suave(q)),y=a?6+(u>.42?(u-.42)*30:0):6+5.4*(1-q)+8*Math.sin(Math.PI*q);[ro,to]=ik3(cd,V3(cd.x+x,y+b0,l*11),42,42,V3(1,0,0));toe=to.clone().add(V3(13,a?2-y:-5+3*q,l*2))}
   J.lados.push({sho,co,ma,cd,ro,to,toe,ded,mf,fb:giro(sho,co,sg),fm:giro(cd,ro,l<0&&e.id==='puente'?1:sg),fp:giro(ro,to,sg).normalize(),th:pulgar(e,l,J)})}
  if(e.an==='crunchbici'){const a=rad(mz(30,-30,k)),o=J.sc.clone(),x=J.up.clone();J.upP=V3(-.98,.2,0).normalize();J.frP=V3(J.upP.y,-J.upP.x,0);J.fr.applyAxisAngle(x,a);J.cf?.applyAxisAngle(x,a*.6);for(const j of J.lados){for(const n of['sho','co','ma'])j[n].sub(o).applyAxisAngle(x,a).add(o);j.th.applyAxisAngle(x,a);j.fb.applyAxisAngle(x,a)}}
  return J}
// ---- Errores comunes: parte de la postura correcta y la deforma. a = cuánto se nota en este punto del recorrido
 const gz=(v,o,t,eje)=>v.clone().sub(o).applyAxisAngle(eje,t).add(o);let mal=null;
 function yerra(e,k){const[tipo,g=0]=mal.split(':'),t=rad(+g);if(tipo==='corto')return joints(e,.5+k*.5);
  if(tipo==='pasa'){const J=joints(e,e.inv?k+k*g/100:k-(1-k)*g/100);J.foco=J.lados.map(j=>e.an==='fondos'?j.sho:j.ro);return J}
  const J=joints(e,k),c=e.inv?1-k:k,ab=1-c,ej=J.up.clone().cross(J.fr).normalize(),L=J.lados,fijas=/polea|jalon|maq$/.test(e.id)||/jalon|latmaq|hombromaq|pecdeck|flexion|pica/.test(e.an);J.foco=[];
  const brazo=(j,p)=>{const q=p||j.co.clone().sub(j.sho.clone().add(j.ma).multiplyScalar(.5));[j.co,j.ma]=ik3(j.sho,j.ma,UA,FA,q)};
  if(tipo==='valgo')for(const j of L){if(/prensauna|bulgara|subida|zancada/.test(e.id)&&j!==L[0])continue;j.ro.z*=1-.95*ab;j.ro.x+=2*ab;J.foco.push(j.ro)}
  if(tipo==='talon')for(const j of L){j.to.y+=8*ab;j.to.x+=4*ab;[j.ro,j.to]=ik3(j.cd,j.to,42,42,j.ro.clone().sub(j.cd.clone().add(j.to).multiplyScalar(.5)));J.foco.push(j.to)}
  if(tipo==='curva'){const a=/muerto|rumano|remobarra|sentadilla|goblet/.test(e.an)?.3+.7*ab:/patada|thrust|birddog/.test(e.an)?c:/militar|hombro/.test(e.an)?.35+.65*c:.4+.6*ab,sc=J.sc,o=J.hip;const uP=gz(J.up,V3(0,0,0),-t*.75*a,ej),u2=gz(J.up,V3(0,0,0),t*a,ej);const n=o.clone().addScaledVector(uP,LARGO.t*.5).addScaledVector(u2,LARGO.t*.5),d=n.clone().sub(sc);J.upP=uP;J.frP=gz(J.fr,V3(0,0,0),-t*.75*a,ej);J.fr=gz(J.fr,V3(0,0,0),t*a,ej);J.up=u2;J.sc=n;if(J.cu)J.cu=J.cf=null;for(const j of L){const q=j.co.clone().sub(j.sho.clone().add(j.ma).multiplyScalar(.5));j.sho.add(d);brazo(j,q)}J.foco.push(o.clone().addScaledVector(uP,16).addScaledVector(J.frP,-8))}
  if(tipo==='balanceo'){const a=e.an==='remobarra'||e.an==='pajaro'||/hiper|lumbarmaq/.test(e.an)?c:.25+.75*c,o=J.hip,g2=v=>gz(v,o,-t*a,ej),v0=V3(0,0,0);J.up=gz(J.up,v0,-t*a,ej);J.fr=gz(J.fr,v0,-t*a,ej);J.sc=g2(J.sc);J.cu=J.cf=null;for(const j of L){const q=j.co.clone().sub(j.sho.clone().add(j.ma).multiplyScalar(.5));j.sho=g2(j.sho);if(fijas)brazo(j,q);else{j.co=g2(j.co);j.ma=g2(j.ma);j.th=gz(j.th,v0,-t*a,ej)}}J.foco.push(J.sc.clone())}
  if(tipo==='cadsube'){const a=Math.sin(Math.PI*Math.min(1,k*1.02)),o=J.hip,v0=V3(0,0,0),T2=t*a,g2=v=>gz(v,o,T2,ej);for(const q of['up','fr'])J[q]=gz(J[q],v0,T2,ej);J.sc=g2(J.sc);J.cu=J.cf=null;for(const j of L){j.sho=g2(j.sho);j.co=g2(j.co);j.ma=g2(j.ma)}J.foco.push(J.hip.clone())}
  if(tipo==='cadera'){const h=+g*(/femtumbado/.test(e.an)?c:1),lat=Math.abs(J.fr.z)>.5;J.hip.y+=h;const f0=J.fr.clone();J.up=J.sc.clone().sub(J.hip).normalize();if(!lat)J.fr=f0.addScaledVector(J.up,-f0.dot(J.up)).normalize();for(const j of L){j.cd.y+=h;[j.ro,j.to]=ik3(j.cd,j.to,42,42,j.ro.clone().sub(j.cd.clone().add(j.to).multiplyScalar(.5)).add(V3(0,h>0?.01:-.01,0)))}J.foco.push(J.hip.clone())}
  if(tipo==='codos')for(const j of L){const s=Math.sign(j.sho.clone().sub(J.sc).dot(ej))||1;brazo(j,/tricepsalto|frances/.test(e.an)?ej.clone().multiplyScalar(s).addScaledVector(J.fr,.35):ej.clone().multiplyScalar(s).addScaledVector(J.up,e.id==='cerrada'?.05:.42).addScaledVector(J.fr,-.15*ab));J.foco.push(j.co)}
  if(tipo==='encoge')for(const j of L){const q=j.co.clone().sub(j.sho.clone().add(j.ma).multiplyScalar(.5)),a=e.seg?1:.3+.7*c;j.sho.addScaledVector(J.up,7*a);if(!fijas)j.ma.addScaledVector(J.up,6*a);brazo(j,q);J.foco.push(j.sho)}
  if(tipo==='adelanta')for(const j of L){const q=j.co.clone().sub(j.sho.clone().add(j.ma).multiplyScalar(.5));j.sho.addScaledVector(J.fr,7*c).addScaledVector(J.up,1.5*c);brazo(j,q);J.foco.push(j.sho)}
  if(tipo==='codoadel')for(const j of L){const a=t*(e.an==='triceps'?ab:c),v0=V3(0,0,0);j.ma=gz(j.ma,j.sho,-a,ej);j.co=gz(j.co,j.sho,-a,ej);j.th=gz(j.th,v0,-a,ej);J.foco.push(j.co)}
  if(tipo==='pelvis'){const a=ab,v0=V3(0,0,0);J.upP=gz(J.up,v0,-t*a,ej);J.frP=gz(J.fr,v0,-t*a,ej);const d=J.fr.clone().multiplyScalar(7*a).addScaledVector(J.up,2*a);J.hip.add(d);for(const j of L){j.cd.add(d);[j.ro,j.to]=ik3(j.cd,j.to,42,42,j.ro.clone().sub(j.cd.clone().add(j.to).multiplyScalar(.5)))}J.foco.push(J.hip.clone().addScaledVector(J.fr,-9))}
  const v00=V3(0,0,0),pata=(j,p)=>[j.ro,j.to]=ik3(j.cd,j.to,42,42,p||j.ro.clone().sub(j.cd.clone().add(j.to).multiplyScalar(.5)));
  if(tipo==='rodillas'){const h=+g||9;for(const v of[J.hip,J.sc])v.y-=h;for(const j of L){for(const n of['sho','co','ma','cd'])j[n].y-=h;pata(j,V3(1,0,0));J.foco.push(j.ro)}}
  if(tipo==='gira'){const a=t*(.25+.75*c),o=J.sc.clone();J.upP=J.up.clone();J.frP=J.fr.clone();J.fr=gz(J.fr,v00,a,J.up);for(const j of L){const q=j.co.clone().sub(j.sho.clone().add(j.ma).multiplyScalar(.5)),d=gz(j.sho,o,a,J.up).sub(j.sho);j.sho.add(d);if(j===L[0]){j.co.add(d);j.ma.add(d)}else brazo(j,q)}J.foco.push(L[0].sho)}
  if(tipo==='gpelvis'){J.upP=J.up.clone();J.frP=gz(J.fr,v00,t*c,J.up);for(const j of L){const n=gz(j.cd,J.hip,t*c,J.up),d=n.clone().sub(j.cd);j.cd=n;if(j===L[0])pata(j);else for(const x of['ro','to','toe'])j[x].add(d)}J.foco.push(L[1].cd)}
  if(tipo==='lado'){const a=t*(.2+.8*c),o=J.hip;J.upP=J.up.clone();J.frP=J.fr.clone();J.up=gz(J.up,v00,a,J.fr);J.sc=gz(J.sc,o,a,J.fr);J.cu=J.cf=null;const M0=L.map(j=>j.ma.clone());for(const j of L)for(const n of['sho','co','ma'])j[n]=gz(j[n],o,a,J.fr);if(e.id==='multicadera')L.forEach((j,i)=>{const q=j.co.clone().sub(j.sho.clone().add(j.ma).multiplyScalar(.5));j.ma=M0[i];brazo(j,q)});J.foco.push(J.sc.clone())}
  if(tipo==='aleja')for(const j of L){const q=j.co.clone().sub(j.sho.clone().add(j.ma).multiplyScalar(.5));j.ma.addScaledVector(V3(1,.12,0),+g*ab);brazo(j,q);J.foco.push(j.ma)}
  if(tipo==='linea')for(const j of L){j.ro.z*=.35;j.to.z*=.08;j.toe.z*=.08;J.foco.push(j.to)}
  if(tipo==='dobla')for(const j of L){const q=j.co.clone().sub(j.sho.clone().add(j.ma).multiplyScalar(.5)).normalize().add(J.fr.clone().multiplyScalar(e.an==='cruce'?0:-.6));j.ma.addScaledVector(j.sho.clone().sub(j.ma).normalize(),+g*(e.an==='cruce'?ab:.3+.7*c));brazo(j,q);J.foco.push(j.co)}
  if(tipo==='estira')for(const j of L){const q=j.co.clone().sub(j.sho.clone().add(j.ma).multiplyScalar(.5)),d=j.ma.clone().sub(j.sho),n=d.length();d.normalize();j.ma.copy(j.sho).addScaledVector(d,mz(n,UA+FA-.6,ab));brazo(j,q);J.foco.push(j.co)}
  if(tipo==='quiebra'){const a=t*(.25+.75*ab),o=J.hip;for(const n of['up','fr'])J[n]=gz(J[n],v00,a,ej);J.sc=gz(J.sc,o,a,ej);J.cu=J.cf=null;for(const j of L){for(const n of['sho','co','ma'])j[n]=gz(j[n],o,a,ej);j.th=gz(j.th,v00,a,ej)}J.foco.push(o.clone())}
  const Z=V3(0,0,1),va=(...n)=>j=>n.forEach(x=>j[x]=gz(j[x],J.hip,t,Z)),osc=Math.sin(2*Math.PI*k),brz=j=>{const q=j.co.clone().sub(j.sho.clone().add(j.ma).multiplyScalar(.5));return()=>brazo(j,q)};
  if(tipo==='piernas')for(const j of L){for(const n of['ro','to','toe'])j[n]=gz(j[n],j.cd,t*osc,Z);J.foco.push(j.to)}
  if(tipo==='sienta'){const d=gz(J.hip,L[0].ro.clone().setZ(0),t*c,Z).sub(J.hip);J.hip.add(d);J.sc.add(d);for(const j of L)for(const n of['sho','co','ma','cd'])j[n].add(d);J.foco.push(J.hip.clone())}
  if(tipo==='flexrod')for(const j of L){const d=j.cd.clone().sub(j.to).normalize().multiplyScalar(+g*ab);j.to.add(d);j.toe.add(d);if(j===L[0])J.base?.add(d);pata(j,V3(-.3,1,0));J.foco.push(j.ro)}
  if(tipo==='mece'){const a=t*osc;J.upP=gz(J.up,v00,a,J.fr);J.frP=J.fr.clone();for(const j of L){j.cd=gz(j.cd,J.hip,a,J.fr);pata(j)}const f=brz(L[0]),h=brz(L[1]),v=J.sc.clone();J.up=gz(J.up,v00,-a*.45,J.fr);J.sc=J.hip.clone().addScaledVector(J.up,LARGO.t);v.sub(J.sc);for(const j of L)j.sho.sub(v);J.cu=J.cf=null;f();h();J.foco.push(L[0].cd.clone())}
  if(tipo==='baranda'||tipo==='cuelga'){const ba=tipo==='baranda';const f=L.map(brz);for(const n of['up','fr'])J[n]=gz(J[n],v00,t,Z);J.sc=gz(J.sc,J.hip,t,Z);J.cu=J.cf=null;L.forEach((j,i)=>{va('sho')(j);if(ba){j.ma=V3(33,113,j.sho.z>0?30:-30);j.mf=null;j.th=V3(1,0,0);brazo(j,V3(-1,-.4,j.sho.z>0?.5:-.5))}else f[i]();J.foco.push(ba?j.ma:j.sho)})}
  if(tipo==='talonadel')L.forEach((j,i)=>{const u=(k+(i?.5:0))%1,w=u<.24?1-u/.24:u>.72?(u-.72)/.28:0;if(!w)return;const s=w*w*(3-2*w);j.to.x+=+g*s;j.toe.x+=+g*s;pata(j,V3(1,0,0));j.toe=gz(j.toe,j.to,.5*s,Z);if(w>.2)J.foco.push(j.to.clone().add(V3(-3,-6,0)))});
  if(tipo==='puntas')for(const j of L){j.to=gz(j.to,j.toe,-t,Z);pata(j,V3(1,0,0));J.foco.push(j.to)}
  if(tipo==='arquea'){J.upP=gz(J.up,v00,t*c*.7,Z);J.frP=gz(J.fr,v00,t*c*.7,Z);for(const j of L)for(const n of['ro','to','toe'])j[n]=gz(j[n],j.cd,t*c,Z);J.foco.push(J.hip.clone().addScaledVector(J.up,14))}
  if(tipo==='mira'){J.cu=J.up.clone().addScaledVector(J.fr,-(+g)/100*(.35+.65*c)).normalize();J.cf=J.fr.clone().addScaledVector(J.cu,-J.fr.dot(J.cu)).normalize();J.foco.push(J.sc.clone().addScaledVector(J.cu,11))}
  if(tipo==='singiro'){const a=-rad(mz(30,-30,k)),x=J.up,o=J.sc.clone();for(const v of[J.fr,J.cf])v?.applyAxisAngle(x,a);for(const j of L){for(const n of['sho','co','ma'])j[n].sub(o).applyAxisAngle(x,a).add(o);j.th.applyAxisAngle(x,a);j.fb.applyAxisAngle(x,a)}J.foco.push(J.sc.clone().addScaledVector(J.fr,9))}
  if(tipo==='rigidas'){const s=amorti(k);J.hip.y+=s;J.sc.y+=s;for(const j of L){for(const n of['sho','co','ma','cd'])j[n].y+=s;pata(j,V3(0,0,1));J.foco.push(j.ro)}}
  if(tipo==='solocadera'){J.upP=J.frP=null;J.cu=J.up.clone();J.cf=J.fr.clone();J.foco.push(J.hip.clone())}
  if(tipo==='cuello'){J.cu=J.up.clone().addScaledVector(J.fr,(e.an==='crunch'?.35+.6*c:e.an==='crunchbici'?.95:.55*ab)).normalize();J.cf=J.fr.clone().addScaledVector(J.cu,-J.fr.dot(J.cu)).normalize();J.foco.push(J.sc.clone().addScaledVector(J.cu,11))}
  return J}
 // Postura anatómica para el mapa muscular
 function anatomia(){const J={hip:V3(0,92,0),up:V3(0,1,0),fr:V3(0,0,1),sc:V3(0,92+LARGO.t,0),lados:[]};
  for(const l of[1,-1])J.lados.push({sho:V3(l*HB,92+LARGO.t,0),co:V3(l*31,115,-2),ma:V3(l*41,82,6),cd:V3(l*CD,92,0),ro:V3(l*13.5,50,1),to:V3(l*16.5,6,-2),toe:V3(l*21,2,11),fb:V3(0,0,1),fm:V3(0,0,1),th:V3(0,0,1)});return J}

 // ---- Cámara: encuadra a la persona y su máquina
 const armarEq=F3.taller(T,M,equipo);let mover=null,act=null;
 function armar(e){equipo.traverse(x=>{});equipo.clear();mover=null;if(e)mover=armarEq(e,joints(e,0),joints(e,1))}
 let az=0,az0=0,arr=0,host=null,modo='',enc=null,raf=0,ultK=-1;const ALTO=.2;
 const ejes=a=>({r:V3(Math.cos(a),0,-Math.sin(a)),u:V3(-Math.sin(a)*Math.sin(ALTO),Math.cos(ALTO),-Math.cos(a)*Math.sin(ALTO)),d:V3(Math.sin(a)*Math.cos(ALTO),Math.sin(ALTO),Math.cos(a)*Math.cos(ALTO))});
 const cercaDe=e=>{const m=Object.keys(e.m).filter(x=>e.m[x]===1),h=x=>m.some(y=>x.test(y));return/^(gemelo)/.test(m[0])?['ro','to','toe']:h(/cuads|aductor/)?['cd','ro','to']:h(/gluteo|isquios|lumbar/)&&!h(/dorsal|espalda/)?['cd','ro','sho']:h(/abdomen/)&&!h(/antebrazo/)?['cd','sho']:['sho','co','ma']};
 let cerca=false;
 function encuadre(e,a){const p=[];if(e&&cerca){const q=cercaDe(e),dos=MOV[e.an]?.front;for(const k of[0,.25,.5,.75,1]){const J=joints(e,k);J.lados.forEach((j,i)=>{if(dos||!i||e.an==='birddog')for(const n of q)for(const s of[-9,9])p.push(j[n].clone().add(V3(s,s,0)))})}}
  else if(!e)p.push(V3(-44,0,0),V3(44,0,0),V3(0,176,0));else{for(const k of[0,.5,1]){const J=joints(e,k);mover?.(J,k);p.push(J.hip.clone().addScaledVector(J.up,86));for(const j of J.lados)p.push(j.sho,j.co,j.ma,j.ro,j.to,j.toe);
   equipo.updateMatrixWorld(true);if(k!==.5)equipo.traverse(x=>{if(!x.isMesh||!x.visible)return;x.geometry.boundingBox||x.geometry.computeBoundingBox();const b=x.geometry.boundingBox;for(let i=0;i<8;i++)p.push(V3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyMatrix4(x.matrixWorld))})}}
  const{r,u,d}=ejes(a);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,f=-1e9;for(const q of p){const x=q.dot(r),y=q.dot(u);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);f=Math.max(f,q.dot(d))}
  const n=p.reduce((s,q)=>s+q.dot(d),0)/p.length;return{c:r.multiplyScalar((x0+x1)/2).addScaledVector(u,(y0+y1)/2).addScaledVector(d,n),w:x1-x0+10,h:y1-y0+10,f:Math.max(0,f-n)}}
 function camara(asp,a,en,mar=1){const t=Math.tan(rad(12)),d=Math.max(en.h/2/t,en.w/2/t/asp)*mar*1.02+en.f*.8;cam.aspect=asp;cam.position.copy(en.c).addScaledVector(ejes(a).d,d);cam.lookAt(en.c);cam.updateProjectionMatrix()}
 const VISTA={birddog:-32,planchalat:24,crunchpolea:34,encoge:30,subida:-30,frances:-38,prensahor:30,lumbarmaq:-40,tricpress:44,domasis:152,fondosasis:38,patada:-28,pajaro:-38,aperturas:-52,cruce:-14,dominada:155,jalon:150,abduc:-6,deadbug:34,superman:-34,flexionrod:-30,flexionincl:-30,flexionmont:-30,fondosbanco:38,salto:-16,suelopress:-38,piernassuelo:30,crunchbici:30,pared:34,corre:36,bicirec:30,latmaq:-30,hombromaq:-34,pecdeck:-12,flexion:-30,pica:-30,plancha:-30,femtumbado:-30,remosentado:-34,facepull:-34,remodisco:-42,remoalto:-46,remobajo:-42,remot:-38,remotlibre:-36,pullmaq:42,pressincl:42,pressdecl:42,militarsent:40,gemelosent:36,gluteomaq:-34,femuna:-34,beltsquat:40,capitana:40,torso:-26,remoergo:-28,bici:32,camina:34,eliptica:34,sissy:40,ghd:-34,hiperinv:-32,burro:-36,trap:40,landpress:36,crunchdecl:-36,abducpolea:-30,pallof:24,lenador:16,pullthrough:-38,escaladora:-32,skierg:-36,prensa:34,hack:36,pressmaq:40,remomaq:-42,curlmaq:40,tricmaq:40,thrust:38,hiper:36,banca:40,sentadilla:36,brazorecto:-36,triceps:-30};
 // Flecha azul: el camino que sigue la mano, el pie o el cuerpo; la punta marca hacia dónde ir en cada fase
 const via=new T.Group;S.add(via);let punta=[],bola=null,camino=null;
 const mf=(c,o=1)=>new T.MeshBasicMaterial({color:new T.Color(c).convertSRGBToLinear(),depthTest:false,transparent:true,opacity:o}),AZ=mf(0x0b63f6),BL=mf(0xffffff,.92),TE=mf(0x0b63f6,.95);
 function trazar(e){via.traverse(x=>x.geometry?.dispose());via.clear();punta=[];bola=camino=null;if(!e||e.seg||e.noan)return;
  const JJ=Array.from({length:19},(_,i)=>joints(e,i/18)),n=e.an==='pecdeck'||e.an==='cruce'?[0,1]:/birddog|deadbug/.test(e.an)?[1]:[0],op=['ma','to','ro','sho','hip'],len=k=>{let s=0;for(let i=1;i<19;i++)s+=q0(JJ[i],k,0).distanceTo(q0(JJ[i-1],k,0));return s};
  let k=op[0],m=len(k);for(const o of op.slice(1)){const x=len(o);if(x>m*1.12){m=x;k=o}}if(/^(abduc)$/.test(e.an))k='ro';if(/^(sissy|burro)$/.test(e.an))k='hip';if(/crunch|lumbarmaq|hiper$|ghd|^dom|fondos|flexion|pica|remoinv/.test(e.an))k='sho';if(/thrust|puente|subida/.test(e.an))k='hip';if(/birddog|deadbug/.test(e.an))k='to';if(e.an==='crunchbici')k='ro';if(/gemelo/.test(e.id))k=e.id==='gemeloprensa'?'toe':'hip';if(/zancada|bulgara|goblet/.test(e.an))k='hip';m=len(k);if(m<5)return;
  const fr=MOV[e.an].front,lado=e.an==='abducpolea'?[0]:fr&&!n[1]?[0,1]:n;camino={k,fr};
  if(/birddog|deadbug/.test(e.an))lado.push(0);for(const i of lado){if(e.id==='lateralpolea'&&i)continue;const l=i?-1:1,des=fr?V3(k==='hip'?l*26:k==='sho'?l*24:/aperturas|pajaro/.test(e.an)?0:l*7,0,/pecdeck|cruce/.test(e.an)?0:9):V3(0,0,k==='hip'||k==='sho'?24:k==='ma'?9:12),kk=/birddog|deadbug/.test(e.an)&&!i?'ma':k,pt=J=>{const q=q0(J,kk,i).clone().add(des);if(e.an==='abduc')q.z=q0(JJ[9],kk,i).z+14;return q};
   const C=new T.CatmullRomCurve3(JJ.map(pt)),L=C.getLength();if(L<5)continue;const g=Math.min(1.5,L/14+.5),pone=(c,r,m,o)=>{const x=new T.Mesh(new T.TubeGeometry(c,40,r,8),m);x.renderOrder=o;via.add(x)};pone(C,g+.8,BL,8);pone(C,g,AZ,9);
   for(const f of[0,1]){const u=f?1:0,d=C.getTangentAt(f?.97:.03).multiplyScalar(f?1:-1),p=C.getPointAt(u),G2=new T.Group;for(const[r,h,m,o]of[[5.2,10.5,BL,10],[4,8.2,AZ,11]]){const x=new T.Mesh(new T.ConeGeometry(r,h,20),m);x.renderOrder=o;G2.add(x)}G2.quaternion.setFromUnitVectors(V3(0,1,0),d);G2.position.copy(p).addScaledVector(d,3);G2.userData.f=f;punta.push(G2);via.add(G2)}}
 }
 const q0=(J,k,i)=>k==='hip'?J.hip:J.lados[i][k];
 let sube=true;const flecha=v=>{sube=v;for(const p of punta)p.visible=p.userData.f===(+v)};
 function usar(e){mal=null;cerca=ajus=false;act=e;modo='ej';armar(e);trazar(e);flecha(e.st!=='e');pintarMus(e.m);ponMano(MANO[e.id]||MANO[e.an]||'puno');if(e.bw&&e.an==='goblet')ponMano('suelta');az0=rad(e.id==='pecdeckinv'?150:VISTA[e.an]??(MOV[e.an].front?-24:32));enc=encuadre(e,az0);arr=0;ultK=-1;az=az0}
 // Vistas fijas: 'lado', 'frente', 'atras' o la recomendada
 F3.ver=v=>{if(modo!=='ej')return;cerca=v==='cerca';const f=MOV[act.an].front,g={lado:f?-90:0,frente:f?0:78,atras:f?180:-102}[v];const b=g===undefined?rad(act.id==='pecdeckinv'?150:VISTA[act.an]??(f?-24:32)):rad(g);az0=b;arr=0;enc=encuadre(act,az0);actualiza(Math.max(0,ultK));sucio=true};
 const aro=[0,1].map(()=>{const q=new T.Group;for(const[r,w,m,o]of[[9,1.7,mf(0xffffff,.9),20],[9,1,mf(0xe0142c),21]]){const x=new T.Mesh(new T.TorusGeometry(r,w,10,40),m);x.renderOrder=o;q.add(x)}q.visible=false;S.add(q);return q});
// Números amarillos sobre lo que se ajusta en la máquina
 const marcas=[0,1,2,3].map(i=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.beginPath();x.arc(64,64,58,0,7);x.fillStyle='#111';x.fill();x.beginPath();x.arc(64,64,50,0,7);x.fillStyle='#ffc31f';x.fill();x.fillStyle='#111';x.font='bold 76px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(i+1,64,69);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const q=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));q.renderOrder=30;q.visible=false;S.add(q);return q});
 const TAPA={gluteomaq:118,femuna:122,pullmaq:112,extcuad:112,femsentado:112,femtumbado:112,remomaq:122,crunchmaq:116,tricpress:112,pressmaq:104,curlmaq:112,jalon:176}; // el cuerpo tapa el pasador: el número va más arriba en la misma torre
 let ajus=false;const busca=n=>{let o=null;equipo.traverse(x=>{if(!o&&x.name===n)o=x});return o&&o.getWorldPosition(V3(0,0,0))};
 function ancla(t,J){const j=J.lados[0],H=(a,f)=>J.hip.clone().addScaledVector(J.up,a).addScaledVector(J.fr,f);return t==='as'?busca('perilla')||H(-14,6):t==='re'?H(46,-17):t==='ro'?j.to.clone().add(V3(0,3,0)):t==='mu'?j.ro.clone().add(V3(-4,12,0)):t==='ro3'?j.ro.clone():t==='co'?j.co.clone():t==='ho'?j.sho.clone():t==='ma'?j.ma.clone():t==='pl'?j.toe.clone():t==='pe'?H(34,17):t==='es'?H(38,-14):t==='ca'?J.hip.clone():t==='pi'?(p=>{if(!p)return j.ma.clone();if(TAPA[act.an])p.y=TAPA[act.an];return p})(busca('pasador')):busca(t)||j.ma.clone()}
 const marcar=J=>{const l=ajus&&act&&AJU[act.id]||[];marcas.forEach((q,i)=>{q.visible=!!l[i];if(l[i]){equipo.updateMatrixWorld(true);q.position.copy(ancla(l[i][0],J));q.scale.setScalar(enc?Math.max(enc.w,enc.h)*.075:13)}})};
 F3.ajuste=v=>{ajus=!!v;if(modo==='ej')actualiza(Math.max(0,ultK));sucio=true};
 const actualiza=k=>{const J=mal?yerra(act,k):joints(act,k);aire=act.inv?k:1-k;fase=k;vestir(J);mover?.(J,k);uK.value=act.seg&&!act.cic?.6:act.cic?.55:k;aro.forEach((q,i)=>{const p=mal&&J.foco?.[i];q.visible=!!p;if(p)q.position.copy(p)});via.visible=!mal&&!ajus;marcar(J)};
 // Muestra un error común (tipo:grados) o, sin tipo, vuelve a la forma correcta
 const manoMal=()=>ponMano(mal?.startsWith('baranda')?'puno':MANO[act.id]||MANO[act.an]||'puno');
 F3.mal=t=>{if(modo!=='ej')return;mal=t||null;if(!(act.bw&&act.an==='goblet'))manoMal();actualiza(Math.max(0,ultK));sucio=true};
 F3.poner=(e,k)=>{if(modo!=='ej'||act!==e)usar(e);if(k!==ultK){if(ultK>=0&&k!==ultK)flecha(k>ultK);ultK=k;actualiza(k);sucio=true}};
 let ultM={};F3.anatomia=m=>{ultM=m;uK.value=.6;mal=null;ajus=false;marcas.forEach(q=>q.visible=false);aro.forEach(q=>q.visible=false);if(modo!=='an'){armar(null);trazar(null);act=null;modo='an';ponMano('suelta');vestir(anatomia());az0=rad(/dorsal|espalda|lumbar|gluteo|isquios|gemelo|triceps|delP/.test(Object.keys(m))?205:24);enc=encuadre(null,0);arr=0}pintarMus(m);const k=Object.keys(m)[0];if(k)az0=rad(/dorsal|espalda|lumbar|gluteo|isquios|gemelo|triceps|delP/.test(k)?205:24),arr=0;sucio=true};
 F3.montar=h=>{if(host===h)return;host=h;h.append(lienzo);h.classList.add('con3d');sucio=true;if(!raf)raf=requestAnimationFrame(lazo)};
 F3.fin=()=>{cancelAnimationFrame(raf);raf=0;host=null;lienzo.remove();R.dispose();R.forceContextLoss();F3.listo=false};
 F3.soltar=()=>{host=null;cancelAnimationFrame(raf);raf=0;lienzo.remove()};
 F3.pose=joints;
 let an=0,al=0,lento=0,prev=0;function lazo(t){if(!host||!host.isConnected){raf=0;host=null;return}raf=requestAnimationFrame(lazo);
  if(!quieto){const q=t%4300,b=q<190?Math.sin(Math.PI*q/190):0;if(b!==uB.value){uB.value=b;sucio=true}}const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;if(w!==an||h!==al){an=w;al=h;R.setSize(w,h,false);sucio=true}
  const meta=az0+arr+(quieto||toma?0:Math.sin(t/3600)*(modo==='an'?.4:0));const giroN=!toma&&!quieto&&Math.abs(meta-az)>.002?az+(meta-az)*.14:meta;if(!sucio&&Math.abs(giroN-az)<.0004)return;az=giroN;sucio=false;camara(w/h,az,enc,modo==='an'?1.02:1.04);if(mal)aro.forEach(q=>{q.quaternion.copy(cam.quaternion);q.scale.setScalar(1+(quieto?0:.08*Math.sin(t/160)))});R.render(S,cam);
  // Equipos sin tarjeta gráfica: baja la calidad en vez de trabarse
  if(prev&&t-prev>90&&t-prev<1500&&++lento===12){R.setPixelRatio(1);sol.shadow.mapSize.set(512,512);sol.shadow.map?.dispose();sol.shadow.map=null;an=0}prev=t}
 // Arrastrar gira; un toque corto elige músculo
 let toma=null;lienzo.addEventListener('pointerdown',e=>{arr=az-az0;toma={x:e.clientX,y:e.clientY,b:arr,m:0};try{lienzo.setPointerCapture(e.pointerId)}catch{}});
 lienzo.addEventListener('pointermove',e=>{if(!toma)return;toma.m=Math.max(toma.m,Math.hypot(e.clientX-toma.x,e.clientY-toma.y));arr=toma.b-(e.clientX-toma.x)*.011;sucio=true});
 const suelta=e=>{if(!toma)return;const m=toma.m;toma=null;if(e.type==='pointerup'&&m<7&&modo==='an'&&F3.pick){const r=lienzo.getBoundingClientRect(),rc=new T.Raycaster;rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=rc.intersectObject(piel)[0];if(h){const v=[h.face.a,h.face.b,h.face.c].sort((a,b)=>mw[b]-mw[a])[0];if(mw[v]>40)F3.pick(PZ.mus[mu[v]])}}};
 lienzo.addEventListener('pointerup',suelta);lienzo.addEventListener('pointercancel',suelta);
 // ---- Miniaturas: la misma escena, una foto por ejercicio
 // Va a una textura aparte para no tocar el lienzo visible; el equipo del ejercicio en pantalla queda intacto
 const fotos={},guardado=new T.Group;let rt=null,lz=null;
 F3.mini=(e,lado=300,k=null)=>{const c=e.id+lado+'/'+k;if(fotos[c])return fotos[c];
  if(!rt||rt.width!==lado){rt?.dispose();rt=new T.WebGLRenderTarget(lado,lado,{samples:4,encoding:T.sRGBEncoding});lz=document.createElement('canvas');lz.width=lz.height=lado}
  const g={act,modo,az0,arr,ultK,az,enc,mover,manoAct,mal,cerca,ajus};if(equipo.children.length)guardado.add(...equipo.children.slice());
  usar(e);if(k===null)via.visible=false;else flecha(k===1?e.st!=='e':k===0?e.st==='e':true),via.visible=k===(e.st==='e'?0:1);actualiza(k??(e.st==='e'?.35:.7));via.visible=k!==null&&k===(e.st==='e'?0:1);S.userData.piso.visible=k!==null;camara(1,az0,enc,1);const px=new Uint8Array(lado*lado*4);R.setRenderTarget(rt);R.clear();R.render(S,cam);R.readRenderTargetPixels(rt,0,0,lado,lado,px);R.setRenderTarget(null);S.userData.piso.visible=true;
  const x=lz.getContext('2d',{willReadFrequently:true}),im=x.createImageData(lado,lado),q=im.data;for(let y=0;y<lado;y++)for(let i=0;i<lado;i++){const a=((lado-1-y)*lado+i)*4,b=(y*lado+i)*4,al=px[a+3],f=al?255/al:0;q[b]=px[a]*f;q[b+1]=px[a+1]*f;q[b+2]=px[a+2]*f;q[b+3]=al}x.putImageData(im,0,0);const u=fotos[c]=lz.toDataURL('image/webp',.86);
  equipo.clear();if(guardado.children.length)equipo.add(...guardado.children.slice());({act,modo,az0,arr,ultK,az,enc,mover,mal,cerca,ajus}=g);
  via.visible=!mal&&!ajus;trazar(modo==='ej'?act:null);flecha(sube);if(modo==='ej'){ponMano(g.manoAct);pintarMus(act.m);actualiza(Math.max(0,ultK))}else if(modo==='an'){ponMano('suelta');pintarMus(ultM);vestir(anatomia())}sucio=true;return u};
 F3.parpado=v=>{uB.value=v};F3.foto=(e,k,lado=480,giroG,err,ce,aj)=>{usar(e);ajus=!!aj;mal=err||null;if(mal)manoMal();cerca=!!ce;if(giroG||ce){if(giroG)az0=rad(+giroG);enc=encuadre(e,az0)}actualiza(k);R.setPixelRatio(1);R.setSize(lado,lado,false);camara(1,az0,enc,1);aro.forEach(q=>q.quaternion.copy(cam.quaternion));R.render(S,cam);return lienzo.toDataURL('image/webp',.9)}; // para revisar poses
 F3.aspecto({});return F3.listo=true;
};
