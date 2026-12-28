// node pruebas.js
const fs=require('fs'),assert=require('assert');
const L=new Function('module',fs.readFileSync(__dirname+'/datos.js','utf8')+fs.readFileSync(__dirname+'/logica.js','utf8')+fs.readFileSync(__dirname+'/energia.js','utf8')+fs.readFileSync(__dirname+'/maquinas.js','utf8')+';return {...module.exports,MAL,AJU,MOV,V,EJ,EQ,ART,porId,PRIN}')({});
let n=0,peor={};const eqs=[['maquinas'],['poleas','maquinas'],['cuerpo'],[],['mancuernas'],['mancuernas','banco'],['fija'],Object.keys(L.EQ)];
for(const objetivo of['hipertrofia','fuerza','grasa','resistencia'])for(const nivel of[0,1,2])for(const dias of[2,3,4,5,6])for(const minutos of[30,45,60,75,90])for(const equipo of eqs)for(const molestias of[[],['rodilla'],['hombro'],['lumbar','rodilla']]){
 const p={objetivo,nivel,dias,minutos,equipo,molestias},r=L.crearRutina(p);n++;
 assert.equal(r.dias.length+r.vacios,dias);
 for(const d of r.dias){
  if(!d.ej.length)peor[`vacío ${equipo}|${molestias}|${dias}`]=1;
  assert.equal(new Set(d.ej.map(x=>x.id)).size,d.ej.length);
  if(L.minDia(d)>minutos)peor[`pasa ${objetivo} ${minutos}`]=Math.max(peor[`pasa ${objetivo} ${minutos}`]||0,L.minDia(d));
  for(const x of d.ej){const q=L.porId[x.id].eq;if(equipo.length){assert(q.every(k=>equipo.includes(k)));if(!q.length)assert(equipo.includes('cuerpo'))}assert(L.posible(L.porId[x.id],p));assert(x.s>=2&&x.s<=5);assert(x.lo<=x.hi)}
 }}
