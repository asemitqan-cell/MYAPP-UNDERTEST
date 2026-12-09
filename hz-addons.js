/* أفق · إضافات (ست مميزات) — كلها إضافية: بتضيف صفوف وأزرار جوه الشاشات الموجودة،
   مابتغيّرش ولا بتحرّك أي حاجة موجودة. وبتحفظ في جداول hzq_ ولو فشلت بتشتغل من الجهاز. */
(function(){
'use strict';
if(window.hzx)return;
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.prototype.slice.call((r||document).querySelectorAll(s));
const T=(en,ar)=>typeof L==='function'?L(en,ar):ar;
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tick=(ms)=>new Promise(r=>setTimeout(r,ms||70));
const LS={
 get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(_){return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}},
 del(k){try{localStorage.removeItem(k)}catch(_){}}
};
const CSS=`
.hzx-mount{display:block}
.hzx-strip{margin-top:8px;border:1px solid var(--line);border-radius:14px;background:var(--card);padding:10px 12px}
.hzx-sh{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:800;color:var(--ink)}
.hzx-sh .hzx-dot{width:8px;height:8px;border-radius:50%;background:var(--p);box-shadow:0 0 0 3px color-mix(in srgb,var(--p) 18%,transparent);animation:hzxPulse 2.4s ease-in-out infinite}
@keyframes hzxPulse{0%,100%{opacity:1}50%{opacity:.45}}
.hzx-bar{position:relative;height:6px;border-radius:99px;background:var(--line);overflow:hidden;margin:8px 0 6px}
.hzx-bar i{position:absolute;inset-block:0;inset-inline-start:0;border-radius:99px;background:linear-gradient(90deg,var(--p),color-mix(in srgb,var(--p) 55%,#fff));transition:width .6s ease}
.hzx-sm{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:var(--mut)}
.hzx-num{font-variant-numeric:tabular-nums;font-weight:700;color:var(--ink)}
.hzx-cnt{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.hzx-c{display:flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:99px;padding:5px 11px;font-size:12.5px;color:var(--mut);background:var(--bg)}
.hzx-c b{font-size:14px;color:var(--ink);font-variant-numeric:tabular-nums}
.hzx-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.hzx-b{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:99px;padding:8px 14px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.hzx-b.on,.hzx-b:hover{border-color:var(--p);color:var(--p)}
.hzx-b.pri{background:var(--p);border-color:var(--p);color:#fff}
.hzx-modal{position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.55);display:grid;place-items:end center;padding:0}
.hzx-modal[hidden]{display:none!important}
.hzx-sheet{width:100%;max-width:560px;max-height:92vh;overflow:auto;background:var(--card);color:var(--ink);border-radius:20px 20px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom))}
.hzx-sheet h3{margin:0 0 4px;font-size:17px}
.hzx-x{position:sticky;top:0;float:inline-end;border:1px solid var(--line);background:var(--card);border-radius:99px;width:34px;height:34px;font-size:16px;cursor:pointer;color:var(--ink)}
.hzx-p{font-size:13px;color:var(--mut);line-height:1.65;margin:6px 0}
.hzx-f{display:grid;gap:8px;margin-top:10px}
.hzx-f label{display:grid;gap:4px;font-size:12.5px;color:var(--mut)}
.hzx-f input,.hzx-f select{width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font:inherit;font-size:14px}
.hzx-chk{display:flex;align-items:flex-start;gap:10px;padding:9px 10px;border:1px solid var(--line);border-radius:12px;background:var(--bg);margin-top:6px;cursor:pointer}
.hzx-chk input{width:20px;height:20px;margin-top:1px;accent-color:var(--p);flex:none}
.hzx-chk span{font-size:13.5px;line-height:1.5}
.hzx-chk.on{border-color:var(--p);background:color-mix(in srgb,var(--p) 8%,var(--card))}
.hzx-grid{display:grid;grid-template-columns:64px repeat(7,1fr);gap:4px;margin-top:10px;font-size:11.5px}
.hzx-grid .hd{text-align:center;font-weight:700;color:var(--mut);padding:4px 0}
.hzx-grid .hr{display:grid;place-items:center;color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap;font-size:11px}
.hzx-slot{border:1px solid var(--line);background:var(--bg);border-radius:8px;height:30px;cursor:pointer;padding:0;font:inherit;font-size:10px;color:var(--mut)}
.hzx-slot.free{background:color-mix(in srgb,var(--p) 12%,var(--card));border-color:color-mix(in srgb,var(--p) 40%,var(--line));color:var(--p);font-weight:700}
.hzx-slot.on{background:var(--p);border-color:var(--p);color:#fff;font-weight:700}
.hzx-slot[disabled]{opacity:.45;cursor:not-allowed}
.hzx-roles{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.hzx-roleb{display:grid;gap:4px;justify-items:center;text-align:center;border:1.5px solid var(--line);background:var(--bg);border-radius:16px;padding:16px 10px;font:inherit;color:var(--ink);cursor:pointer}
.hzx-roleb i{font-style:normal;font-size:26px}
.hzx-roleb b{font-size:15px}
.hzx-roleb small{font-size:11.5px;color:var(--mut);line-height:1.45}
.hzx-roleb:hover,.hzx-roleb:focus-visible{border-color:var(--p)}
.hzx-roleb.ok{border-color:color-mix(in srgb,var(--p) 45%,var(--line))}
.hzx-roleb.bad{border-color:color-mix(in srgb,#B45309 45%,var(--line))}
.hzx-rc{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:99px;padding:4px 10px;font-size:12px;font-weight:700;color:var(--ink);background:var(--bg);margin-inline-end:6px}
.hzx-rc.ok{border-color:var(--p);color:var(--p);background:color-mix(in srgb,var(--p) 10%,var(--card))}
.hzx-rc.bad{border-color:#B45309;color:#B45309;background:color-mix(in srgb,#B45309 10%,var(--card))}
.hzx-vers{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 8px;padding:8px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.hzx-vers .lb{font-size:12px;color:var(--mut);font-weight:700;margin-inline-end:2px}
.hzx-v{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--bg);border-radius:99px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;color:var(--ink)}
.hzx-v.on{border-color:var(--p);background:color-mix(in srgb,var(--p) 12%,var(--card));color:var(--p)}
.hzx-v em{font-style:normal;font-size:10px;color:var(--mut);font-variant-numeric:tabular-nums}
.hzx-cmp{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.hzx-cmp .card{border:1px solid var(--line);border-radius:14px;padding:8px;background:var(--bg)}
.hzx-cmp .card b{display:block;font-size:13px;margin-bottom:6px}
.hzx-cmp .card small{display:block;color:var(--mut);font-size:11.5px;line-height:1.6;unicode-bidi:plaintext}
.hzx-cmp .card svg{display:block;border-radius:10px;border:1px solid var(--line);overflow:hidden}
.hzx-saverow{display:flex;gap:6px;align-items:center;width:100%;margin-top:6px;flex-wrap:wrap}
.hzx-saverow input{flex:1;min-width:0;padding:9px 11px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font:inherit;font-size:13px}
.hzx-saverow input:focus{outline:none;border-color:var(--p);box-shadow:0 0 0 3px color-mix(in srgb,var(--p) 15%,transparent)}
.hzx-toast{position:fixed;inset-inline:12px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:100001;background:#0f172a;color:#fff;border-radius:14px;padding:12px 14px;font:700 13.5px/1.6 inherit;text-align:center;opacity:0;transform:translateY(8px);transition:opacity .2s,transform .2s;pointer-events:none}
.hzx-toast.on{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.hzx-sh .hzx-dot{animation:none}.hzx-bar i{transition:none}}
@media print{.hzx-modal{position:static!important;background:#fff!important}.hzx-x,.hzx-row{display:none!important}}
`;
function css(){if($('#hzxCss'))return;const s=document.createElement('style');s.id='hzxCss';s.textContent=CSS;(document.head||document.documentElement).appendChild(s)}
function toast(m){css();let t=$('#hzxToast');if(!t){t=document.createElement('div');t.id='hzxToast';t.className='hzx-toast';document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2600)}

/* ---------- أرقام عربية + وقت ---------- */
const ar=n=>String(Math.round(Math.abs(n))).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
function days(d){return Math.round(d/864e5)}
function fmtLeft(ms){const m=Math.max(0,ms);const d=Math.ceil(m/864e5),h=Math.floor(m%864e5/36e5),mi=Math.floor(m%36e5/6e4);
 if(d>=2)return ar(d)+' أيام';
 if(d===1)return 'يوم واحد';
 if(h>0)return ar(h)+' ساعة'+(mi?' و'+ar(mi)+' دقيقة':'');
 return ar(mi)+' دقيقة'}
function fmtDur(ms){const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);
 if(d>0)return ar(d)+' يوم'+(h?' و'+ar(h)+' ساعة':'');
 if(h>0)return ar(h)+' ساعة';
 return ar(Math.floor(ms/6e4))+' دقيقة'}
