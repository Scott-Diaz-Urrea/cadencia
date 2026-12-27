// Primero la red (para recibir cambios); si no hay señal, la copia guardada.
const C='cadencia-11',P=['./','index.html','datos.js','logica.js','energia.js','figura.js','minis.webp','persona.js','persona_tex.js','cuerpo3d.js','equipo3d.js','maquinas.js','app.js'];
const T='https://cdnjs.cloudflare.com/ajax/libs/three.js/0.150.1/three.min.js';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all([c.addAll(P),c.add(T).catch(()=>{})])));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cadencia-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 const guarda=r=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r};
 if(u.origin===location.origin)e.respondWith(fetch(e.request).then(guarda).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))));
 else if(/cdnjs|fonts\./.test(u.host))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(guarda)))});
