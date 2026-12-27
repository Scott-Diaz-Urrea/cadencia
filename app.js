{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],v=$('#v');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=(x,d=0)=>Number(x).toLocaleString('es-CL',{maximumFractionDigits:d,minimumFractionDigits:0});
const leeNum=s=>{const t=String(s??'').trim().replace(',','.');return t===''||isNaN(t)?null:+t};
const fecha=s=>aFecha(s).toLocaleDateString('es-CL',{weekday:'short',day:'numeric',month:'short'});

// ---- Guardado: cada documento lleva hora (u); gana el más nuevo. Copia local + base privada del artifact.
const K='tempo1';let D={},col=null,nube='';
try{D=JSON.parse(localStorage.getItem(K))||{}}catch{}
const local=()=>{try{localStorage.setItem(K,JSON.stringify(D));return true}catch{return false}};
const cola={};
function subir(k){if(!col)return;cola[k]=(cola[k]||Promise.resolve()).then(()=>col.doc(k).set(JSON.parse(JSON.stringify(D[k])))).then(()=>estado('Guardado en tu cuenta'),()=>estado('Guardado solo en este equipo'))}
function guardar(k,o){D[k]={...o,u:Date.now()};const ok=local();if(!ok&&!col)aviso('Este navegador no permite guardar. Copia tus datos desde Progreso.');subir(k)}
const borrar=k=>guardar(k,{del:true});
const doc=k=>D[k]&&!D[k].del?D[k]:null;
const lista=p=>Object.keys(D).filter(k=>k.startsWith(p)&&!D[k].del).map(k=>({...D[k],k}));
const actividades=()=>lista('a-'),propias=()=>lista('m-').filter(x=>!x.oculta);
// Las máquinas propias se suman al catálogo para que rutina y sesiones las encuentren
function registrar(){for(const k in D)if(k.startsWith('m-')&&D[k].ej){const e=armaEj(k,D[k].ej);if(e)porId[k]=e}
 for(const x of[doc('rutina')?.dias.map(d=>d.ej),[doc('curso')?.ej],sesiones().map(q=>q.ej)].flat())if(x)for(let i=x.length;i--;)if(!porId[x[i].id])x.splice(i,1)}
const perfil=()=>doc('perfil'),rutina=()=>doc('rutina'),sesiones=()=>lista('s-'),regs=()=>lista('d-').sort((a,b)=>a.f<b.f?-1:1),curso=()=>doc('curso');
function estado(t){nube=t;$('#sinc').textContent=t}
async function conectar(){
 estado('');if(!window.claude?.use)return estado('Guardado en este equipo');
 try{
  const[db,us]=await Promise.all([claude.use('db'),claude.use('user')]);const id=await us?.id();
  if(!db||!id)return estado('Guardado en este equipo');
  const c=db.collection('data/users/'+id);
  c.onSnapshot(s=>{
   if(s.metadata?.fromCache)return;
   const pri=!col;col=c;let cambio=false;const visto={};
   s.docs.forEach(d=>{const x=d.data();visto[d.id]=x.u||0;if(!D[d.id]||(x.u||0)>(D[d.id].u||0)){D[d.id]=JSON.parse(JSON.stringify(x));cambio=true}});
   if(pri)for(const k in D)if(!(k in visto)||D[k].u>visto[k])subir(k);
   estado('Guardado en tu cuenta');
   if(cambio){local();registrar();const a=document.activeElement;if(!G.on&&!(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)))pintar()}
  },()=>estado('Guardado en este equipo'));
 }catch{estado('Guardado en este equipo')}
}

let tMsg;function aviso(t,deshacer){const m=$('#msg');m.textContent='';const s=document.createElement('span');s.textContent=t;m.append(s);if(deshacer){const b=document.createElement('button');b.textContent='Deshacer';b.onclick=()=>{deshacer();m.hidden=true};m.append(b)}m.hidden=false;clearTimeout(tMsg);tMsg=setTimeout(()=>m.hidden=true,deshacer?9000:5000)}

// ---- Vistas
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
// Fuera de claude.ai no hay reconocimiento ni guardado en la cuenta; a cambio sí hay Bluetooth
const enClaude=!!window.claude?.use;
const IC={entrenar:ic('<path d="M7 7v10M17 7v10M4 9.500v5M20 9.500v5M7 12h10"/>'),ejercicios:ic('<path d="M4 8V5.500A1.500 1.500 0 0 1 5.500 4H8M16 4h2.500A1.500 1.500 0 0 1 20 5.500V8M20 16v2.500a1.500 1.500 0 0 1-1.500 1.500H16M8 20H5.500A1.500 1.500 0 0 1 4 18.500V16"/><circle cx="12" cy="12" r="3.500"/>'),energia:ic('<path d="M12 3c1 4 5.500 6 5.500 11a5.500 5.500 0 0 1-11 0c0-2 1-3.500 2-4.500.3 1.500 1 2.300 2 2.500C10 9 10.500 6 12 3z"/>'),nutricion:ic('<path d="M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 12.500V21M17 21v-7M17 14c-2 0-2.500-2-2.500-5S15.500 3 17 3z"/>'),progreso:ic('<path d="M4 20h16M6 16l4-5 3 3 5-8"/>'),foto:ic('<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>')};
const TAB=[['entrenar','Entrenar'],['ejercicios','Máquinas'],['energia','Energía'],['nutricion','Comida'],['progreso','Progreso']];
const hero=(t,a,b='',c='')=>`<div class="hero"><div class="w ${b?'hg '+c:'uno'}"><div>${t?`<h1>${t}</h1>`:''}${a}</div>${b?`<div>${b}</div>`:''}</div></div>`;
// Miniaturas ya dibujadas en minis.webp, en este orden (9 por fila); lo que no está se dibuja al momento
const HOJA="sentadilla goblet prensa sentadillalibre bulgara zancada muerto rumano rumanomanc hiper thrust puente femsentado femtumbado nordico extcuad gemelo gemelolibre banca bancamanc inclinado pressmaq flexion fondos militar presshombro pica cruce aperturas dominada jalon brazorecto remobarra remosentado remomanc remoinv remomochila lateral lateralpolea facepull pajaro curl curlincl curlbarra curlpolea triceps tricepsalto cerrada plancha crunch piernas granjero abduc aduc hack prensauna thrustmaq gemelomaq hombromaq jalonmaq remomaq pecdeck pecdeckinv latmaq curlmaq tricmaq crunchmaq prensahor lumbarmaq smith dominadaasis fondosasis tricpress patada martillo encogimiento frontal frances birddog subida bancasmith crunchpolea planchalateral gemeloprensa jalonneutro triccuerda tricpoleaalto curlcuerda cruceb inclsmith rumanosmith".split(' ');
const mini=e=>{const i=HOJA.indexOf(e.id);return i<0?`<span class="mini" data-m="${e.id}" aria-hidden="true"></span>`:`<span class="mini" aria-hidden="true"><i style="background-position:${i%9*12.5}% ${Math.floor(i/9)*100/(Math.ceil(HOJA.length/9)-1)}%"></i></span>`};
const veces=(it,e)=>`${it.s} × ${it.lo} a ${it.hi}${e.seg?' s':''}${unil(e)?' por lado':''}`;
// Con embarazo, enfermedades declaradas o menos de 18 años no se muestran calorías
const sinKcal=p=>!p||p.edad<18||p.cuidado;
const pesoHoy=()=>regs().filter(r=>r.peso).at(-1)?.peso||perfil()?.peso;
let ui={vista:'entrenar',ia:null,imp:null,act:null,dia7:null,suma:false,ej:null,mus:'',q:'',eq:'',dia:null,edita:false,cambia:null,graf:null};
const fuentes=(...f)=>`<p class="src">Fuentes: ${f.map(k=>`<a href="${FU[k][1]}">${FU[k][0]}</a>`).join('; ')}.</p>`;
const sel=(id,l,ops,val,nota='')=>`<label for="${id}">${l}${nota?`<small>${nota}</small>`:''}<select id="${id}" name="${id}" required><option value="">Elige</option>${ops.map(([a,b])=>`<option value="${a}" ${String(val??'')===String(a)?'selected':''}>${b}</option>`).join('')}</select></label>`;
const inp=(id,l,val,min,max,o={})=>`<label for="${id}">${l}${o.nota?`<small>${o.nota}</small>`:''}<input id="${id}" name="${id}" inputmode="decimal" value="${esc(val??'')}" data-min="${min}" data-max="${max}" ${o.op?'':'required'} autocomplete="off"></label>`;
const checks=(n,o,val=[])=>`<div class="ch">${Object.entries(o).map(([k,t])=>`<label><input type="checkbox" id="${n}-${k}" name="${n}" value="${k}" ${val.includes(k)?'checked':''}>${t}</label>`).join('')}</div>`;

function formPerfil(p={}){return`<form id="fp" class="f" novalidate>
 ${sel('objetivo','Objetivo',Object.entries(OBJ),p.objetivo)}${sel('nivel','Experiencia',NIV.map((x,i)=>[i,x]),p.nivel)}
 ${sel('dias','Días por semana',[2,3,4,5,6].map(x=>[x,x]),p.dias)}${sel('minutos','Tiempo por sesión',[30,45,60,75,90].map(x=>[x,x+' minutos']),p.minutos)}
 <fieldset class="todo"><legend>Equipo que tienes</legend><p class="sub">La rutina usa solo lo que marques. Si quieres únicamente máquinas, marca solo Máquinas.</p>${checks('equipo',EQ,p.equipo)}<button type="button" data-a="marcasf" style="margin-top:10px">Entreno en Smart Fit</button></fieldset>
 <fieldset class="todo"><legend>Zonas que te molestan</legend><p class="sub">La rutina evita los ejercicios que más las exigen. No reemplaza una evaluación si hay dolor.</p>${checks('molestias',ART,p.molestias)}</fieldset>
 ${sel('sexo','Sexo (para la fórmula de gasto)',[['h','Hombre'],['m','Mujer']],p.sexo)}${inp('edad','Edad',p.edad,14,95)}${inp('peso','Peso (kg)',p.peso,30,300)}${inp('estatura','Estatura (cm)',p.estatura,120,230)}
 ${sel('actividad','Actividad diaria',ACT,p.actividad)}${inp('grasa','Grasa corporal (%)',p.grasa||'',3,65,{op:1,nota:'Opcional, solo si te la midieron'})}
 <label class="todo row" style="flex-wrap:nowrap"><input type="checkbox" id="cuidado" name="cuidado" ${p.cuidado?'checked':''}><span>Tengo embarazo, enfermedad renal, cardíaca, diabetes o antecedente de trastorno alimentario<small>Se usa para no darte calorías ni déficits que debe definir un profesional.</small></span></label>
 <p id="fe" class="todo" role="alert" hidden></p><div class="todo row"><button class="p">${p.objetivo?'Guardar perfil':'Crear mi rutina'}</button>${p.objetivo?'<span class="sub">Si cambias objetivo, días, tiempo, equipo o molestias, se arma una rutina nueva.</span>':''}</div></form>`}