const dt=s=>{const t=Date.parse(s||'');return isFinite(t)?t:0};

/* ================= ١) شريط تقدّم حقيقي + ٥) عدّادات حقيقية ================= */
const STAGE={accepted:['تم قبول العرض، جاري التحضير',18],in_progress:['طلبك قيد التنفيذ',55],delivered:['اتسلّم، مستني تأكيدك',92],closed:['اتقفلت، شكرًا',100],cancelled:['الصفقة اتلغت',0]};
function stripHTML(a){
 const now=Date.now();
 if(a.deal&&a.dstage&&STAGE[a.dstage]){
  const [label,base]=STAGE[a.dstage];
  const start=dt(a.dcreated)||dt(a.created);
  const dnum=+a.days;
  const end=dnum>0?start+dnum*864e5:0;
  let pct=base,left='';
  if(end){
   const total=end-start,el=now-start;
   pct=Math.max(3,Math.min(100,Math.round(el/total*100)));
   if(a.dstage==='delivered'||a.dstage==='closed')pct=Math.max(pct,92);
   left=end-now;
   if(left<0&&a.dstage!=='delivered'&&a.dstage!=='closed')pct=Math.min(pct,96);
  }
  const done=a.dstage==='closed';
  const mid=done?label:(left>0?label+'، فاضل '+fmtLeft(left):label+' — الموعد المتوقع عدّى، كلّم المورد');
  return `<div class="hzx-strip"><div class="hzx-sh"><i class="hzx-dot"></i>${E(mid)}</div>
   <div class="hzx-bar"><i style="width:${pct}%"></i></div>
   <div class="hzx-sm"><span>منذ ${E(fmtDur(now-(dt(a.dcreated)||dt(a.created))))}</span><span class="hzx-num">${ar(pct)}٪</span><span>${dnum>0?'المدة المتفق عليها '+ar(dnum)+' يوم':'المدة مش محددة'}</span></div></div>`;
 }
 const age=now-(dt(a.created)||now);
 const label=a.status==='offered'?'طلبك معروض على الموردين':'طلبك اتسجل، مستني ردود الموردين';
 return `<div class="hzx-strip"><div class="hzx-sh"><i class="hzx-dot"></i>${E(label)}</div>
  <div class="hzx-sm"><span>اتقدّم ${E(fmtDur(age))} من غير تنفيذ لسه</span><span class="hzx-num">${a.offers?ar(a.offers)+' عرض':'مفيش عروض لسه'}</span></div></div>`;
}
function countersHTML(a){
 const views=+a.views;
 const parts=[];
 if(isFinite(views)&&a.views!=='')parts.push(`<span class="hzx-c">👀 <b>${ar(views)}</b> مورد شاف طلبك</span>`);
 parts.push(`<span class="hzx-c">📩 <b>${ar(a.offers)}</b> مورد قدّم عرض</span>`);
 parts.push(`<span class="hzx-c">✅ <b>${ar(a.live)}</b> عرض ساري</span>`);
 return `<div class="hzx-cnt">${parts.join('')}</div>`;
}

