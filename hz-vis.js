/* Horizon: «الأزرار المخفية» (للمالك بس).
   - أيقونة 👁 عايمة + صف في الإعدادات (يظهروا للمالك فقط) بيفتحوا لوحة بكل الأقسام.
   - لكل قسم: تلقائي / ظاهر / مخفي. المخفي بيختفي من كل الشاشات عند الناس، والظاهر بيظهر حتى لو «قريبًا».
   - «شوف كل الأقسام»: المالك يشوف المخفي والمقفول (بإطار متقطّع) ويفتحه ويضيف فيه، والناس مش بتشوف.
   - الحالة بتتخزن في جدول hz_sec_vis (الكل يقرا، المالك بس يكتب) + كاش في الجهاز علشان تتطبق من أول رسمة بدون وميض.
   - v2: العين اتنقلت فوق الأيقونة اللي تحتها (مش بتغطي عليها). */
(function(){'use strict';
if(window.HZ_VIS)return;
const LS='hz_vis_v1',LO='hz_vis_own';
const SUP=window.HZ_SOON_CFG||{show:[],all:[]};
const T=(en,ar)=>typeof L==='function'?L(en,ar):ar;
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SBC=()=>{try{return typeof sb!=='undefined'?sb:null}catch(_){return null}};
let map={},panelFilter='all';
try{const c=JSON.parse(localStorage.getItem(LS)||'null');if(c&&c.map&&typeof c.map==='object')map=c.map}catch(_){}

const defHidden=id=>SUP.all.indexOf(id)>-1&&SUP.show.indexOf(id)<0;
const hidden=id=>{const s=map[id];return s==='hide'||(s!=='show'&&defHidden(id))};
const isOwner=()=>{try{return !!(user&&OWNER_EMAILS.includes(String(user.email||'').toLowerCase()))}catch(_){return false}};
const ownerAll=()=>{try{return localStorage.getItem(LO)!=='0'}catch(_){return true}};
const own=()=>isOwner()&&ownerAll();
const baseOpen=id=>{try{return window.HZ_AVAIL?HZ_AVAIL.baseOpen(id):true}catch(_){return true}};

function cat(){let c=[];try{c=CATALOG.filter(x=>x&&x.id&&x.id!=='all')}catch(_){}
 const have=new Set(c.map(x=>x.id));SUP.all.forEach(id=>{if(!have.has(id)){have.add(id);c.push({id,ar:id,en:id})}});
 Object.keys(map).forEach(id=>{if(!have.has(id)){have.add(id);c.push({id,ar:id,en:id})}});return c}
const sel=id=>'[data-c="'+String(id).replace(/"/g,'')+'"]';

function build(){
 const ids=cat().map(c=>c.id);
 const hid=ids.filter(hidden);
 const forUsers=hid.length?hid.map(sel).join(',')+'{display:none!important}':'';
 const mark=ids.filter(id=>hidden(id)||!baseOpen(id));
 const forOwner=mark.length?mark.map(sel).join(',')+'{outline:2px dashed #7C3AED!important;outline-offset:-2px}'
  +mark.filter(hidden).map(id=>'.tile'+sel(id)+'::before,.card'+sel(id)+'::before').join(',').replace(/^$/,'x-none')+'{content:"مخفي";position:absolute;top:4px;inset-inline-end:4px;z-index:3;background:#7C3AED;color:#fff;font-size:9px;font-weight:800;padding:1px 6px;border-radius:999px;pointer-events:none}'
  +mark.filter(id=>!hidden(id)).map(id=>'.tile'+sel(id)+'::before,.card'+sel(id)+'::before').join(',').replace(/^$/,'x-none')+'{content:"قريبًا";position:absolute;top:4px;inset-inline-end:4px;z-index:3;background:#B45309;color:#fff;font-size:9px;font-weight:800;padding:1px 6px;border-radius:999px;pointer-events:none}'
  +'.tile[data-c],.card[data-c]{position:relative}':'';
 return{forUsers,forOwner}}

function apply(){
 const b=build(),o=own();
 let st=document.getElementById('hzVisCss');
 if(!st){st=document.createElement('style');st.id='hzVisCss';document.head.appendChild(st)}
 const css=o?b.forOwner:b.forUsers;
 if(st.textContent!==css)st.textContent=css;
 document.documentElement.setAttribute('data-hzv','1');
 try{localStorage.setItem(LS,JSON.stringify({map,css:b.forUsers,ownAll:isOwner()&&ownerAll(),t:Date.now()}))}catch(_){}
 fab()}

/* ---------- تحميل وحفظ ---------- */
async function load(){const s=SBC();if(!s)return false;
 try{const r=await s.from('hz_sec_vis').select('id,state').limit(500);if(r.error||!r.data)return false;
  const m={};r.data.forEach(x=>{if(x&&(x.state==='show'||x.state==='hide'))m[x.id]=x.state});map=m;apply();return true}catch(_){return false}}
async function setState(id,state){const s=SBC();if(!s)throw new Error('offline');
 if(!isOwner())throw new Error('owner only');
 if(state==='auto'){const r=await s.from('hz_sec_vis').delete().eq('id',id);if(r.error)throw r.error;delete map[id]}
 else{const r=await s.from('hz_sec_vis').upsert({id,state,updated_at:new Date().toISOString()},{onConflict:'id'});if(r.error)throw r.error;map[id]=state}
 apply()}

/* البوابة: الـsplash مش بيتشال قبل ما الإعدادات تتحمّل (أو بعد مهلة قصيرة) علشان مفيش وميض */
(window.__hzGate=window.__hzGate||[]).push(new Promise(res=>{let n=0;const t=()=>{load().then(ok=>{if(ok||++n>6)res();else setTimeout(t,500)})};t()}));

/* ---------- الواجهة ---------- */
function css(){if(document.getElementById('hzVisUi'))return;const s=document.createElement('style');s.id='hzVisUi';s.textContent=`
#hzVisFab{position:fixed;inset-inline-start:14px;bottom:calc(150px + env(safe-area-inset-bottom));z-index:36;width:42px;height:42px;border-radius:50%;border:1.5px solid rgba(255,255,255,.6);background:#7C3AED;color:#fff;font-size:19px;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px -6px rgba(124,58,237,.7);cursor:pointer;padding:0}
#hzVisFab b{position:absolute;top:-4px;inset-inline-end:-4px;min-width:18px;height:18px;border-radius:9px;background:#F59E0B;color:#111;font-size:10px;line-height:18px;text-align:center;padding:0 4px}
#hzVisP{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}
#hzVisP .bx{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:var(--card,#fff);color:var(--ink,#111);border-radius:22px 22px 0 0;padding:16px 14px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box}
#hzVisP h4{margin:0 0 4px;font-size:17px}#hzVisP p{margin:0 0 10px;font-size:12.5px;line-height:1.7;opacity:.8}
#hzVisP .own{display:flex;align-items:center;gap:10px;background:rgba(124,58,237,.1);border-radius:14px;padding:10px 12px;margin:0 0 10px;font-size:13px;font-weight:700}
#hzVisP .own span{flex:1;line-height:1.5}
#hzVisP .sw{flex:none;width:46px;height:26px;border-radius:13px;border:0;background:#9CA3AF;position:relative;cursor:pointer;padding:0}
#hzVisP .sw::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:inset-inline-start .15s}
#hzVisP .sw.on{background:#7C3AED}#hzVisP .sw.on::after{inset-inline-start:23px}
#hzVisP .fl{display:flex;gap:6px;margin:0 0 10px}
#hzVisP .fl button{flex:1;border:1px solid var(--line,#ddd);background:transparent;color:inherit;border-radius:999px;padding:7px 4px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
#hzVisP .fl button.on{background:#0F766E;border-color:#0F766E;color:#fff}
#hzVisP .vr{display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line,#eee)}
#hzVisP .vn{flex:1;min-width:0}#hzVisP .vn b{display:block;font-size:14px}#hzVisP .vn small{display:block;font-size:11.5px;opacity:.7;margin-top:2px}
#hzVisP .vs{display:flex;flex:none;border:1px solid var(--line,#ddd);border-radius:12px;overflow:hidden}
#hzVisP .vs button{border:0;background:transparent;color:inherit;font:inherit;font-size:12px;font-weight:700;padding:8px 9px;cursor:pointer}
#hzVisP .vs button.on{background:#0F766E;color:#fff}#hzVisP .vs button.on[data-s=hide]{background:#B42318}
#hzVisP .vr.bz{opacity:.55;pointer-events:none}
#hzVisP .em{min-height:16px;font-size:12.5px;color:#B42318;margin:6px 0 0}
#hzVisP .cl{width:100%;margin-top:12px;border:0;border-radius:14px;padding:12px;font:inherit;font-weight:800;background:#0F766E;color:#fff;cursor:pointer}`;document.head.appendChild(s)}

function status(c){const h=hidden(c.id),o=baseOpen(c.id),m=map[c.id];
 return (h?'مخفي عن الناس':'ظاهر للناس')+' · '+(o?'مفتوح':'قريبًا (مقفول)')+(m==='show'?' · أنت مظهّره':m==='hide'?' · أنت مخفّيه':'')}
function row(c){const m=map[c.id]||'auto';
 return '<div class="vr" data-id="'+E(c.id)+'"><div class="vn"><b>'+E((c.e?c.e+' ':'')+T(c.en||c.id,c.ar||c.en||c.id))+'</b><small>'+E(status(c))+'</small></div><div class="vs">'
 +[['auto','تلقائي'],['show','ظاهر'],['hide','مخفي']].map(x=>'<button type="button" data-s="'+x[0]+'"'+(m===x[0]?' class="on"':'')+'>'+x[1]+'</button>').join('')+'</div></div>'}
function rows(){let l=cat();if(panelFilter==='hid')l=l.filter(c=>hidden(c.id));else if(panelFilter==='vis')l=l.filter(c=>!hidden(c.id));
 return l.length?l.map(row).join(''):'<p style="text-align:center;margin:18px 0">مفيش أقسام هنا.</p>'}
function panel(){if(!isOwner()){try{if(typeof toast==='function')toast(T('Owner only.','للمالك بس.'))}catch(_){}return}
 css();close();const d=document.createElement('div');d.id='hzVisP';
 const draw=()=>{const nh=cat().filter(c=>hidden(c.id)).length;
  d.innerHTML='<div class="bx"><h4>👁 الأزرار المخفية</h4><p>اختار لكل قسم: «تلقائي» (زي ما الكود محدده)، «ظاهر» (يظهر للناس حتى لو قريبًا)، أو «مخفي» (يختفي من كل الشاشات). التغيير بيتطبق على كل المستخدمين فورًا.</p>'
  +'<div class="own"><span>أشوف كل الأقسام المخفية والمقفولة وأفتحها وأضيف فيها (أنا بس)</span><button type="button" class="sw'+(ownerAll()?' on':'')+'" id="hzVisOwn" aria-label="toggle"></button></div>'
  +'<div class="fl">'+[['all','الكل'],['hid','المخفية ('+nh+')'],['vis','الظاهرة']].map(x=>'<button type="button" data-f="'+x[0]+'"'+(panelFilter===x[0]?' class="on"':'')+'>'+x[1]+'</button>').join('')+'</div>'
  +'<div id="hzVisRows">'+rows()+'</div><div class="em" id="hzVisE"></div><button type="button" class="cl" id="hzVisX">تم</button></div>'};
 draw();
 d.addEventListener('click',async e=>{const t=e.target;
  if(t===d||t.closest('#hzVisX')){close();return}
  if(t.closest('#hzVisOwn')){try{localStorage.setItem(LO,ownerAll()?'0':'1')}catch(_){}apply();nudge();draw();return}
  const f=t.closest('[data-f]');if(f){panelFilter=f.dataset.f;draw();return}
  const b=t.closest('.vs [data-s]');if(!b)return;const r=b.closest('.vr'),id=r.dataset.id,em=d.querySelector('#hzVisE');
  r.classList.add('bz');em.textContent='';
  try{await setState(id,b.dataset.s);nudge();draw()}catch(err){r.classList.remove('bz');em.textContent='مقدرتش أحفظ: '+((err&&err.message)||'')}});
 document.body.appendChild(d)}
function close(){const d=document.getElementById('hzVisP');if(d)d.remove()}
function nudge(){try{if(typeof renderChips==='function')renderChips();if(typeof render==='function')render()}catch(_){}}

function fab(){const need=isOwner();let b=document.getElementById('hzVisFab');
 if(!need){if(b)b.remove();return}
 css();const n=cat().filter(c=>hidden(c.id)).length;
 if(!b){b=document.createElement('button');b.type='button';b.id='hzVisFab';b.setAttribute('aria-label','الأزرار المخفية');b.onclick=panel;document.body.appendChild(b)}
 const h='👁'+(n?'<b>'+n+'</b>':'');if(b.innerHTML!==h)b.innerHTML=h}

/* صف «الأزرار المخفية» جنب «تعديل التطبيق» في الإعدادات */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#hzVisRow')){e.preventDefault();panel()}},true);
function row2(){const ed=document.getElementById('hzEd');if(!ed||document.getElementById('hzVisRow')||!isOwner())return;
 const b=document.createElement('button');b.type='button';b.className='hs-r';b.id='hzVisRow';b.innerHTML='<span class="hs-i" style="--c:#7C3AED">👁</span><span class="hs-t">الأزرار المخفية</span>';ed.insertAdjacentElement('afterend',b)}
let pend=0;new MutationObserver(()=>{if(!pend){pend=1;requestAnimationFrame(()=>{pend=0;try{row2()}catch(_){}})}}).observe(document.body,{childList:true,subtree:true});

/* متابعة تسجيل الدخول (المالك بيظهر بعد ما الجلسة تتحمّل) + تحديث الحالة لما التطبيق يرجع للواجهة */
let last=null;const watch=()=>{const o=own()+'|'+isOwner();if(o!==last){last=o;apply();nudge()}};
let n=0;const iv=setInterval(()=>{watch();if(++n>40)clearInterval(iv)},800);
try{const s=SBC();if(s&&s.auth&&s.auth.onAuthStateChange)s.auth.onAuthStateChange(()=>setTimeout(watch,60))}catch(_){}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
if(/[?&]vis=1/.test(location.search))setTimeout(()=>{if(isOwner())panel()},2500);

window.HZ_VIS={hidden,owner:own,isOwner,open:panel,map:()=>Object.assign({},map),reload:load};
apply();
})();
