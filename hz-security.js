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


/* ---- أدوات مشتركة: تحقق الموبايل (11 رقم يبدأ بـ01) + تنسيق الفلوس بأرقام إنجليزي وعملة ---- */
window.hzNormPhone=function(s){return String(s==null?'':s).replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[\s\-().]/g,'')};
window.hzPhoneOk=function(s){return /^01\d{9}$/.test(window.hzNormPhone(s))};
/* ---- أكواد الدول + تحويل أي رقم لأي دولة (الافتراضي مصر +20) ---- */
window.HZ_CC=[['+20','مصر'],['+966','السعودية'],['+971','الإمارات'],['+965','الكويت'],['+974','قطر'],['+973','البحرين'],['+968','عُمان'],['+962','الأردن'],['+961','لبنان'],['+964','العراق'],['+212','المغرب'],['+213','الجزائر'],['+216','تونس'],['+218','ليبيا'],['+249','السودان'],['+90','تركيا'],['+1','أمريكا وكندا'],['+44','بريطانيا'],['+49','ألمانيا'],['+33','فرنسا'],['+39','إيطاليا'],['+34','إسبانيا'],['+31','هولندا'],['+7','روسيا'],['+91','الهند'],['+92','باكستان'],['+880','بنغلاديش'],['+63','الفلبين'],['+62','إندونيسيا'],['+60','ماليزيا'],['+86','الصين'],['+81','اليابان'],['+82','كوريا'],['+61','أستراليا'],['+27','جنوب أفريقيا'],['+234','نيجيريا'],['+254','كينيا']];
/* بيرجّع الرقم بصيغة دولية +2010... أو سلسلة فاضية لو مش سليم */
window.hzIntlPhone=function(cc,raw){
  let s=window.hzNormPhone(raw);
  if(!s)return '';
  if(s.slice(0,2)==='00')s=s.slice(2);
  if(s.charAt(0)==='+')return /^\+\d{8,15}$/.test(s)?s:'';
  s=s.replace(/\D/g,'');
  const c=String(cc||'+20').replace(/\D/g,'');
  if(s.indexOf(c)===0&&s.length>=c.length+7)return '+'+s;
  if(s.charAt(0)==='0'&&c!=='39')s=s.slice(1);
  const full='+'+c+s;
  return /^\+\d{8,15}$/.test(full)?full:'';
};
window.hzCcSelect=function(name,sel,style){return '<select name="'+(name||'cc')+'" aria-label="'+((typeof lang!=='undefined'&&lang!=='ar')?'Country code':'كود الدولة')+'" style="'+(style||'')+'">'+window.HZ_CC.map(function(x){return '<option value="'+x[0]+'"'+(x[0]===(sel||'+20')?' selected':'')+'>'+x[0]+' '+x[1]+'</option>'}).join('')+'</select>'};
window.hzNum=function(n){return Math.round(+n||0).toLocaleString('en-US')};
window.hzMoney=function(n){return window.hzNum(n)+' '+((typeof lang==='undefined'||lang==='ar')?'جنيه':'EGP')};
window.hzDate=function(d){try{return new Date(d).toLocaleDateString((typeof lang==='undefined'||lang==='ar')?'ar-EG-u-nu-latn':'en-GB')}catch(_){return ''}};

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


/* ---- نوافذ تأكيد/إدخال من التطبيق: بديل confirm/prompt اللي بتتحجب في متصفحات فيسبوك/إنستجرام/واتساب الداخلية ----
   hzConfirm(msg,{ok,cancel,danger,typed}) -> Promise<boolean>   (typed: كلمة لازم العميل يكتبها عشان يتفعّل الزر)
   hzAsk(msg,def,{ok,cancel,type,ph}) -> Promise<string|null> */