/* ================= ٤) تقرير فحص — بالخطوات (دور ← سؤال ← تقرير) ================= */
const CHECKS=[
 'المقاسات مطابقة للمتفق عليه (العرض × الارتفاع)',
 'الخامة واللون مطابقين للعينة',
 'الأبعاد مستقيمة والزوايا قائمة',
 'الفتح والقفل سليم من غير صوت أو تعليق',
 'الزجاج سليم من غير خدش أو شرخ',
 'السوفاليس والتقسيمات مثبتة كويس',
 'الدهان/التشطيب نضيف من غير تنقيط',
 'التركيب في المكان مستوي ومربوط',
 'الفراغات والعزل (لو شباك) مسدودة',
 'التنضيف وتسليم المكان'
];
const INS={step:'role',role:'',name:'',piece:'',note:'',done:{},req:'',date:''};
function insReset(req){INS.req=req;INS.step='role';INS.role='';INS.name='';INS.piece='';INS.note='';INS.done={};INS.date=new Date().toISOString().slice(0,10)}
async function myName(){
 try{
  const r=await sb.auth.getSession();const u=r&&r.data&&r.data.session&&r.data.session.user;
  if(!u)return '';
  const m=u.user_metadata||{};let n=m.full_name||m.name||m.display_name||'';
  if(!n){const q=await sb.from('hz_public_profiles').select('full_name').eq('id',u.id).maybeSingle();n=(q&&q.data&&q.data.full_name)||''}
  if(!n&&u.email)n=String(u.email).split('@')[0];
  return String(n||'').trim();
 }catch(_){return ''}
}
const insHead=(title)=>`<h3>${title}</h3><button type="button" class="hzx-x" data-hzx="close">✕</button>`;
const insRoleChip=()=>INS.role?`<span class="hzx-rc">${INS.role==='customer'?'👤 عميل':'🔍 فاحص'}${INS.name?' · '+E(INS.name):''}</span>`:'';
function insRoleHTML(){
 return insHead('تقرير فحص')+`<p class="hzx-p">مين اللي بيعمل الفحص؟</p>
  <div class="hzx-roles">
   <button type="button" class="hzx-roleb" data-hzx="insrole" data-role="customer"><i>👤</i><b>عميل</b><small>الاسم بيتاخد من حسابك، من غير كتابة</small></button>
   <button type="button" class="hzx-roleb" data-hzx="insrole" data-role="inspector"><i>🔍</i><b>فاحص</b><small>اكتب اسمك وإنك اللي فحصت</small></button>
  </div>`;
}
function insNameHTML(){
 return insHead('اسم الفاحص')+`<p class="hzx-p">اكتب اسمك زي ما عايز يظهر في التقرير.</p>
  <div class="hzx-f"><label>الاسم<input data-hzxi="name" value="${E(INS.name)}" placeholder="مثال: محمد عبد الله" autofocus></label></div>
  <div class="hzx-row"><button type="button" class="hzx-b pri" data-hzx="insnamego">كمّل</button><button type="button" class="hzx-b" data-hzx="insback">رجوع</button></div>`;
}
function insQHTML(){
 return insHead('تقرير فحص')+`<div class="hzx-p">${insRoleChip()}</div>
  <p class="hzx-p">سؤال سريع قبل التقرير: كل حاجة تمام ولا فيه حاجة محتاجة تتصلح؟</p>
  <div class="hzx-roles">
   <button type="button" class="hzx-roleb ok" data-hzx="insq" data-q="all"><i>✅</i><b>كل حاجة تمام</b><small>هنعلّم على كل النقاط ونطلع التقرير</small></button>
   <button type="button" class="hzx-roleb bad" data-hzx="insq" data-q="bad"><i>⚠️</i><b>في حاجة فيها مشكلة</b><small>هنمشي على النقاط نقطة نقطة</small></button>
  </div>
  <div class="hzx-row"><button type="button" class="hzx-b" data-hzx="insback">رجوع</button></div>`;
}
function insListHTML(){
 const n=Object.keys(INS.done).filter(x=>INS.done[x]).length;
 return insHead('تقرير فحص')+`<div class="hzx-p">${insRoleChip()}</div>
  <p class="hzx-p">علّم على اللي اتفحص فعلًا. التقرير بيتحفظ على الجهاز ده وبيتطبع كمستند للصفقة.</p>
  <div class="hzx-f"><label>القطعة أو الوحدة<input data-hzxi="piece" value="${E(INS.piece)}" placeholder="مثال: شباك غرفة النوم ١٥٠×١٢٠"></label>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label>الفحص بواسطة<input data-hzxi="who" value="${E(INS.name)}" readonly></label><label>التاريخ<input type="date" data-hzxi="date" value="${E(INS.date)}"></label></div></div>
  <p class="hzx-p" id="hzxInspN"><b>${ar(n)}</b> من ${ar(CHECKS.length)} نقطة اتفحصت</p>
  <div>${CHECKS.map((c,i)=>`<label class="hzx-chk${INS.done[i]?' on':''}"><input type="checkbox" data-hzxk="${i}"${INS.done[i]?' checked':''}><span>${E(c)}</span></label>`).join('')}</div>
  <div class="hzx-f"><label>ملاحظات الفحص (اختياري)<input data-hzxi="note" value="${E(INS.note)}" placeholder="أي حاجة محتاجة تتصلح"></label></div>
  <div class="hzx-row"><button type="button" class="hzx-b pri" data-hzx="inssave">حفظ التقرير</button><button type="button" class="hzx-b" data-hzx="insprint">طباعة</button></div>`;
}
function insReportHTML(){
 const all=Object.keys(INS.done).filter(x=>INS.done[x]).length===CHECKS.length;
 return insHead('تقرير فحص')+`<div class="hzx-p">${insRoleChip()}<span class="hzx-rc ${all?'ok':'bad'}">${all?'كل النقاط سليمة':'فيه نقاط محتاجة تصليح'}</span></div>
  <div class="hzx-f"><label>القطعة أو الوحدة<input data-hzxi="piece" value="${E(INS.piece)}" placeholder="مثال: شباك غرفة النوم ١٥٠×١٢٠"></label>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label>الفحص بواسطة<input data-hzxi="who" value="${E(INS.name)}" readonly></label><label>التاريخ<input type="date" data-hzxi="date" value="${E(INS.date)}"></label></div></div>
  <p class="hzx-p" id="hzxInspN"><b>${ar(Object.keys(INS.done).filter(x=>INS.done[x]).length)}</b> من ${ar(CHECKS.length)} نقطة اتفحصت</p>
  <div>${CHECKS.map((c,i)=>`<label class="hzx-chk${INS.done[i]?' on':''}"><input type="checkbox" data-hzxk="${i}"${INS.done[i]?' checked':''}><span>${E(c)}</span></label>`).join('')}</div>
  <div class="hzx-f"><label>ملاحظات الفحص (اختياري)<input data-hzxi="note" value="${E(INS.note)}" placeholder="أي حاجة محتاجة تتصلح"></label></div>
  <div class="hzx-row"><button type="button" class="hzx-b pri" data-hzx="inssave">حفظ التقرير</button><button type="button" class="hzx-b" data-hzx="insedit">تعديل</button><button type="button" class="hzx-b" data-hzx="insprint">طباعة</button></div>`;
}
function inspHTML(){
 switch(INS.step){
  case 'name':return insNameHTML();
  case 'q':return insQHTML();
  case 'list':return insListHTML();
  case 'report':return insReportHTML();
  default:return insRoleHTML();
 }
}
function renderInsp(){const sh=$('#hzxSheet');if(sh)sh.innerHTML=inspHTML()}
function insCollect(){
 $$('[data-hzxi]').forEach(i=>{const k=i.getAttribute('data-hzxi');
  if(k==='piece')INS.piece=i.value;else if(k==='date')INS.date=i.value;else if(k==='note')INS.note=i.value;else if(k==='name')INS.name=i.value});
 $$('[data-hzxk]').forEach(i=>{if(i.checked)INS.done[i.getAttribute('data-hzxk')]=1;else delete INS.done[i.getAttribute('data-hzxk')]});
}
function insSave(){
 insCollect();
 const k='hzxInsp:'+INS.req;
 const s={piece:INS.piece,who:INS.name,role:INS.role||'customer',date:INS.date||new Date().toISOString().slice(0,10),done:INS.done,note:INS.note};
 if(INS.deal&&!confirm('التقرير هيتحفظ نهائي ومش هينفع يتعدّل. متأكد؟'))return;
 LS.set(k,s);
 if(!INS.deal){toast('اتحفظ التقرير');return}
 saveInspDB(s);
}
async function saveInspDB(s){
 const id=await uid(),points={};Object.keys(s.done).forEach(i=>{if(s.done[i])points[i]=true});
 const row={request_id:INS.req,deal_id:INS.deal,piece:s.piece||'—',inspector_role:s.role,inspector_name:s.who||'عميل أفق',inspected_on:s.date,points,note:s.note||null,created_by:id};
 if(await q(()=>sb.from('hzq_inspections').insert(row))){toast('اتحفظ التقرير');openModal('insp',reportView(row))}
 else toast('اتحفظ على الجهاز بس، ماتسجلش عندنا. جرّب تاني');
}

