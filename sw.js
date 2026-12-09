// Horizon service worker v25 — أسرع في الفتح، ولسه بيوريك أي رفع جديد.
// الفرق عن v24: مفيش كسر كاش (_hz=Date.now) ولا cache:'no-store' على كل ملف.
//  • الصفحة (navigation): من الشبكة الأول (فأي رفع جديد يبان من أول فتحة)، ولو الشبكة بطيئة أكتر من ٢.٥ ثانية بترجع النسخة المحفوظة فورًا.
//  • باقي الملفات (js/css/صور): من الكاش فورًا وبتتحدّث في الخلفية. وأي ملف بيتغيّر رقم نسخته (?v=) فبيتنزّل جديد لوحده.
//  • مكتبات الـCDN بتتخزن بعد أول تحميل ناجح.
const V='hz-v25',CDN='hz-cdn-v1';
const CDN_HOSTS=['cdn.jsdelivr.net','cdnjs.cloudflare.com','unpkg.com','fonts.googleapis.com','fonts.gstatic.com'];
const SCOPE=self.registration.scope;
const HOME=new URL('index.html',SCOPE).href;

self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys()
    .then(k=>Promise.all(k.filter(x=>x!==V&&x!==CDN).map(x=>caches.delete(x))))
    .then(()=>self.clients.claim())
));

async function navFirst(req){
  const cache=await caches.open(V);
  const ctrl=new AbortController();
  const t=setTimeout(()=>ctrl.abort(),2500);
  try{
    const res=await fetch(req,{credentials:'same-origin',signal:ctrl.signal});
    clearTimeout(t);
    if(res&&res.ok) cache.put(req,res.clone()).catch(()=>{});
    return res;
  }catch(_){
    clearTimeout(t);
    const hit=(await cache.match(req))||(await cache.match(HOME))||(await caches.match(HOME));
    if(hit) return hit;
    try{return await fetch(req,{credentials:'same-origin'})}catch(__){return Response.error()}
  }
}

async function cacheFirst(req){
  const cache=await caches.open(V);
  const hit=await cache.match(req);
  const net=fetch(req,{credentials:'same-origin'}).then(res=>{
    if(res&&res.ok) cache.put(req,res.clone()).catch(()=>{});
    return res;
  }).catch(()=>null);
  if(hit){net.catch(()=>{});return hit}
  const res=await net;
  if(res) return res;
  const alt=await cache.match(req,{ignoreSearch:true});
  return alt||Response.error();
}

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===self.location.origin){
    e.respondWith(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('.html')?navFirst(r):cacheFirst(r));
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
  const url=new URL((e.notification.data&&e.notification.data.url)||'./',SCOPE).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if(c.url.startsWith(SCOPE)&&'focus' in c){c.postMessage({hzNotif:1,url:url});return c.focus()}}
    return self.clients.openWindow(url);
  }));
});