const PRES={
perfil(){v.innerHTML=`${hero('Tu perfil','<p class="sub" style="margin:12px 0 0">Con estos datos se calculan la rutina, las cargas, el gasto y la comida.</p>')}<div class="w"><section>${formPerfil(perfil()||{})}</section></div>`},
entrenar(){
 const p=perfil(),r=rutina();
 if(!p||!r){const e=porId.goblet;v.innerHTML=`${hero('Entrena con la velocidad exacta','<p class="sub" style="margin:16px 0 24px">Mira cada ejercicio en 3D con sus segundos de bajada, pausa y subida. Al entrenar, un sonido te lleva el ritmo.</p><div class="row"><a class="btn p" href="#crear" data-a="crear">Armar mi rutina</a><button data-a="ir" data-v="ejercicios">'+(enClaude?IC.foto+'Reconocer una máquina':'Ver los ejercicios')+'</button>'+(enClaude?'':'<button data-a="traer">Traer mis datos</button>')+'</div>',escena(e,false),'inv')}<div class="w"><section id="crear"><h2>Arma tu rutina</h2><p class="sub">Se ajusta a tu objetivo, tu tiempo y tu equipo.</p>${formPerfil(p||{})}</section></div>`;return demo(e)}
 if(curso())return PRES.sesion();
 if(!r.dias.length){v.innerHTML=hero('Sin ejercicios posibles','<p style="margin:14px 0 20px">Con el equipo que marcaste y tus molestias no queda ningún ejercicio. Marca más equipo o Peso corporal.</p><button class="p" data-a="ir" data-v="perfil">Cambiar mi equipo</button>');return}
 const ses=sesiones(),rec=recuperacion(regs(),ses,p,r),ult=ses.sort((a,b)=>a.t-b.t).at(-1);
 let sig=ult?(ult.d+1)%r.dias.length:0;const i=Math.min(ui.dia??sig,r.dias.length-1),d=r.dias[i];
 const V0=volumen(r.dias),meta=metaSeries(p),dd=rec.activa?{ej:d.ej.map(enDescarga)}:d,min=minDia(dd),e0=d.ej.length?porId[d.ej[0].id]:null;
 v.innerHTML=`${hero(esc(d.n),`<p class="sub" style="margin:10px 0 0">${i===sig?'Es la sesión que te toca.':'Otra sesión de tu rutina.'}</p><div class="chips" role="group" aria-label="Sesión">${r.dias.map((x,j)=>`<button data-a="dia" data-v="${j}" aria-pressed="${j===i}">${esc(x.n)}</button>`).join('')}</div>
 <div class="dat"><div><b>${min}</b><span>minutos</span></div><div><b>${d.ej.length}</b><span>ejercicios</span></div><div><b>${dd.ej.reduce((a,x)=>a+x.s,0)}</b><span>series</span></div>${sinKcal(p)?'':`<div><b>${num(netoMET(metSesion(dd.ej),pesoHoy(),min))}</b><span>kcal aprox.</span></div>`}</div>
 <div class="row"><button class="p" data-a="empezar" data-v="${i}">Empezar sesión</button><button data-a="editar" aria-pressed="${ui.edita}">${ui.edita?'Terminar edición':'Editar rutina'}</button></div>`,e0?`${escena(e0,false)}<p class="sub" style="text-align:center;margin:0">${e0.n}</p>`:'','inv')}<div class="w"><section>
 ${rec.activa?`<div class="av"><p><strong>Semana de descarga.</strong> Mitad de series, 10% menos de peso y 2 repeticiones más en reserva.</p></div>`:''}
 ${rec.mal>=2?`<div class="av"><p><strong>Hoy vienes cansado según tu registro.</strong> Haz una serie menos por ejercicio y no llegues cerca del fallo.</p></div>`:''}
 ${rec.conv?`<div class="av"><p><strong>Conviene una descarga.</strong> Revisa el motivo en <a href="#descanso">Descanso</a>.</p></div>`:''}
 ${r.dias.some(x=>x.ej.some(y=>!conEquipo(porId[y.id],p)))?`<div class="av"><p><strong>Esta rutina mezcla ejercicios fuera de tu equipo marcado.</strong></p><button class="p" data-a="recrear">Rehacer solo con mi selección</button></div>`:''}
 <h2>Tu sesión</h2><ul class="gr">${d.ej.map((it0,j)=>{const it=rec.activa?enDescarga(it0):it0,e=porId[it.id],s=sugerir(it0,ses,p.paso||2.5);
  return`<li><button class="ej" data-a="ver" data-v="${e.id}">${mini(e)}<span><strong>${e.n}</strong><em>${veces(it,e)}${s.kg?`, ${cm(s.kg)} kg`:''}</em><small>${ritmo(e)}</small><small>${it.rir} en reserva, descansa ${it.des} s</small></span></button>
  ${s.sube?`<p class="sub" style="margin:8px 6px 0"><strong>Toca subir.</strong> ${esc(s.txt)}</p>`:''}
  ${ui.edita?`<div class="row ed"><button data-a="menos" data-v="${j}" aria-label="Quitar una serie">−</button><button data-a="mas" data-v="${j}" aria-label="Agregar una serie">+</button><button data-a="sube" data-v="${j}" ${j?'':'disabled'}>Subir</button><button data-a="cambiar" data-v="${j}">Cambiar</button><button class="x" data-a="quitar" data-v="${j}">Quitar</button></div>`:''}
  ${ui.edita&&ui.cambia===j?`<div class="av" style="margin-top:10px"><p>Trabajan lo mismo y calzan con tu equipo:</p><div class="row">${alternativas(e.id,p).filter(x=>!d.ej.some(y=>y.id===x.id)).slice(0,8).map(x=>`<button class="p" data-a="pon" data-j="${j}" data-v="${x.id}">${x.n}</button>`).join('')||'No hay otra opción con tu equipo y tus molestias.'}</div></div>`:''}</li>`}).join('')}</ul>
 ${ui.edita?`<div class="row" style="margin-top:18px;align-items:end"><label for="nuevo" style="flex:1 1 240px">Agregar ejercicio<select id="nuevo"><option value="">Elige</option>${[...EJ,...propias().map(x=>porId[x.k]).filter(Boolean)].filter(e=>posible(e,p)&&!d.ej.some(x=>x.id===e.id)).map(e=>`<option value="${e.id}">${e.n}</option>`).join('')}</select></label><button data-a="recrear">Crear otra rutina</button></div>`:''}</section>
 <section class="duo"><div><h2>Series por músculo a la semana</h2>${barras(V0,meta)}</div><div><p>La línea marca ${meta} series${p.nivel===0?', un punto de partida para principiantes. Con el tiempo apunta a 10':', la cantidad desde la cual la evidencia muestra mayor crecimiento'}. Un ejercicio que trabaja el músculo de forma indirecta cuenta media serie.</p>
 ${r.recorte?`<p>En ${p.minutos} minutos no cabe todo: se dejaron fuera accesorios. Más tiempo por sesión completa los músculos bajo la línea.</p>`:''}${r.vacios?`<p><strong>${r.vacios===1?'Un día quedó':r.vacios+' días quedaron'} sin ejercicios</strong> con el equipo que marcaste, así que la rutina tiene ${r.dias.length}.</p>`:''}${r.faltan?.length?`<p>Sin opción con tu equipo o molestias: ${r.faltan.map(x=>PAT[x].toLowerCase()).join(', ')}. No se agregó nada fuera de tu selección; si quieres completarlo, marca más equipo en tu <a href="#perfil">perfil</a>.</p>`:''}
 ${p.objetivo==='grasa'?'<p>La grasa se pierde con el déficit de calorías; las pesas conservan el músculo. Suma caminata o cardio: la OMS recomienda de 150 a 300 minutos semanales de intensidad moderada.</p>':''}${fuentes('acsm','pelland','robinson','descanso')}</div></section></div>`;
 if(e0)demo(e0);
},
sesion(){
 const c=curso(),p=perfil(),r=c.ej[c.i],e=porId[r.id],ses=sesiones(),s=sugerir({...r,s:r.s0||r.s},ses,p.paso||2.5);
 let kg=s.kg;if(kg&&c.des)kg=red(kg*(e.asis?1.1:.9),p.paso||2.5);
 const n=r.sets.length,tot=c.ej.reduce((a,x)=>a+x.s,0),he=c.ej.reduce((a,x)=>a+x.sets.filter(Boolean).filter(x=>x.ok).length,0);
 const filas=Math.max(r.s,n);
 v.innerHTML=`<div class="hero"><div class="w hg"><div><div id="live"></div>${escena(e,false)}<div class="row" id="ctl" style="justify-content:center"><button class="p" data-a="guia">Guiar serie</button><button data-a="verdemo">Ver movimiento</button></div></div>
 <div class="card"><p class="sub">${esc(c.n)}: ${he} de ${tot} series</p><h2 style="margin:0 0 8px">${e.n}</h2><p><strong>${veces(r,e)}, ${r.rir} en reserva</strong></p><p class="sub">${esc(s.txt)}${c.des?e.asis?' En descarga: usa 10% más de ayuda.':' En descarga: usa 10% menos.':''}</p>
 ${c.i===0&&kg&&!e.asis?`<p class="sub">Aproximación: ${[[.5,8],[.7,5],[.85,2]].map(([q,z])=>`${num(red(kg*q,p.paso||2.5),2)} kg × ${z}`).join(', ')}.</p>`:c.i===0?'<p class="sub">Antes: 5 minutos de cardio suave y 2 o 3 series livianas del mismo ejercicio.</p>':''}
 <div class="set h"><span></span><span>${e.asis?'Kg ayuda':e.bw?'Kg extra':'Kg'}</span><span>${e.seg?'Segundos':'Reps'}</span><span>Reserva</span><span></span></div>
 ${Array.from({length:filas},(_,j)=>{const x=r.sets[j]||{},ph=x.kg??(kg||'');return`<div class="set"><strong>${j+1}</strong><input id="kg${j}" aria-label="Kilos serie ${j+1}" inputmode="decimal" value="${esc(cm(ph))}" data-s="kg" data-j="${j}"><input id="re${j}" aria-label="${e.seg?'Segundos':'Repeticiones'} serie ${j+1}" inputmode="numeric" placeholder="${r.lo}-${r.hi}" value="${esc(x.r??'')}" data-s="r" data-j="${j}"><input id="ri${j}" aria-label="Repeticiones en reserva serie ${j+1}" inputmode="numeric" placeholder="${r.rir}" value="${esc(x.rir??'')}" data-s="rir" data-j="${j}"><button class="lis" data-a="ok" data-v="${j}" aria-pressed="${!!x.ok}" aria-label="Serie ${j+1} hecha">${x.ok?'Hecha':'Listo'}</button></div>`}).join('')}
 <p class="sub">Reserva: cuántas repeticiones más podrías haber hecho con buena técnica.</p>
 <div class="row"><button data-a="serie">Agregar serie</button><button data-a="paso" data-v="-1" ${c.i?'':'disabled'}>Anterior</button><button class="${c.i<c.ej.length-1?'p':''}" data-a="paso" data-v="1" ${c.i<c.ej.length-1?'':'disabled'}>Siguiente</button></div></div></div></div>
 <div class="w"><section class="duo"><div>${tecnica(e)}</div><div><h3>Sesión</h3><ul class="li">${c.ej.map((x,j)=>`<li><button class="lnk" data-a="salta" data-v="${j}" ${j===c.i?'aria-current="true"':''}>${porId[x.id].n}</button> <span class="sub">${x.sets.filter(y=>y&&y.ok).length} de ${x.s}</span></li>`).join('')}</ul>
 <div class="av"><p><strong>Para de inmediato</strong> si sientes dolor en el pecho, mareo, falta de aire inusual o un dolor articular agudo. Con dolor en el pecho, llama a urgencias (131 en Chile).</p></div>
 <div class="row"><button class="p" data-a="terminar">Terminar y guardar</button><button class="x" data-a="descartar">Descartar</button></div></div></section></div>`;
 reposo(e);vivo();
},
ejercicios(){
 if(ui.ej)return PRES.ficha();
 const p=perfil();
 v.innerHTML=`${hero('¿Qué máquina tienes enfrente?',`<p class="sub" style="margin:14px 0 20px">${enClaude?'Sácale una foto o escribe su nombre. Te digo qué es, cómo ajustarla y cómo se hace el ejercicio.':'Escribe su nombre y mira cómo se hace el ejercicio. El reconocimiento por foto solo está en la versión de claude.ai.'}</p>${enClaude?`<input type="file" id="foto" accept="image/*"><label for="foto" class="btn p">${IC.foto}Foto de la máquina</label>`:''}<form class="busca" id="fq" style="margin-bottom:0"><input id="q" value="${esc(ui.q)}" autocomplete="off" aria-label="Nombre de la máquina, ejercicio o músculo" placeholder="Pec deck, prensa, polea alta…"></form>`,`<div class="esc3" id="e3m">${mapa(ui.mus?{[ui.mus]:1}:{})}</div><p class="sub" style="text-align:center;margin:0">Toca un músculo para ver sus ejercicios</p>`)}
 <div class="w"><div id="ia"></div>${propias().length?`<section><h2>Mis máquinas</h2><ul class="gr">${propias().map(x=>`<li><button class="ej" data-a="ver" data-v="${x.k}"><span class="mini">${FOTO.test(x.foto||'')?`<img class="f" src="${x.foto}" alt="">`:IC.foto}</span><span><strong>${esc(x.nombre)}</strong><small>${porId[x.k]?'Guía creada por Claude':porId[x.id]?.n||''}</small></span></button></li>`).join('')}</ul></section>`:''}
 <section id="lista"><div class="f" style="margin-bottom:20px"><label for="fm">Músculo<select id="fm"><option value="">Todos</option>${Object.entries(MUS).map(([k,t])=>`<option value="${k}" ${ui.mus===k?'selected':''}>${t}</option>`).join('')}</select></label><label for="feq">Equipo<select id="feq"><option value="">Todos</option>${p?`<option value="mio" ${ui.eq==='mio'?'selected':''}>El que tengo</option>`:''}<option value="sf" ${ui.eq==='sf'?'selected':''}>Máquinas de Smart Fit, por número</option>${Object.entries(EQ).map(([k,t])=>`<option value="${k}" ${ui.eq===k?'selected':''}>${t}</option>`).join('')}</select></label></div><div id="res"></div></section></div>`;pintaIA();filtrar();cuerpo();
},
ficha(){
 let e=porId[ui.ej],g=doc(ui.ej);if(!e&&g?.id)e=porId[g.id];if(!e){ui.ej=null;return PRES.ejercicios()}
 const p=perfil(),r=rutina(),al=e.gen?EJ.filter(x=>x.pt===e.pt&&(!p||posible(x,p))):alternativas(e.id,p||{},!!p),pri=Object.keys(e.m).filter(k=>e.m[k]===1),sec=Object.keys(e.m).filter(k=>e.m[k]<1),aj=g?.ajustes||(ui.ia?.r&&(ui.ia.r.ids.includes(e.id)||ui.ej==='m-0')?ui.ia.r.ajustes:[]);
 v.innerHTML=`${hero(g?esc(g.nombre):e.n,`<p class="sub" style="margin:14px 0 4px"><strong>Trabaja ${pri.map(k=>MUS[k].toLowerCase()).join(', ')}</strong>${sec.length?`. También ${sec.map(k=>MUS[k].toLowerCase()).join(', ')}`:''}.</p>${SF[e.id]?`<p class="sub" style="margin:10px 0">En Smart Fit busca la etiqueta ${chipSF(e)}</p>`:''}${e.j.length?`<p class="sub">Exige más: ${e.j.map(k=>ART[k].toLowerCase()).join(', ')}.</p>`:''}${e.seg?'':`<p class="sub">Cada repetición dura ${segRep(e)} segundos.</p>`}
 <div class="row" style="margin-top:20px">${r?.dias.length?`<button class="p" data-a="suma">Agregar a mi rutina</button>`:''}${e.noan||e.seg?'':'<button data-a="pausa">Pausar</button>'}<button data-a="volver">Volver</button></div>${ui.suma&&r?`<div class="av" style="margin:16px 0 0"><p>¿A qué sesión?</p><div class="row">${r.dias.map((d,i)=>`<button data-a="sumar" data-v="${i}" ${d.ej.some(x=>x.id===e.id)?'disabled':''}>${esc(d.n)}</button>`).join('')}</div></div>`:''}`,escena(e,false),'inv')}
 <div class="w">${e.gen?`<section style="padding-bottom:0"><div class="av" style="margin:0"><p><strong>Guía creada por Claude para esta máquina.</strong> No está en el catálogo revisado de la app. La figura muestra el movimiento más parecido. Parte con poco peso y confirma con un instructor.</p></div></section>`:''}
 <section class="duo"><div>${aj.length?`<h3>Ajusta tu máquina</h3><ol style="margin-top:8px">${aj.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${g?.cuidado?`<p><strong>Cuidado:</strong> ${esc(g.cuidado)}</p>`:''}`:''}${tecnica(e)}</div><div><h3>Qué trabaja</h3>${mapa(e.m,false)}</div></section>
 <section class="duo"><div>${e.seg?'<h3>Cuánto aguantar</h3><p>Termina la serie cuando pierdas la postura, aunque quede tiempo.</p>':`<h3>Por qué esta velocidad</h3><p>Para ganar músculo sirve que la repetición dure en total de 2 a 8 segundos, y las de 10 o más rinden menos. Dentro de ese margen, los segundos de cada fase son una pauta de control, no un número mágico.</p><p>Si buscas fuerza y usas mucho peso, controla la bajada y sube con intención de máxima velocidad, aunque la barra se mueva lento.</p>${fuentes('tecnica','duracion','acsm')}`}</div>
 <div><h3 style="margin-bottom:12px">Si te molesta o te falta equipo</h3><ul class="li">${al.slice(0,6).map(x=>`<li><button class="ej" data-a="ver" data-v="${x.id}">${mini(x)}<span><strong>${x.n}</strong><small>${x.eq.map(k=>EQ[k]).join(', ')||'Peso corporal'}</small>${e.j.filter(k=>!x.j.includes(k)).length?`<em>Exige menos ${e.j.filter(k=>!x.j.includes(k)).map(k=>ART[k].toLowerCase()).join(', ')}</em>`:''}</span></button></li>`).join('')||'<li>No hay otra opción con tu equipo y molestias. Amplía el equipo en tu perfil.</li>'}</ul></div></section>${g?`<section><button class="x" data-a="borramaq" data-v="${esc(ui.ej)}">Quitar de Mis máquinas</button></section>`:''}</div>`;
 demo(e);
},
energia(){
 const p=perfil();if(!p)return falta('Energía');
 const h=hoyISO(),kg=pesoHoy(),ver=!sinKcal(p),ejs=ejercicios(sesiones(),actividades(),p,kg),A=ui.act||{};
 const anillo=`<div class="card" style="color-scheme:light"><div class="anillo" id="an"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="86" fill="none" stroke="var(--soft)" stroke-width="20"/>${CE.map((c,i)=>`<circle data-i="${i}" cx="100" cy="100" r="86" fill="none" stroke="${c[1]}" stroke-width="20" transform="rotate(-90 100 100)" stroke-dasharray="0 999"/>`).join('')}</svg><div><span class="big" id="kt"></span><span class="sub">kcal gastadas hoy</span></div></div></div>`;
 v.innerHTML=`${ver?hero('Tu energía hoy',`<p class="sub" id="ritmo" style="margin:12px 0 0"></p><div class="ley">${CE.map((c,i)=>`<div data-l="${i}"><i style="background:${c[1]};box-shadow:0 0 0 2px #fff9"></i><span>${c[0]}<small>${c[2]}</small></span><b></b></div>`).join('')}</div>`,anillo,'inv'):hero('Tu actividad',`<p class="sub" style="margin:12px 0 0">${p.edad<18?'Por tu edad':'Por la condición de salud que marcaste'}, la app no muestra calorías. Tiempo, pulso y entrenamientos sí se registran.</p>`)}
 <div class="w">${ver?`<section><h2>Últimos 7 días</h2><div id="sem"></div></section>`:''}
 <section><h2>Conecta tu reloj</h2><div class="tres">${enClaude?`<div><h3>Captura del reloj</h3><p>Sirve con cualquier marca: sube una captura o foto del resumen del entrenamiento y se leen minutos, calorías y pulso.</p><div><input type="file" id="capt" accept="image/*"><label class="btn p" for="capt">Subir captura</label></div></div>`:''}
 <div><h3>Archivo de la app</h3><p>Acepta FIT, TCX, GPX, ZIP y la exportación de Salud de Apple, que además trae peso, sueño y calorías activas del día.</p><div><input type="file" id="arch" accept=".fit,.tcx,.gpx,.xml,.zip" multiple><label class="btn p" for="arch">Elegir archivo</label></div></div>
 <div><h3>Pulso en vivo</h3>${ble()?`<p>${BT.on?`Conectado a <strong>${esc(BT.d?.name||'tu reloj')}</strong>.</p><p class="big" style="font-size:46px"><span id="pv">${BT.v||'…'}</span> <small style="font-size:16px">latidos por minuto</small>`:'Activa «transmitir pulso» en tu reloj o banda, deja esta página abierta y pulsa Conectar.'}</p><button class="p" data-a="${BT.on?'soltarbt':'bt'}">${BT.on?'Desconectar':'Conectar pulso'}</button>`:`<p>${enClaude?'Aquí no se puede: claude.ai no permite Bluetooth dentro de sus páginas. Abre <a href="https://scott-diaz-urrea.github.io/cadencia/">la versión con Bluetooth</a> con Chrome o Edge, en Android o computador. En iPhone, con el navegador <a href="https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055">Bluefy</a>.':'Este navegador no permite Bluetooth. Abre esta dirección con Chrome o Edge, en Android o computador. En iPhone, con el navegador gratuito <a href="https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055">Bluefy</a>, porque Safari no lo admite.'}</p>`}</div></div><div id="imp" aria-live="polite"></div>
 <details style="margin-top:22px"><summary>Dónde encontrar el archivo en tu reloj</summary><ul class="n"><li><strong>Apple Watch:</strong> en el iPhone abre Salud, toca tu foto y elige «Exportar todos los datos de salud». Sube el ZIP completo.</li><li><strong>Garmin:</strong> en Garmin Connect web abre la actividad y, en el engranaje, elige «Exportar archivo original» o TCX.</li><li><strong>Strava:</strong> en la web abre la actividad y, en los tres puntos, elige «Exportar original» o GPX.</li><li><strong>Huawei con iPhone:</strong> en Huawei Salud autoriza compartir con la app Salud de Apple y luego exporta desde Salud, como en Apple Watch. Para el pulso en vivo, entra en el reloj a Ajustes y busca «Transmisión de datos de FC» (HR Data Broadcasts). Si no aparece, tu modelo no la trae, según la ayuda de Huawei: usa la importación.</li><li><strong>Samsung, Xiaomi, Fitbit y otros:</strong> si tu app no exporta uno de esos archivos, ${enClaude?'usa la captura':'anota los datos a mano abajo'}.</li></ul></details></section>
 <section class="duo"><div><h2>Anotar actividad</h2><form id="fa" class="f" novalidate>${sel('atipo','Actividad',Object.entries(TIPO).map(([k,x])=>[k,x[0]]),A.tipo)}${inp('amin','Minutos',A.min,1,600)}<label for="afecha">Fecha<input type="date" id="afecha" value="${esc(A.fecha||h)}" max="${h}"></label><label for="ahora">Hora de inicio<input type="time" id="ahora" value="${esc(A.hora||'')}"></label>${ver?inp('akcal','Calorías',A.kcal,1,6000,{op:1,nota:'Vacío: se estiman'}):''}${inp('apulso','Pulso promedio',A.pulso,40,230,{op:1,nota:'Opcional'})}${ver?`<label class="todo row" style="flex-wrap:nowrap"><input type="checkbox" id="atotal" ${A.total?'checked':''}><span>Esas calorías son totales<small>Incluyen el reposo, como en Garmin. Se descuenta para no contarlo dos veces.</small></span></label>`:''}<p id="fe" class="todo" role="alert" hidden></p><div class="todo"><button class="p">Guardar actividad</button></div></form></div>
 <div><h2>Registradas</h2><ul class="li">${ejs.slice(-12).reverse().map(x=>`<li class="row sp"><span><strong>${esc(x.n)}</strong><br><span class="sub">${fecha(hoyISO(new Date(x.t)))}, ${num(x.min)} min${ver?`, ${num(x.kcal)} kcal`:''}${x.pulso?`, ${num(x.pulso)} lpm`:''}${x.km?`, ${num(x.km,1)} km`:''}${x.src?', del reloj':''}</span></span>${x.ses?'<a href="#progreso">Ver sesión</a>':`<button class="x" data-a="borraact" data-v="${esc(x.k)}">Borrar</button>`}</li>`).join('')||'<li>Aún no hay nada. Tus sesiones de la app aparecen aquí solas.</li>'}</ul></div></section>
 ${ver?`<section class="duo"><div><h2>Cómo se calcula</h2><ul class="n"><li><strong>En reposo:</strong> fórmula de Mifflin-St Jeor con tu peso, estatura, edad y sexo. Son ${num(tmbDe(p,kg))} kcal al día, repartidas por minuto.</li><li><strong>En ejercicio:</strong> valores del Compendio 2024 por tipo de ejercicio, por tu peso y tu tiempo real. Las pausas largas no suman. Solo cuenta lo que gastas por encima del reposo. Si el reloj trae calorías, se usan las suyas.</li><li><strong>Después:</strong> los estudios lo sitúan entre 6 y 15% del gasto del ejercicio; se usa 10%. El reparto por hora es una aproximación de la app. Con pesas la cifra es más incierta.</li></ul></div><div><h2>Qué tan exacto es</h2><p>Es una estimación, no una medición. Al compararlos con un laboratorio, ninguno de 7 relojes bajó de 20% de error en calorías, aunque el pulso sí lo medían bien.</p><p>Tu meta de comida ya incluye tu actividad habitual. No sumes estas calorías para comer más: ajusta con la tendencia de tu peso en <a href="#nutricion">Comida</a>.</p><p class="sub">El total no incluye lo que caminas o te mueves en el día, salvo que importes Salud de Apple.</p>${fuentes('compendio','laforgia','stanford','mifflin','keytel')}</div></section>`:''}</div>`;
 pintaImp();if(ver){semana();vivo()}
},
nutricion(){
 const p=perfil();if(!p)return falta('Nutrición');
 const rs=regs(),pe=rs.filter(r=>r.peso).at(-1),n=nutricion({...p,fase:p.fase||(p.objetivo==='grasa'?'definicion':'mantener')},pe?.peso),f=n.fase;
 
 if(n.alto)v.innerHTML=`${hero('Comida',`<p style="margin:16px 0 0">${n.alto}</p>`)}<div class="w">${suplem(null,true)}</div>`;
 else{
 const t=tendencia(rs,p.ajDesde),aj=ajusteKcal(t,n),com=ui.comidas||4,pc=n.pr/com;
 v.innerHTML=`<div class="hero"><div class="w uno"><h1>${num(Math.round(n.kcal/10)*10)} calorías al día</h1><div class="chips" role="group" aria-label="Fase">${Object.entries(FASE).map(([k,x])=>`<button data-a="fase" data-v="${k}" aria-pressed="${k===(p.fase||f)}">${x}</button>`).join('')}</div>${n.av.map(x=>`<div class="av"><p>${x}</p></div>`).join('')}
 <div class="nums"><div><span class="big">${num(n.pr)} g</span><span>proteína (${num(n.prr[0])} a ${num(n.prr[1])})</span></div><div><span class="big">${num(n.gr)} g</span><span>grasa</span></div><div><span class="big">${num(n.ch)} g</span><span>carbohidratos</span></div></div></div></div>
 <div class="w"><section class="duo"><div><h2>De dónde sale</h2><p>Con ${num(n.kg,1)} kg, tu gasto en reposo estimado es ${num(n.tmb)} calorías y el total ${num(n.gasto)}${p.ajuste?`, incluido tu ajuste de ${p.ajuste>0?'+':''}${num(p.ajuste)}`:''}. ${f==='definicion'?`El déficit busca que bajes unos ${num(-n.ritmo,2)} kg por semana.`:f==='volumen'?`El superávit busca que subas unos ${num(n.ritmo,2)} kg por semana. Subir más rápido agrega sobre todo grasa.`:'La meta es que tu peso se mantenga.'}</p><p>La fórmula puede errar 10% o más en una persona. Por eso la app la corrige con tu peso real.</p>${fuentes('mifflin','morton','helms','iraki')}</div>
 <div><h2>Ajuste con tu peso</h2>${!t||t.falta?`<p>Faltan datos: se necesitan al menos 6 pesajes repartidos en 14 días. Desde que empezaste esta fase llevas ${t?t.n:0}${t?` en ${t.lapso} días`:''}.</p><p class="sub">Pésate al despertar, después del baño y antes de comer. Regístralo en <a href="#descanso">Descanso</a>.</p>`:`<p>Tu peso cambia ${t.sem>0?'+':''}${num(t.sem,2)} kg por semana; la meta es ${n.ritmo>0?'+':''}${num(n.ritmo,2)}.</p>${aj?`<p>Corresponde ${aj>0?'subir':'bajar'} ${Math.abs(aj)} calorías al día, siempre que hayas comido cerca de tu meta.</p><button class="p" data-a="ajustar" data-v="${aj}">Aplicar ajuste</button>`:'<p>Vas en el ritmo correcto: no cambies nada.</p>'}`}${p.ajuste?'<button class="x" data-a="sinajuste">Quitar ajuste</button>':''}</div></section>
 <section class="duo"><div><h2>Proteína por comida</h2><div class="row" role="group" aria-label="Comidas al día">${[3,4,5].map(x=>`<button data-a="comidas" data-v="${x}" aria-pressed="${x===com}">${x} comidas</button>`).join('')}</div><p style="margin-top:14px">Unos <strong>${num(pc)} g</strong> en cada una. Lo que más pesa es el total del día; repartirlo ayuda a llegar.</p>${fuentes('comida')}</div><div><h3>Cuánto comer para juntar ${num(pc)} g</h3>${[['Pechuga de pollo cocida',31],['Vacuno magro cocido',27],['Atún en agua, escurrido',25],['Lentejas cocidas',9],['Yogur griego natural',9],['Tofu firme',14]].map(([a,g])=>`<div class="row sp" style="border-top:1px solid var(--line);padding:7px 0"><span>${a}</span><strong>${num(Math.round(pc/g*20)*5)} g</strong></div>`).join('')}<div class="row sp" style="border-top:1px solid var(--line);padding:7px 0"><span>Huevos (6 g cada uno)</span><strong>${num(Math.ceil(pc/6))}</strong></div><p class="sub">Valores aproximados. Revisa la etiqueta de tu producto.</p></div></section>${suplem(n.kg)}</div>`}
},
descanso(){
 const p=perfil();if(!p)return falta('Descanso');
 const rs=regs(),ses=sesiones(),r=rutina(),f=ui.fecha||hoyISO(),x=doc('d-'+f)||{},c=recuperacion(rs,ses,p,r);
 const esc5=(id,l,a,b)=>sel(id,l,[[1,'1, '+a],[2,2],[3,3],[4,4],[5,'5, '+b]],x[id]).replace(' required','');
 v.innerHTML=`${hero('Descanso',subnav('descanso'))}<div class="w"><section><h2>Registra tu día</h2><p class="sub">Todo es opcional.</p><form id="fd" class="f" novalidate><label for="f">Fecha<input type="date" id="f" value="${f}" max="${hoyISO()}"></label>${inp('sueno','Horas dormidas',x.sueno,0,16,{op:1})}${inp('dpeso','Peso (kg)',x.peso,30,300,{op:1})}${esc5('energia','Energía','agotado','excelente')}${esc5('molestia','Dolor muscular','nada','mucho')}${inp('kcal','Calorías comidas',x.kcal,0,10000,{op:1})}${inp('prot','Proteína comida (g)',x.prot,0,600,{op:1})}<div><button class="p">Guardar día</button></div><p id="fe" class="todo" role="alert" hidden></p></form></section>
 <section class="duo"><div><h2>Sueño</h2>${c.h===null?'<p>Aún no hay noches registradas esta semana.</p>':`<p><span class="big" style="font-size:46px">${num(c.h,1)} h</span> promedio en ${c.n} ${c.n===1?'noche':'noches'} de los últimos 7 días.</p><p>${c.h<7?`Te faltan ${num(7-c.h,1)} h para el mínimo de 7. Es lo primero que conviene corregir, antes que cambiar la rutina.`:'Cumples el mínimo recomendado de 7 horas.'}</p>`}<p>En un estudio pequeño con dieta, dormir 5,5 horas en vez de 8,5 redujo 55% la grasa perdida y aumentó 60% la pérdida de masa magra.</p><ul class="n"><li>Misma hora para levantarte, también el fin de semana.</li><li>Cafeína lejos de la noche.</li><li>Pieza oscura, fresca y sin pantallas en la cama.</li></ul>${fuentes('sueno','suenodef')}</div>
 <div><h2>Descarga</h2>${c.activa?`<p><strong>En descarga hasta el ${fecha(masDias(p.descarga,6))}.</strong> La app ya redujo tus series.</p><button data-a="findescarga">Terminar descarga</button>`:`<p>Llevas ${c.semanas} ${c.semanas===1?'semana':'semanas'} en este bloque. ${c.conv?`<strong>Conviene descargar</strong>: ${c.est.length>=2?`${c.est.length} ejercicios no mejoran en sus últimas 3 sesiones`:'ya pasaron 5 semanas'}.`:'Por ahora no hace falta.'}</p><button class="${c.conv?'p':''}" data-a="descarga">Empezar semana de descarga</button>`}<p style="margin-top:14px">Dura 7 días: la mitad de las series, 10% menos de peso, más reserva y los mismos ejercicios. Los atletas encuestados descargan cada 5,6 semanas en promedio, durante 6,4 días. Es práctica de atletas y entrenadores, no una regla probada: dejar de entrenar del todo una semana no aumentó el músculo y frenó un poco la fuerza.</p>${fuentes('descarga','delphi','coleman')}</div></section>
 <section class="duo"><div><h2>Estancamientos</h2>${c.est.length?`<ul class="li">${c.est.map(id=>`<li><strong>${porId[id].n}</strong><div class="sub">Sin mejorar en las últimas 3 sesiones</div></li>`).join('')}</ul>`:'<p>Ningún ejercicio estancado. Se avisa cuando 3 sesiones seguidas no superan tu mejor marca anterior.</p>'}</div><div><h3>Qué revisar, en este orden</h3><ol><li><strong>Sueño:</strong> 7 horas o más.</li><li><strong>Comida:</strong> proteína suficiente. En definición, mantener la fuerza ya es buen resultado.</li><li><strong>Ejecución:</strong> mismo recorrido y velocidad; si no, las cargas no se comparan.</li><li><strong>Esfuerzo:</strong> termina con 1 a 3 en reserva, no con 5.</li><li><strong>Fatiga:</strong> si además te sientes agotado, descarga.</li><li><strong>Volumen:</strong> si descansas bien, agrega 1 o 2 series por semana a ese músculo.</li><li><strong>Variante:</strong> cambia el ejercicio por uno similar.</li></ol></div></section>
 ${rs.length?`<section><h2>Días registrados</h2><ul class="li">${rs.slice(-14).reverse().map(r=>`<li class="row sp"><span><strong>${fecha(r.f)}</strong> ${[r.sueno&&num(r.sueno,1)+' h de sueño',r.peso&&num(r.peso,1)+' kg',r.energia&&'energía '+esc(r.energia),r.molestia&&'dolor '+esc(r.molestia),r.kcal&&num(r.kcal)+' kcal',r.prot&&num(r.prot)+' g de proteína'].filter(Boolean).join(', ')}</span><span><button class="x" data-a="editadia" data-v="${esc(r.f)}">Editar</button><button class="x" data-a="borradia" data-v="${esc(r.f)}">Borrar</button></span></li>`).join('')}</ul></section>`:''}</div>`;
},
progreso(){
 const ses=sesiones().sort((a,b)=>b.t-a.t),rs=regs(),h=hoyISO(),sem=ses.filter(s=>diasEntre(s.f,h)<7);
 const ids=[...new Set(ses.flatMap(s=>s.ej.filter(x=>x.sets.length).map(x=>x.id)))].filter(id=>porId[id]&&!porId[id].asis);if(!ids.includes(ui.graf))ui.graf=ids[0]||null;
 const vol=volumen(sem.map(s=>({ej:s.ej.map(x=>({id:x.id,s:x.sets.length}))}))),p=perfil();
 v.innerHTML=`<div class="hero"><div class="w uno"><h1>Progreso</h1>${subnav('progreso')}${ses.length?`<div class="nums" style="margin-top:26px"><div><span class="big">${ses.length}</span><span>sesiones guardadas</span></div><div><span class="big">${sem.length}${p?` de ${p.dias}`:''}</span><span>en los últimos 7 días</span></div><div><span class="big">${sem.reduce((a,s)=>a+s.ej.reduce((b,x)=>b+x.sets.length,0),0)}</span><span>series en los últimos 7 días</span></div></div>`:'<p style="margin-top:12px">Cuando termines tu primera sesión, aquí verás tu fuerza, tus series por músculo y tu historial.</p><a href="#entrenar">Ir a entrenar</a>'}</div></div><div class="w">
 ${ids.length?`<section class="duo"><div><h2>Fuerza por ejercicio</h2><label for="graf">Ejercicio<select id="graf">${ids.map(i=>`<option value="${i}" ${i===ui.graf?'selected':''}>${porId[i].n}</option>`).join('')}</select></label><div id="g1"></div></div><div><h2>Series hechas en 7 días</h2>${barras(vol,p?metaSeries(p):10)}</div></section>`:''}
 <section><h2>Peso corporal</h2><div id="g2"></div></section>
 ${ses.length?`<section><h2>Historial</h2><ul class="li">${ses.slice(0,ui.todo?999:12).map(s=>`<li><details><summary><span>${fecha(s.f)}: ${esc(s.n)}${s.des?' (descarga)':''}</span></summary><p class="sub">${num(minSesion(s))} min${sinKcal(p)?'':`, ${num(kcalSesion(s,p,pesoHoy()))} kcal`}${s.pulso?`, ${num(s.pulso)} lpm promedio`:''}</p><ul class="n">${s.ej.filter(x=>x.sets.length&&porId[x.id]).map(x=>`<li>${porId[x.id].n}: ${x.sets.map(y=>`${y.kg?num(y.kg,2)+' kg × ':''}${num(y.r)}${porId[x.id].seg?' s':''}`).join(', ')}</li>`).join('')}</ul>${s.nota?`<p>${esc(s.nota)}</p>`:''}<button class="x" data-a="borrases" data-v="${esc(s.k)}">Borrar sesión</button></details></li>`).join('')}</ul>${ses.length>12&&!ui.todo?'<button data-a="todo">Ver todas</button>':''}</section>`:''}
 <section><details><summary>Respaldo de tus datos</summary><p>Copia este texto y guárdalo. Para recuperarlo, pégalo aquí y pulsa Restaurar: se suma a lo que tengas.</p><textarea id="resp" rows="4" aria-label="Datos de respaldo"></textarea><div class="row" style="margin-top:10px"><button data-a="copiar">Copiar mis datos</button><button data-a="restaurar">Restaurar</button></div></details>
 <details><summary>Peso mínimo que puedes agregar</summary><div class="row" role="group" aria-label="Salto de carga">${[1,2,2.5,5].map(x=>`<button data-a="salto" data-v="${x}" aria-pressed="${(p?.paso||2.5)===x}" ${p?'':'disabled'}>${num(x,1)} kg</button>`).join('')}</div></details>
 <details><summary>Todas las fuentes</summary><ul class="n">${Object.values(FU).map(f=>`<li><a href="${f[1]}">${f[0]}</a></li>`).join('')}</ul></details><p class="sub">Cadencia entrega información general. No diagnostica ni reemplaza a un médico, kinesiólogo o nutricionista.</p></section></div>`;
 if(ids.length){const id=ui.graf,e=porId[id],hh=hechas(ses,id);const k=hh.some(x=>x.sets.some(y=>y.kg));grafico($('#g1'),hh.filter(x=>!k||x.sets.some(y=>y.kg)).map(x=>[x.f,k?Math.max(...x.sets.filter(y=>y.kg).map(y=>rm1(y.kg,Math.min(y.r,12)))):mejor(x.sets)]),k?'kg, máximo estimado para 1 repetición (fórmula de Epley)':e.seg?'segundos, mejor serie':'repeticiones, mejor serie')}
 grafico($('#g2'),rs.filter(r=>r.peso).map(r=>[r.f,r.peso]),'kg');
}};
const subnav=k=>`<div class="row" style="margin-top:16px">${[['progreso','Progreso'],['descanso','Descanso']].map(([a,b])=>`<button data-a="ir" data-v="${a}" aria-pressed="${a===k}">${b}</button>`).join('')}</div>`;
function falta(t){v.innerHTML=hero(t,'<p style="margin:14px 0 20px">Primero completa tu perfil: sin tus datos no se puede calcular nada preciso.</p><button class="p" data-a="ir" data-v="perfil">Completar perfil</button>')}
function suplem(kg,sin){return`<section><h2>Suplementos: qué sirve y qué no</h2><p>Son lo último en importancia, después de entrenar, comer y dormir.</p><ul class="li">${SUP.map(s=>`<li class="duo" style="gap:6px 32px"><div><h3>${s.n}</h3><strong style="color:var(--ac)">${s.r}</strong><div>${sin?'Consulta la dosis con tu médico.':'Dosis: '+s.d(kg)+'.'}</div></div><div><p>${s.t}${s.c?' '+s.c:''}</p>${fuentes(...s.f)}</div></li>`).join('')}</ul></section>`}
// Dos fotos del movimiento: dónde parte y hasta dónde llega
const pasos2=e=>{if(e.noan||e.seg)return'';const ex=e.st==='e',a=ex?1:0,u=V[e.v],[i,j]=ex?[0,2]:[2,0],l=t=>t.replace(' lento','');return`<div class="p2">${[[a,'1. Parte así','Aquí empieza y termina cada repetición.'],[1-a,`2. ${l(u[i])} hasta aquí`,`En ${e.T[i]} s. Luego ${l(u[j]).toLowerCase()} en ${e.T[j]} s.`]].map(([k,t,d])=>`<figure><div data-p="${e.id}" data-k="${k}"></div><figcaption><strong>${t}</strong>${d}</figcaption></figure>`).join('')}</div>`};
const chipSF=e=>{const x=SF[e.id];return x?`<span class="sf"><b style="background:${grupoSF(x[0])[0]};color:${x[0]>19&&x[0]<40||x[0]>59?'#111':'#fff'}">${String(x[0]).padStart(2,'0')}</b>${x[1]}</span>`:''};
const tecnica=e=>`<h3>Antes de empezar</h3><p>${e.pre}</p>${AJU[e.id]?`<h3>Ajusta la máquina</h3><ol style="margin-top:8px">${AJU[e.id].map(x=>`<li><strong>${x[1]}.</strong> ${x[2]}</li>`).join('')}</ol>`:''}${pasos2(e)}<h3>Ejecución</h3><ol style="margin-top:8px">${e.paso.map(x=>`<li>${x}</li>`).join('')}</ol><p><strong>Respiración:</strong> ${e.seg?'continua, sin retener el aire.':'toma aire en la parte de regreso y bótalo al hacer la fuerza.'}</p><h3>Errores que debes evitar</h3><ul class="n" style="margin-top:8px">${e.err.map((x,i)=>`<li>${x}${MAL[e.id]?.[i]?` <button class="lk" data-a="mal" data-v="${i}">Ver en 3D</button>`:''}</li>`).join('')}</ul>`;
function barras(x,meta){const M=Math.max(meta*1.6,...Object.values(x));return PRIN.concat('abdomen').map(k=>`<div class="bar"><span>${MUS[k].replace(' y trapecio','')}</span><i><b style="width:${x[k]/M*100}%"></b>${k==='abdomen'?'':`<u style="left:${meta/M*100}%"></u>`}</i><span>${num(x[k],1)}</span></div>`).join('')}
function grafico(el,pts,uni){
 if(!el)return;if(pts.length<2){el.innerHTML=`<p class="sub" style="margin-top:12px">${pts.length?`${num(pts[0][1],1)} ${uni}. Con un registro más aparece el gráfico.`:'Aún no hay registros.'}</p>`;return}
 const W=Math.max(280,el.clientWidth),H=210,ys=pts.map(q=>q[1]),d0=pts[0][0],D1=Math.max(1,diasEntre(d0,pts.at(-1)[0]));let a=Math.min(...ys),b=Math.max(...ys);if(b-a<2){a-=1;b+=1}
 const X=f=>44+diasEntre(d0,f)/D1*(W-100),Y=y=>172-(y-a)/(b-a)*140;
 el.innerHTML=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="De ${num(ys[0],1)} a ${num(ys.at(-1),1)} ${uni}">${[a,(a+b)/2,b].map(y=>`<line x1="44" x2="${W-50}" y1="${Y(y)}" y2="${Y(y)}" stroke="var(--line)"/><text x="38" y="${Y(y)+4}" text-anchor="end">${num(y,1)}</text>`).join('')}<polyline points="${pts.map(q=>X(q[0])+','+Y(q[1])).join(' ')}" fill="none" stroke="var(--ac)" stroke-width="3" stroke-linejoin="round"/>${pts.map(q=>`<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="4" fill="var(--ac)"><title>${fecha(q[0])}: ${num(q[1],1)}</title></circle>`).join('')}<text x="${W-48}" y="${Y(ys.at(-1))+5}" style="font-weight:600;fill:var(--ink)">${num(ys.at(-1),1)}</text><text x="44" y="203">${fecha(d0)}</text><text x="${W-50}" y="203" text-anchor="end">${fecha(pts.at(-1)[0])}</text></svg><p class="sub">${uni}</p>`;
}
function filtrar(){
 const p=perfil(),q=ui.q.trim(),l=EJ.map(e=>[e,q?puntos(e,q):1]).filter(([e,n])=>n&&(!ui.mus||e.m[ui.mus])&&(!ui.eq||(ui.eq==='mio'?conEquipo(e,p):ui.eq==='sf'?!!SF[e.id]:ui.eq==='cuerpo'?!e.eq.length:e.eq.includes(ui.eq)))).sort((a,b)=>(ui.eq==='sf'&&!q?SF[a[0].id][0]-SF[b[0].id][0]:0)||b[1]-a[1]||(ui.mus?b[0].m[ui.mus]-a[0].m[ui.mus]:0)).map(x=>x[0]);
 $('#res').innerHTML=`<div class="row sp" style="margin-bottom:14px"><p class="sub" style="margin:0">${l.length} ${l.length===1?'ejercicio':'ejercicios'}</p>${q&&enClaude?`<button class="p" data-a="preguntar">¿No es ninguno? Pregúntale a Claude</button>`:''}</div><ul class="gr">${l.map(e=>`<li><button class="ej" data-a="ver" data-v="${e.id}">${mini(e)}<span><strong>${e.n}</strong>${chipSF(e)}<em>${Object.keys(e.m).filter(k=>e.m[k]===1).map(k=>MUS[k]).join(', ')}</em><small>${e.eq.map(k=>EQ[k]).join(', ')||'Peso corporal'}</small></span></button></li>`).join('')||`<li>${q?''+(enClaude?'No está en el catálogo con ese nombre. Claude puede explicarte cómo se usa.':'No está en el catálogo con ese nombre. Prueba con el músculo que trabaja.')+'':'Nada coincide. Quita algún filtro.'}</li>`}</ul>`;minis();
}
// Miniaturas en 3D, de a una para no trabar la página
let tm=0,ojo=null;function minis(){clearTimeout(tm);tm=0;ojo?.disconnect();const l=[];const paso=()=>{tm=0;const q=l.shift();if(!q)return;const e=porId[q.dataset.m];if(e&&q.isConnected){if(e.noan)q.innerHTML=IC.entrenar.replace('<svg','<svg style="width:44px;height:44px;fill:none;stroke:#3a4049;stroke-width:1.500"');else if(F3.listo)q.innerHTML=`<img alt="" src="${F3.mini(e)}">`;else q.innerHTML=`<svg viewBox="${marco(e)}">${dibujo(e,.3)}</svg>`}if(l.length)tm=setTimeout(paso,F3.listo?24:0)};ojo=new IntersectionObserver(x=>{for(const q of x)if(q.isIntersecting){ojo.unobserve(q.target);l.push(q.target)}if(!tm&&l.length)tm=setTimeout(paso,0)},{rootMargin:'400px'});$$('[data-p]').forEach(q=>{const e=porId[q.dataset.p],k=+q.dataset.k;if(!e||q.querySelector('img'))return;if(!F3.listo)q.innerHTML=`<svg viewBox="${marco(e)}">${dibujo(e,k)}</svg>`;else Promise.all(F3.espera).then(()=>setTimeout(()=>{if(q.isConnected&&!q.querySelector('img'))q.innerHTML=`<img alt="" src="${F3.mini(e,440,k)}">`},60))});$$('.mini[data-m]:empty').forEach(q=>ojo.observe(q))}
function cuerpo(){const h=$('#e3m');if(h&&F3.listo){F3.montar(h);F3.anatomia(ui.mus?{[ui.mus]:1}:{})}}
F3.pick=k=>AC.mus(k);

// ---- Claude: reconocer máquinas y leer capturas del reloj
let pidio=null;const claudeIA=()=>pidio??=(async()=>{if(!window.claude?.use)return null;const s=await claude.use('sample');if(!s)return null;const l=await s.limits().catch(()=>null);return{s,img:!!l?.images}})().catch(()=>null);
const ERR={not_granted:'No diste permiso para usar Claude. Recarga la página si quieres intentarlo de nuevo.',rate_limited:'Llegaste al límite de uso de Claude por ahora. Intenta más tarde.',image_rejected:'No se pudo leer esa imagen. Prueba con otra foto.',session_expired:'Tu sesión venció. Vuelve a entrar a claude.ai.',refused:'Claude no pudo analizar esa imagen. Prueba con otra.'};
async function pedir(texto,foto,ctl){const c=await claudeIA();if(!c)throw{code:'sin'};if(foto&&!c.img)throw{code:'sin'};return c.s.json(texto,{...(foto?{images:[foto]}:{}),signal:ctl.signal})}
const falla=e=>e?.code==='sin'?'El reconocimiento con Claude solo funciona dentro de claude.ai con tu sesión iniciada. Mientras, busca por nombre en el catálogo.':ERR[e?.code]||'No se obtuvo una respuesta. Intenta de nuevo.';
async function reconocer(file,nombre){
 ui.ia?.ctl?.abort();const ctl=new AbortController,q=ui.ia={est:'piensa',nombre,ctl};
 try{let blob=null;if(file){let c;try{c=await achica(file,1400)}catch{throw{code:'image_rejected'}}q.foto=(await achica(file,320)).toDataURL('image/jpeg',.7);blob=await new Promise(o=>c.toBlob(o,'image/jpeg',.86))}
  if(ui.ia===q)pintaIA(true);const r=revisa(await pedir(promptMaquina(nombre),blob,ctl));if(!r)throw{code:'x'};q.r=r;q.est='ok';if(r.nuevo)porId['m-0']=armaEj('m-0',r.nuevo)}
 catch(e){if(ctl.signal.aborted)return;q.est='mal';q.err=falla(e)}
 if(ui.ia===q)pintaIA(true);
}
function pintaIA(baja){
 const h=$('#ia'),q=ui.ia;if(!h)return;if(!q){h.innerHTML='';return}
 const img=q.foto?`<img src="${q.foto}" alt="Tu foto">`:'',r=q.r;let t;
 if(q.est==='piensa')t=`<h2>${q.foto?'Mirando tu foto':'Buscando «'+esc(q.nombre)+'»'}</h2><div class="piensa"></div><p>Claude identifica el equipo y prepara la explicación. La primera vez te pide permiso.</p><button data-a="quitaia">Detener</button>`;
 else if(q.est==='mal')t=`<h2>No se pudo reconocer</h2><p>${esc(q.err)}</p><button data-a="quitaia">Cerrar</button>`;
 else if(!r.equipo)t=`<h2>No veo una máquina clara</h2><p>${esc(r.pistas)}</p><p>Toma la foto de cuerpo entero, de lado, y que se vean el asiento y las manillas. También puedes escribir el nombre.</p><button data-a="quitaia">Cerrar</button>`;
 else{const l=r.ids.length?r.ids.map(i=>porId[i]):[porId['m-0']];
  t=`<h2>${esc(r.nombre)||l[0].n}</h2><p>${r.conf==='alta'?'Seguro que es esta.':r.conf==='media'?'<strong>Es lo más probable, pero confírmalo.</strong>':'<strong>No estoy seguro:</strong> compara con la figura o pregunta en el gimnasio.'} ${esc(r.pistas)}</p>
  <h3 style="margin:18px 0 10px">${l.length>1?'Lo que puedes hacer aquí':'Cómo se hace'}</h3><ul class="gr">${l.map(e=>`<li><button class="ej" data-a="ver" data-v="${e.id}">${mini(e)}<span><strong>${e.n}</strong><em>${ritmo(e)}</em><small>Ver técnica, velocidad y errores</small></span></button></li>`).join('')}</ul>
  ${r.ajustes.length?`<h3 style="margin:22px 0 8px">Antes de la primera repetición</h3><ol>${r.ajustes.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}${r.cuidado?`<p><strong>Cuidado:</strong> ${esc(r.cuidado)}</p>`:''}
  <p class="sub">Identificada por Claude${r.nuevo?', que también escribió la guía':'; la técnica viene del catálogo revisado de la app'}.</p><div class="row">${q.guardada?'':'<button class="p" data-a="guardamaq">Guardar en Mis máquinas</button>'}<button data-a="quitaia">Cerrar</button></div>`}
 h.innerHTML=`<section><div class="${img?'ia':''}">${img}<div>${t}</div></div></section>`;minis();if(baja)h.scrollIntoView({behavior:quieto?'auto':'smooth',block:'start'});
}
async function leeCaptura(file){
 const c=new AbortController;ui.imp={est:'piensa',txt:'Leyendo la captura'};pintaImp();
 try{const cv=await achica(file,1400),b=await new Promise(o=>cv.toBlob(o,'image/jpeg',.9)),r=await pedir(promptReloj(hoyISO()),b,c);const n=(x,a,z)=>typeof x==='number'&&x>=a&&x<=z?x:'';
  if(!n(r?.min,1,600))throw{code:'nada'};ui.act={tipo:TIPO[r.tipo]?r.tipo:'otro',min:Math.round(r.min),fecha:/^\d{4}-\d\d-\d\d$/.test(r.fecha||'')&&r.fecha<=hoyISO()?r.fecha:hoyISO(),hora:/^\d\d:\d\d$/.test(r.hora||'')?r.hora:'',kcal:n(r.kcal,1,6000),pulso:n(r.pulso,40,230),km:n(r.km,.01,500),total:r.clase==='totales',reloj:1};ui.imp=null;PRES.energia();$('#fa').scrollIntoView({block:'center'});aviso(r.clase==='nose'?'Leído. Revisa los datos y marca si las calorías son totales.':'Leído. Revisa los datos y guarda.')}
 catch(e){ui.imp={est:'mal',txt:e?.code==='nada'?'No encontré la duración de un entrenamiento en esa imagen. Anótalo a mano abajo.':falla(e)};pintaImp()}
}

// ---- Archivos del reloj
async function texto(f,cb){const rd=f.getReader(),d=new TextDecoder;let n=0;for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;await cb(d.decode(value,{stream:true}),n)}await cb(d.decode(),n)}
const entera=async f=>{let t='';await texto(f,x=>{t+=x});return t};
async function importar(files){
 const act=[],dias={},malos=[],desde=masDias(hoyISO(),-60);ui.imp={est:'piensa',txt:'Leyendo tus archivos'};pintaImp();
 const uno=async(nom,flujo)=>{const n=nom.toLowerCase();
  if(n.endsWith('.fit'))act.push(...leeFIT(await new Response(flujo).arrayBuffer()));else if(n.endsWith('.tcx'))act.push(...leeTCX(await entera(flujo)));else if(n.endsWith('.gpx'))act.push(...leeGPX(await entera(flujo)));
  else if(n.endsWith('.xml')){const l=lectorApple(desde);let u=0;await texto(flujo,async(x,b)=>{l.mete(x);if(b-u>8e6){u=b;ui.imp.txt=`Leyendo Salud: ${num(b/1e6)} MB`;pintaImp();await new Promise(o=>setTimeout(o))}});const r=l.fin();act.push(...r.act);for(const f in r.dias)dias[f]={...dias[f],...r.dias[f]}}else return false;return true};
 for(const f of files){try{const n=f.name.toLowerCase();if(n.endsWith('.zip')){const z=(await leeZip(f)).filter(x=>/\.(fit|tcx|gpx|xml)$/i.test(x.nom)&&!/_cda\.xml$/i.test(x.nom)),ap=z.find(x=>/export[^/]*\.xml$/i.test(x.nom));let k=0;for(const x of ap?[ap]:z.slice(0,200))k+=await uno(x.nom,await x.flujo());if(!k)malos.push(f.name)}else if(!await uno(f.name,f.stream()))malos.push(f.name)}catch{malos.push(f.name)}}
 const p=perfil(),kg=pesoHoy(),ses=sesiones(),vis=new Set;ui.imp={est:'lista',malos,dias,act:act.filter(a=>a.t<=Date.now()&&a.min>=1&&a.min<=1440&&hoyISO(new Date(a.t))>=desde&&!vis.has(a.t)&&vis.add(a.t)).sort((a,b)=>b.t-a.t).map(a=>({tipo:a.tipo,t:a.t,min:Math.round(a.min),kcal:kcalNeta(a,p,kg),pulso:a.pulso||null,km:a.km?Math.round(a.km*100)/100:null,ya:!!doc('a-'+a.t),ses:a.tipo==='fuerza'||a.tipo==='otro'?coincide(a,ses)?.k:null}))};pintaImp();
}
function pintaImp(){const h=$('#imp'),i=ui.imp;if(!h)return;if(!i){h.innerHTML='';return}
 if(i.est!=='lista'){h.innerHTML=`<div class="av" style="margin-top:16px"><p><strong>${esc(i.txt)}</strong></p>${i.est==='piensa'?'<div class="piensa"></div>':''}</div>`;return}
 const nue=i.act.filter(a=>!a.ya),nd=Object.keys(i.dias).length,ver=!sinKcal(perfil());
 h.innerHTML=`<div class="av" style="margin-top:16px">${i.malos.length?`<p><strong>No se pudo leer:</strong> ${esc(i.malos.join(', '))}. Debe ser FIT, TCX, GPX o la exportación de Salud.</p>`:''}${nue.length||nd?`<h3>${nue.length} ${nue.length===1?'entrenamiento nuevo':'entrenamientos nuevos'}${nd?` y datos de ${nd} días`:''}</h3><ul class="li" style="margin:10px 0">${nue.slice(0,40).map((a,j)=>`<li><label class="row" for="im${j}" style="flex-wrap:nowrap;font-weight:400"><input type="checkbox" id="im${j}" checked><span><strong>${TIPO[a.tipo][0]}</strong>, ${fecha(hoyISO(new Date(a.t)))}, ${a.min} min${ver?`, ${num(a.kcal)} kcal activas`:''}${a.pulso?`, ${num(a.pulso)} lpm`:''}${a.ses?'<br><small>Coincide con una sesión hecha en la app: la completa, no la duplica</small>':''}</span></label></li>`).join('')}</ul><div class="row"><button class="p" data-a="guardaimp">Guardar</button><button data-a="quitaimp">Cancelar</button></div>`:i.malos.length&&!i.act.length?'':`<p>${i.act.length?'Esos entrenamientos ya estaban guardados.':'No hay entrenamientos de los últimos 60 días en ese archivo.'}</p>`}</div>`}