/* ---------- قاعدة البيانات: أي فشل = نكمّل زي الأول ---------- */
async function uid(){try{if(typeof sb==='undefined'||!sb)return null;const r=await sb.auth.getSession();return(r.data.session&&r.data.session.user.id)||null}catch(_){return null}}
async function q(fn){try{if(!await uid())return null;const r=await fn();return r&&!r.error?r:null}catch(_){return null}}
const VIEWS={};
async function loadViews(el){const id=el.dataset.req;let c=VIEWS[id];
 if(!c||Date.now()-c.at>60000){const r=await q(()=>sb.from('hzq_request_views').select('request_id',{count:'exact',head:true}).eq('request_id',id));if(!r||r.count==null)return;c=VIEWS[id]={n:r.count,at:Date.now()}}
 el.dataset.views=c.n;const box=el.querySelector('.hzx-cnt');
 if(box)box.outerHTML=countersHTML({views:String(c.n),offers:+el.dataset.offers||0,live:+el.dataset.live||0})}
async function loadAvail(a){
 if(!a.provider)return;const r=await q(()=>sb.from('hzq_availability').select('*').eq('provider_id',a.provider));
 if(!r||!r.data.length||openModal.req!==a.req)return;
 const av={},now=new Date();
 for(let d=0;d<7;d++){const wd=new Date(now.getFullYear(),now.getMonth(),now.getDate()+d).getDay();
  r.data.filter(x=>x.weekday===wd).forEach(x=>{for(let h=x.start_hour;h<x.end_hour;h++)av[d+'-'+h]=1})}
 const m=$('#hzxModal');if(m&&!m.hidden&&$('#hzxSlotN'))$('#hzxSheet').innerHTML=availHTML(a,av);
}
async function sendSlot(key){
 const o=openModal,id=await uid();if(!id||!o.provider)return;
 const [d,h]=key.split('-').map(Number),n=new Date();
 await q(()=>sb.from('hzq_slot_requests').insert({request_id:o.req,deal_id:o.deal||null,customer_id:id,provider_id:o.provider,starts_at:new Date(n.getFullYear(),n.getMonth(),n.getDate()+d,h).toISOString()}));
}
function reportView(x){
 const p=x.points||{};
 return insHead('تقرير فحص (نهائي)')+`<div class="hzx-p"><span class="hzx-rc">${x.inspector_role==='customer'?'👤 عميل':'🔍 فاحص'} · ${E(x.inspector_name)}</span></div>
  <p class="hzx-p">${E(x.piece)} · ${E(x.inspected_on)}</p>
  <div>${CHECKS.map((c,i)=>`<div class="hzx-chk${p[i]?' on':''}"><span>${p[i]?'✅':'⚠️'} ${E(c)}</span></div>`).join('')}</div>
  ${x.note?`<p class="hzx-p">${E(x.note)}</p>`:''}<div class="hzx-row"><button type="button" class="hzx-b" data-hzx="insprint">طباعة</button></div>`;
}
/* الفحص: لو فيه تقرير محفوظ يتعرض، ولو لأ يتفتح بس بعد موافقة الإدارة */
async function openInsp(req){
 openModal.req=req;
 const rep=await q(()=>sb.from('hzq_inspections').select('*').eq('request_id',req).limit(1));
 if(rep&&rep.data[0]){openModal('insp',reportView(rep.data[0]));return}
 const g=await q(()=>sb.from('hzq_inspection_gates').select('deal_id,status').eq('request_id',req));
 const ok=g&&g.data.find(x=>x.status==='approved');
 if(g&&!ok){toast(g.data.some(x=>x.status==='pending')?'طلب الفحص مستني موافقة الإدارة':'الفحص بيتفتح بعد التسليم، لما المورد يطلبه والإدارة توافق');return}
 insReset(req);INS.deal=ok?ok.deal_id:'';openModal('insp',inspHTML());
}

