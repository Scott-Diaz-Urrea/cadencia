// Reglas puras: rutina, progresión, nutrición y recuperación. Sin pantalla, para poder probarlas (pruebas.js).
const porId=Object.fromEntries(EJ.map(e=>[e.id,e]));
const hoyISO=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const aFecha=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const diasEntre=(a,b)=>Math.round((aFecha(b)-aFecha(a))/864e5);
const masDias=(s,n)=>{const d=aFecha(s);d.setDate(d.getDate()+n);return hoyISO(d)};
const OBJ={hipertrofia:'Ganar músculo',fuerza:'Ganar fuerza',grasa:'Perder grasa',resistencia:'Resistencia muscular'};
const NIV=['Principiante (menos de 6 meses seguidos)','Intermedio (6 meses a 2 años)','Avanzado (más de 2 años)'];

const DIA={
 cuerpoA:['Cuerpo completo A','rodilla empH traH femoral lat triceps core'],
 cuerpoB:['Cuerpo completo B','bisagra empV traV uni pechoiso biceps gemelo'],
 cuerpoC:['Cuerpo completo C','rodilla empH traV gluteo post biceps triceps'],
 supA:['Torso A','empH traH traV empV lat biceps triceps'],
 supB:['Torso B','traV empH traH pechoiso post triceps biceps'],
 infA:['Pierna A','rodilla bisagra femoral cuad gemelo core'],
 infB:['Pierna B','bisagra uni femoral rodilla gemelo cadera'],
 empuje:['Empuje','empH empV pechoiso lat triceps triceps'],
 tiron:['Tirón','traV traH traH post biceps biceps'],
};
const PARTE={2:['cuerpoA','cuerpoB'],3:['cuerpoA','cuerpoB','cuerpoC'],4:['supA','infA','supB','infB'],5:['supA','infA','empuje','tiron','infB'],6:['empuje','tiron','infA','empuje','tiron','infB']};

// Solo lo marcado: un ejercicio sin equipo exige haber elegido «Peso corporal»
const conEquipo=(e,p)=>e.eq.length?e.eq.every(k=>p.equipo.includes(k)):!p.equipo.length||p.equipo.includes('cuerpo');
function posible(e,p){return conEquipo(e,p)&&!e.j.some(k=>(p.molestias||[]).includes(k))&&e.lv<=p.nivel}

// Repeticiones, reserva (RIR) y descanso según objetivo y tipo de ejercicio
function receta(e,p,principal){
 const o=p.objetivo;let r,rir,des;
 if(e.seg){r=e.seg;rir=e.car?4:2;des=60}
 else if(o==='fuerza'&&principal&&e.k==='c'&&!e.bw){r=p.nivel?[3,5]:[5,6];rir=2;des=180}
 else if(o==='resistencia'){r=[15,25];rir=2;des=60}
 else if(e.k==='c'){r=e.bw?[6,15]:[6,10];rir=2;des=120}
 else{r=[10,15];rir=1;des=90}
 if(p.nivel===0&&!e.seg)rir=Math.max(rir,2);
 if(e.rg)r=e.rg;
 return{lo:r[0],hi:r[1],rir,des};
}
const segRep=e=>e.T.reduce((a,b)=>a+b,0);
const unil=e=>['bulgara','zancada','puente','gemelo','gemelolibre','remomanc','remomochila','lateralpolea','prensauna','patada','subida','birddog','planchalateral','remouna','gluteomaq','femuna','zancadasmith','torso','bulgarasmith','abducpolea','pallof','lenador','deadbug','patadatri','zancadamanc','subidamanc','extuna','multicadera'].includes(e.id);
function minEj(it){const e=porId[it.id],tr=(e.seg?(it.lo+it.hi)/2*(e.car?60:1):(it.lo+it.hi)/2*segRep(e))*(unil(e)?2:1);return it.s*(tr+it.des+10)/60+1}
const minDia=d=>Math.round(6+d.ej.reduce((a,x)=>a+minEj(x),0));

function volumen(dias){const v={};for(const k in MUS)v[k]=0;for(const d of dias)for(const it of d.ej){const e=porId[it.id];if(e&&!e.car)for(const k in e.m)v[k]+=e.m[k]*it.s}return v}