// ---- Pulso por Bluetooth (servicio estándar de frecuencia cardíaca)
const BT={on:false,v:0,t:0,d:null};
const ble=()=>{const q=document.permissionsPolicy||document.featurePolicy;return!!navigator.bluetooth&&isSecureContext&&self===top&&(!q||q.allowsFeature('bluetooth'))};
async function conectarBT(){
 let d;try{d=await navigator.bluetooth.requestDevice({filters:[{services:['heart_rate']}]})}catch(e){if(e?.name!=='NotFoundError')aviso('El navegador no pudo usar Bluetooth. Revisa que esté encendido y con permiso.');return}
 BT.d=d;d.addEventListener('gattserverdisconnected',async()=>{if(BT.d!==d||!BT.on)return;BT.on=false;BT.v=0;vivo();aviso('Se cortó el pulso. Reconectando…');
  for(const s of[1,3,6,12]){await new Promise(o=>setTimeout(o,s*1000));if(BT.d!==d)return;try{await escucharBT(d);aviso('Pulso reconectado');return}catch{}}
  aviso('No se pudo reconectar. Hazlo desde Energía.');if(ui.vista==='energia')pintar()});
 try{await escucharBT(d);aviso('Pulso conectado');pintar()}catch{BT.on=false;aviso('Encontré el reloj, pero no entregó el pulso. Deja activo «transmitir pulso» e intenta de nuevo.')}
}
async function escucharBT(d){
 const c=await(await(await d.gatt.connect()).getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
 c.addEventListener('characteristicvaluechanged',alPulso);await c.startNotifications();BT.on=true;despierta();
}
function alPulso(e){const x=leePulso(e.target.value);if(x<30||x>240)return;BT.v=x;const ya=Date.now();if(curso()&&ya-BT.t>5000){BT.t=ya;modLocal(q=>{const u=q.pu||[0,0];q.pu=[u[0]+x,u[1]+1]})}vivo()}
// Con la pantalla apagada el teléfono corta el pulso: se mantiene encendida mientras entrenas conectado
let luz=null;async function despierta(){if(BT.on&&!document.hidden&&(!luz||luz.released))try{luz=await navigator.wakeLock?.request('screen')}catch{}}
document.addEventListener('visibilitychange',despierta);
// ---- Contadores en vivo
const CE=[['En reposo','#231900','Lo que tu cuerpo gasta por vivir'],['En ejercicio','#d3142f','Por encima del reposo'],['Después del ejercicio','#1657d6','Recuperación, hasta 24 horas'],['Moverte en el día','#c9bfae','Calorías activas del reloj, sin el ejercicio']];
const kcalCurso=(c,min)=>netoMET(metSesion(c.ej.some(x=>x.sets.some(y=>y?.ok))?c.ej.map(x=>({id:x.id,s:x.sets.filter(y=>y?.ok).length})):c.ej),pesoHoy(),min);
function diaE(f,ahora=Date.now()){const p=perfil(),kg=pesoHoy(),ejs=ejercicios(sesiones(),actividades(),p,kg),c=curso();if(c){const min=minActivos(c.m||[c.t],ahora);ejs.push({t:c.t,min,kcal:kcalCurso(c,min),n:c.n,vivo:1})}return energiaDia(f,ejs,p,kg,ahora,doc('d-'+f))}
let anMov='';function vivo(){
 const c=curso(),L=$('#live'),p=perfil();
 if(L&&c){const m=minActivos(c.m||[c.t],Date.now()),g=Math.floor(m*60),x=[[`${Math.floor(g/60)}:${String(g%60).padStart(2,'0')}`,'tiempo activo']];if(!sinKcal(p)){x.push([num(kcalCurso(c,m),1),'kcal en ejercicio']);x.push([num(tmbDe(p,pesoHoy())/1440*m,1),'kcal en reposo'])}if(BT.on&&BT.v)x.push([BT.v,'pulso']);L.innerHTML=x.map(([a,b])=>`<span><b>${a}</b>${b}</span>`).join('')}
 const pv=$('#pv');if(pv&&BT.v)pv.textContent=BT.v;const kt=$('#kt');if(!kt)return;const e=diaE(hoyISO()),q=[e.reposo,e.ejer,e.post,e.mov],C=2*Math.PI*86;kt.textContent=num(Math.floor(e.total*10)/10,1).replace(/^([\d.]+)$/,'$1,0');
 let o=0;const cla=q.map(x=>x.toFixed(0)).join();if(cla!==anMov||$('#an').dataset.n!=='1'){anMov=cla;$('#an').dataset.n='1';$$('#an circle[data-i]').forEach((k,i)=>{const a=q[i]/e.total*C;k.setAttribute('stroke-dasharray',`${Math.max(0,a-(a>4?2:0))} ${C}`);k.setAttribute('stroke-dashoffset',-o);o+=a})}
 $$('[data-l]').forEach((k,i)=>{k.hidden=i===3&&!q[3];k.querySelector('b').textContent=num(q[i],i===1||i===3?0:1)});
 const post=diaE(hoyISO(),Date.now()+6e4).post-e.post,m=e.tmb/1440+post+(c?kcalCurso(c,1):0);$('#ritmo').textContent=`Ahora gastas unas ${num(m,1)} kcal por minuto${c?' entrenando':post>.02?', con algo extra por tu último entrenamiento':', en reposo'}.`;
}
setInterval(()=>{if(!document.hidden&&($('#kt')||$('#live')))vivo()},1000);
const CS=['light-dark(#4a4042,#a89c9e)','light-dark(#c4122f,#e0405a)','light-dark(#2f6fe0,#5a92f2)','light-dark(#c9bfae,#6e6458)'];
function semana(){
 const h=hoyISO(),d=Array.from({length:7},(_,i)=>diaE(masDias(h,i-6))),M=Math.max(...d.map(x=>Math.max(x.total,x.tmb))),k=['reposo','ejer','post','mov'],hay=k.map(q=>d.some(x=>x[q]>=1)),s=ui.dia7;
 $('#sem').innerHTML=`<div class="lg">${CE.map((c,i)=>hay[i]?`<span><i style="background:${CS[i]}"></i>${c[0]}</span>`:'').join('')}</div><div class="col7">${d.map((x,j)=>`<button data-a="dia7" data-v="${j}" aria-pressed="${s===j}" aria-label="${fecha(x.f)}: ${num(x.total)} kcal" title="${k.map((q,i)=>x[q]>=1?CE[i][0]+': '+num(x[q]):'').filter(Boolean).join('\n')}"><span>${num(x.total)}</span>${[3,2,1,0].map(i=>x[k[i]]>=1?`<i style="height:${x[k[i]]/M*76}%;background:${CS[i]}"></i>`:'').join('')}<span class="sub">${j===6?'Hoy':aFecha(x.f).toLocaleDateString('es-CL',{weekday:'short'})}</span></button>`).join('')}</div>
 <details style="margin-top:14px" ${s!=null?'open':''}><summary>${s!=null?'Detalle del '+fecha(d[s].f):'Ver en tabla'}</summary><table><tr><th>Día</th>${CE.map((c,i)=>hay[i]?`<th>${['Reposo','Ejercicio','Después','Moverte'][i]}</th>`:'').join('')}<th>Total</th></tr>${(s!=null?[d[s]]:d).map(x=>`<tr><td>${fecha(x.f)}</td>${k.map((q,i)=>hay[i]?`<td>${num(x[q])}</td>`:'').join('')}<td><strong>${num(x.total)}</strong></td></tr>`).join('')}</table></details>`;
}
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
function demo(e){reposo(e);if(!quieto&&!e.noan&&!e.seg)iniciar(e,'demo');else{const b=$('[data-a=pausa]');if(b)b.textContent='Reproducir';if(e.noan||e.seg)b?.remove()}}
function pintar(arriba){
 parar();G.fin=null;const n=PRES[ui.vista]?ui.vista:'entrenar';document.body.dataset.v=n;PRES[n]();if(!$('.esc3'))F3.soltar?.();minis();
 $('#nav').innerHTML=TAB.map(([k,t])=>`<a href="#${k}" ${k===(n==='descanso'?'progreso':n)?'aria-current="page"':''}>${IC[k]}${t}</a>`).join('');if(arriba)scrollTo(0,0);
}
function ruta(){const h=location.hash.slice(1);ui.suma=false;if(h.startsWith('ej-')&&(porId[h.slice(3)]||doc(h.slice(3)))){ui.vista='ejercicios';ui.ej=h.slice(3)}else{ui.ej=null;ui.vista=TAB.some(t=>t[0]===h)||h==='perfil'||h==='descanso'?h:'entrenar'}pintar(true)}
const ir=h=>{if(location.hash==='#'+h)ruta();else location.hash=h};

// ---- Descanso entre series
let finD=0,tD=0,sonoD=false;
function descansar(s){finD=Date.now()+s*1000;sonoD=false;clearInterval(tD);tD=setInterval(ticD,250);ticD()}
function ticD(){const r=Math.ceil((finD-Date.now())/1000);$('#desc').hidden=false;if(r<=0){if(!sonoD){sonoD=true;bip(900,.5);$('#dt').textContent='A la siguiente'}if(r<-6)cerrarD()}else $('#dt').textContent=`Descansa ${Math.floor(r/60)}:${String(r%60).padStart(2,'0')}`}
function cerrarD(){clearInterval(tD);$('#desc').hidden=true}

const modRut=f=>{const r=JSON.parse(JSON.stringify(rutina())),ses=sesiones().sort((a,b)=>a.t-b.t).at(-1),i=Math.min(ui.dia??(ses?(ses.d+1)%r.dias.length:0),r.dias.length-1);ui.dia=i;f(r.dias[i].ej,r);guardar('rutina',r);pintar()};
const modCur=f=>{const c=JSON.parse(JSON.stringify(curso()));f(c,c.ej[c.i]);guardar('curso',c)};
const modPer=o=>guardar('perfil',{...perfil(),...o});
// Agregar a la rutina una guía recién creada la guarda primero
function AC_guardaNueva(){const q=ui.ia,r=q.r,k='m-'+Date.now();guardar(k,{t:Date.now(),nombre:r.nombre||porId['m-0'].n,id:null,ej:armaEj(k,r.nuevo),ajustes:r.ajustes,cuidado:r.cuidado,foto:q.foto||null});registrar();q.guardada=1;ui.ej=k;history.replaceState(null,'','#ej-'+k)}
function leeSerie(j){const g=id=>leeNum($(id+j).value);return{kg:g('#kg')||0,r:g('#re'),rir:g('#ri')}}
const AC={
 ir:x=>ir(x),dia:x=>{ui.dia=+x;ui.cambia=null;pintar()},editar(){ui.edita=!ui.edita;ui.cambia=null;pintar()},
 ver:x=>ir('ej-'+x),volver(){ir('ejercicios')},mus(x){ui.mus=ui.mus===x?'':x;$('#fm').value=ui.mus;if(F3.listo)F3.anatomia(ui.mus?{[ui.mus]:1}:{});else $('#e3m').innerHTML=mapa(ui.mus?{[ui.mus]:1}:{});filtrar();aviso(ui.mus?`${MUS[ui.mus]}: mira los ejercicios abajo`:'Se muestran todos los músculos')},
 traer(){ir('progreso');setTimeout(()=>{const t=$('#resp');t.closest('details').open=true;t.scrollIntoView({block:'center'});t.focus()},120)},
 vista(x,b){F3.ver(x);$$('.vis [data-a=vista]').forEach(q=>q.setAttribute('aria-pressed',q===b))},
 // Números sobre la máquina; el movimiento se detiene mientras se leen, salvo en una serie guiada
 ajuste(x,b){const l=$('#aj'),v=l.hidden,e=G.e;if(!e||!F3.listo)return;if(v&&$('#mal')?.dataset.i)AC.mal($('#mal').dataset.i);l.hidden=!v;b.setAttribute('aria-pressed',v);b.textContent=v?'Ver movimiento':'Ajustar máquina';const guia=G.on&&G.modo==='guia';if(!guia){if(v){parar();poner(e.st==='e'?1:0);$('#cta').textContent='Antes de empezar'}else iniciar(e,'demo')}F3.ajuste(v)},
 mal(x){const e=G.e,h=$('#mal');if(!e||!h||!F3.listo)return;if($('#aj')&&!$('#aj').hidden)AC.ajuste('',$('.vis [data-a=ajuste]'));const l=Object.keys(MAL[e.id]||{}),a=h.dataset.i||'',i=x!==undefined&&x!==''?(a===x?'':x):l[l.indexOf(a)+1]??'';h.dataset.i=i;h.textContent=i?'Así no: '+e.err[i]:'';h.parentElement.classList.toggle('no',!!i);F3.mal(i?MAL[e.id][i]:'');
  const b=$('.vis [data-a=mal]');if(b){b.textContent=!i?'Ver un error':l.at(-1)===i?'Ver bien hecho':'Ver otro error';b.setAttribute('aria-pressed',!!i)}
  if(i&&!G.on)iniciar(e,'demo');if(x)$('#e3').scrollIntoView({behavior:quieto?'auto':'smooth',block:'center'})},
 lento(x,b){const n=performance.now(),v=G.vel;G.vel=v<1?1:.4;G.t0=n-(n-G.t0)*v/G.vel;b.setAttribute('aria-pressed',G.vel<1)},
 marcasf(){for(const k in EQ){const c=$('#equipo-'+k);if(c)c.checked=['barra','mancuernas','banco','poleas','maquinas'].includes(k)}aviso('Marcado. Quita lo que no quieras usar.')},
 crear(){$('#crear').scrollIntoView({behavior:quieto?'auto':'smooth'})},dia7(x){ui.dia7=ui.dia7===+x?null:+x;semana()},
 preguntar(){const q=ui.q.trim();if(q.length<3)return aviso('Escribe el nombre de la máquina.');reconocer(null,q)},quitaia(){ui.ia?.ctl?.abort();ui.ia=null;pintaIA()},
 guardamaq(){const q=ui.ia,r=q.r,k='m-'+Date.now();guardar(k,{t:Date.now(),nombre:r.nombre||porId[r.ids[0]||'m-0'].n,id:r.ids[0]||null,ej:r.nuevo?armaEj(k,r.nuevo):null,ajustes:r.ajustes,cuidado:r.cuidado,foto:q.foto||null});registrar();q.guardada=1;const y=scrollY;PRES.ejercicios();scrollTo(0,y);aviso('Guardada en Mis máquinas')},
 borramaq(x){const a=doc(x);guardar(x,{...a,oculta:1});ir('ejercicios');aviso('Máquina quitada',()=>{guardar(x,{...a,oculta:0});pintar()})},
 suma(){ui.suma=!ui.suma;const y=scrollY;pintar();scrollTo(0,y)},
 sumar(x){let id=porId[ui.ej]?ui.ej:doc(ui.ej).id;if(id==='m-0'){AC_guardaNueva();id=ui.ej}const a=rutina(),r=JSON.parse(JSON.stringify(a)),e=porId[id],d=r.dias[x];d.ej.push({id,s:3,...receta(e,perfil(),false)});guardar('rutina',r);ui.suma=false;pintar();aviso(`Agregado a ${d.n}`+(conEquipo(e,perfil())?'':'. Ojo: usa equipo que no marcaste en tu perfil'),()=>{guardar('rutina',a);pintar()})},
 bt:conectarBT,soltarbt(){const d=BT.d;BT.on=false;BT.v=0;BT.d=null;d?.gatt.disconnect();luz?.release?.();pintar()},quitaimp(){ui.imp=null;pintaImp()},
 guardaimp(){const i=ui.imp,nue=i.act.filter(a=>!a.ya);let n=0;nue.forEach((a,j)=>{const c=$('#im'+j);if(c&&!c.checked)return;n++;if(a.ses){const s=doc(a.ses);guardar(a.ses,{...s,min:a.min,kcal:a.kcal,pulso:a.pulso||s.pulso||null,src:'reloj'})}else guardar('a-'+a.t,{tipo:a.tipo,t:a.t,min:a.min,kcal:a.kcal,pulso:a.pulso,km:a.km,src:'reloj'})});
  for(const f in i.dias){const a=doc('d-'+f)||{f},x=i.dias[f],q={...a};let c=0;for(const k of['peso','sueno'])if(x[k]&&!a[k]){q[k]=x[k];c=1}for(const k of['act','pasos','fcr'])if(x[k]&&a[k]!==x[k]){q[k]=x[k];c=1}if(c)guardar('d-'+f,q)}ui.imp=null;pintar();aviso(`${n} ${n===1?'entrenamiento guardado':'entrenamientos guardados'}`)},
 borraact(x){const a=doc(x);borrar(x);pintar();aviso('Actividad borrada',()=>{guardar(x,a);pintar()})},
 menos:x=>modRut(e=>{e[x].s=Math.max(1,e[x].s-1)}),mas:x=>modRut(e=>{e[x].s=Math.min(8,e[x].s+1)}),sube:x=>modRut(e=>{e.splice(x-1,0,e.splice(x,1)[0])}),
 quitar(x){const a=rutina();modRut(e=>e.splice(x,1));aviso('Ejercicio quitado',()=>{guardar('rutina',a);pintar()})},
 cambiar(x){ui.cambia=ui.cambia===+x?null:+x;pintar()},pon(x,b){const j=+b.dataset.j;ui.cambia=null;modRut(e=>{e[j]={id:x,s:e[j].s,...receta(porId[x],perfil(),j<2)}})},
 recrear(){const a=rutina();guardar('rutina',crearRutina(perfil()));ui.dia=null;ui.edita=false;pintar(true);aviso('Rutina nueva creada',()=>{guardar('rutina',a);pintar()})},
 empezar(x){const r=rutina(),d=r.dias[x],des=recuperacion(regs(),sesiones(),perfil(),r).activa;if(!d.ej.length)return aviso('Este día no tiene ejercicios. Agrega uno en Editar rutina.');guardar('curso',{d:+x,n:d.n,f:hoyISO(),t:Date.now(),m:[Date.now()],i:0,des,ej:d.ej.map(i=>({...(des?enDescarga(i):i),s0:i.s,sets:[]}))});pintar(true)},
 guia(){const c=curso(),r=c.ej[c.i],e=porId[r.id];const j=[...Array(20).keys()].find(j=>!r.sets[j]?.ok);
  const fin=n=>{const q=$('#re'+j);if(q){q.value=n;q.dispatchEvent(new Event('input',{bubbles:true}))}$('#ctl').innerHTML='<button class="p" data-a="guia">Guiar serie</button><button data-a="verdemo">Ver movimiento</button>';aviso(unil(e)?'Haz el otro lado y luego marca Listo.':`Corrige las ${e.seg?'segundos':'repeticiones'} si hace falta y marca Listo.`.replace('las segundos','los segundos'))};
  AC.finguia=()=>{const n=G.rep;parar();$('#cta').textContent='';reposo(e);n>0?fin(n):pintar()};
  $('#ctl').innerHTML='<button class="p" data-a="finguia">Terminar serie</button>';cerrarD();$('.hero').scrollIntoView();iniciar(e,'guia',r.hi,fin);modLocal(c=>{(c.m??=[c.t]).push(Date.now())})},
 verdemo(b){const e=porId[curso().ej[curso().i].id];if(G.on){parar();reposo(e);$('#cta').textContent=''}else iniciar(e,'demo')},
 pausa(x,b){if(G.on){parar();b.textContent='Reproducir'}else{iniciar(porId[ui.ej],'demo');b.textContent='Pausar'}},
 ok(j,b){const s=leeSerie(j),ya=curso().ej[curso().i].sets[j]?.ok;if(!ya&&!(s.r>0&&s.r<=600)){aviso('Anota cuántas hiciste antes de marcar la serie.');return $('#re'+j).focus()}
  if(!ya&&(s.kg<0||s.kg>600||(s.rir!==null&&(s.rir<0||s.rir>10))))return aviso('Revisa los números: kilos hasta 600 y reserva de 0 a 10.');
  let des;modCur((c,r)=>{while(r.sets.length<=j)r.sets.push({});r.sets[j]={...s,ok:!ya};des=r.des;(c.m??=[c.t]).push(Date.now())});const y=scrollY;pintar();scrollTo(0,y);if(!ya)descansar(des)},
 serie(){modCur((c,r)=>{r.s++});pintar()},paso(x){modCur(c=>{c.i+=+x});pintar(true)},salta(x){modCur(c=>{c.i=+x});pintar(true)},
 terminar(){const c=curso(),ej=c.ej.map(x=>({id:x.id,lo:x.lo,hi:x.hi,sets:x.sets.filter(y=>y&&y.ok).map(({kg,r,rir})=>({kg,r,rir}))})).filter(x=>x.sets.length);if(!ej.length)return aviso('No hay series marcadas como hechas.');const p=perfil(),min=Math.max(1,Math.round(minActivos(c.m||[c.t],Date.now()))),kcal=Math.round(netoMET(metSesion(ej),pesoHoy(),min));guardar('s-'+c.t,{f:c.f,t:c.t,d:c.d,n:c.n,des:!!c.des,ej,min,kcal,pulso:c.pu?.[1]>5?Math.round(c.pu[0]/c.pu[1]):null});borrar('curso');cerrarD();ui.dia=null;aviso(sinKcal(p)?`Sesión guardada: ${min} minutos`:`Sesión guardada: ${min} minutos y ${num(kcal)} kcal. Sigue contando lo de después.`);ir(sinKcal(p)?'progreso':'energia')},
 descartar(){const c=curso();borrar('curso');cerrarD();pintar(true);aviso('Sesión descartada',()=>{guardar('curso',c);pintar(true)})},
 fase:x=>{if(x!==perfil().fase)modPer({fase:x,ajDesde:hoyISO()});pintar()},comidas:x=>{ui.comidas=+x;pintar()},ajustar:x=>{modPer({ajuste:(perfil().ajuste||0)+ +x,ajDesde:hoyISO()});pintar();aviso('Ajuste aplicado. Se vuelve a evaluar en 14 días.')},sinajuste(){modPer({ajuste:0});pintar()},
 descarga(){modPer({descarga:hoyISO(),bloque:masDias(hoyISO(),7)});pintar()},findescarga(){modPer({descarga:null,bloque:hoyISO()});pintar()},
 editadia(x){ui.fecha=x;pintar(true)},borradia(x){const a=doc('d-'+x);borrar('d-'+x);pintar();aviso('Día borrado',()=>{guardar('d-'+x,a);pintar()})},
 borrases(x){const a=doc(x);borrar(x);pintar();aviso('Sesión borrada',()=>{guardar(x,a);pintar()})},todo(){ui.todo=1;pintar()},
 salto:x=>{modPer({paso:+x});pintar();aviso('Salto de carga guardado')},
 copiar(){const t=JSON.stringify(D);$('#resp').value=t;navigator.clipboard?.writeText(t).then(()=>aviso('Datos copiados'),()=>{$('#resp').select();aviso('Selecciona el texto y cópialo')})},
 restaurar(){try{const x=JSON.parse($('#resp').value);let n=0;for(const k in x)if(/^m-/.test(k)&&x[k].ej){const e=armaEj(k,x[k].ej);if(e)porId[k]??=e}for(const k in x)if(limpio(k,x[k])&&!(D[k]&&D[k].u>=x[k].u)){D[k]=x[k];subir(k);n++}local();pintar();aviso(`${n} registros recuperados`)}catch{aviso('Ese texto no es un respaldo válido.')}},
 sonido(x,b){sonido=!sonido;b.setAttribute('aria-pressed',sonido);if(sonido)bip(700)},
 mas30(){finD=Math.max(finD,Date.now())+30000;sonoD=false;ticD()},saltar:cerrarD
};
// Un respaldo ajeno solo entra si tiene la forma esperada
function limpio(k,o){if(!o||typeof o.u!=='number')return false;if(o.del)return/^(perfil|rutina|curso|[sdam]-[\d-]+)$/.test(k);
 const n=x=>x===null||x===undefined||typeof x==='number',ej=l=>Array.isArray(l)&&l.every(x=>porId[x.id]&&(!x.sets||x.sets.every(y=>n(y.kg)&&n(y.r)&&n(y.rir))));
 if(/^a-\d+$/.test(k))return!!TIPO[o.tipo]&&[o.t,o.min,o.kcal].every(x=>typeof x==='number')&&n(o.pulso)&&n(o.km);if(/^m-\d+$/.test(k))return typeof o.nombre==='string'&&(!o.foto||FOTO.test(o.foto))&&(o.ej?!!armaEj(k,o.ej):!!porId[o.id])&&Array.isArray(o.ajustes);
 return k==='perfil'?!!OBJ[o.objetivo]&&Array.isArray(o.equipo)&&Array.isArray(o.molestias)&&[o.edad,o.peso,o.estatura,o.dias,o.nivel].every(x=>typeof x==='number'):k==='rutina'?Array.isArray(o.dias)&&o.dias.every(d=>ej(d.ej)):k==='curso'?ej(o.ej)&&!!o.ej[o.i]:/^s-\d+$/.test(k)?ej(o.ej)&&n(o.min)&&n(o.kcal)&&n(o.pulso)&&typeof o.t==='number'&&/^\d{4}-\d\d-\d\d$/.test(o.f):/^d-\d{4}-\d\d-\d\d$/.test(k)&&o.f===k.slice(2)&&[o.peso,o.sueno,o.kcal,o.prot,o.act,o.pasos,o.fcr].every(n)}
document.addEventListener('click',ev=>{
 if(!audio)try{audio=new(window.AudioContext||webkitAudioContext)()}catch{}audio?.resume?.();
 const b=ev.target.closest('[data-a]');if(b&&!b.disabled)AC[b.dataset.a]?.(b.dataset.v,b)});
document.addEventListener('input',ev=>{const t=ev.target;
 if(t.id==='q'){ui.q=t.value;filtrar()}
 if(t.dataset.s&&curso()){const j=+t.dataset.j;modLocal((c,r)=>{while(r.sets.length<=j)r.sets.push({});r.sets[j][t.dataset.s]=leeNum(t.value)})}
 borrador(t.form)});
let tb;function modLocal(f){const c=JSON.parse(JSON.stringify(curso()));f(c,c.ej[c.i]);D.curso={...c,u:Date.now()};local();clearTimeout(tb);tb=setTimeout(()=>subir('curso'),1500)}
document.addEventListener('change',ev=>{const t=ev.target;
 if(t.id==='fm'){ui.mus=t.value;cuerpo();filtrar()}if(t.id==='foto'&&t.files[0]){reconocer(t.files[0]);t.value=''}if(t.id==='capt'&&t.files[0]){leeCaptura(t.files[0]);t.value=''}if(t.id==='arch'&&t.files.length){importar([...t.files]);}if(t.id==="feq"){ui.eq=t.value;filtrar()}if(t.id==='graf'){ui.graf=t.value;pintar()}
 if(t.id==='f'&&t.value){ui.fecha=t.value;pintar()}if(t.id==='nuevo'&&t.value)modRut(e=>{const x=porId[t.value];e.push({id:x.id,s:3,...receta(x,perfil(),false)})})});
// Lo escrito y no guardado sobrevive a una recarga por actualización
function borrador(f){if(!f)return;window.claude?.hot?.snapshot?.(()=>({id:f.id,c:[...f.elements].filter(x=>x.id).map(x=>({i:x.id,v:x.type==='checkbox'?x.checked:x.value}))}))}
document.addEventListener('submit',ev=>{ev.preventDefault();const f=ev.target;if(f.id==='fq'){document.activeElement?.blur();if(enClaude&&!$('#res .ej')&&ui.q.trim())AC.preguntar();else $('#lista').scrollIntoView({behavior:quieto?'auto':'smooth'});return}const er=$('p#fe'),mal=(t,x)=>{er.textContent=t;er.hidden=false;x?.focus()};
 const o={};for(const x of f.elements){if(!x.name||x.type==='checkbox')continue;const nom=x.labels[0]?.firstChild?.textContent;
  if(x.required&&!x.value)return mal(`Falta completar: ${nom}.`,x);
  if(x.dataset.min){const n=leeNum(x.value);if(x.value.trim()&&(n===null||n<+x.dataset.min||n>+x.dataset.max))return mal(`${nom}: escribe un número entre ${x.dataset.min} y ${x.dataset.max}.`,x);o[x.name]=n}else o[x.name]=x.value}
 if(f.id==='fp'){const m=n=>$$(`[name=${n}]:checked`).map(x=>x.value),nuevo=!rutina(),a=perfil()||{};const p={...a,...o,nivel:+o.nivel,dias:+o.dias,minutos:+o.minutos,equipo:m('equipo'),molestias:m('molestias'),cuidado:$('#cuidado').checked};delete p.del;if(!p.equipo.length)return mal('Marca al menos un tipo de equipo, o Peso corporal.',$('#equipo-barra'));
  const antes=rutina(),cambia=antes&&['objetivo','nivel','dias','minutos','equipo','molestias'].some(k=>String(a[k])!==String(p[k]));
  guardar('perfil',p);if(nuevo||cambia){guardar('rutina',crearRutina(p));ui.dia=null}aviso(nuevo?'Rutina creada':cambia?'Rutina rehecha con tus cambios':'Perfil guardado',cambia?()=>{guardar('perfil',a);guardar('rutina',antes);pintar()}:null);ir('entrenar')}
 if(f.id==='fd'){const d=$('#f').value;if(!d||d>hoyISO())return mal('Elige una fecha de hoy o anterior.');const q={...(doc('d-'+d)||{}),f:d,sueno:o.sueno,peso:o.dpeso,energia:+o.energia||null,molestia:+o.molestia||null,kcal:o.kcal,prot:o.prot};if(!Object.entries(q).some(([k,x])=>k!=='f'&&x))return mal('Escribe al menos un dato.');guardar('d-'+d,q);ui.fecha=null;pintar();aviso('Día guardado')}
 if(f.id==='fa'){const d=$('#afecha').value;if(!d||d>hoyISO())return mal('Elige una fecha de hoy o anterior.');const p=perfil(),kg=pesoHoy(),hr=$('#ahora').value||(d===hoyISO()?null:'12:00'),t=hr?aFecha(d).getTime()+(+hr.slice(0,2)*60+ +hr.slice(3))*6e4:Date.now()-o.amin*6e4;if(t>Date.now())return mal('La hora de inicio aún no llega.');const a={tipo:o.atipo,t,min:o.amin,kcal:o.akcal||null,total:!!$('#atotal')?.checked,pulso:o.apulso||null,km:ui.act?.km||null},k='a-'+t,s=ui.act?.reloj&&a.tipo==='fuerza'?coincide(a,sesiones()):null,kc=kcalNeta(a,p,kg);if(s)guardar(s.k,{...doc(s.k),min:a.min,kcal:kc,pulso:a.pulso||s.pulso||null,src:'reloj'});else guardar(k,{tipo:a.tipo,t,min:a.min,kcal:kc,pulso:a.pulso,km:a.km,...(ui.act?.reloj?{src:'reloj'}:{})});ui.act=null;pintar();aviso(s?'Tu sesión quedó con los datos del reloj':'Actividad guardada')}
});
addEventListener('hashchange',ruta);
let tr,anc=innerWidth;addEventListener('resize',()=>{if(innerWidth===anc)return;anc=innerWidth;clearTimeout(tr);tr=setTimeout(()=>{if(ui.vista==='progreso')pintar()},200)});
$('#bson').setAttribute('aria-pressed',sonido);
// El cuerpo en 3D llega después del contenido; mientras tanto se ve la figura plana
{const t=document.createElement('script');t.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/0.150.1/three.min.js';t.onload=()=>{try{if(!F3.iniciar())return}catch{F3.listo=false;return}if($('#e3m'))cuerpo();else if(G.e)poner(G.on?1:G.e.st==='e'?1:0);$$('.mini[data-m]').forEach(x=>x.textContent='');minis()};document.head.append(t)}
registrar();ruta();conectar();
window.claude?.hot?.ready?.(d=>{const f=d?.id&&document.getElementById(d.id);if(f)for(const x of d.c||[]){const e=document.getElementById(x.i);if(e&&e.type!=='date'){if(e.type==='checkbox')e.checked=x.v;else e.value=x.v}}});
// Instalable y sin conexión, solo en su propia dirección
if(!enClaude&&self===top&&location.protocol==='https:'&&!/claude/.test(location.hostname)){for(const[a,b]of[['manifest','manifest.webmanifest'],['apple-touch-icon','icono-192.png'],['icon','icono-192.png']]){const l=document.createElement('link');l.rel=a;l.href=b;document.head.append(l)}navigator.serviceWorker?.register('sw.js').catch(()=>{})}
}
