/* Horizon: رحلة المورد (صفحة "كيف تعمل المنصة" + تحسين "انضم كمورد" + ربط تليجرام + شريط "قريبًا" + واتساب لصاحب المنصة)
   الإعدادات في أول الملف. بيتحمّل بعد hz-v3.js ومش بيعدّل أي ملف تاني غير إنه بيغلّف window.renderProv. */
(function(){'use strict';
/* ===== إعدادات (عدّلها هنا بس) ===== */
const CFG={
 TG_BOT:'',                 /* اسم البوت من BotFather بدون @ ، مثال: HorizonAfqBot . فاضي = كارت تليجرام مخفي */
 OWNER_WA:'201040930136',   /* واتساب صاحب المنصة (نفس الرقم الموجود في التطبيق) */
 REVIEW_TIME:'خلال ٢٤ إلى ٤٨ ساعة', /* عدّلها لو مدة مراجعتك مختلفة، لأنها وعد للمورد */
 TICKER:'قريبًا: تشطيبات كاملة · دهانات · أرضيات · إضاءة وأكثر… 🔥',
 /* أقسام «قريبًا» اللي تفضل ظاهرة (٣-٥ بس). أي قسم مقفول تاني بيتخفّى. لإظهار قسم ضيف الـid بتاعه هنا */
 SOON_SHOW:['wood','glass','services','offers','realestate'],
 SOON_ALL:['wood','glass','services','consulting','offers','realestate','cars','learning','events','perfumes','news','livestock','used','translation']
};
window.HZ_SOON_CFG={show:CFG.SOON_SHOW,all:CFG.SOON_ALL};/* hz-vis.js بياخد منها الافتراضي */
const T=(en,ar)=>typeof L==='function'?L(en,ar):ar;
const $q=(s,r)=>(r||document).querySelector(s);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SB=()=>typeof sb!=='undefined'?sb:null,USER=()=>typeof user!=='undefined'?user:null;
const SEC={upvc:'UPVC',furniture:'الموبيليا'};

/* ===== CSS ===== */
const st=document.createElement('style');st.textContent=`
#hzTicker{overflow:hidden;direction:ltr;background:linear-gradient(90deg,#0F766E,#0B5E58);color:#fff;font-size:12.5px;line-height:30px;height:30px;position:relative}
#hzTicker .tk{display:inline-flex;white-space:nowrap;animation:hztk 26s linear infinite;will-change:transform}
#hzTicker .tk span{direction:rtl;padding:0 36px}
#hzTicker button{position:absolute;inset-inline-end:0;top:0;height:30px;width:34px;border:0;background:linear-gradient(90deg,transparent,#0B5E58 40%);color:#fff;font-size:16px;cursor:pointer;right:0}
@keyframes hztk{from{transform:translateX(-50%)}to{transform:translateX(0)}}
@media (prefers-reduced-motion:reduce){#hzTicker .tk{animation:none}}
.sv-hero{background:linear-gradient(135deg,#0F766E,#0B3F44);color:#fff;border-radius:20px;padding:18px 16px;margin:4px 0 14px}
.sv-hero h4{margin:0 0 4px;font-size:19px}.sv-hero p{margin:0 0 12px;font-size:13.5px;opacity:.92;line-height:1.7}
.sv-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.sv-steps div{background:rgba(255,255,255,.13);border-radius:14px;padding:10px 6px;text-align:center;font-size:12px;line-height:1.5}
.sv-steps b{display:block;font-size:18px;margin-bottom:2px}
.sv-how{margin-top:12px;border:1px solid rgba(255,255,255,.55);background:transparent;color:#fff;border-radius:12px;padding:9px 14px;font-weight:700;font-size:13px;cursor:pointer;width:100%}
.sv-sec{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;margin:0 0 12px}
.sv-sec h5{margin:0 0 10px;font-size:15px;color:var(--ink)}
.sv-chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px}
.sv-chips button{border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:9px 14px;font-size:13.5px;font-weight:600;cursor:pointer}
.sv-chips button.on{background:var(--p);border-color:var(--p);color:#fff}
.sv-more{border:1px dashed var(--line);border-radius:16px;padding:4px 12px;margin:0 0 12px}
.sv-more summary{cursor:pointer;font-weight:700;padding:10px 0;color:var(--p);font-size:14px}
.sv-note{background:rgba(15,118,110,.08);border-radius:14px;padding:12px;font-size:13px;line-height:1.8;margin:10px 0;color:var(--ink)}
.sv-note b{color:var(--p)}.sv-link{border:0;background:none;color:var(--p);font-weight:700;font-size:13px;cursor:pointer;padding:6px 0}
.sv-tg{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.sv-tg .btn{width:auto!important;padding:10px 16px}
.sv-tg small{flex:1;min-width:150px;opacity:.8;line-height:1.6}
#hzHow .hw{display:flex;gap:12px;margin:0 0 14px}.hw i{flex:none;width:34px;height:34px;border-radius:50%;background:var(--p);color:#fff;display:grid;place-items:center;font-style:normal;font-weight:800}
.hw b{display:block;margin-bottom:2px}.hw p{margin:0;font-size:13.5px;line-height:1.8;opacity:.9}
.sv-wa{margin-top:12px;display:flex;flex-direction:column;gap:8px}.sv-wa a{display:block;text-align:center;text-decoration:none;border-radius:14px;padding:12px;font-weight:700;font-size:14px}
.sv-wa .w{background:#25D366;color:#fff}.sv-wa .t{background:#229ED9;color:#fff}
`;CFG.SOON_ALL.filter(i=>CFG.SOON_SHOW.indexOf(i)<0).forEach(i=>{st.textContent+='html:not([data-hzv]) [data-c="'+i+'"].hzsoon{display:none!important}'});
document.head.appendChild(st);

/* ===== شريط "قريبًا" ===== */
function ticker(){try{if(document.getElementById('hzTicker')||sessionStorage.getItem('hzTkOff'))return}catch(_){}
 const h=$q('header.top');if(!h)return;const d=document.createElement('div');d.id='hzTicker';d.setAttribute('role','note');
 const s='<span>'+E(CFG.TICKER)+'</span>';d.innerHTML='<div class="tk">'+s+s+s+s+'</div><button type="button" aria-label="إغلاق">×</button>';
 d.querySelector('button').onclick=()=>{d.remove();try{sessionStorage.setItem('hzTkOff','1')}catch(_){}};h.insertAdjacentElement('afterend',d)}

/* ===== صفحة "كيف تعمل المنصة" (للمورد) ===== */
const STEPS=[
 ['سجّل بياناتك','اسمك، تخصصك (UPVC أو موبيليا)، ورقم واتساب. بياخد دقيقتين. السجل التجاري اختياري ويزوّد ثقة العملاء.'],
 ['بنراجع حسابك','فريق أفق بيراجع بياناتك '+CFG.REVIEW_TIME+'. هتوصلك النتيجة في التطبيق، ولو احتجنا حاجة هنتواصل معاك على واتساب.'],
 ['ضيف أسعارك ومنتجاتك','بعد القبول تضيف بنود الأسعار والمقاسات وتعدّلها أو تحذفها وقت ما تحب. أي تعديل في السعر بيظهر للعملاء على طول.'],
 ['استقبل طلبات العملاء','العميل بيطلب عرض سعر، وبيوصلك إشعار في التطبيق' +(CFG.TG_BOT?' وعلى تليجرام':'')+' فيه تفاصيل الطلب. كل ما تردّ أسرع، كل ما فرصتك أكبر.'],
 ['اتفق وقفّل الصفقة','بيانات تواصل العميل بتظهر لك لما يقبل عرضك. وبعد التنفيذ العميل بيقيّمك، والتقييم الحقيقي هو اللي بيبني سمعتك.'],
 ['الرسوم','أول ٣ صفقات مجانية. بعدها بتحتاج اشتراك عشان تكمّل ترد على الطلبات، وبنعرّفك بالتفاصيل قبل ما تتحاسب على أي حاجة.']
];
function howModal(){let m=document.getElementById('hzHow');
 if(!m){m=document.createElement('div');m.className='modal';m.id='hzHow';m.hidden=true;
  m.innerHTML='<div class="sheet st"><button type="button" class="x" data-close>×</button><h3 style="margin:0 0 4px">كيف تعمل أفق؟</h3><p style="margin:0 0 16px;font-size:13.5px;opacity:.85;line-height:1.7">أفق بتوصّل الموردين بالعملاء اللي بيدوّروا على UPVC وموبيليا. إنت بتركّز على شغلك، واحنا بنوصّلك العميل.</p>'
  +STEPS.map((x,i)=>'<div class="hw"><i>'+(i+1)+'</i><div><b>'+E(x[0])+'</b><p>'+E(x[1])+'</p></div></div>').join('')
  +'<button type="button" class="btn" data-hwgo>ابدأ التسجيل</button></div>';
  document.body.appendChild(m);
  m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-close]')){m.hidden=true;return}
   if(e.target.closest('[data-hwgo]')){m.hidden=true;try{if(typeof hzHideProf==='function')hzHideProf();showStore('prov')}catch(_){}}})}
 m.hidden=false}