function crearRutina(p){
 const usados={},faltan=new Set,nombres={};
 const base=p.nivel===0?2:3;
 const dias=PARTE[p.dias].map(c=>{
  const[n,sl]=DIA[c];const ej=[];
  sl.split(' ').forEach((pt,i)=>{
   const c2=EJ.filter(e=>e.pt===pt&&posible(e,p)&&!ej.some(x=>x.id===e.id));
   if(!c2.length){if(!EJ.some(e=>e.pt===pt&&posible(e,p)))faltan.add(pt);return}
   const nota=e=>EJ.indexOf(e)*.05+(usados[e.id]||0)*(p.objetivo==='fuerza'&&e.k==='c'?1.5:3)+(!e.eq.length&&p.equipo.some(k=>k!=='cuerpo')&&e.pt!=='core'?4:0)+({brazorecto:2,lumbarmaq:5,encogimiento:5,frontal:5,birddog:2,planchalateral:0,bancasmith:0,goblet:p.nivel?.3:0}[e.id]||0)
     +(p.objetivo==='fuerza'?(e.eq.includes('barra')?-1:0):(e.fz?1.5:0))+(p.nivel===0&&e.eq.includes('barra')&&e.k==='c'?.6:0);
   const e=c2.sort((a,b)=>nota(a)-nota(b))[0];
   usados[e.id]=(usados[e.id]||0)+1;
   ej.push({id:e.id,s:i<3&&p.nivel?3:base,...receta(e,p,i<2)});
  });
  nombres[n]=(nombres[n]||0)+1;
  return{n:nombres[n]>1?`${n} ${nombres[n]}`:n,ej};
 });
 // Ajuste al tiempo disponible: primero quita accesorios del final
 let recorte=0;
 for(const d of dias)while(minDia(d)>p.minutos&&d.ej.length>3){d.ej.pop();recorte++}
 for(const d of dias)while(minDia(d)>p.minutos&&d.ej.some(x=>x.s>2)){const x=d.ej.filter(x=>x.s>2).pop();x.s--;recorte++}
 // Con tiempo de sobra, acerca cada músculo grande a su meta semanal
 const meta=metaSeries(p),tope=p.nivel===0?3:p.nivel===1?4:5;
 for(let n=0;n<80;n++){
  const v=volumen(dias);
  const op=[];
  for(const d of dias)for(const it of d.ej){if(it.s>=tope)continue;const e=porId[it.id];
   const g=Object.keys(e.m).reduce((a,k)=>a+(PRIN.includes(k)?Math.max(0,meta-v[k])*e.m[k]:0),0);
   if(g>0&&minDia({ej:d.ej.map(x=>x===it?{...x,s:x.s+1}:x)})<=p.minutos)op.push([g,it])}
  if(!op.length)break;op.sort((a,b)=>b[0]-a[0]);op[0][1].s++;
 }
 const utiles=dias.filter(d=>d.ej.length);
 return{dias:utiles,vacios:dias.length-utiles.length,recorte,faltan:[...faltan],creado:hoyISO()};
}
const PRIN=['pecho','dorsal','espalda','delA','delL','delP','biceps','triceps','cuads','isquios','gluteo','gemelo'];
const metaSeries=p=>p.nivel===0?6:10;

function alternativas(id,p,filtro=true){
 const e=porId[id];const pri=Object.keys(e.m).filter(k=>e.m[k]===1);
 return EJ.filter(x=>x.id!==id&&!x.car===!e.car&&(!filtro||posible(x,p))).map(x=>{const com=pri.filter(k=>x.m[k]===1).length;return[x,(x.pt===e.pt?3:0)+com*2/pri.length]}).filter(x=>x[1]>=2).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
}

// Epley: solo es razonable con series de hasta unas 12 repeticiones
const rm1=(kg,r)=>r<=1?kg:kg*(1+r/30);
const hechas=(ses,id)=>ses.filter(s=>s.ej.some(x=>x.id===id&&x.sets.length)).sort((a,b)=>a.f<b.f?-1:a.f>b.f?1:a.t-b.t).map(s=>({f:s.f,des:s.des,sets:s.ej.find(x=>x.id===id).sets,lo:s.ej.find(x=>x.id===id).lo,hi:s.ej.find(x=>x.id===id).hi}));
function mejor(sets){return Math.max(...sets.map(x=>x.kg>0?rm1(x.kg,Math.min(x.r,12)):x.r))}
const cm=x=>String(x).replace('.',',');
const red=(x,s)=>Math.round(x/s)*s;

