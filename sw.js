// rede primeiro; sem internet usa a última cópia
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.url.includes('googleapis.com/google.firestore'))return;
e.respondWith(fetch(e.request).then(r=>{if(new URL(e.request.url).origin===location.origin||/jsdelivr|gstatic/.test(e.request.url)){const c=r.clone();caches.open('v1').then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request)))});
