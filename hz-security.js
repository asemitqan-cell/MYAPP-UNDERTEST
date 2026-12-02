/* hz-security.js — أدوات أمان مشتركة (بتتحمّل أول حاجة بعد مكتبة Supabase) */
/* إعدادات اختيارية — سيبها فاضية لو لسه ما فعّلتش الخدمة (مفيش حاجة بتتكسر) */
window.HZ_CFG=window.HZ_CFG||{TURNSTILE_SITEKEY:'',SENTRY_DSN:'',SENTRY_LOADER:''};
(function(){
'use strict';
/* اسم ملف عشوائي (مش بنثق في اسم/امتداد العميل) */
window.hzRnd=function(){try{var a=new Uint8Array(12);crypto.getRandomValues(a);return Array.from(a,function(b){return b.toString(16).padStart(2,'0')}).join('')}catch(_){return Date.now().toString(36)+Math.random().toString(36).slice(2,12)}};
/* الامتداد من نوع الملف الفعلي (whitelist) */
var EXT={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov','application/pdf':'pdf'};
window.hzExt=function(blob){return EXT[(blob&&blob.type)||'']||'jpg'};
/* رابط آمن للـsrc/href: http(s) أو data:image أو blob أو مسار نسبي، ومتهرّب منه */
window.hzSafeUrl=function(u){u=String(u==null?'':u).trim();if(!u)return '';
 if(!(/^(https:\/\/|http:\/\/|blob:|data:image\/(png|jpe?g|webp|gif|svg\+xml)[;,]|\.{0,2}\/|[\w-]+\.[a-z]{2,4}(\?|$))/i.test(u)))return '';
 return u.replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})};
/* الديمو مسموح على جهاز التطوير بس */
window.hzDevHost=/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname);
if(!window.hzDevHost){try{localStorage.removeItem('hz_demo')}catch(_){}}

/* ---- Cloudflare Turnstile (CAPTCHA) — بيشتغل بس لو TURNSTILE_SITEKEY متحط ---- */
var capId=null,capTok='',capLoad=null;
function loadTs(){if(capLoad)return capLoad;capLoad=new Promise(function(ok){var s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;s.onload=function(){ok(true)};s.onerror=function(){ok(false)};document.head.appendChild(s)});return capLoad}
window.hzCaptcha=window.HZ_CFG.TURNSTILE_SITEKEY?{
 mount:function(sel){var el=document.querySelector(sel);if(!el||capId!==null)return;loadTs().then(function(ok){if(!ok||!window.turnstile)return;capId=turnstile.render(el,{sitekey:window.HZ_CFG.TURNSTILE_SITEKEY,callback:function(t){capTok=t},'expired-callback':function(){capTok=''},'error-callback':function(){capTok=''}})})},
 token:function(){return Promise.resolve(capTok||null)},
 reset:function(){capTok='';try{if(capId!==null&&window.turnstile)turnstile.reset(capId)}catch(_){}}
}:null;
/* ---- Sentry (اختياري) — بيتحمّل بس لو SENTRY_LOADER متحط (رابط Loader Script من Sentry) ---- */
if(window.HZ_CFG.SENTRY_LOADER){var ss=document.createElement('script');ss.src=window.HZ_CFG.SENTRY_LOADER;ss.crossOrigin='anonymous';ss.async=true;document.head.appendChild(ss)}

/* ---- حذف الحساب والبيانات (قانون 151/2020) ---- */
window.hzDeleteAccount=async function(){
 var c=(typeof sb!=='undefined')?sb:null;if(!c){alert('مشكلة في الاتصال');return}
 if(!confirm('هتحذف حسابك وبياناتك نهائيًا (البروفايل، الإعلانات، الرسائل، الأرقام). مفيش رجوع. تكمّل؟'))return;
 var w=prompt('للتأكيد اكتب كلمة: حذف');if(String(w||'').trim()!=='حذف'){alert('اتلغى الحذف.');return}
 try{
  /* ملفات الـStorage لازم تتمسح من الـAPI (السيرفر ممنوع يمسح من storage.objects). المسارات كلها بتبدأ بـ uid */
  var me=(await c.auth.getUser()).data.user;
  if(me){
   var wipe=async function(b,pre,d){if(d>3)return;var st=c.storage.from(b);for(var pg=0;pg<50;pg++){var l=await st.list(pre,{limit:100});if(l.error||!l.data||!l.data.length)break;
     var fs=l.data.filter(function(o){return o.id}),ds=l.data.filter(function(o){return !o.id});
     if(fs.length){var rm=await st.remove(fs.map(function(o){return pre+'/'+o.name}));if(rm.error)break}
     for(var k=0;k<ds.length;k++)await wipe(b,pre+'/'+ds[k].name,d+1);
     if(!fs.length)break}};
   var bks=['listings','provider-docs','hz-quote-attachments'];
   for(var q=0;q<bks.length;q++){try{await wipe(bks[q],me.id,0)}catch(_){}}
  }
  var r=await c.rpc('hz_delete_my_account');if(r.error)throw r.error;try{await c.auth.signOut()}catch(_){}
  try{localStorage.clear();sessionStorage.clear()}catch(_){}alert('تم حذف حسابك. شكرًا لك.');location.href=location.pathname}
 catch(e){alert('معرفناش نحذف الحساب دلوقتي. كلّمنا على واتساب وهنحذفه يدوي.')}};
})();