/* ================= ٢) شبكة مواعيد المورد ================= */
const DAYS=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
const HOURS=[9,10,11,12,13,14,15,16,17];
function availHTML(a,dbAv){
 const k='hzxSlot:'+a.req;const pick=LS.get(k,'');
 const av=dbAv||LS.get('hzxAvail:'+(a.deal||a.req),null); // { 'd-h':1 } لما المورد يسجّل مواعيده
 const today=new Date();const start=new Date(today.getFullYear(),today.getMonth(),today.getDate());
 const cells=['<div class="hd"></div>'];
 for(let d=0;d<7;d++){
  const day=new Date(start.getTime()+d*864e5);
  cells.push(`<div class="hd">${DAYS[(day.getDay()+1)%7]}<br><span style="font-weight:400">${ar(day.getDate())}/${ar(day.getMonth()+1)}</span></div>`);
 }
 for(const h of HOURS){
  cells.push(`<div class="hr">${ar(h)}:٠٠</div>`);
  for(let d=0;d<7;d++){
   const key=d+'-'+h;
   const free=av?!!av[key]:false;
   const on=pick===key;
   cells.push(`<button type="button" class="hzx-slot${free?' free':''}${on?' on':''}" data-hzxslot="${key}"${av&&!free?' disabled':''} aria-label="${DAYS[(new Date(start.getTime()+d*864e5).getDay()+1)%7]} ${ar(h)}">${on?'✓':free?'متاح':''}</button>`);
  }
 }
 return `<h3>مواعيد المورد</h3><button type="button" class="hzx-x" data-hzx="close">✕</button>
  <p class="hzx-p">${av?'المربعات الملوّنة هي المواعيد اللي المورد سجّل إنه فاضي فيها. اختار ميعاد وهنبعتله يأكده.':'المورد لسه ما سجّلش مواعيده على أفق، فالشبكة فاضية. اختار الميعاد اللي يناسبك وهنبعتله يأكده قبل ما يتحجز.'}</p>
  <div class="hzx-grid">${cells.join('')}</div>
  <p class="hzx-p" id="hzxSlotN">${pick?('الميعاد المختار: '+pick.split('-')[0]+' يوم من النهاردة الساعة '+ar(pick.split('-')[1])+':٠٠'):'مفيش ميعاد مختار لسه'}</p>
  <div class="hzx-row"><button type="button" class="hzx-b pri" data-hzx="slotsave">اقترح الميعاد ده</button><button type="button" class="hzx-b" data-hzx="slotclear">امسح الاختيار</button></div>`;
}

