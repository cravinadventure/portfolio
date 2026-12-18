const C='allvis-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function ranged(req,res){
  const r=req.headers.get('range');if(!r)return res;
  const buf=await res.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(r),size=buf.byteLength;
  const s=m[1]?+m[1]:0,e=m[2]?+m[2]:size-1;
  return new Response(buf.slice(s,e+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':`bytes ${s}-${e}/${size}`,'Content-Length':String(e-s+1),'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),key=u.pathname;
    if(key.endsWith('.mp4')){const hit=await c.match(key);if(hit)return ranged(e.request,hit);return fetch(e.request)}
    try{const res=await fetch(e.request);if(res.ok)c.put(key,res.clone());return res}
    catch(err){const hit=await c.match(key)||await c.match(key.replace(/[^/]*$/,''));if(hit)return hit;throw err}
  })());
});