window.hzHowItWorks=howModal;

/* ===== تحسين فورم "انضم كمورد" ===== */
function chips(sel,opts,onPick){const d=document.createElement('div');d.className='sv-chips';
 d.innerHTML=opts.map(o=>'<button type="button" data-v="'+E(o[0])+'">'+E(o[1])+'</button>').join('');
 const mark=v=>d.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
 d.onclick=e=>{const b=e.target.closest('button');if(!b)return;mark(b.dataset.v);onPick(b.dataset.v)};return{el:d,mark}}

function enhance(){const b=$q('#stBody'),f=$q('#pvForm');if(!b||!f||f.dataset.sv)return;f.dataset.sv='1';
 const lab=n=>{const i=f.querySelector('[name='+n+']');return i&&i.closest('label')};
 /* 1) هيرو + خطوات */
 const old=b.querySelector('.pvh');if(old)old.remove();
 const hero=document.createElement('div');hero.className='sv-hero';
 hero.innerHTML='<h4>انضم كمورد على أفق</h4><p>سجّل مرة واحدة، والطلبات توصلك. إحنا اللي بنمسك إيدك لحد ما توصل للعميل.</p><div class="sv-steps"><div><b>١</b>سجّل بياناتك</div><div><b>٢</b>نراجعها<br>'+E(CFG.REVIEW_TIME)+'</div><div><b>٣</b>استقبل الطلبات</div></div><button type="button" class="sv-how">كيف تعمل المنصة؟</button>';
 hero.querySelector('.sv-how').onclick=howModal;f.before(hero);
 /* 2) نوع الحساب كاختيارات بدل القايمة */
 const pt=f.querySelector('[name=ptype]');if(pt){const l=lab('ptype');const c=chips(pt,[['individual','👤 فرد / شغل حر'],['company','🏭 ورشة / شركة / مصنع']],v=>{pt.value=v});c.mark(pt.value);l.style.display='none';l.after(c.el)}
 /* 3) التخصص باختيارات سريعة */
 const pf=f.querySelector('[name=pf]');if(pf){const l=lab('pf');const o=[['UPVC','🪟 UPVC'],['موبيليا','🛋️ موبيليا'],['UPVC وموبيليا','🪟🛋️ الاتنين']];
  const c=chips(pf,o,v=>{pf.value=v});const cur=pf.value;c.mark(cur);l.querySelector('span').textContent='تخصصك';pf.placeholder='أو اكتب تخصصك بنفسك';pf.addEventListener('input',()=>c.mark(pf.value));l.before(c.el);l.style.marginTop='0'}
 /* 4) الحقل الطبي مخفي إلا لو المورد طبي أصلًا */
 const fl=lab('fld');if(fl){const med=f.querySelector('[name=fld]').value==='medical';
  if(!med){fl.style.display='none'}}
 /* 5) الأساسي ظاهر، والباقي في "تفاصيل تزوّد ثقة العملاء" */
 const more=document.createElement('details');more.className='sv-more';more.innerHTML='<summary>تفاصيل تزوّد ثقة العملاء (اختياري)</summary>';
 ['bn','cr','wh','ab'].forEach(n=>{const l=lab(n);if(l)more.appendChild(l)});
 const ex=f.querySelector('[name=ex]'),two=ex&&ex.closest('.two');
 if(two){const wa=lab('wa');if(wa){two.before(wa)}more.appendChild(two)}
 const ar=lab('ar');if(ar){ar.querySelector('span').textContent='المحافظات / المناطق اللي بتخدمها';ar.querySelector('input').placeholder='مثلًا: القاهرة، الجيزة، الإسكندرية'}
 const wa=lab('wa');if(wa){wa.querySelector('span').textContent='رقم واتساب (هيوصلك عليه تنسيق الطلبات)'}
 const ok=f.querySelector('.chk');ok?ok.before(more):f.appendChild(more);
 /* 6) توضيح المطلوب وبعد الإرسال إيه */
 const go=$q('#pvGo');if(go){go.textContent=T('Send join request','ابعت طلب الانضمام');
  const n=document.createElement('div');n.className='sv-note';
  n.innerHTML='<b>المطلوب:</b> الاسم، التخصص، رقم واتساب. <br><b>اختياري:</b> سجل تجاري أو بطاقة ضريبية، ونبذة عن شغلك.<br><b>بعد الإرسال:</b> حسابك بيبقى «قيد المراجعة» و'+E(CFG.REVIEW_TIME)+' بنقولك القبول أو بنطلب منك حاجة ناقصة. بعد القبول تقدر تضيف أسعارك وتستقبل الطلبات.<br><b>الرسوم:</b> أول ٣ صفقات مجانية، وبعدها اشتراك عشان تكمّل ترد على الطلبات (بنعرّفك بالتفاصيل قبل ما تتحاسب).';go.before(n)}
 /* 7) تليجرام */
 tgCard(f)}