(function(){var cur=null;
 var isAr=function(){return typeof lang==='undefined'||lang==='ar'};
 function dlg(msg,o){o=o||{};return new Promise(function(res){
  if(cur)cur(null);
  var back=document.activeElement,ov=document.createElement('div'),bx=document.createElement('div'),inp=null;
  ov.setAttribute('data-hz-dlg','1');
  ov.style.cssText='position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box';
  bx.setAttribute('role','dialog');bx.setAttribute('aria-modal','true');
  bx.style.cssText='width:100%;max-width:380px;max-height:90vh;overflow:auto;background:var(--card,#fff);color:inherit;border:1px solid var(--line,#ddd);border-radius:18px;padding:18px;box-shadow:0 12px 40px rgba(0,0,0,.35);font:inherit;text-align:start;box-sizing:border-box';
  var p=document.createElement('p');p.style.cssText='margin:0 0 14px;line-height:1.7;white-space:pre-line;font-weight:600';p.textContent=String(msg==null?'':msg);bx.appendChild(p);
  if(o.input||o.typed){inp=document.createElement('input');inp.type=o.type||'text';inp.value=o.input&&o.input.value!=null?String(o.input.value):'';if(o.ph)inp.placeholder=o.ph;
   inp.style.cssText='width:100%;box-sizing:border-box;margin:0 0 14px;padding:11px 12px;border:1.5px solid var(--line,#ccc);border-radius:12px;background:var(--bg,#fff);color:inherit;font:inherit';bx.appendChild(inp)}
  var row=document.createElement('div');row.style.cssText='display:flex;gap:8px';
  var no=document.createElement('button'),yes=document.createElement('button');no.type=yes.type='button';
  no.textContent=o.cancel||(isAr()?'إلغاء':'Cancel');yes.textContent=o.ok||(isAr()?'تأكيد':'OK');
  var bs='flex:1;min-height:44px;border-radius:12px;font:inherit;font-weight:700;cursor:pointer;padding:8px 12px;';
  no.style.cssText=bs+'border:1px solid var(--line,#ccc);background:var(--bg,#f4f4f4);color:inherit';
  yes.style.cssText=bs+'border:0;color:#fff;background:'+(o.danger?'#DC2626':'var(--p,#0F766E)');
  row.appendChild(yes);row.appendChild(no);bx.appendChild(row);ov.appendChild(bx);document.body.appendChild(ov);
  var gate=function(){if(o.typed){var g=inp.value.trim()===o.typed;yes.disabled=!g;yes.style.opacity=g?'1':'.45'}};
  if(o.typed){gate();inp.addEventListener('input',gate)}
  function done(v){if(!ov.parentNode)return;document.removeEventListener('keydown',kd,true);ov.parentNode.removeChild(ov);cur=null;try{if(back&&back.focus)back.focus()}catch(_){}res(v)}
  function ok(){if(yes.disabled)return;done(inp?(o.typed?true:inp.value):true)}
  function kd(e){if(e.key==='Escape'){e.preventDefault();done(inp?null:false)}else if(e.key==='Enter'&&inp){e.preventDefault();ok()}}
  document.addEventListener('keydown',kd,true);
  yes.addEventListener('click',ok);no.addEventListener('click',function(){done(inp?null:false)});
  ov.addEventListener('click',function(e){if(e.target===ov)done(inp?null:false)});
  cur=function(){done(inp?null:false)};
  setTimeout(function(){try{(inp||yes).focus();if(inp&&inp.select)inp.select()}catch(_){}},30)})}
 window.hzConfirm=function(m,o){return dlg(m,o).then(function(v){return v===true})};
 window.hzAsk=function(m,d,o){o=Object.assign({},o||{});o.input={value:d==null?'':d};return dlg(m,o).then(function(v){return v==null?null:String(v)})};
})();

/* ---- حذف الحساب والبيانات (قانون 151/2020) ---- */
window.hzDeleteAccount=async function(){
 var c=(typeof sb!=='undefined')?sb:null;if(!c){alert('مشكلة في الاتصال');return}
 if(!(await hzConfirm('هتحذف حسابك وبياناتك نهائيًا (البروفايل، الإعلانات، الرسائل، الأرقام). مفيش رجوع.\n\nللتأكيد اكتب كلمة: حذف',{typed:'حذف',ok:'احذف حسابي',danger:true})))return;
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
