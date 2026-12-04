const C='mechakx-v16',F=['./','index.html','manifest.json','css/style.css','css/tutorial.css','css/extras.css','css/motion.css','js/app.js','js/extras.js','js/tutorial.js','js/pro.js','js/labs.js','js/visc.js','js/engine.js','js/about.js','js/fix.js','js/learn.js','js/motion.js','js/view3d.js','assets/icons/icon.svg','assets/icons/icon-192.png','assets/icons/icon-512.png'];
/* No auto skipWaiting: the page shows an "Update available" banner and sends SKIP when the user agrees. */
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('message',e=>{if(e.data==='SKIP')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request;
  if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  e.respondWith(caches.match(q).then(hit=>{
    const net=fetch(q).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp))}return r}).catch(()=>hit||(q.mode==='navigate'?caches.match('index.html'):undefined));
    return hit||net;
  }));
});