console.log(n,'rutinas',peor);
for(const[dias,min]of[[3,60],[4,60],[4,75],[6,60]]){const r=L.crearRutina({objetivo:'hipertrofia',nivel:1,dias,minutos:min,equipo:Object.keys(L.EQ),molestias:[]});
 console.log(dias,min,r.dias.map(d=>d.n+' '+L.minDia(d)+'min: '+d.ej.map(x=>x.id+'×'+x.s).join(' ')).join('\n  '),'\n ',JSON.stringify(L.volumen(r.dias)))}
{const p={objetivo:'hipertrofia',nivel:1,dias:4,minutos:75,equipo:['maquinas'],molestias:[]},r=L.crearRutina(p);assert.equal(r.faltan.length,0);console.log('SOLO MÁQUINAS\n',r.dias.map(d=>d.n+': '+d.ej.map(x=>L.porId[x.id].n+'×'+x.s).join(', ')).join('\n '))}
// Progresión
const it={id:'banca',s:3,lo:6,hi:10,rir:2},S=(f,kg,...r)=>({f,t:0,ej:[{id:'banca',sets:r.map(x=>({kg,r:x}))}]});
assert.equal(L.sugerir(it,[S('2026-01-01',60,10,10,10)]).kg,62.5);
assert.equal(L.sugerir(it,[S('2026-01-01',60,10,9,8)]).kg,60);
assert.equal(L.sugerir(it,[S('2026-01-01',60,6,5,4)]).kg,57.5);
assert.equal(L.sugerir(it,[S('2026-01-01',10,10,10,10)]).kg,10);
assert.equal(L.sugerir(it,[]).kg,null);
assert(L.estancado('banca',['01','04','08','11'].map(d=>S('2026-01-'+d,60,8,8,8))));
assert(!L.estancado('banca',[7,8,9,10].map((r,i)=>S('2026-01-0'+(i+1),60,r))));
// Nutrición: hombre 80 kg, 180 cm, 30 años => TMB 1780
const b={sexo:'h',edad:30,peso:80,estatura:180,actividad:'1.55',fase:'definicion',nivel:1};let u=L.nutricion(b);
assert.equal(u.tmb,1780);assert(Math.abs(u.kcal-(2759-572))<1);assert(Math.abs(u.pr*4+u.gr*9+u.ch*4-u.kcal)<1);assert(-u.ritmo/80>=.005&&-u.ritmo/80<=.01);
assert(L.nutricion({...b,edad:16}).alto);assert.equal(L.nutricion({...b,peso:55}).fase,'mantener');
for(const sexo of'hm')for(const edad of[18,40,75])for(const peso of[45,60,90,150])for(const estatura of[150,170,195])for(const fase of['mantener','definicion','volumen'])for(const actividad of['1.2','1.725'])for(const grasa of[0,30]){const x=L.nutricion({...b,sexo,edad,peso,estatura,fase,actividad,grasa});assert(x.ch>=0&&x.gr>0&&x.kcal>=x.tmb-1);assert(Math.abs(x.pr*4+x.gr*9+x.ch*4-x.kcal)<2,JSON.stringify(x))}
const w=Array.from({length:15},(_,i)=>({f:L.masDias('2026-01-01',i),peso:80-i*.05}));let t=L.tendencia(w);assert(Math.abs(t.sem+.35)<.001);
assert(L.ajusteKcal(t,u)<0&&L.ajusteKcal(t,u)>=-250);assert(L.tendencia(w.slice(0,5)).falta);
for(const e of L.EJ)if(!L.alternativas(e.id,{},false).length)console.log('sin alternativa',e.id);
// ---- Energía
const near=(a,b,t=.01)=>assert(Math.abs(a-b)<=t,a+' vs '+b);
near(L.netoMET(3.5,80,60),200);near(L.keytel({sexo:'h',edad:30},150,80),(-55.0969+94.635+15.904+6.051)/4.184);near(L.epocF(24),1);assert.equal(L.epocF(-1),0);
near(L.minActivos([0,3*6e4,30*6e4],31*6e4),3+6+1);
{const P={sexo:'h',edad:30,peso:80,estatura:180},f='2026-03-10',m=h=>new Date(2026,2,10,h).getTime(),x=[{t:m(10),min:60,kcal:200,n:'x'}];
 let d=L.energiaDia(f,x,P,80,m(12));near(d.reposo,890);near(d.ejer,200);assert(d.post>0&&d.post<20);
 const a=L.energiaDia(f,x,P,80,new Date(2026,2,20).getTime()),b=L.energiaDia('2026-03-11',x,P,80,new Date(2026,2,20).getTime());near(a.reposo,1780);near(a.post+b.post,20);near(L.energiaDia(f,x,P,80,m(9)).total,1780*9/24);
 near(L.energiaDia(f,x,P,80,m(12),{act:350}).mov,150);
 assert.equal(L.kcalNeta({kcal:300,total:true,min:60,tipo:'trotar'},P,80),Math.round(300-1780/24));assert.equal(L.kcalNeta({kcal:300,total:false,min:60,tipo:'trotar'},P,80),300)}
