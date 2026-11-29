const CACHE='mi-economia-v4.8';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./logo.svg'];
// El lector PDF se guarda en una caché propia que no se borra al actualizar la app.
const PDF_CACHE='pdfjs-3.11.174';
const PDF_BASE='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const PDF_FILES=[PDF_BASE+'pdf.min.js',PDF_BASE+'pdf.worker.min.js'];
async function cachePdfReader(){
 try{const cache=await caches.open(PDF_CACHE);
  await Promise.all(PDF_FILES.map(async url=>{if(await cache.match(url))return;const r=await fetch(url,{mode:'cors'});if(r.ok)await cache.put(url,r)}));
 }catch(e){/* Sin conexión: se guardará la próxima vez que se use. */}
}
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>{cachePdfReader();return self.skipWaiting()}))});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key.startsWith('mi-economia-')&&key!==CACHE).map(key=>caches.delete(key)));await self.clients.claim()})())});
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',event=>{const request=event.request,url=new URL(request.url);if(request.method!=='GET')return;
if(request.url.startsWith(PDF_BASE)){event.respondWith(caches.open(PDF_CACHE).then(async cache=>{const hit=await cache.match(request.url);if(hit)return hit;const r=await fetch(request);if(r.ok||r.type==='opaque')cache.put(request.url,r.clone()).catch(()=>{});return r}));return}
if(url.origin!==self.location.origin)return;
// El documento y el manifiesto de versión se consultan en red primero.
if(request.mode==='navigate'||url.pathname.endsWith('/version.json')){event.respondWith(fetch(request,{cache:'no-store'}).then(response=>{if(response.ok&&request.mode==='navigate'){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put('./index.html',copy)).catch(()=>{})}return response}).catch(async()=>await caches.match('./index.html')||Response.error()));return}
event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy)).catch(()=>{})}return response})))
});
