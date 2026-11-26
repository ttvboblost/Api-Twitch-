const CACHE_NAME="bob-lost-clips-shell-v19";
const SHELL=["/","/styles.css","/app.js","/manifest.webmanifest","/icons/icon.svg","/images/mobile-creator.svg","/images/live-moderation.svg","/images/clip-workflow.svg"];

self.addEventListener("install",event=>{
 event.waitUntil(
  caches.open(CACHE_NAME)
   .then(cache=>cache.addAll(SHELL))
   .then(()=>self.skipWaiting())
 );
});

self.addEventListener("activate",event=>{
 event.waitUntil(
  caches.keys()
   .then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key))))
   .then(()=>self.clients.claim())
 );
});

self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;

 // Nunca armazenar APIs, autenticação, OAuth, health checks, docs ou rotas privadas.
 if(url.pathname.startsWith("/api/")||url.pathname.startsWith("/auth/")||url.pathname==="/health"||url.pathname==="/docs"||url.pathname.startsWith("/admin"))return;

 const isShellAsset=SHELL.includes(url.pathname);
 if(request.mode==="navigate"||isShellAsset){
  event.respondWith(
   fetch(new Request(request,{cache:"no-store"}))
    .then(response=>{
     if(response.ok){
      const copy=response.clone();
      caches.open(CACHE_NAME).then(cache=>cache.put(request.mode==="navigate"?"/":request,copy));
     }
     return response;
    })
    .catch(()=>caches.match(request).then(cached=>cached||caches.match("/")))
  );
  return;
 }

 if(url.pathname.startsWith("/icons/")||url.pathname.startsWith("/images/")){
  event.respondWith(
   caches.match(request).then(cached=>cached||fetch(request).then(response=>{
    if(response.ok){
     const copy=response.clone();
     caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));
    }
    return response;
   }))
  );
 }
});