// ---- Archivos del reloj
{const x='<TrainingCenterDatabase><Activities><Activity Sport="Running"><Id>2026-03-10T12:00:00Z</Id><Lap StartTime="2026-03-10T12:00:00Z"><TotalTimeSeconds>600</TotalTimeSeconds><DistanceMeters>2000</DistanceMeters><Calories>120</Calories><AverageHeartRateBpm><Value>140</Value></AverageHeartRateBpm><Track><Trackpoint><DistanceMeters>5</DistanceMeters></Trackpoint></Track></Lap><Lap StartTime="x"><TotalTimeSeconds>300</TotalTimeSeconds><DistanceMeters>1000</DistanceMeters><Calories>70</Calories><AverageHeartRateBpm><Value>155</Value></AverageHeartRateBpm></Lap></Activity></Activities></TrainingCenterDatabase>';
 assert.deepEqual(L.leeTCX(x),[{tipo:'trotar',t:Date.parse('2026-03-10T12:00:00Z'),min:15,kcal:190,total:true,pulso:145,km:3}]);
 const g=L.leeGPX('<gpx><metadata><time>2020-01-01T00:00:00Z</time></metadata><trk><type>cycling</type><trkseg><trkpt lat="0" lon="0"><time>2026-03-10T12:00:00Z</time><extensions><gpxtpx:hr>120</gpxtpx:hr></extensions></trkpt><trkpt lat="0" lon="0.01"><time>2026-03-10T12:30:00Z</time><extensions><gpxtpx:hr>130</gpxtpx:hr></extensions></trkpt></trkseg></trk></gpx>')[0];assert.equal(g.tipo,'bici');assert.equal(g.min,30);assert.equal(g.pulso,125);near(g.km,1.112,.01);
 // FIT mínimo: definición y mensaje session
 const t=Math.floor(Date.parse('2026-03-10T12:00:00Z')/1000)-631065600,campos=[[2,4,134,t],[8,4,134,1800000],[5,1,0,10],[6,1,0,20],[11,2,132,240],[16,1,2,118]],b=[0x40,0,0,18,0,campos.length];for(const[n,s,ty]of campos)b.push(n,s,ty);b.push(0);for(const[,s,,v]of campos)for(let i=0;i<s;i++)b.push(Math.floor(v/2**(8*i))&255);
 const h=[14,16,0,0,b.length&255,b.length>>8,0,0,46,70,73,84,0,0],F=L.leeFIT(new Uint8Array([...h,...b,0,0]).buffer);assert.deepEqual(F,[{tipo:'fuerza',t:Date.parse('2026-03-10T12:00:00Z'),min:30,kcal:240,total:true,pulso:118,km:null}]);
 const A=`<HealthData><Record type="HKQuantityTypeIdentifierStepCount" sourceName="iPhone" unit="count" startDate="2026-03-10 08:00:00 -0300" endDate="x" value="3000"/><Record type="HKQuantityTypeIdentifierStepCount" sourceName="Reloj" startDate="2026-03-10 08:00:00 -0300" value="4000"/>
 <Record type="HKQuantityTypeIdentifierBodyMass" unit="lb" startDate="2026-03-10 08:00:00 -0300" value="176.4"/><Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Reloj" startDate="2026-03-09 23:00:00 -0300" endDate="2026-03-10 03:00:00 -0300" value="HKCategoryValueSleepAnalysisAsleepCore"/><Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Reloj" startDate="2026-03-10 03:00:00 -0300" endDate="2026-03-10 06:30:00 -0300" value="HKCategoryValueSleepAnalysisAsleepREM"><MetadataEntry key="a" value="b"/></Record>
 <Workout workoutActivityType="HKWorkoutActivityTypeRunning" duration="20" durationUnit="min" totalEnergyBurned="200" totalEnergyBurnedUnit="kcal" startDate="2025-01-01 10:00:00 -0300"/>
 <Workout workoutActivityType="HKWorkoutActivityTypeTraditionalStrengthTraining" duration="45.4" durationUnit="min" startDate="2026-03-10 10:00:00 -0300"><MetadataEntry key="x" value="y"/><WorkoutStatistics type="HKQuantityTypeIdentifierActiveEnergyBurned" sum="1255.2" unit="kJ"/><WorkoutStatistics type="HKQuantityTypeIdentifierHeartRate" average="112.4" unit="count/min"/></Workout>
 <Workout workoutActivityType="HKWorkoutActivityTypeWalking" duration="20" durationUnit="min" totalEnergyBurned="80" totalEnergyBurnedUnit="kcal" startDate="2026-03-10 18:00:00 -0300"/>
 <ActivitySummary dateComponents="2026-03-10" activeEnergyBurned="512.3" activeEnergyBurnedUnit="kcal"/></HealthData>`;
 let base;for(const tr of[9999,37,1]){const l=L.lectorApple('2026-01-01');for(let i=0;i<A.length;i+=tr)l.mete(A.slice(i,i+tr));const r=l.fin();assert.equal(r.act.length,2);assert.equal(r.act[0].tipo,'fuerza');near(r.act[0].kcal,300);assert.equal(r.act[0].pulso,112);assert.equal(r.act[0].t,Date.parse('2026-03-10T10:00:00-03:00'));assert.equal(r.act[1].kcal,80);assert.deepEqual(r.dias['2026-03-10'],{peso:80,act:512,pasos:4000,sueno:7.5});base=r}
 assert.equal(L.leePulso(new DataView(new Uint8Array([0,72]).buffer)),72);assert.equal(L.leePulso(new DataView(new Uint8Array([1,44,1]).buffer)),300)}
