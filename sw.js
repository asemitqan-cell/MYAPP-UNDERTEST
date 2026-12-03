// Horizon service worker v24 (+ إشعارات الجهاز): network-first بدون كاش المتصفح علشان أي رفع جديد يظهر من أول فتحة.
// جديد: مكتبات الـCDN (supabase / three.js / الخطوط) بتتخزن بعد أول تحميل ناجح، فالتطبيق يفتح حتى لو الشبكة ضعيفة.
const V='hz-098418f6',CDN='hz-cdn-v1';
const CDN_HOSTS=['cdn.jsdelivr.net','cdnjs.cloudflare.com','unpkg.com','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==CDN).map(x=>caches.delete(x)))).then(()=>self.clients.claim())
));
const bust=u=>(/\.(?:html|js|css|json|webmanifest)$/i.test(u.pathname)||u.pathname.endsWith('/'))?u.href+(u.search?'&':'?')+'_hz='+Date.now():u.href;
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===self.location.origin){
    e.respondWith(
      fetch(bust(u),{cache:'no-store',credentials:'same-origin'})
        .then(res=>{if(res&&res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c)).catch(()=>{})}return res})
        .catch(()=>caches.match(r).then(m=>m||caches.match('index.html')))
    );
    return;
  }
  if(CDN_HOSTS.includes(u.hostname)){
    e.respondWith(caches.open(CDN).then(c=>c.match(r).then(m=>{
      const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone()).catch(()=>{});return res}).catch(()=>m);
      return m||net;
    })));
  }
});

/* ---- إشعارات الجهاز (Web Push): بتوصل حتى والتطبيق مقفول ---- */
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){try{d={body:e.data.text()}}catch(__){}}
  const title=d.title||'أفق · Horizon';
  e.waitUntil(self.registration.showNotification(title,{body:d.body||'',icon:'hz-192.png',badge:'hz-192.png',tag:d.tag||('hz-'+Date.now()),renotify:false,dir:'auto',lang:'ar',data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if(c.url.startsWith(self.registration.scope)&&'focus' in c){c.postMessage({hzNotif:1,url:url});return c.focus()}}
    return self.clients.openWindow(url);
  }));
});