// Doble progresión: primero repeticiones, después carga
function sugerir(it,ses,paso=2.5){
 const e=porId[it.id],h=hechas(ses,it.id).filter(x=>!x.des);
 if(e.car)return{kg:h.length?Math.max(...h[h.length-1].sets.map(x=>x.kg||0))||null:null,txt:h.length?`La última vez hiciste ${h[h.length-1].sets.map(x=>x.r).join(', ')} min. Suma un par de minutos antes de subir el nivel.`:`Haz entre ${it.lo} y ${it.hi} min a un ritmo en que puedas hablar.`};
 if(!h.length&&e.asis)return{kg:null,txt:`Aquí las placas te ayudan. Prueba con cerca de la mitad de tu peso y ajusta hasta llegar a ${it.lo} o más con ${it.rir} en reserva.`};
 if(!h.length)return{kg:null,txt:e.seg?`Aguanta entre ${it.lo} y ${it.hi} s sin perder la postura.`:e.bw?`Busca ${it.lo} a ${it.hi} repeticiones y deja ${it.rir} en reserva.`:`Primera vez: prueba un peso con el que llegues a ${it.lo} o más y te queden ${it.rir} en reserva. Sube de a poco en las series de aproximación.`};
 const u=h[h.length-1],kg=Math.max(...u.sets.map(x=>x.kg||0)),top=u.sets.filter(x=>(x.kg||0)===kg);
 const todas=u.sets.length>=Math.min(it.s,2)&&u.sets.every(x=>x.r>=it.hi&&(x.kg||0)===kg),bajo=u.sets.filter(x=>x.r<it.lo).length>=2;
 if(e.asis){const q=Math.min(...u.sets.map(x=>x.kg||0)),r=u.sets.map(x=>x.r).join(', '),igual=u.sets.every(x=>(x.kg||0)===q);
  if(u.sets.length>=Math.min(it.s,2)&&igual&&u.sets.every(x=>x.r>=it.hi)){const n=Math.max(0,q-paso);return q?{kg:n,sube:1,txt:`Todas en ${it.hi} o más: baja la ayuda a ${cm(n)} kg.`}:{kg:0,sube:1,txt:'Ya no necesitas ayuda: pasa a la versión sin máquina.'}}
  if(bajo)return{kg:q+paso,txt:`Dos o más series quedaron bajo ${it.lo}. Sube la ayuda a ${cm(q+paso)} kg.`};
  return{kg:q,txt:`Última vez con ${cm(q)} kg de ayuda: ${r} repeticiones. Mantén la ayuda y suma una repetición en alguna serie.`}}
 const ult=top.map(x=>x.r).join(', ');
 if(todas){
  if(!kg)return{kg:0,sube:1,txt:`Hiciste todas en ${it.hi} o más. Agrega peso, o pasa a una variante más difícil.`};
  if(paso/kg>.1&&u.sets.some(x=>x.r<it.hi+3))return{kg,txt:`Subir ${cm(paso)} kg sería más de 10%. Antes llega a ${it.hi+3} repeticiones en todas con ${cm(kg)} kg.`};
  const n=Math.max(kg+paso,red(kg*1.025,paso));
  return{kg:n,sube:1,txt:`Todas en ${it.hi} o más con ${cm(kg)} kg: sube a ${cm(n)} kg y vuelve a ${it.lo} repeticiones.`};
 }
 if(bajo&&kg){const n=Math.max(0,Math.min(kg-paso,red(kg*.95,paso)));return{kg:n,txt:`Dos o más series quedaron bajo ${it.lo}. Baja a ${cm(n)} kg.`}}
 return{kg,txt:`Última vez${kg?` con ${cm(kg)} kg`:''}: ${ult} ${e.seg?'s':'repeticiones'}. Mantén ${kg?'el peso ':''}y suma ${e.seg?'unos segundos':'una repetición'} en alguna serie.`};
}
function estancado(id,ses){
 const h=hechas(ses,id).filter(x=>!x.des);if(h.length<4||porId[id]?.asis)return false;
 const m=h.map(x=>mejor(x.sets)),antes=Math.max(...m.slice(0,-3));
 return Math.max(...m.slice(-3))<=antes*1.001;
}

