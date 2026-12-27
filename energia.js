// Gasto de calorías (reposo, ejercicio, después) y lectura de archivos del reloj. Sin pantalla: se prueba con pruebas.js.
// MET del 2024 Adult Compendium of Physical Activities (códigos en el comentario).
const TIPO={fuerza:['Pesas',3.5],caminar:['Caminata',3.8],rapido:['Caminata rápida',4.8],trotar:['Trote',7.5],correr:['Correr (unos 9,5 km/h)',9.3],bici:['Bicicleta',7],eliptica:['Elíptica',5],escaladora:['Escaladora',9.3],remo:['Remo en máquina',5],nadar:['Natación',5.8],cuerda:['Saltar la cuerda',11],hiit:['Intervalos (HIIT)',7],futbol:['Fútbol',7],basquet:['Básquetbol',7.5],tenis:['Tenis',6.8],yoga:['Yoga',2.3],otro:['Otra actividad',3.5]};
// 02052 (5,0) sentadillas y peso muerto; 02054 (3,5) varios ejercicios de 8 a 15; 02056 (3,0) peso corporal
const metEj=e=>e.met?e.met:!e.eq.length?3:e.k==='c'&&['rodilla','uni','bisagra','gluteo'].includes(e.pt)?5:3.5;
function metSesion(ej){let a=0,n=0;for(const x of ej){const e=porId[x.id],s=x.sets?x.sets.length:x.s;if(e&&s){const w=e.car?s*(x.sets?x.sets.reduce((q,y)=>q+(+y.r||0),0)/s:(e.seg[0]+e.seg[1])/2)/3:s;a+=metEj(e)*w;n+=w}}return n?a/n:3.5}
// 1 MET equivale a 1 kcal por kilo por hora. Se resta 1 MET para no contar dos veces el reposo.
const netoMET=(met,kg,min)=>Math.max(0,met-1)*kg*min/60;
// Keytel 2005 (kJ/min, gasto total). Hecha con ejercicio continuo de 57 a 90% del pulso máximo.
const keytel=(p,pulso,kg)=>Math.max(0,(p.sexo==='h'?-55.0969+.6309*pulso+.1988*kg+.2017*p.edad:-20.4022+.4472*pulso-.1263*kg+.074*p.edad)/4.184);
const tmbDe=(p,kg=p.peso)=>10*kg+6.25*p.estatura-5*p.edad+(p.sexo==='h'?5:-161);
const EPOC=[.06,.10,.15];
// Reparto del gasto posterior en el tiempo: supuesto de la app (la mayor parte en las primeras horas, todo en unas 24)
const epocF=h=>h<=0?0:Math.min(1,(1-Math.exp(-h/6))/(1-Math.exp(-4)));
// Minutos activos: las pausas largas no suman
function minActivos(marcas,ahora,tope=6){if(!marcas?.length)return 0;const m=[...marcas].sort((a,b)=>a-b);if(ahora)m.push(ahora);let s=0;for(let i=1;i<m.length;i++)s+=Math.max(0,Math.min(tope,(m[i]-m[i-1])/6e4));return s}
// Sesiones antiguas o sin tiempo: series por segundos de trabajo más descanso
const minSesion=s=>s.min??Math.round(s.ej.reduce((a,x)=>{const e=porId[x.id];return a+(e?x.sets.reduce((b,y)=>b+(e.car?y.r*60:e.seg?y.r:y.r*segRep(e))+100,0)/60:0)},0));
const kcalSesion=(s,p,kg)=>s.kcal??netoMET(metSesion(s.ej),kg,minSesion(s));
const finDe=(t,min)=>t+min*6e4;

// Todo el ejercicio de un día, con su término, listo para sumar
function ejercicios(ses,act,p,kg){return[...ses.map(s=>({t:s.t,min:minSesion(s),kcal:kcalSesion(s,p,kg),n:s.n,k:s.k,src:s.src,pulso:s.pulso,ses:1})),...act.map(a=>({t:a.t,min:a.min,kcal:a.kcal,n:TIPO[a.tipo]?.[0]||'Actividad',k:a.k,src:a.src,pulso:a.pulso,km:a.km}))].sort((a,b)=>a.t-b.t)}
function energiaDia(f,ejs,p,kg,ahora=Date.now(),dia){
 const ini=aFecha(f).getTime(),fin=aFecha(masDias(f,1)).getTime(),corte=Math.max(ini,Math.min(ahora,fin)),tmb=tmbDe(p,kg);
 const reposo=tmb*(corte-ini)/(fin-ini);let ejer=0,post=0;const deHoy=[];
 for(const x of ejs){if(x.t>=ini&&x.t<fin&&x.t<=ahora){ejer+=x.kcal;deHoy.push(x)}const e=finDe(x.t,x.min);if(!x.vivo)post+=x.kcal*EPOC[1]*(epocF((corte-e)/36e5)-epocF((ini-e)/36e5))}
 const mov=dia?.act?Math.max(0,dia.act-ejer):0;
 return{f,tmb,reposo,ejer,post,mov,total:reposo+ejer+post+mov,deHoy};
}