/* ===== ربط تليجرام ===== */
async function tgCard(f){if(!CFG.TG_BOT)return;const s=SB(),u=USER();if(!s||!u||u.is_anonymous)return;
 const box=document.createElement('div');box.className='sv-sec';box.innerHTML='<h5>🔔 استقبل الطلبات على تليجرام</h5><div class="sv-tg" id="svTg"><small>…</small></div>';f.after(box);
 const draw=async()=>{const el=document.getElementById('svTg');if(!el)return;
  try{const r=await s.from('hz_tg_links').select('chat_id').eq('user_id',u.id).maybeSingle();
   if(r.data&&r.data.chat_id){el.innerHTML='<small>✓ تليجرام مربوط. أي طلب جديد هيوصلك هنا فورًا.</small><button type="button" class="btn" style="background:#B42318" id="svOff">فصل</button>';
    document.getElementById('svOff').onclick=async()=>{await s.from('hz_tg_links').delete().eq('user_id',u.id);draw()};return}
   const t=await s.rpc('hz_tg_link_token');if(t.error)throw t.error;
   el.innerHTML='<small>اربط حسابك مرة واحدة، وأي طلب جديد يوصلك رسالة على تليجرام. (لو مش بتستخدم تليجرام، هنبعتلك الطلبات على واتساب.)</small><a class="btn" style="text-decoration:none;text-align:center" target="_blank" rel="noopener" href="https://t.me/'+encodeURIComponent(CFG.TG_BOT)+'?start='+encodeURIComponent(t.data)+'">🔗 ربط تليجرام</a>'}
  catch(_){el.innerHTML='<small>الربط غير متاح دلوقتي. جرّب بعد شوية.</small>'}};
 draw();const vis=()=>{if(!document.getElementById('svTg')){document.removeEventListener('visibilitychange',vis);return}if(!document.hidden)draw()};document.addEventListener('visibilitychange',vis)}

