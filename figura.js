// Figura animada (segmentos de largo fijo + cinemática inversa), mapa muscular y guía de tempo.
const LARGO={t:47,ua:26,fa:33,th:42,sh:42},rad=g=>g*Math.PI/180,mz=(a,b,k)=>a+(b-a)*k;
const mz2=(a,b,k)=>[mz(a[0],b[0],k),mz(a[1],b[1],k)],pol=(o,l,g)=>[o[0]+l*Math.cos(rad(g)),o[1]-l*Math.sin(rad(g))];
// Codo o rodilla: de las dos soluciones, la que apunta hacia dir. Si no alcanza, corta en el largo real.
function ik(o,f,l1,l2,dir){
 let dx=f[0]-o[0],dy=f[1]-o[1],d=Math.hypot(dx,dy)||.01;const q=Math.min(d,l1+l2-.01);dx*=q/d;dy*=q/d;d=q;
 const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a)),m=[o[0]+dx*a/d,o[1]+dy*a/d];
 const s=[[m[0]-dy*h/d,m[1]+dx*h/d],[m[0]+dy*h/d,m[1]-dx*h/d]],v=p=>(p[0]-m[0])*dir[0]+(p[1]-m[1])*dir[1];
 return[v(s[0])>=v(s[1])?s[0]:s[1],[o[0]+dx,o[1]+dy]];
}
function pose(M,k){
 const{A,B}=M,L=LARGO,tl=M.tl||L.t;let hip,sho;
 if(M.front){hip=mz2(A.p,B.p,k);sho=[hip[0]+17,hip[1]-tl]}
 else{const t=mz(A.t,B.t,k);if(A.s){sho=mz2(A.s,B.s,k);hip=pol(sho,tl,t+180)}else{hip=mz2(A.p,B.p,k);sho=pol(hip,tl,t)}}
 const cab=M.front?[hip[0],hip[1]-tl-17]:pol(hip,tl+17,mz(A.t,B.t,k));
 let codo,mano;
 if(A.a){codo=pol(sho,L.ua,mz(A.a[0],B.a[0],k));mano=pol(codo,L.fa,mz(A.a[1],B.a[1],k))}
 else{const h=A.hs?[sho[0]+mz(A.hs[0],B.hs[0],k),sho[1]+mz(A.hs[1],B.hs[1],k)]:mz2(A.h,B.h,k);if(M.front)h[0]+=hip[0];[codo,mano]=ik(sho,h,L.ua,L.fa,M.eb||[-1,.3])}
 const cad=M.front?[hip[0]+8,hip[1]]:hip;let rod,tob;
 if(A.l){rod=pol(hip,L.th,mz(A.l[0],B.l[0],k));tob=pol(rod,L.sh,mz(A.l[1],B.l[1],k))}
 else{const f=mz2(A.f||[12,174],B.f||[12,174],k);if(M.front)f[0]+=hip[0];[rod,tob]=ik(cad,f,L.th,L.sh,M.kb||[1,-.3])}
 const at=A.f2?ik(hip,A.f2,L.th,L.sh,M.kb2):null;
 return{hip,sho,cab,codo,mano,cad,rod,tob,at};
}
const N=x=>x.toFixed(1);
function dibujo(e,k){
 const M=MOV[e.an];if(e.inv)k=1-k;const P=pose(M,k),load=e.ld??M.load;
 const li=(p,w,c='#fff')=>`<polyline points="${p.map(q=>N(q[0])+','+N(q[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const N0='#1c1416',disco=(q,r=16)=>`<circle cx="${N(q[0])}" cy="${N(q[1])}" r="${r}" fill="${N0}"/><circle cx="${N(q[0])}" cy="${N(q[1])}" r="${r-5}" fill="none" stroke="#ffffff70"/><circle cx="${N(q[0])}" cy="${N(q[1])}" r="3" fill="#fff"/>`;
 const mc=q=>`<rect x="${N(q[0]-10)}" y="${N(q[1]-5)}" width="20" height="10" rx="3" fill="${N0}"/><rect x="${N(q[0]-4)}" y="${N(q[1]-2)}" width="8" height="4" fill="#fff"/>`;
 const mir=q=>[2*P.hip[0]-q[0],q[1]];let s='<rect x="-80" y="180" width="400" height="14" fill="#0000002e"/>';
 for(const p of M.props||[])s+=li([[p[0],p[1]],[p[2],p[3]]],6,'#5f0717');
 const cb=e.cb||M.cable;
 if(load==='lat')s+=li([[120,-44],[120,P.mano[1]]],2,N0);
 if(M.front){
  if(load==='cab')s+=li([[120+cb[0],cb[1]],P.mano],2,N0)+li([[120-cb[0],cb[1]],mir(P.mano)],2,N0);
  for(const g of[q=>q,mir])s+=li([P.cad,P.rod,P.tob].map(g),11)+li([P.tob,[P.tob[0]+7,P.tob[1]+4]].map(g),7);
  const h=P.hip,sh=P.sho;s+=`<path d="M${N(h[0]-17)} ${N(sh[1])}H${N(h[0]+17)}L${N(h[0]+8)} ${N(h[1])}H${N(h[0]-8)}Z" fill="#fff" stroke="#fff" stroke-width="11" stroke-linejoin="round"/>`;
  s+=`<circle cx="${N(P.cab[0])}" cy="${N(P.cab[1])}" r="10" fill="#fff"/>`;
  if(load==='lat')s+=li([mir(P.mano),P.mano],5,N0);
  for(const g of[q=>q,mir]){s+=li([P.sho,P.codo,P.mano].map(g),11,'#c4122f')+li([P.sho,P.codo,P.mano].map(g),8);if(load==='dbs')s+=mc(g(P.mano))}
 }else{
  if(cb&&load==='cab')s+=li([cb,P.mano],2,N0)+`<circle cx="${cb[0]}" cy="${cb[1]}" r="6" fill="${N0}"/>`;
  if(P.at)s+=li([P.hip,...P.at],10,'#ffb9c2');
  const toe=M.toe||[P.tob[0]+13,P.tob[1]+4],pie=M.A.l?pol(P.tob,13,mz(M.A.l[1],M.B.l[1],k)+80):load==='platv'?pol(P.tob,13,85):load==='plat'?pol(P.tob,13,125):toe;
  s+=li([P.tob,pie],8);
  s+=li([P.hip,P.sho],18)+`<circle cx="${N(P.cab[0])}" cy="${N(P.cab[1])}" r="10" fill="#fff"/>`+li([P.hip,P.rod],13)+li([P.rod,P.tob],10);
  if(load==='plat'){const a=pol(P.tob,24,125),b=pol(P.tob,24,-55),n=pol([0,0],7,35);s+=li([[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]]],7,N0)}
  if(load==='sho')s+=disco([P.sho[0]-7,P.sho[1]+1]);if(load==='hip')s+=disco([P.hip[0]+3,P.hip[1]-14],13);
  if(load==='ankle')s+=`<circle cx="${N(P.tob[0])}" cy="${N(P.tob[1])}" r="8" fill="${N0}"/>`;
  if(load==='bar')s+=disco(P.mano);
  s+=li([P.sho,P.codo,P.mano],11,'#c4122f')+li([P.sho,P.codo,P.mano],8);
  if(load==='db'||load==='dbs')s+=e.bw&&!e.eq.length?'':mc(P.mano);
 }
 return s;
}
const FORMA=[
 ['pecho','M1 44Q10 39 18 45Q19 56 10 59Q3 59 1 56Z'],['delA','M16 39Q22 39 22 50L18 45Z'],['delL','M23 40Q30 42 29 53L24 50Z'],['biceps','M23 53Q29 55 30 71L26 74Q22 62 23 53Z'],['antebrazo','M27 76L32 73Q36 84 36 95L33 96Q28 86 27 76Z'],['abdomen','M1 62H10L9 92L1 101Z'],['cuads','M7 103Q20 96 20 118Q19 138 14 146L8 144Q5 125 7 103Z'],['aductor','M1 107L5 105L6 130Q2 119 1 107Z']];
const FORMB=[['espalda','M1 30L5 32L15 39L7 58L1 68Z'],['delP','M16 40Q28 38 28 52L20 47Z'],['dorsal','M8 58L18 50Q20 66 10 79L2 84V70Z'],['lumbar','M1 85L9 80L10 92L1 95Z'],['triceps','M23 53Q29 55 30 71L26 74Q22 62 23 53Z'],['antebrazo','M27 76L32 73Q36 84 36 95L33 96Q28 86 27 76Z'],['gluteo','M1 97Q18 92 20 108Q14 119 1 115Z'],['isquios','M4 118L19 115Q19 134 14 146L7 146Z'],['gemelo','M7 149Q18 148 17 164Q14 174 9 174Q6 162 7 149Z']];
function mapa(m={},clic=true){
 const cu='M0 26H5Q6 34 18 37Q30 38 30 51L34 73L39 98L34 102L26 78L22 60L18 80L21 98L22 120L18 147L18 166L13 191H5L6 166L4 140L0 108Z';
 const cara=(F,x)=>[1,-1].map(d=>`<g transform="translate(${x} 0) scale(${d} 1)"><path class="b" d="${cu}"/>${F.map(([k,p])=>`<path class="m ${m[k]===1?'m1':m[k]?'m5':''}" d="${p}" ${clic?`data-a="mus" data-v="${k}"`:''}><title>${MUS[k]}</title></path>`).join('')}</g>`).join('')+`<circle class="b" cx="${x}" cy="15" r="11"/>`;
 return`<svg class="map" viewBox="0 0 180 206" role="img" aria-label="Músculos: ${Object.keys(m).map(k=>MUS[k]).join(', ')||'mapa por zona'}">${cara(FORMA,45)}${cara(FORMB,135)}<text x="45" y="203">Frente</text><text x="135" y="203">Espalda</text></svg>`;
}
// Guía: fases en orden real; índice 0 excéntrica, 1 pausa estirado, 2 concéntrica, 3 pausa contraído
var F3=window.F3||{listo:false};
const G={e:null,modo:'demo',t0:0,on:false,rep:0,vel:1,obj:0,ult:'',raf:0,fin:null};
const orden=e=>e.st==='e'?[0,1,2,3]:[2,3,0,1];
function enFase(e,t){let r=t;for(const i of orden(e)){if(r<e.T[i])return[i,r,e.T[i]];r-=e.T[i]}return[orden(e)[0],0,e.T[orden(e)[0]]]}
// Punto del ciclo en ejercicios continuos. En la remadora la vuelta dura el doble que el empuje
const ciclo=(e,t)=>{if(e.an==='granjero')return t/1.15%1;if(!e.cic)return 0;const u=t%e.cic/e.cic;if(e.an==='salto'||e.an==='flexionmont')return(1-Math.cos(2*Math.PI*u))/2;return e.an!=='remoergo'&&e.an!=='skierg'?u:u<.34?suave(u/.34):1-suave((u-.34)/.66)};
const suave=x=>x<.5?2*x*x:1-2*(1-x)**2,posK=(i,r,d)=>i===0?1-suave(r/d):i===1?0:i===2?suave(r/d):1;
let audio=null,sonido=true;
function bip(f,d=.07){if(!sonido||!audio)return;try{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(.16,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch{}}
// Encuadre justo: recorre el movimiento y recorta el espacio vacío de arriba
function marco(e){const M=MOV[e.an];let y=130;for(const k of[0,.25,.5,.75,1]){const P=pose(M,k);y=Math.min(y,P.cab[1]-14,P.mano[1]-20)}const c=e.cb||M.cable;if(c&&c[1]>0)y=Math.min(y,c[1]-10);y=Math.max(-46,y);return`0 ${N(y)} 240 ${N(192-y)}`}
const ritmo=e=>e.car?`Ritmo parejo, ${e.seg[0]} a ${e.seg[1]} min`:e.seg?`Mantén ${e.seg[0]} a ${e.seg[1]} s`:orden(e).filter(i=>e.T[i]).map(i=>V[e.v][i].toLowerCase()+'\u00a0'+e.T[i]+'\u00a0s').join(', ').replace(/^./,c=>c.toUpperCase());
function escena(e,titulo){
 const u=V[e.v];
 return`${titulo===false?'':`<h2>${titulo||e.n}</h2>`}${e.noan?'':`<div class="esc3" id="e3"><svg id="fig" viewBox="${marco(e)}" role="img" aria-label="Figura que hace ${e.n}"></svg><p class="mal" id="mal" role="status"></p></div><div class="vis" role="group" aria-label="Desde dónde mirar">${[['','Mejor'],['lado','De lado'],['frente','De frente'],['atras','Atrás'],['cerca','De cerca']].map(([k,t],i)=>`<button data-a="vista" data-v="${k}" aria-pressed="${!i}">${t}</button>`).join('')}${e.seg?'':`<button data-a="lento" aria-pressed="${G.vel<1}">Lento</button>`}${Object.keys(MAL[e.id]||{}).length?'<button data-a="mal">Ver un error</button>':''}${AJU[e.id]?'<button data-a="ajuste" aria-pressed="false">Ajustar máquina</button>':''}</div>${AJU[e.id]?`<ol class="aj" id="aj" hidden>${AJU[e.id].map(x=>`<li><strong>${x[1]}.</strong> ${x[2]}</li>`).join('')}</ol>`:''}`}
 ${e.car?`<p class="cta">Entre ${e.seg[0]} y ${e.seg[1]} minutos a ritmo parejo</p>`:e.seg?`<p class="cta">Se mantiene entre ${e.seg[0]} y ${e.seg[1]} segundos</p>`:`<div class="fase">${orden(e).filter(i=>e.T[i]).map(i=>`<div data-i="${i}" style="--t:${e.T[i]}"><i></i><b>${e.T[i]} s</b>${u[i]}</div>`).join('')}</div>`}
 <div class="big cta" id="cta" aria-live="off"></div>`;
}
function iniciar(e,modo,obj,fin){cancelAnimationFrame(G.raf);Object.assign(G,{e,modo,obj,fin,rep:0,ult:'',on:true,t0:performance.now()+(modo==='guia'?3000:0)});cuadro(performance.now())}
function parar(){cancelAnimationFrame(G.raf);G.on=false}
function poner(k){const h=document.getElementById('e3');if(!h||!G.e||G.e.noan)return;if(F3.listo){F3.montar(h);F3.poner(G.e,k)}else document.getElementById('fig').innerHTML=dibujo(G.e,k)}
function reposo(e){G.e=e;G.on=false;poner(e.st==='e'?1:0)}
function cuadro(now){
 const cta=document.getElementById('cta');if(!cta||!G.on)return;const e=G.e,guia=G.modo==='guia',t=(now-G.t0)/1000*(guia?1:G.vel);
 if(t<0){const n=Math.ceil(-t);cta.textContent=`Prepárate: ${n}`;if(G.ult!=='p'+n){G.ult='p'+n;bip(500)}poner(e.st==='e'?1:0)}
 else if(e.seg){poner(ciclo(e,t));if(!guia)cta.textContent='';if(guia){const s=Math.floor(t/(e.car?60:1));G.rep=s;cta.textContent=e.car?`${s}:${String(Math.floor(t%60)).padStart(2,'0')} de ${G.obj} min`:`${s} s de ${G.obj}`;if(s>=G.obj){bip(1000,.4);const f=G.fin;parar();f&&f(G.obj);return}}}
 else{
  const dur=segRep(e),rep=Math.floor(t/dur),[i,r,d]=enFase(e,t%dur);
  if(guia&&rep>=G.obj){bip(1000,.4);G.rep=G.obj;const f=G.fin;parar();cta.textContent=`Listo: ${G.obj} repeticiones`;f&&f(G.obj);return}
  poner(posK(i,r,d));const seg=Math.min(d,Math.floor(r)+1),c=rep+'|'+i+'|'+seg;
  if(c!==G.ult){const nf=G.ult.split('|').slice(0,2).join()!==[rep,i].join();G.ult=c;G.rep=rep;
   if(guia)bip(nf?(i===2?900:i===0?600:750):380,nf?.12:.04);
   cta.textContent=(guia?`Repetición ${rep+1} de ${G.obj}. `:'')+`${V[e.v][i]} ${seg}`;
   }
  const oi=orden(e).indexOf(i);document.querySelectorAll('.fase div').forEach(x=>{const q=orden(e).indexOf(+x.dataset.i);x.style.setProperty('--p',q<oi?1:q>oi?0:(r/d).toFixed(3))});
 }
 G.raf=requestAnimationFrame(cuadro);
}
