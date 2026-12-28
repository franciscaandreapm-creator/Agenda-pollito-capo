// Pollito Capo. Creado por F. Piñeira Muñoz
// Guarda la agenda en el equipo para que abra sin internet. Si cambias index.html, no hay que tocar este archivo.
const PRE='pollito-capo-',CAJA=PRE+'v1',BASE=['./','index.html','manifest.webmanifest','icono-180.png','icono-192.png','icono-512.png','icono-borde.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CAJA).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
// Solo borra cajas de esta app: otras apps de la misma cuenta de GitHub comparten el dominio.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!==CAJA).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),propia=u.origin===location.origin&&u.href.startsWith(self.registration.scope),letra=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(e.request.method!=='GET'||!(propia||letra))return;
  const red=()=>fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();e.waitUntil(caches.open(CAJA).then(x=>x.put(e.request,c)))}return r});
  const guardado=()=>caches.open(CAJA).then(c=>c.match(e.request,{ignoreSearch:propia}));
  e.respondWith(letra?guardado().then(r=>r||red()):red().catch(()=>guardado().then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))));
});
