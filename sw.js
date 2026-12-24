/* Mugge: startet sofort aus dem Speicher des Browsers und holt neue Fassungen im Hintergrund.
   Musik, Cover und Anmeldung laufen nicht hier durch. */
const C='mugge-1',P=new URL('./',self.location).href,D=new URL(P).pathname;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.mode!=='navigate'||u.origin!==self.location.origin||(u.pathname!==D&&u.pathname!==D+'index.html'))return;
  e.respondWith(caches.open(C).then(c=>c.match(P)).then(h=>h||fetch(e.request)).catch(()=>fetch(e.request)));
});
/* Nach jedem Start fragt die Seite, ob es eine neue Fassung gibt */
self.addEventListener('message',e=>{if(e.data!=='schau')return;e.waitUntil((async()=>{
  const r=await fetch(P,{cache:'no-cache'});if(!r.ok||!/html/.test(r.headers.get('content-type')||''))return;
  const t=await r.clone().text();if(!t.includes('<title>Mugge</title>'))return;
  const c=await caches.open(C),h=await c.match(P);if(h&&await h.text()===t)return;
  await c.put(P,r);if(h)e.source?.postMessage('neu')})().catch(()=>{}))});
