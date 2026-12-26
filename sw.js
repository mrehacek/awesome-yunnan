// Serves the copy that offline.js saved. Without a saved copy everything comes from the network as usual.
// Files are kept as path?h=hash; "_active" lists the hashes of the last complete copy, so a half-finished update is never shown.
const C='yn-offline',B=new URL('./',self.location).href;let active=null;
const load=async()=>active??=(await(await(await caches.open(C)).match(B+'_active'))?.json())||null;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data=='new')active=null});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||!u.href.startsWith(B)||u.search)return;
const p=decodeURIComponent(u.href.slice(B.length).split('#')[0])||'index.html';if(p=='files.json')return;
e.respondWith((async()=>{const h=(await load())?.[p]?.[0];return h&&await(await caches.open(C)).match(B+p+'?h='+h)||fetch(e.request)})())});
