/* Mugge: startet sofort aus dem Speicher des Browsers und holt neue Fassungen im Hintergrund.
   Musik, Cover und Anmeldung laufen nicht hier durch. */
const C='mugge-1',P=new URL('./',self.location).href,D=new URL(P).pathname;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* Der Speicher kann am iPhone hängen: nie länger als anderthalb Sekunden auf ihn warten */
const old=()=>Promise.race([caches.open(C).then(c=>c.match(P)),wait(1500)]).catch(()=>undefined);
/* Fassung ablegen, wenn sie echt und anders ist als die alte; dann allen offenen Seiten Bescheid geben */
async function store(r,quiet){
  if(!r.ok||!/html/.test(r.headers.get('content-type')||''))return;const t=await r.clone().text();if(!t.includes('<title>Mugge</title>'))return;
  const c=await caches.open(C),h=await c.match(P);if(h&&await h.text()===t)return;
  await c.put(P,r);if(h&&!quiet)for(const w of await self.clients.matchAll({type:'window'}))w.postMessage('neu')}
const look=()=>fetch(P,{cache:'no-cache'}).then(r=>store(r)).catch(()=>{});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.mode!=='navigate'||u.origin!==self.location.origin||(u.pathname!==D&&u.pathname!==D+'index.html'))return;
  /* «Neu starten»: zuerst frisch aus dem Netz, nur ohne Netz aus dem Speicher */
  if(u.searchParams.has('neu')){const n=fetch(P,{cache:'no-cache'}).then(r=>{if(!r.ok)return null;const k=r.clone();return{r,k}}).catch(()=>null);e.waitUntil(n.then(x=>x&&store(x.k,true)).catch(()=>{}));
    e.respondWith(Promise.race([n,wait(6000)]).then(x=>x?x.r:old()).then(r=>r||fetch(e.request)));return}
  e.respondWith(old().then(h=>h||fetch(e.request)));
  /* Bei jedem Öffnen nachsehen, auch wenn die Seite selbst hängt: So kommt eine Verbesserung immer beim übernächsten Start an */
  e.waitUntil(wait(4000).then(look));
});
/* Nach jedem Start fragt die Seite, ob es eine neue Fassung gibt */
self.addEventListener('message',e=>{if(e.data!=='schau')return;e.waitUntil(look())});