const orig=window.renderProv;
if(typeof orig==='function')window.renderProv=function(){const r=orig.apply(this,arguments);try{enhance()}catch(e){console.warn('hz-supplier',e)}return r};

/* ===== كل طلب جديد بيروح لواتساب صاحب المنصة (من غير أي بيانات تواصل للعميل) =====
   بيشتغل من مكانين: بعد ما العميل يبعت طلب عرض سعر (شاشة «تم تسجيل طلبك»)،
   وبعد أي «طلب مباشر» من منشور (index.html بينده window.HZ_OWNER_PING).
   PING_AUTO=true: بيحاول يفتح واتساب لوحده بعد الإرسال (لو المتصفح منعه بيظهر زرار).
   false: بيظهر زرار بس من غير ما يفتح حاجة. */
const PING_AUTO=true;
const PING_NOTE='طلب جديد على أفق';
const clean=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
function pingText(q){
 const its=(Array.isArray(q.lines)?q.lines:[]).slice(0,10)
  .map(l=>'• '+clean(l&&l.name)+(l&&+l.qty>1?' ×'+l.qty:'')).filter(x=>x.length>2).join('\n');
 return '🔔 '+PING_NOTE+(q.no?' #'+clean(q.no):'')
  +(q.sec?'\nالقسم: '+(SEC[q.sec]||clean(q.sec)):'')
  +(q.city?'\nالمدينة: '+clean(q.city):'')
  +(q.budget?'\nالميزانية: '+clean(q.budget):'')
  +(its?'\n'+its:'');
}
function pingCss(){if(document.getElementById('svPingCss'))return;const st=document.createElement('style');st.id='svPingCss';st.textContent=`
#svPing{position:fixed;inset-inline:10px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9998;background:#0B2A2E;color:#fff;border-radius:18px;padding:14px;box-shadow:0 14px 44px #0008;display:grid;gap:10px;max-width:460px;margin:0 auto;direction:rtl}
#svPing b{font-size:14.5px;line-height:1.5}#svPing small{opacity:.8;font-size:12px;line-height:1.6}
#svPing .r{display:flex;gap:8px;flex-wrap:wrap}#svPing a,#svPing button{flex:1 1 130px;text-align:center;border:0;border-radius:12px;padding:11px 12px;font:inherit;font-weight:800;font-size:13.5px;cursor:pointer;text-decoration:none}
#svPing a{background:#25D366;color:#04231a}#svPing button{background:#ffffff22;color:#fff}
#svPing .x{position:absolute;inset-inline-end:8px;top:6px;background:none;color:#fff;font-size:20px;line-height:1;padding:4px 8px;flex:none}`;document.head.appendChild(st)}
function pingBar(url,autoFailed){
 pingCss();const old=document.getElementById('svPing');if(old)old.remove();
 const d=document.createElement('div');d.id='svPing';d.setAttribute('role','dialog');
 d.innerHTML='<button type="button" class="x" aria-label="إغلاق">×</button><b>طلبك اتسجل ✓</b><small>'+(autoFailed?'ابعت الطلب لفريق أفق على واتساب عشان نتابعه معاك أسرع.':'متابعة الطلب على واتساب فريق أفق:')+'</small><div class="r"><a href="'+url+'" target="_blank" rel="noopener">💬 ابعت على واتساب أفق</a><button type="button" data-pcopy>نسخ رقم الطلب</button></div>';
 d.querySelector('.x').onclick=()=>d.remove();
 d.querySelector('[data-pcopy]').onclick=()=>{try{const t=(window.HZ_LAST_REQ&&window.HZ_LAST_REQ.no)||'';navigator.clipboard.writeText(t);d.querySelector('[data-pcopy]').textContent='اتنسخ ✓'}catch(_){}};
 document.body.appendChild(d);
 setTimeout(()=>{try{if(document.getElementById('svPing')===d)d.remove()}catch(_){}},45000);
}
window.HZ_OWNER_PING=function(q){
 if(!q||!q.no)return;try{if(window.__hzPinged===q.no)return;window.__hzPinged=q.no}catch(_){}
 const url='https://wa.me/'+CFG.OWNER_WA+'?text='+encodeURIComponent(pingText(q));
 let opened=false;
 if(PING_AUTO){try{const w=window.open(url,'_blank','noopener');opened=!!w}catch(_){opened=false}}
 pingBar(url,!opened);
};
function afterSend(){const body=document.getElementById('qtBody');if(!body)return;
 if(!/تم تسجيل طلبك/.test(body.textContent||''))return;const q=window.HZ_LAST_REQ;if(!q||!q.no)return;
 window.HZ_OWNER_PING(q)}
new MutationObserver(()=>{if(document.getElementById('qtBody'))afterSend()}).observe(document.body,{childList:true,subtree:true,characterData:true});

/* ===== زر "كيف تعمل المنصة" متاح من أي مكان: ?how=1 أو window.hzHowItWorks() ===== */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-howsup]')){try{if(typeof hzHideProf==='function')hzHideProf()}catch(_){}howModal()}});
function init(){ticker();if(/[?&]how=1/.test(location.search))howModal()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
