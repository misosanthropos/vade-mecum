const V='vm-v6';
const FILES=["./", "index.html", "app.css", "app.js", "data/ces.json", "data/cf.json", "data/cp.json", "data/cpc.json", "data/cpm.json", "data/cpp.json", "data/cppm.json", "data/ctb.json", "data/d68155.json", "data/edital.json", "data/index.json", "data/l10261.json", "data/l12153.json", "data/l12527.json", "data/l13146.json", "data/l8429.json", "data/l9099.json", "data/lc1111.json", "data/nscgj.json", "data/res850.json", "data/res963.json", "data/ritjsp.json", "fonts/SourceSans3-Bold.ttf", "fonts/SourceSans3-It.ttf", "fonts/SourceSans3-Regular.ttf", "fonts/SourceSerif4-Bold.ttf", "fonts/SourceSerif4-BoldIt.ttf", "fonts/SourceSerif4-It.ttf", "fonts/SourceSerif4-Regular.ttf", "fonts/roboto-latin-400-normal.woff2", "fonts/roboto-latin-500-normal.woff2", "fonts/roboto-latin-700-normal.woff2", "fonts/roboto-latin-ext-400-normal.woff2", "fonts/roboto-latin-ext-700-normal.woff2", "icons/icon-192.png", "icons/icon-512.png", "manifest.webmanifest", "pdf.js", "vendor/jspdf.umd.min.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
    return hit||net;
  }));
});