/* ================= ٣) نسخ التصميم + ٦) جرّب حاجة (المصمم) ================= */
function readDesign(){
 const w=$('[data-wd="w"]'),h=$('[data-wd="h"]'),tr=$('[data-wd="tr"]'),sys=$('[data-wd="sys"]');
 const cw=$$('[data-wdcw]').map(i=>+i.value);
 const colsTxt=($('.wd-st b')||{}).textContent||'1';
 const col=$('.wd-ch button.on[data-wdcol]'),gl=$('.wd-ch button.on[data-wdg]');
 const part=$('.wd-part.on');
 if(!w||!h)return null;
 return {w:+w.value||0,h:+h.value||0,tr:tr?+tr.value||0:0,cols:parseInt(colsTxt,10)||1,cw:cw,
  color:col?col.getAttribute('data-wdcol'):'',glass:gl?gl.getAttribute('data-wdg'):'',sys:sys?sys.value:'',part:part?part.getAttribute('data-wdp'):''};
}
const COLN={white:'أبيض',anth:'أنثراسيت',oak:'بلوط ذهبي',gray:'رمادي',black:'أسود',brown:'بني',beige:'بيج'};
function designLabel(d){const cn=COLN[d.color]||'';return `${ar(d.w)}×${ar(d.h)} سم · ${d.cols>1?ar(d.cols)+' أعمدة':'عمود واحد'}${d.tr?' · سوفاليس '+ar(d.tr):''}${cn?' · '+cn:''}${d.glass?' · '+d.glass:''}`}
function setNum(sel,v){const el=$(sel);if(!el)return;el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
async function applyDesign(d){
 if(!d)return;
 // الأعمدة الأول لأنها بتغيّر عدد حقول العرض
 const b=$('.wd-st b');let cur=b?parseInt(b.textContent,10)||1:1;
 while(cur<d.cols){const p=$('[data-wdb="cols+"]');if(!p)break;p.click();await tick();cur++;const nb=$('.wd-st b');cur=nb?parseInt(nb.textContent,10)||cur:cur}
 while(cur>d.cols){const m=$('[data-wdb="cols-"]');if(!m)break;m.click();await tick();cur--;const nb=$('.wd-st b');cur=nb?parseInt(nb.textContent,10)||cur:cur}
 setNum('[data-wd="w"]',d.w);await tick();
 setNum('[data-wd="h"]',d.h);await tick();
 if(d.tr>0){const t=$('[data-wdb="tr1"]');if(t&&!t.classList.contains('on')){t.click();await tick()}setNum('[data-wd="tr"]',d.tr);await tick()}
 else{const t=$('[data-wdb="tr0"]');if(t&&!t.classList.contains('on')){t.click();await tick()}}
 (d.cw||[]).forEach((v,i)=>{const el=$('[data-wdcw="'+i+'"]');if(el)setNum('[data-wdcw="'+i+'"]',v)});
 await tick();
 if(d.color){const c=$('[data-wdcol="'+d.color+'"]');if(c&&!c.classList.contains('on')){c.click();await tick()}}
 if(d.glass){const g=$('[data-wdg="'+d.glass+'"]');if(g&&!g.classList.contains('on')){g.click();await tick()}}
 if(d.part){const p=$('[data-wdp="'+d.part+'"]');if(p&&!p.classList.contains('on')){p.click();await tick()}}
 if(d.sys){const s=$('[data-wd="sys"]');if(s){s.value=d.sys;s.dispatchEvent(new Event('change',{bubbles:true}))}}
}
const VK='hzxVers';
function versBarHTML(){
 const list=LS.get(VK,[]);const act=LS.get(VK+':act','');
 return `<span class="lb">النسخ</span>${list.map((v,i)=>`<button type="button" class="hzx-v${act===v.id?' on':''}" data-hzxv="${v.id}" title="${E(designLabel(v.d))}">V${ar(i+1)} <em>${ar(v.d.w)}×${ar(v.d.h)}</em></button>`).join('')||'<span class="lb" style="font-weight:400">مفيش نسخ محفوظة</span>'}
  <button type="button" class="hzx-v" data-hzxv="save">＋ احفظ نسخة</button>
  ${list.length>1?'<button type="button" class="hzx-v" data-hzxv="cmp">قارن</button>':''}`;
}
const COLC={white:'#F7F9FA',anth:'#3C4249',oak:'#B98B55',gray:'#9AA3AB',black:'#1D2125',brown:'#7B4B26',beige:'#D9C9A3'};
const GLAC={'زجاج مفرد':'#CFE8F3','دبل جلاس':'#BFE0F0','سيكوريت':'#C6E6EE','عاكس':'#8FA6B3','ملون':'#C9B48A'};
function miniSvg(d){
 const W=180,H=140,pad=12,cols=Math.max(1,d.cols||1);
 const w=W-pad*2,hh=H-pad*2,cw=w/cols;
 const frame=COLC[d.color]||'#F7F9FA', glass=GLAC[d.glass]||'#CFE8F3';
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="${E(designLabel(d))}">`;
 s+=`<rect width="${W}" height="${H}" fill="#EDF1F4"/>`;
 s+=`<rect x="${pad}" y="${pad}" width="${w}" height="${hh}" fill="${glass}"/>`;
 if(d.tr>0){const th=hh*.18;s+=`<rect x="${pad}" y="${pad}" width="${w}" height="${th}" fill="${frame}" stroke="#0F172A" stroke-width=".8" stroke-opacity=".35"/>`}
 for(let i=1;i<cols;i++)s+=`<rect x="${pad+i*cw-2.5}" y="${pad}" width="5" height="${hh}" fill="${frame}" stroke="#0F172A" stroke-width=".7" stroke-opacity=".45"/>`;
 s+=`<rect x="${pad}" y="${pad}" width="${w}" height="${hh}" fill="none" stroke="${frame}" stroke-width="8"/>`;
 s+=`<rect x="${pad}" y="${pad}" width="${w}" height="${hh}" fill="none" stroke="#0F172A" stroke-width="1.4" stroke-opacity=".6"/>`;
 s+='</svg>';return s;
}
function ensureVers(){
 const body=$('#wdBody');if(!body)return;
 const stage=$('.wd-stage',body);
 if(!stage)return;
 let bar=$('#hzxVers');
 if(!bar){bar=document.createElement('div');bar.id='hzxVers';bar.className='hzx-vers';stage.parentNode.insertBefore(bar,stage);loadVers()}
 const sig=JSON.stringify(LS.get(VK,[]).map(v=>v.id))+':'+LS.get(VK+':act','');
 if(bar.dataset.sig!==sig){bar.innerHTML=versBarHTML();bar.dataset.sig=sig}
 const barRow=$('.wd-bar',body);
 if(barRow&&!$('#hzxTry')){
  const b=document.createElement('button');b.type='button';b.id='hzxTry';b.className='hzx-b';b.textContent='🎲 جرّب حاجة';
  b.setAttribute('data-hzx','try');barRow.appendChild(b);
 }
}

/* ---------- أحداث المصمم ---------- */
async function tryRandom(){
 const rnd=a=>a[Math.floor(Math.random()*a.length)];
 const step=v=>Math.round(v/10)*10;
 const colors=$$('[data-wdcol]').map(b=>b.getAttribute('data-wdcol'));
 const glasses=$$('[data-wdg]').map(b=>b.getAttribute('data-wdg'));
 const parts=$$('[data-wdp]').map(b=>b.getAttribute('data-wdp')).filter(k=>k&&k!=='col');
 const d={w:step(80+Math.random()*220),h:step(80+Math.random()*180),cols:1+Math.floor(Math.random()*3),tr:Math.random()<.4?step(10+Math.random()*30):0,
  color:colors.length?rnd(colors):'',glass:glasses.length?rnd(glasses):'',part:parts.length?rnd(parts):'',cw:[]};
 d.cw=Array.from({length:d.cols},()=>Math.round(d.w/d.cols/5)*5);
 await applyDesign(d);
 toast('دي نسخة مقترحة — عدّل فيها زي ما تحب');
}
/* حفظ نسخة: حقل جوه الصفحة بدل window.prompt (البرومبت الأصلي مش بيشتغل في التطبيق المثبّت) */
function saveVersion(){
 const d=readDesign();if(!d)return;
 const bar=$('#hzxVers');
 if(!bar){doSaveVersion('V'+ar(LS.get(VK,[]).length+1),d);return}
 if($('#hzxSaveRow')){const i=$('#hzxSaveName');if(i){i.focus();i.select()}return}
 const row=document.createElement('div');row.id='hzxSaveRow';row.className='hzx-saverow';
 row.innerHTML=`<input id="hzxSaveName" type="text" maxlength="48" inputmode="text" placeholder="اسم النسخة (مثال: تصميم العميل الأول)" value="V${ar(LS.get(VK,[]).length+1)}">
  <button type="button" class="hzx-b pri" data-hzxv="savedo">حفظ</button><button type="button" class="hzx-b" data-hzxv="savecancel">إلغاء</button>`;
 bar.appendChild(row);
 const inp=$('#hzxSaveName');
 if(inp){inp.focus();inp.select();inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commitVersion()}else if(e.key==='Escape'){cancelVersion()}})}
}
function cancelVersion(){const r=$('#hzxSaveRow');if(r)r.remove()}
function commitVersion(){
 const inp=$('#hzxSaveName');const d=readDesign();if(!d)return;
 const name=(inp?String(inp.value||'').trim():'')||('V'+(LS.get(VK,[]).length+1));
 doSaveVersion(name,d);
}
function doSaveVersion(name,d){
 cancelVersion();
 const list=LS.get(VK,[]);
 const v={id:'v'+Date.now(),name:String(name||'').trim()||('V'+(list.length+1)),d,at:new Date().toISOString()};
 list.push(v);LS.set(VK,list);LS.set(VK+':act',v.id);ensureVers();toast('اتحفظت '+v.name);
 syncVersion(v);
}
async function syncVersion(v){
 const id=await uid();if(!id)return;
 const r=await q(()=>sb.from('hzq_design_versions').insert({user_id:id,piece_type:'window',name:v.name,config:v.d}).select('id').single());
 if(!r)return;
 const list=LS.get(VK,[]),x=list.find(y=>y.id===v.id);if(!x)return;
 if(LS.get(VK+':act','')===x.id)LS.set(VK+':act',r.data.id);
 x.id=r.data.id;LS.set(VK,list);ensureVers();
}
let versAt=0;
async function loadVers(){
 if(Date.now()-versAt<30000)return;versAt=Date.now();
 const id=await uid();if(!id){versAt=0;return}
 const r=await q(()=>sb.from('hzq_design_versions').select('*').eq('user_id',id).eq('piece_type','window').order('created_at',{ascending:true}));
 if(!r)return;
 const local=LS.get(VK,[]).filter(v=>/^v\d+$/.test(v.id));
 LS.set(VK,r.data.map(x=>({id:x.id,name:x.name,d:x.config,at:x.created_at})).concat(local));ensureVers();
}
async function switchVersion(id){
 const list=LS.get(VK,[]);const v=list.find(x=>x.id===id);if(!v)return;
 LS.set(VK+':act',id);await applyDesign(v.d);ensureVers();toast('فتحت '+v.name);
}
function compareVersions(){
 const list=LS.get(VK,[]);if(list.length<2)return;
 const last=list.slice(-2);
 openModal('cmp',`<h3>مقارنة النسخ</h3><button type="button" class="hzx-x" data-hzx="close">✕</button>
  <div class="hzx-cmp">${last.map((v,i)=>`<div class="card"><b>${E(v.name)}</b>${miniSvg(v.d)}<small dir="rtl">${E(designLabel(v.d))}</small>
   <div class="hzx-row"><button type="button" class="hzx-b" data-hzxv="${v.id}">افتح النسخة دي</button></div></div>`).join('')}</div>`);
}

/* ---------- نافذة ---------- */
function openModal(kind,html){
 css();
 let m=$('#hzxModal');
 if(!m){m=document.createElement('div');m.id='hzxModal';m.className='hzx-modal';m.hidden=true;m.innerHTML='<div class="hzx-sheet" id="hzxSheet"></div>';document.body.appendChild(m);
  m.addEventListener('click',e=>{if(e.target===m){m.hidden=true}})}
 m.dataset.kind=kind;m.dataset.req=(openModal.req||'');
 $('#hzxSheet').innerHTML=html;m.hidden=false;
 const sh=$('#hzxSheet');if(sh)sh.scrollTop=0;
}

/* ---------- تركيب بطاقات الطلبات ---------- */
function mountCards(){
 $$('.hzx-mount').forEach(el=>{
  if(el.dataset.done==='1')return;
  const a={req:el.dataset.req||'',created:el.dataset.created||'',status:el.dataset.status||'',offers:+(el.dataset.offers||0),live:+(el.dataset.live||0),
   deal:el.dataset.deal||'',dstage:el.dataset.dstage||'',dcreated:el.dataset.dcreated||'',days:el.dataset.days||'',views:el.dataset.views};
  el.innerHTML=stripHTML(a)+countersHTML(a)+`<div class="hzx-row"><button type="button" class="hzx-b" data-hzx="insp" data-req="${E(a.req)}">📋 تقرير فحص</button>${a.deal?`<button type="button" class="hzx-b" data-hzx="avail" data-req="${E(a.req)}" data-deal="${E(a.deal)}" data-provider="${E(el.dataset.provider||'')}">🗓️ مواعيد المورد</button>`:''}</div>`;
  el.dataset.done='1';
  loadViews(el);
 });
}
function refreshStrips(){
 $$('.hzx-mount').forEach(el=>{
  if(el.dataset.done!=='1')return;
  const first=el.querySelector('.hzx-strip');
  if(!first)return;
  const a={req:el.dataset.req||'',created:el.dataset.created||'',status:el.dataset.status||'',offers:+(el.dataset.offers||0),live:+(el.dataset.live||0),
   deal:el.dataset.deal||'',dstage:el.dataset.dstage||'',dcreated:el.dataset.dcreated||'',days:el.dataset.days||'',views:el.dataset.views};
  first.outerHTML=stripHTML(a);
 });
}

/* ---------- أحداث عامة ---------- */
document.addEventListener('click',async e=>{
 const t=e.target;
 const insp=t.closest('[data-hzx="insp"]');
 if(insp){openInsp(insp.getAttribute('data-req')||'');return}
 const rl=t.closest('[data-hzx="insrole"]');
 if(rl){const role=rl.getAttribute('data-role');
  if(role==='customer'){INS.role='customer';INS.step='q';INS.name='…';renderInsp();myName().then(n=>{INS.name=n||'عميل أفق';if(INS.step==='q'||INS.step==='list'||INS.step==='report')renderInsp()});return}
  INS.role='inspector';INS.step='name';renderInsp();return}
 if(t.closest('[data-hzx="insnamego"]')){const el=$('[data-hzxi="name"]');const v=el?String(el.value||'').trim():'';
  if(!v){toast('اكتب اسمك الأول');return}INS.name=v;INS.step='q';renderInsp();return}
 const iq=t.closest('[data-hzx="insq"]');
 if(iq){insCollect();const mode=iq.getAttribute('data-q');
  if(mode==='all'){INS.done={};CHECKS.forEach((_,i)=>{INS.done[i]=1});INS.step='report'}
  else{INS.done={};INS.step='list'}
  renderInsp();return}
 if(t.closest('[data-hzx="insedit"]')){INS.step='list';renderInsp();return}
 if(t.closest('[data-hzx="insback"]')){INS.step=INS.role?'q':'role';renderInsp();return}
 const av=t.closest('[data-hzx="avail"]');
 if(av){const a={req:av.getAttribute('data-req')||'',deal:av.getAttribute('data-deal')||'',provider:av.getAttribute('data-provider')||''};openModal.req=a.req;openModal.deal=a.deal;openModal.provider=a.provider;openModal('req',availHTML(a));loadAvail(a);return}
 const cl=t.closest('[data-hzx="close"]');
 if(cl){const m=$('#hzxModal');if(m)m.hidden=true;return}
 if(t.closest('[data-hzx="try"]')){tryRandom();return}
 const vv=t.closest('[data-hzxv]');
 if(vv){const id=vv.getAttribute('data-hzxv');
  if(id==='save'){saveVersion();return}
  if(id==='savedo'){commitVersion();return}
  if(id==='savecancel'){cancelVersion();return}
  if(id==='cmp'){compareVersions();return}
  const m=$('#hzxModal');if(m&&!m.hidden)m.hidden=true;
  switchVersion(id);return}
 const sv=t.closest('[data-hzx="inssave"]');
 if(sv){insSave();return}
 if(t.closest('[data-hzx="insprint"]')){window.print();return}
 const sl=t.closest('[data-hzxslot]');
 if(sl){const key=sl.getAttribute('data-hzxslot');LS.set('hzxSlot:'+openModal.req,key);
  $$('[data-hzxslot]').forEach(b=>b.classList.remove('on'));
  $$('[data-hzxslot]').forEach(b=>{if(b!==sl){b.classList.remove('on');if(!b.classList.contains('free'))b.textContent=''}});
  sl.classList.add('on');sl.textContent='✓';const n=$('#hzxSlotN');if(n){const dd=+key.split('-')[0];const when=dd===0?'النهاردة':dd===1?'بكرة':'بعد '+ar(dd)+' يوم';n.textContent='الميعاد المختار: '+when+' الساعة '+ar(key.split('-')[1])+':٠٠'}return}
 if(t.closest('[data-hzx="slotsave"]')){const k='hzxSlot:'+openModal.req;const v=LS.get(k,'');
  toast(v?'هنبعت للمورد يأكد الميعاد ده':'اختار ميعاد الأول');if(v)sendSlot(v);return}
 if(t.closest('[data-hzx="slotclear"]')){LS.del('hzxSlot:'+openModal.req);
  $$('[data-hzxslot]').forEach(b=>b.classList.remove('on'));const n=$('#hzxSlotN');if(n)n.textContent='مفيش ميعاد مختار لسه';return}
 const ck=t.closest('.hzx-chk');
 if(ck){const inp=ck.querySelector('input');setTimeout(()=>{ck.classList.toggle('on',!!(inp&&inp.checked));
   const n=$('#hzxInspN');if(n){const c=$$('[data-hzxk]').filter(x=>x.checked).length;n.innerHTML='<b>'+ar(c)+'</b> من '+ar(CHECKS.length)+' نقطة اتفحصت'}},0)}
},true);

document.addEventListener('change',e=>{
 if(e.target&&e.target.matches&&e.target.matches('[data-hzxk]')){
  const ck=e.target.closest('.hzx-chk');if(ck)ck.classList.toggle('on',!!e.target.checked);
  const idx=e.target.getAttribute('data-hzxk');
  if(e.target.checked)INS.done[idx]=1;else delete INS.done[idx];
  const n=$('#hzxInspN');if(n){const c=$$('[data-hzxk]').filter(x=>x.checked).length;n.innerHTML='<b>'+ar(c)+'</b> من '+ar(CHECKS.length)+' نقطة اتفحصت'}
 }
},true);

/* ---------- التشغيل ---------- */
/* المعاينة 3D بترث مقاس الكانفس من آخر مكان اتعرّض فيه، فبنعيد ضبطها على مقاس اللوحة الحقيقي */
function fit3d(){
 const cv=$('#wdModal .wd-canvas');if(!cv)return;
 const host=cv.querySelector('.h3ev');if(!host)return;
 const w=Math.round(host.clientWidth),h=Math.round(host.clientHeight);
 if(!w||!h)return;
 const sig=w+'x'+h;
 if(host._hzxFit===sig)return;
 host._hzxFit=sig;
 // أول ضبط فورًا، وتاني مرة بعد ما اللوحة تستقر (المقاس ساعتها بيكون اللي الكاميرا بتحسب عليه)
 const fire=()=>{try{window.dispatchEvent(new Event('resize'))}catch(_){}};
 fire();
 clearTimeout(host._hzxFitT);
 host._hzxFitT=setTimeout(()=>{host._hzxFit='';fire();},320);
}
function boot(){
 css();
 mountCards();
 ensureVers();
 fit3d();
 // بطاقات الطلبات: بترسم من جديد كل ما تفتح/تقفل التفاصيل
 const qx=$('#qxBody');
 if(qx&&!qx._hzxObs){
  new MutationObserver(()=>{mountCards()}).observe(qx,{childList:true,subtree:true});
  qx._hzxObs=1;
 }
 // المصمم: كل draw بيعيد بناء اللوحة
 const wd=$('#wdBody');
 if(wd&&!wd._hzxObs){
  new MutationObserver(()=>{ensureVers()}).observe(wd,{childList:true,subtree:true});
  wd._hzxObs=1;
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
document.addEventListener('click',()=>{setTimeout(boot,140)},true);
document.addEventListener('keydown',()=>{setTimeout(boot,200)},true);
setInterval(()=>{try{boot()}catch(_){}},900);
setInterval(()=>{try{refreshStrips()}catch(_){}},20000);
window.hzx={version:'1',refresh:boot,readDesign,applyDesign};
})();