// ---- Archivos del reloj. Todos devuelven {tipo,t,min,kcal,total,pulso,km}; total:true = las calorías incluyen el reposo
const tipoDe=s=>{s=String(s||'').toLowerCase();for(const[r,k]of[[/strength|weight|pesas|fuerza|musculac/,'fuerza'],[/ellipt|elipt/,'eliptica'],[/stair|escal/,'escaladora'],[/row|remo/,'remo'],[/swim|nata|nadar/,'nadar'],[/hik|walk|camin|sender/,'caminar'],[/run|jog|corr|trot|carrera/,'trotar'],[/bik|cycl|cicl|bici|spinning/,'bici'],[/jump|cuerda/,'cuerda'],[/interval|hiit/,'hiit'],[/soccer|futbol|fútbol/,'futbol'],[/basket|basquet|básquet/,'basquet'],[/tennis|tenis/,'tenis'],[/yoga|pilates/,'yoga']])if(r.test(s))return k;return'otro'};
const et=(x,t)=>{const m=x.match(new RegExp('<(?:\\w+:)?'+t+'[^>]*>\\s*([^<]*)','i'));return m?m[1].trim():null};
const trozos=(x,t)=>x.match(new RegExp('<(?:\\w+:)?'+t+'(?=[\\s>])[\\s\\S]*?</(?:\\w+:)?'+t+'>','gi'))||[];
const prom=l=>l.length?Math.round(l.reduce((a,b)=>a+b,0)/l.length):null;
function leeTCX(x){return trozos(x,'Activity').map(a=>{const L=trozos(a,'Lap');let s=0,k=0,m=0,h=0,hs=0;for(const l of L){const d=+et(l,'TotalTimeSeconds')||0;s+=d;k+=+et(l,'Calories')||0;m+=+(l.replace(/<Track[\s\S]*<\/Track>/i,'').match(/<DistanceMeters>([\d.]+)/i)?.[1]||0);const b=l.match(/<AverageHeartRateBpm[^>]*>\s*<Value>\s*(\d+)/i);if(b){h+=+b[1]*d;hs+=d}}
 return{tipo:tipoDe(a.match(/Sport="([^"]*)"/i)?.[1]),t:Date.parse(et(a,'Id')||a.match(/StartTime="([^"]*)"/i)?.[1]),min:s/60,kcal:k||null,total:true,pulso:hs?Math.round(h/hs):null,km:m?m/1000:null}}).filter(a=>a.t&&a.min)}
function leeGPX(x){return trozos(x,'trk').map(t=>{const T=[...t.matchAll(/<time>([^<]+)/gi)].map(m=>Date.parse(m[1])).filter(Boolean),H=[...t.matchAll(/<(?:\w+:)?hr>\s*(\d+)/gi)].map(m=>+m[1]),P=[...t.matchAll(/<trkpt[^>]*?lat="([-\d.]+)"[^>]*?lon="([-\d.]+)"/gi)].map(m=>[+m[1],+m[2]]);let km=0;for(let i=1;i<P.length;i++){const r=Math.PI/180,a=Math.sin((P[i][0]-P[i-1][0])*r/2)**2+Math.cos(P[i][0]*r)*Math.cos(P[i-1][0]*r)*Math.sin((P[i][1]-P[i-1][1])*r/2)**2;km+=12742*Math.asin(Math.sqrt(a))}
 return{tipo:tipoDe(et(t,'type')||et(t,'name')),t:T[0],min:T.length>1?(T.at(-1)-T[0])/6e4:0,kcal:null,total:true,pulso:prom(H),km:km||null}}).filter(a=>a.t&&a.min)}