// ---- Máquinas: nombres populares y respuestas de Claude
const pri=q=>L.EJ.map(e=>[e.id,L.puntos(e,q)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
for(const[q,id]of Object.entries({mariposa:'pecdeck','pec deck':'pecdeck','máquina abductora':'abduc',aductora:'aduc','lat pulldown':'jalon','polea alta':'jalon','prensa 45':'prensa','leg extension':'extcuad','silla romana':'hiper',predicador:'curlmaq','máquina de abdominales':'crunchmaq','press de pecho':'pressmaq','hack squat':'hack',pantorrilla:'gemelo','máquina de hombro':'hombromaq'}))assert(pri(q).slice(0,4).includes(id),q+' → '+pri(q));
for(const e of L.EJ)assert(L.ALIAS[e.id],e.id);
for(const e of L.EJ)assert(L.MOV[e.an]&&L.V[e.v],e.id);
for(const e of L.EJ)if(e.eq.includes('maquinas')&&e.id!=='hiper'&&e.id!=='prensauna')assert(L.AJU[e.id],'sin ajuste '+e.id);for(const id in L.AJU)assert(L.porId[id]&&L.AJU[id].length<5&&L.AJU[id].every(x=>x.length===3),id);
for(const id in L.MAL)for(const i in L.MAL[id]){assert(L.porId[id]?.err[i],id+' '+i);assert(/^(valgo|talon|curva|balanceo|cadsube|cadera|codos|encoge|adelanta|codoadel|pelvis|cuello|corto|rodillas|gira|gpelvis|lado|aleja|linea|dobla|estira|quiebra|pasa|piernas|sienta|flexrod|mece|baranda|cuelga|talonadel|puntas|arquea|mira|singiro|rigidas|solocadera)(:-?\d+)?$/.test(L.MAL[id][i]))}
for(const id in L.SF)assert(L.porId[id],'Smart Fit: '+id);
for(const[q,id]of[['09','prensa'],['9','prensa'],['n° 21','pecdeck'],['61','fondosasis'],['41','crunchmaq'],['24','pecdeck'],['33','jalonmaq'],['gravitron','dominadaasis'],['multipower','smith']])assert(pri(q).slice(0,3).includes(id),q+' → '+pri(q));assert(!pri('09').includes('hack'));
{const it={id:'fondosasis',s:3,lo:6,hi:10,rir:2},S=(kg,...r)=>[{f:'2026-01-01',t:0,ej:[{id:'fondosasis',sets:r.map(x=>({kg,r:x}))}]}];assert.equal(L.sugerir(it,S(40,10,10,10)).kg,37.5);assert.equal(L.sugerir(it,S(40,5,4,4)).kg,42.5);assert.equal(L.sugerir(it,S(40,8,8,7)).kg,40);assert.equal(L.sugerir(it,S(2,10,10,10)).kg,0);assert.equal(L.sugerir(it,[]).kg,null)}
assert.equal(L.revisa({tipo:'maquina',ids:['nada','prensa'],confianza:'x',nombre:'<b>P'}).ids[0],'prensa');assert.equal(L.revisa({tipo:'maquina',ids:['prensa'],nombre:'<b>P'}).nombre,'bP');assert(!L.revisa({tipo:'otro',ids:['prensa']}).equipo);assert(!L.revisa({ids:[],nuevo:{n:'x'}}).equipo);
{const e=L.armaEj('m-1',{n:'Belt squat',pt:'rodilla',mov:'hack',musculos:{cuads:1,gluteo:.5,x:1},art:['rodilla','z'],pre:'a',paso:['uno'],err:['e'],k:'c'});assert.deepEqual(e.m,{cuads:1,gluteo:.5});assert.deepEqual(e.j,['rodilla']);assert(!e.noan);assert.deepEqual(L.armaEj('m-1',JSON.parse(JSON.stringify(e))).paso,e.paso)}
// Máquinas de discos y cardio: se encuentran por su nombre y el cardio no entra a la rutina de fuerza
for(const[q,id]of Object.entries({'remo t':'remot','remo alto':'remoalto','high row':'remoalto','low row':'remobajo','remadora':'remoergo','gemelo sentado':'gemelosent','belt squat':'beltsquat','trotadora':'trotadora','silla capitan':'capitana','remo a una mano':'remouna'}))assert(pri(q).slice(0,3).includes(id),q+' → '+pri(q));
assert(pri('remo').length>=14);
for(const e of L.EJ)if(e.car){assert(e.met>2&&e.seg&&e.cic&&e.pt==='cardio');assert(L.alternativas(e.id,{},false).every(x=>x.car))}else assert(!L.alternativas(e.id,{},false).some(x=>x.car),e.id);
console.log('ok');