const ACT=[['1.2','Sedentario: trabajo sentado, casi sin caminar'],['1.375','Algo activo: caminas o te mueves parte del día'],['1.55','Activo: de pie buena parte del día y entrenas'],['1.725','Muy activo: trabajo físico y entrenas']];
const FASE={mantener:'Mantener',definicion:'Definición (perder grasa)',volumen:'Volumen (ganar músculo)'};
function nutricion(p,pesoHoy){
 const kg=pesoHoy||p.peso,imc=kg/(p.estatura/100)**2;
 if(p.edad<18||p.cuidado)return{alto:p.edad<18?'Eres menor de 18 años: la app no calcula calorías ni déficit. En crecimiento, eso se ve con nutricionista o pediatra. Entrenar con buena técnica sí es recomendable.':'Marcaste una condición de salud. Para calorías y suplementos, define tus metas con tu médico o nutricionista. El resto de la app sigue disponible.',imc};
 const tmb=10*kg+6.25*p.estatura-5*p.edad+(p.sexo==='h'?5:-161);
 const gasto=tmb*(+p.actividad)+(p.ajuste||0);
 let fase=p.fase,av=[],kcal=gasto,ritmo=0;
 if(fase==='definicion'&&imc<18.5){fase='mantener';av.push('Tu peso está bajo para tu estatura: no corresponde un déficit. Se muestran calorías de mantención.')}
 if(fase==='definicion'){
  const def=Math.min(kg*.0065*7700/7,gasto*.25);kcal=gasto-def;
  if(kcal<tmb){kcal=tmb;av.push('El déficit se limitó para no bajar de tu gasto en reposo.')}
  ritmo=-(gasto-kcal)*7/7700;
 }else if(fase==='volumen'){const s=p.nivel===2?.05:.1;kcal=gasto*(1+s);ritmo=kg*(p.nivel===2?.0025:.00375)}
 // Con IMC de 30 o más, los gramos por kilo se calculan sobre un peso de referencia (IMC 25)
 const ref=imc>=30?25*(p.estatura/100)**2:kg;
 if(imc>=30)av.push(`Proteína y grasa se calculan sobre ${Math.round(ref)} kg de referencia, porque por kilo de peso total quedarían exageradas.`);
 let pr,prr,base;
 if(fase==='definicion'&&p.grasa){const mm=kg*(1-p.grasa/100);prr=[2.3*mm,3.1*mm];pr=2.5*mm;base='por kilo de masa magra'}
 else{prr=[1.6*ref,2.2*ref];pr=(fase==='definicion'?2.2:1.8)*ref;base='por kilo'}
 let gr=Math.max(.8*ref,kcal*.2/9),ch=(kcal-pr*4-gr*9)/4;
 if(ch<0){ch=0;gr=Math.max(.5*ref,(kcal-pr*4)/9)}
 return{imc,tmb,gasto,kcal,ritmo,fase,pr,prr,base,gr,ch,av,kg,ref};
}
// Ajuste con tu peso real: pendiente por mínimos cuadrados
function tendencia(regs,desde){
 const x=regs.filter(r=>r.peso&&(!desde||r.f>=desde)).sort((a,b)=>a.f<b.f?-1:1);if(!x.length)return null;
 const fin=x[x.length-1].f,y=x.filter(r=>diasEntre(r.f,fin)<=28),lapso=diasEntre(y[0].f,fin);
 if(y.length<6||lapso<14)return{n:y.length,lapso,falta:1};
 const d=y.map(r=>diasEntre(y[0].f,r.f)),w=y.map(r=>r.peso),md=d.reduce((a,b)=>a+b)/d.length,mw=w.reduce((a,b)=>a+b)/w.length;
 return{n:y.length,lapso,sem:7*d.reduce((a,v,i)=>a+(v-md)*(w[i]-mw),0)/d.reduce((a,v)=>a+(v-md)**2,0)};
}
function ajusteKcal(t,n){if(!t||t.falta||n.alto)return 0;const d=(n.ritmo-t.sem)*7700/7;return Math.abs(d)<100?0:Math.max(-250,Math.min(250,Math.round(d/10)*10))}

function recuperacion(regs,ses,p,rut,hoy=hoyISO()){
 const sem=regs.filter(r=>{const d=diasEntre(r.f,hoy);return d>=0&&d<7}),su=sem.filter(r=>r.sueno),h=su.length?su.reduce((a,r)=>a+r.sueno,0)/su.length:null;
 const r=regs.find(x=>x.f===hoy),mal=r?[r.sueno&&r.sueno<6,r.energia&&r.energia<=2,r.molestia&&r.molestia>=4].filter(Boolean).length:null;
 const ids=[...new Set((rut?.dias||[]).flatMap(d=>d.ej.map(x=>x.id)))],est=ids.filter(id=>estancado(id,ses));
 const ini=p.bloque||rut?.creado||hoy,semanas=Math.floor(diasEntre(ini,hoy)/7);
 const activa=!!(p.descarga&&diasEntre(p.descarga,hoy)>=0&&diasEntre(p.descarga,hoy)<7);
 const conv=!activa&&((est.length>=2&&semanas>=3)||(semanas>=5&&ses.length>=8));
 return{h,r,mal,est,semanas,activa,conv,n:su.length};
}
// Durante la descarga: mitad de series, 10% menos de carga y 2 repeticiones más en reserva
const enDescarga=it=>({...it,s:Math.max(1,Math.ceil(it.s/2)),rir:it.rir+2});

if(typeof module!=='undefined')module.exports={crearRutina,volumen,minDia,sugerir,estancado,nutricion,tendencia,ajusteKcal,recuperacion,alternativas,posible,masDias,diasEntre,PARTE,rm1};