// FIT (Garmin, Coros, Wahoo, Suunto): basta con el mensaje «session»
function leeFIT(buf){
 const d=new DataView(buf),h=d.getUint8(0),fin=Math.min(buf.byteLength,h+d.getUint32(4,true)),def={},out=[],pul=[];if(String.fromCharCode(d.getUint8(8),d.getUint8(9),d.getUint8(10),d.getUint8(11))!=='.FIT')throw Error('fit');let i=h;
 const val=(o,n,le)=>n===1?(x=>x===255?null:x)(d.getUint8(o)):n===2?(x=>x===65535?null:x)(d.getUint16(o,le)):n===4?(x=>x===4294967295?null:x)(d.getUint32(o,le)):null;
 while(i<fin){const c=d.getUint8(i++);let l,comp=false;if(c&128){l=(c>>5)&3;comp=true}else l=c&15;
  if(!comp&&c&64){i++;const le=d.getUint8(i++)===0,g=d.getUint16(i,le);i+=2;const n=d.getUint8(i++),F=[];for(let j=0;j<n;j++,i+=3)F.push([d.getUint8(i),d.getUint8(i+1)]);let dev=0;if(c&32){const m=d.getUint8(i++);for(let j=0;j<m;j++,i+=3)dev+=d.getUint8(i+1)}def[l]={g,le,F,dev};continue}
  const D=def[l];if(!D)throw Error('fit');const o={};for(const[n,s]of D.F){if(D.g===18||D.g===20)o[n]=val(i,s,D.le);i+=s}i+=D.dev;
  if(D.g===20&&o[3])pul.push(o[3]);
  if(D.g===18&&o[2]!=null){const S={1:'trotar',2:'bici',5:'nadar',7:'futbol',6:'basquet',8:'tenis',10:'fuerza',11:'caminar',17:'caminar',15:'remo',4:'otro',62:'hiit'}[o[5]]||'otro',sub=o[6];out.push({tipo:sub===20?'fuerza':sub===15?'eliptica':sub===16?'escaladora':sub===14?'remo':sub===43?'yoga':S==='fuerza'&&sub!=null&&sub!==0&&sub!==20?'otro':S,t:(o[2]+631065600)*1000,min:(o[8]??o[7]??0)/6e4,kcal:o[11]||null,total:true,pulso:o[16]||null,km:o[9]?o[9]/1e5:null})}}
 for(const a of out)a.pulso??=prom(pul);return out.filter(a=>a.min>0);
}
// Salud de Apple: el archivo pesa cientos de MB, así que se lee por trozos y solo desde la fecha pedida
function lectorApple(desde){
 let r='';const act=[],dias={},pasos={},at=(s,k)=>s.match(new RegExp('\\b'+k+'="([^"]*)"'))?.[1],ms=s=>Date.parse(String(s).replace(/^(\S+) (\S+) ([+-]\d\d)(\d\d)$/,'$1T$2$3:$4')),D=f=>dias[f]??={};
 const una=s=>{const ty=at(s,'type')||'',ini=at(s,'startDate')||at(s,'dateComponents')||'',f=ini.slice(0,10);if(f<desde)return;
  if(s.startsWith('<Workout')){const dur=+at(s,'duration')||0,u=at(s,'durationUnit');const est=k=>{const m=s.match(new RegExp('<WorkoutStatistics[^>]*'+k+'"[^>]*>'));return m?m[0]:''};const e=est('ActiveEnergyBurned'),kj=x=>/kj/i.test(x)?1/4.184:1;
   const kc=e?+at(e,'sum')*kj(at(e,'unit')):+at(s,'totalEnergyBurned')*kj(at(s,'totalEnergyBurnedUnit'))||null,h=est('HeartRate'),k=est('DistanceWalkingRunning')||est('DistanceCycling');
   act.push({tipo:tipoDe((at(s,'workoutActivityType')||'').replace('HKWorkoutActivityType','')),t:ms(ini),min:u==='s'?dur/60:u==='hr'?dur*60:dur,kcal:kc||null,total:false,pulso:h?Math.round(+at(h,'average'))||null:null,km:k?+at(k,'sum')*(at(k,'unit')==='mi'?1.609:1):null})}
  else if(s.startsWith('<ActivitySummary')){const k=+at(s,'activeEnergyBurned')*(/kj/i.test(at(s,'activeEnergyBurnedUnit')||'')?1/4.184:1);if(k>0)D(f).act=Math.round(k)}
  else if(/StepCount$/.test(ty)){const q=pasos[f]??={},o=at(s,'sourceName')||'';q[o]=(q[o]||0)+ +at(s,'value')}
  else if(/BodyMass$/.test(ty)){const k=+at(s,'value')*(at(s,'unit')==='lb'?.4536:1);if(k>25&&k<350)D(f).peso=Math.round(k*10)/10}
  else if(/RestingHeartRate$/.test(ty))D(f).fcr=Math.round(+at(s,'value'));
  else if(/SleepAnalysis$/.test(ty)&&/Asleep/.test(at(s,'value')||'')){const a=ms(ini),b=ms(at(s,'endDate')),g=at(s,'endDate').slice(0,10);((D(g).sn??={})[at(s,'sourceName')||'']??=[]).push([a,b])}};
 return{mete(x){r+=x;let u=0;const re=/<(Workout)(?=\s)[\s\S]*?(?:<\/Workout>)|<(?:Record|ActivitySummary)\s[^>]*?>/g;
   // Un <Workout …/> sin hijos no tiene cierre: se cierra a mano para no tragarse lo que sigue
   r=r.replace(/<Workout\s([^>]*?)\/>/g,'<Workout $1></Workout>');let m;while(m=re.exec(r)){una(m[0]);u=re.lastIndex}
   const w=r.lastIndexOf('<Workout '),abierto=w>=u?w:-1;r=abierto>=0?r.slice(abierto):r.slice(Math.max(u,r.lastIndexOf('<')>=u?r.lastIndexOf('<'):r.length))},
  fin(){for(const f in pasos)D(f).pasos=Math.round(Math.max(...Object.values(pasos[f])));
   for(const f in dias){const s=dias[f].sn;if(!s)continue;delete dias[f].sn;dias[f].sueno=Math.round(Math.max(...Object.values(s).map(l=>{l.sort((a,b)=>a[0]-b[0]);let t=0,e=0;for(const[a,b]of l){if(b>e){t+=b-Math.max(a,e);e=b}}return t/36e5}))*10)/10;if(!(dias[f].sueno>0&&dias[f].sueno<=16))delete dias[f].sueno}
   return{act:act.filter(a=>a.t&&a.min>0),dias}}};
}
// ZIP mínimo: índice central y descompresión nativa del navegador
async function leeZip(file){
 const n=file.size,k=Math.min(n,66000),d=new DataView(await file.slice(n-k).arrayBuffer());let e=-1;for(let i=k-22;i>=0;i--)if(d.getUint32(i,true)===0x06054b50){e=i;break}if(e<0)throw Error('zip');
 const tam=d.getUint32(e+12,true),pos=d.getUint32(e+16,true),c=new DataView(await file.slice(pos,pos+tam).arrayBuffer()),out=[];let i=0;
 while(i+46<=c.byteLength&&c.getUint32(i,true)===0x02014b50){const met=c.getUint16(i+10,true),cs=c.getUint32(i+20,true),nl=c.getUint16(i+28,true),xl=c.getUint16(i+30,true),ml=c.getUint16(i+32,true),off=c.getUint32(i+42,true),nom=new TextDecoder().decode(new Uint8Array(c.buffer,c.byteOffset+i+46,nl));i+=46+nl+xl+ml;
  out.push({nom,async flujo(){const h=new DataView(await file.slice(off,off+30).arrayBuffer()),a=off+30+h.getUint16(26,true)+h.getUint16(28,true),s=file.slice(a,a+cs).stream();return met===8?s.pipeThrough(new DecompressionStream('deflate-raw')):s}})}
 return out}
// Pulso por Bluetooth: característica estándar 0x2A37
const leePulso=v=>v.getUint8(0)&1?v.getUint16(1,true):v.getUint8(1);
// Un entrenamiento del reloj que coincide con una sesión hecha en la app la completa, no la duplica
const coincide=(a,ses)=>ses.find(s=>a.t<finDe(s.t,minSesion(s)+20)&&finDe(a.t,a.min)>s.t-20*6e4);
const kcalNeta=(a,p,kg)=>{if(a.kcal)return Math.round(a.total?Math.max(0,a.kcal-tmbDe(p,kg)/1440*a.min):a.kcal);if(a.pulso>=90&&a.tipo!=='fuerza')return Math.round(Math.max(0,keytel(p,a.pulso,kg)-tmbDe(p,kg)/1440)*a.min);return Math.round(netoMET(TIPO[a.tipo][1],kg,a.min))};
if(typeof module!=='undefined')Object.assign(module.exports,{TIPO,metEj,netoMET,keytel,tmbDe,epocF,minActivos,energiaDia,ejercicios,leeTCX,leeGPX,leeFIT,lectorApple,leePulso,coincide,kcalNeta,kcalSesion,minSesion,tipoDe});
