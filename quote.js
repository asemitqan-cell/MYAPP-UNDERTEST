/* Horizon: "طلب عرض سعر" - ملف مستقل بيتحمّل بعد prices.js.
   1) أي طلب عرض سعر في بحث الـAI بيتحوّل مباشرة لنموذج الأسئلة بتاع القسم.
   2) جوه كل قسم (UPVC / زجاج / خشب) بيظهر كارت "طلب عرض سعر".
   3) العرض بيتحسب من أسعار الموردين الموثّقين (hz_price_items) وبيترشّح المورد الأنسب. */
(function(){
'use strict';
const T=(en,ar)=>typeof L==='function'?L(en,ar):ar;
const E=s=>typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $q=s=>document.querySelector(s);
const MAP={upvc:'upvc',glass:'upvc',wood:'wood',furniture:'furniture',health:'nursing',iron:'iron',paints:'paints'};
const OPEN_SECS=(window.HZ_AVAIL?HZ_AVAIL.tradeList():['upvc','furniture']),HUB=['upvc','furniture'];
const INTENT=/(عرض\s*(ال)?سعر|عروض\s*(ال)?[اأ]سعار|كوتيشن|تسعير|quotation|\bquote\b|price\s*quote|\bangebot\b)/i;
const PRICEW=/(بكام|بكم|كام\s*سعر|سعر|اسعار|أسعار|تكلفة|تكلف|price|cost|how much|preis)/i;
const SEC_WORDS=[['installment',/(قسط|تقسيط|بالقسط|installment)/i],['nursing',/(تمريض|ممرض|حقن|كانيولا|رعاية مسنين|nursing)/i],['accessories',/(مفصلة|كالون|ترباس|مقبض|عين سحرية|اكسسوار|إكسسوار)/i],['upvc',/(upvc|يو\s*بي\s*في\s*سي|قطاع|قطاعات|شباك|شبابيك|شتر|بلكونة|دبل جلاس|سيكوريت|زجاج)/i],['furniture',/(موبيليا|اثاث|أثاث|غرفة نوم|غرف نوم|أوضة|اوضة|سفرة|ركنة|انتريه|أنتريه|دولاب|دريسنج|مطبخ|سرير|تسريحة)/i],['wood',/(خشب|أبلكاش|ابلكاش|mdf)/i],['paints',/(بويات|بويه|بوية|دهان|دهانات|نقاش)/i],['iron',/(حديد|حدادة|درابزين|بوابة|سلم)/i]];
const ORG_G='حسب المنشأ';
const OR={belgian:['بلجيكي','الخامات عالية الجودة'],turkish:['تركي','عالي - متوسط'],egyptian:['مصري','متوسط - أقل']};
const Q={sec:null,step:1,system:'',ftype:'',origin:'',stats:{},sent:0,lines:[],custom:'',intent:'',pay:'',att:0,mkt:0,d2:{},budget:'',city:'',contactName:'',contactPhone:'',contactCc:'+20',prices:null,res:null,busy:0,msg:'',cmsg:''};
let AVAIL={};

function ensureModal(){if($q('#qtModal'))return;
 const st=document.createElement('style');st.textContent=`
#qtModal .qt-l{border:1px solid var(--line);background:var(--card);border-radius:14px;padding:10px;margin:8px 0;display:grid;gap:6px}
#qtModal .qt-l select,#qtModal .qt-l input,#qtModal .qt-b select,#qtModal .qt-b input,#qtModal .qt-b textarea{border:1px solid var(--line);border-radius:10px;padding:9px 10px;background:var(--bg);width:100%}
#qtModal .qt-2{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#qtModal .qt-x{justify-self:end;border:1px solid var(--line);background:var(--card);border-radius:10px;padding:2px 10px;cursor:pointer}
#qtModal .qt-r{border:1px solid var(--line);background:var(--card);border-radius:14px;padding:12px;margin:8px 0}
#qtModal .qt-r.best{border:2px solid var(--p)}
#qtModal .qt-tag{display:inline-block;background:var(--p);color:#fff;border-radius:999px;padding:2px 10px;font-size:12px;margin-inline-start:6px}
#qtModal .qt-s{font-size:12px;color:var(--mut)}#qtModal .qt-t{font-size:20px;font-weight:800}
#qtModal table{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}#qtModal td{padding:3px 0;border-bottom:1px dashed var(--line)}
#qtModal .qt-o label{display:flex;gap:10px;align-items:center;border:1px solid var(--line);background:var(--card);border-radius:12px;padding:10px;margin:6px 0;cursor:pointer}
#qtModal .qt-b .qt-o input{width:auto;margin:0}#qtModal .qt-st{display:flex;gap:4px;margin:10px 0 14px}#qtModal .qt-st span{flex:1;text-align:center;font-size:11px;color:var(--mut)}#qtModal .qt-st i{display:grid;place-items:center;width:26px;height:26px;margin:0 auto 3px;border-radius:50%;background:var(--line);color:var(--mut);font-style:normal;font-weight:700}#qtModal .qt-st .on i{background:var(--p);color:#fff}#qtModal .qt-st .on{color:var(--p);font-weight:700}#qtModal .qt-st .ok i{background:#d1fae5;color:#065f46}
#qtModal .qt-h{margin:6px 0 8px;font-size:16px}#qtModal .qt-tc{align-items:flex-start!important}#qtModal .qt-tc span{display:grid;gap:2px}#qtModal .qt-tc small{color:var(--mut);font-size:12px}#qtModal .qt-tc .qt-w{color:var(--p)}#qtModal .qt-gr{display:grid;grid-template-columns:1fr 1fr;gap:6px}#qtModal .qt-gr label{margin:0}
#qtModal .qt-nav{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px}#qtModal .qt-nav{position:sticky;bottom:0;z-index:6;background:var(--card,#fff);padding:10px 0 6px;box-shadow:0 -10px 14px -10px rgba(0,0,0,.28)}#qtModal .qt-nav .btn{flex:1}
.qt-card{cursor:pointer}
#qtModal .qt-chs{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:0 0 6px}
#qtModal .qt-ch{position:relative;display:block;margin:0}
#qtModal .qt-ch input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;padding:0;border:0;cursor:pointer}
#qtModal .qt-ch span{display:grid;gap:1px;align-content:center;min-height:50px;padding:9px 12px;border:1.5px solid var(--line);border-radius:14px;background:var(--card);transition:border-color .15s,background .15s}
#qtModal .qt-ch b{font-size:13.5px}#qtModal .qt-ch small{color:var(--mut);font-size:11.5px;line-height:1.4}
#qtModal .qt-ch input:checked+span{border-color:var(--p);background:color-mix(in srgb,var(--p) 10%,var(--card));box-shadow:0 0 0 1px var(--p) inset}
#qtModal .qt-ch input:checked+span b{color:var(--p)}
#qtModal .qt-gl{margin:14px 2px 6px;font-weight:700}
#qtModal .qt-sec{margin:20px 0 4px;font-size:16px;font-weight:800}
#qtModal .qt-own{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
#qtModal .qt-own .pill u{text-decoration:none;color:#DC2626;padding-inline-start:6px}
#qtModal .qd-ic{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:6px 0 14px}
#qtModal .qd-i{display:grid;justify-items:center;align-content:center;gap:5px;min-height:62px;padding:8px 2px 6px;border:1.5px solid var(--line);background:var(--card);border-radius:14px;cursor:pointer;color:var(--mut);transition:border-color .15s,color .15s,background .15s}
#qtModal .qd-i svg{width:27px;height:27px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#qtModal .qd-i small{font-size:10.5px;line-height:1.2;text-align:center;font-weight:600}
#qtModal .qd-i.on{border-color:var(--p);color:var(--p);background:color-mix(in srgb,var(--p) 12%,var(--card));box-shadow:0 0 0 1px var(--p) inset}
#qtModal .qd-g{display:grid;gap:11px}
#qtModal .qd-w select,#qtModal .qd-b,#qtModal .qd-f input,#qtModal .qd-fx input{box-sizing:border-box}
#qtModal .qd-f{display:grid;gap:5px;margin:0;position:relative}
#qtModal .qd-l{font-size:12px;color:var(--mut);font-weight:600}
#qtModal .qd-w{position:relative;display:block}
#qtModal .qd-w select,#qtModal .qd-b{appearance:none;-webkit-appearance:none;width:100%;border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;padding-inline-end:38px;background:var(--bg);color:inherit;font:inherit;font-weight:600;text-align:start;cursor:pointer;min-height:46px}
#qtModal .qd-w::after,#qtModal .qd-b::after{content:'';position:absolute;inset-inline-end:15px;top:50%;width:7px;height:7px;border:solid var(--mut);border-width:0 2px 2px 0;transform:translateY(-70%) rotate(45deg);pointer-events:none;transition:transform .15s}
#qtModal .qd-b{position:relative;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#qtModal .qd-b.op::after{transform:translateY(-30%) rotate(-135deg)}
#qtModal .qd-b.has,#qtModal .qd-w select.has{border-color:color-mix(in srgb,var(--p) 55%,var(--line))}
#qtModal .qd-w select:focus,#qtModal .qd-b:focus,#qtModal .qd-f input:focus{outline:0;border-color:var(--p);box-shadow:0 0 0 3px color-mix(in srgb,var(--p) 22%,transparent)}
#qtModal .qd-w select option{background:var(--card);color:inherit}
#qtModal .qd-p{display:grid;gap:2px;border:1.5px solid var(--line);border-radius:14px;background:var(--card);padding:6px;max-height:240px;overflow:auto}
#qtModal .qd-c{display:flex;gap:10px;align-items:center;margin:0;padding:10px;border-radius:10px;cursor:pointer}
#qtModal .qd-c:hover{background:color-mix(in srgb,var(--p) 8%,transparent)}
#qtModal .qd-c input{width:18px;height:18px;margin:0;accent-color:var(--p)}
#qtModal .qd-f input{border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--bg);width:100%;color:inherit;font:inherit;min-height:46px}
#qtModal .qd-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#qtModal .qd-fx{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;align-items:center;font-size:12px;color:var(--mut)}
#qtModal .qd-fx input{padding:9px 10px;min-height:40px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg);color:inherit;width:100%}
#qtModal .qd-add{margin-top:4px}
#qtModal .qd-list{margin-top:14px;display:grid;gap:6px}
#qtModal .qd-it{display:flex;gap:8px;align-items:center;border:1px solid var(--line);background:var(--card);border-radius:12px;padding:8px 10px}
#qtModal .qd-it span{flex:1;display:grid;gap:2px;min-width:0}#qtModal .qd-it small{color:var(--mut);font-size:11.5px;line-height:1.4}
#qtModal .qd-it button{border:1px solid var(--line);background:var(--bg);border-radius:10px;padding:2px 10px;cursor:pointer;color:inherit}
#qtModal .qd-des{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#qtModal .qd-qty{max-width:150px;margin-top:10px}#qtModal .qt-est{position:static;display:flex;flex-direction:column;gap:2px;margin:12px 0 8px;padding:10px 14px;border-radius:16px;background:linear-gradient(135deg,color-mix(in srgb,var(--p) 12%,#fff),#fff);border:1px solid color-mix(in srgb,var(--p) 26%,var(--line));box-shadow:0 8px 22px rgba(11,43,42,.08)}#qtModal .qt-est b{font-size:15px;color:var(--p)}#qtModal .qt-est span{font-size:12px;color:var(--mut);line-height:1.5}#qtModal .sheet>.x{position:sticky;top:0;z-index:8;display:block;margin:0 0 -40px;margin-inline-start:auto;width:36px;height:36px;border-radius:50%;background:var(--card,#fff);box-shadow:0 2px 8px rgba(0,0,0,.18);line-height:34px;text-align:center;font-size:22px}#qtModal .qt-nav{margin-top:28px}#qtModal .qt-cf{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);border-radius:inherit}#qtModal .qt-cf>div{background:var(--card,#fff);border-radius:18px;padding:18px;margin:18px;display:grid;gap:10px;text-align:center;max-width:320px}#qtModal .qt-cf button{border-radius:12px;padding:11px;border:1px solid var(--line);font-weight:700;cursor:pointer}`;document.head.appendChild(st);
 document.body.insertAdjacentHTML('beforeend','<div class="modal" id="qtModal" hidden><div class="sheet st"><button type="button" class="x" data-qclose>×</button><div id="qtBody"></div></div></div>')}

function show(){ensureModal();$q('#qtModal').hidden=false}
function hide(){const m=$q('#qtModal');if(m)m.hidden=true}
const FB=(function(){const U={m2:'متر مربع',m:'متر طولي',piece:'قطعة',set:'طقم',kg:'كجم',ton:'طن',service:'خدمة',visit:'زيارة',hour:'ساعة',shift:'شيفت 12 ساعة',day:'يوم',month:'شهر'};
const COL=['color','اللون','t'],BR=['brand','الماركة','t'],SZ=['size','المقاسات','t'],TH=['thick','السُمك (مم)','n'],MT=['mat','الخامة','t'];
const INST=[['m2','piece'],['تركيب','فك وتركيب','تركيب وتشطيب']];
const S=[
{id:'upvc',ico:'🪟',ar:'UPVC',groups:[
 {k:'sector',ar:'القطاعات',u:['m2','piece'],pre:['شباك مفصلي','شباك سحاب','باب بلكونة','باب مفصلي','فيكس','قلاب'],f:[BR,COL,SZ]},
 {k:'glass',ar:'الزجاج',u:['m2'],pre:['زجاج مفرد','دبل جلاس','سيكوريت','عاكس','ملون'],f:[TH,COL]},
 {k:'acc',ar:'الإكسسوارات',u:['piece','set'],pre:['مقبض','قفل','سلك حشرات'],f:[BR,COL]},
 {k:'install',ar:'التركيب',u:['m2','piece'],pre:INST[1],f:[]}]},
{id:'wood',ico:'🪵',ar:'الخشب',groups:[
 {k:'raw',ar:'الخامات',u:['m2','piece','m'],pre:['زان','موسكي','سويد','أبلكاش','MDF','HDF','قشرة / فينير'],f:[TH,SZ,['origin','المصدر',['محلي','مستورد']]]},
 {k:'work',ar:'التصنيع',u:['m','m2','piece'],pre:['مطبخ خشب','دولاب','باب خشب','دريسنج','سرير','تفصيل حسب الطلب'],f:[MT,['finish','التشطيب',['دوكو','بويه','لاكيه','قشرة','طبيعي']]]},
 {k:'install',ar:'التركيب',u:['m2','piece','m'],pre:INST[1],f:[]}]},
{id:'iron',ico:'🔩',ar:'الحديد',groups:[
 {k:'raw',ar:'الخامات',u:['ton','kg','m','piece'],pre:['حديد تسليح','كمرة','زاوية','ماسورة','صاج','شبك'],f:[SZ,TH,['grade','الدرجة','t']]},
 {k:'work',ar:'أعمال الحدادة',u:['m2','m','piece','ton'],pre:['باب حديد','شباك حديد','سلم','درابزين','بوابة','مظلة','هنجر / شيد'],f:[TH,['paint','الدهان',['زيت','بويه فرن','جلفنة','بدون']]]},
 {k:'install',ar:'التركيب',u:['m2','m','piece'],pre:INST[1],f:[]}]},
{id:'accessories',ico:'🧰',ar:'الإكسسوارات',groups:[
 {k:'doors',ar:'الأبواب',u:['piece','set'],pre:['مفصلة','كالون','مقبض','قفل','ترباس','عين سحرية'],f:[BR,['finish','اللون / التشطيب','t'],MT]},
 {k:'kitchen',ar:'المطبخ والدواليب',u:['piece','set','m'],pre:['مفصلة هيدروليك','سكة درج','مقبض مطبخ','رجل','سلة'],f:[BR,['finish','اللون / التشطيب','t'],MT]},
 {k:'other',ar:'أخرى',u:['piece','set','m','m2'],pre:[],f:[BR,COL,SZ]}]},
{id:'installment',ico:'💳',ar:'البيع بالقسط',groups:[
 {k:'plan',ar:'منتجات وخطط',u:['piece','set'],pre:[],inst:1,f:[['down','المقدم %','n'],['months','عدد الشهور','n'],['rate','الفايدة السنوية %','n'],['fee','مصاريف إدارية','n'],['docs','المستندات المطلوبة','t']]}]},
{id:'nursing',ico:'🩺',ar:'التمريض',groups:[
 {k:'service',ar:'الخدمات',u:['visit','hour','shift','day','month'],pre:['حقن عضل / وريد','تغيير على جرح','قياس سكر وضغط','تركيب كانيولا / محلول','قسطرة','رعاية مسنين','رعاية بعد عملية','سحب عينات منزلي'],f:[['area','المناطق','t'],['incl','المستلزمات',['تشمل','لا تشمل']]]},
 {k:'extra',ar:'إضافات',u:['piece','visit','day'],pre:['زيادة ليلي','زيادة إجازة','مواصلات'],f:[]}]}
];
return {S:S,U:U}})();
function sections(){return window.HZ_SECTIONS||FB.S}
function sec(id){return sections().find(s=>s.id===id)}
function instM(it,sub){const sp=it.specs||{},m=+sp.months;if(!m)return '';const fin=sub*(1-(+sp.down||0)/100),tot=fin*(1+(+sp.rate||0)/100*m/12)+(+sp.fee||0);return ` <span class="qt-s">(${T('monthly','القسط الشهري')} ≈ ${Math.round(tot/m).toLocaleString('en-US')} × ${m})</span>`}
function unit(u){return (window.HZ_UNITS||FB.U||{})[u]||u||''}
function guess(q){for(const [id,re] of SEC_WORDS)if(re.test(q))return id;return null}

async function loadPrices(secId){
 Q.prices=null;if(!sb)return[];
 try{
  const r=await sb.from('hz_price_items').select('*').eq('section',secId).eq('active',true).limit(2000);
  if(r.error)throw r.error;
  const items=r.data||[];const ids=[...new Set(items.map(x=>x.provider_id))];
  let provs=[],profs=[];
  if(ids.length){
   const ab=await Promise.all([sb.from('hz_public_providers').select('user_id,verified,business_name,full_name').in('user_id',ids),sb.from('hz_public_profiles').select('id,full_name,brand').in('id',ids)]);provs=ab[0].data||[];profs=ab[1].data||[]}
  const ok=new Set(provs.filter(p=>p.verified).map(p=>p.user_id));
  const nm={};ids.forEach(id=>{const p=profs.find(x=>x.id===id)||{},v=provs.find(x=>x.user_id===id)||{};nm[id]=p.business_name||p.brand||v.business_name||v.name||p.full_name||T('Supplier','مورد')});
  Q.prices=items.filter(x=>ok.has(x.provider_id)&&x.price!=null&&!(x.valid_until&&new Date(x.valid_until)<Date.now())).map(x=>Object.assign({},x,{pname:nm[x.provider_id]}));
 }catch(e){Q.prices=[];Q.msg=T('Could not load supplier prices. Check your connection and try again.','مقدرناش نحمّل أسعار الموردين. اتأكد من النت وجرّب تاني.')}
 AVAIL={};(Q.prices||[]).forEach(x=>{(AVAIL[x.group_key]=AVAIL[x.group_key]||new Set()).add(x.name)});
 return Q.prices}

/* ---- أنظمة / قطاعات UPVC (المالك يقدر يضيف عليها) + أنواع الموبيليا ---- */
const HU=window.HZ_UPVC;
/* القطاعات جاية من upvc-options.js (مصري / تركي / بلجيكي). المالك يقدر يضيف قطاعات تانية */
const SYS0=HU?HU.origins.flatMap(o=>o.sectors.map(s=>({n:s[0],d:s[1],g:o.ar}))):[];
const SYSX={extra:[],loaded:0};
function lsGet(){try{return JSON.parse(localStorage.getItem('hz_sys_extra')||'[]')}catch(_){return[]}}
function getSys(){const seen={},out=[];SYS0.concat(SYSX.extra||[]).forEach(x=>{if(x&&x.n&&!seen[x.n]){seen[x.n]=1;out.push(x)}});return out}
async function loadSys(){SYSX.extra=lsGet();
 try{if(sb){const r=await sb.from('hz_settings').select('value').eq('key','upvc_systems').maybeSingle();if(!r.error&&r.data&&Array.isArray(r.data.value))SYSX.extra=r.data.value}}catch(_){}
 SYSX.loaded=1;return getSys()}
function isOwner(){try{return !!(user&&typeof OWNER_EMAILS!=='undefined'&&OWNER_EMAILS.includes(user.email))}catch(_){return false}}
async function saveSys(){try{localStorage.setItem('hz_sys_extra',JSON.stringify(SYSX.extra))}catch(_){}
 try{if(sb){const r=await sb.from('hz_settings').upsert({key:'upvc_systems',value:SYSX.extra});if(r.error)throw r.error;return 1}}catch(_){}
 return 0}
async function addSys(n,d,g){n=String(n||'').trim();if(!n||!isOwner())return -1;if(getSys().some(x=>x.n===n))return -2;
 SYSX.extra.push({n:n,d:String(d||'').trim(),g:String(g||'قطاعات إضافية').trim()||'قطاعات إضافية'});return saveSys()}
async function delSys(n){if(!isOwner())return -1;SYSX.extra=SYSX.extra.filter(x=>x.n!==n);return saveSys()}
window.hzSys={get:getSys,load:loadSys,add:addSys,del:delSys,owner:isOwner,custom:n=>(SYSX.extra||[]).some(x=>x.n===n)};

const FT={commission:{n:'عمولة',ico:'🔨',d:'بتفصّل الموبيليا بالمقاس والتصميم اللي تحدده، وبينفّذها النجارين.',w:'الموردين: ورش ونجارين'},
 finished:{n:'موبيليا متشطبة جاهزة',ico:'🛋️',d:'موبيليا جاهزة ومدهونة، بتتشاف في المعرض وتستلمها.',w:'الموردين: معارض الموبيليا (بعد الدهان)'},
 white:{n:'نجارة أبيض',ico:'🪚',d:'موبيليا خشب قبل الدهان، تدهنها بالشكل واللون اللي تحبه.',w:'الموردين: معارض النجارة الأبيض (قبل الدهان)'}};
window.HZ_FTYPES=FT;
const orgNote=()=>{if(Q.sec==='upvc')return '';
 if(Q.sec==='furniture'&&FT[Q.ftype])return T('Furniture type: ','نوع الموبيليا: ')+FT[Q.ftype].n;return ''};
function newLine(){const s=sec(Q.sec);let g=s.groups.find(g=>g.k!=='install')||s.groups[0];if(Q.sec==='furniture'&&FT[Q.ftype])g=s.groups.find(x=>x.k===Q.ftype)||g;return{g:g.k,name:'',qty:1,note:''}}
/* المنشأ: لو العميل اختار منشأ، بنخفي بنود القطاعات اللي المورد حدد ليها منشأ تاني. البنود من غير منشأ بتفضل ظاهرة */
function okOrigin(x){return Q.sec!=='upvc'||!Q.origin||x.group_key!=='sector'||!x.specs||!x.specs.origin||x.specs.origin===Q.origin}
function names(gk){const s=sec(Q.sec),g=s.groups.find(x=>x.k===gk);if(!g)return[];
  const av=[...new Set((Q.prices||[]).filter(x=>x.group_key===gk&&okOrigin(x)).map(x=>x.name))];return [...new Set(g.pre.filter(n=>av.includes(n)).concat(av))]}


/* ---- فورم الـUPVC: كل الخانات قدامك وكلها قوايم منسدلة (البيانات من upvc-options.js) ---- */
const isU=()=>Q.sec==='upvc'&&!!HU;
const lg=()=>typeof lang!=='undefined'&&lang==='en';
const lb=(ar,en)=>lg()&&en?en:ar;
const clone=o=>JSON.parse(JSON.stringify(o));
const fmN=n=>Math.round(n).toLocaleString('en-US');
const ICO={win:'<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M12 3v18M4 12h16"/></svg>',
 door:'<svg viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="1.5"/><path d="M6 9h12"/><circle cx="15" cy="14.5" r=".9" fill="currentColor"/></svg>',
 shutter:'<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="4" rx="1"/><path d="M6 7v14M18 7v14M6 10.5h12M6 14h12M6 17.5h12"/></svg>',
 handrail:'<svg viewBox="0 0 24 24"><path d="M3 6.5h18M3 9h18M6 9v12M12 9v12M18 9v12M3 21h18"/></svg>',
 shower:'<svg viewBox="0 0 24 24"><path d="M5 21V8a4 4 0 0 1 4-4h6"/><path d="M15 4v3M12.5 11v.01M15.5 11v.01M18.5 11v.01M14 14.5v.01M17 14.5v.01M12.5 18v.01M15.5 18v.01"/></svg>',
 curtain:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="1"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>'};
const newDraft=(cat,keep)=>({cat:cat||'win',origin:keep?keep.origin||'':'',sys:keep?keep.sys||'':'',f:{},fxd:{},dims:{},qty:1,note:''});
const oOpts=(a,v,ph)=>(ph!==undefined?`<option value="">${E(ph)}</option>`:'')+a.map(o=>`<option value="${E(o[0])}"${o[0]===v?' selected':''}>${E(lb(o[0],o[1]))}</option>`).join('');
const dsel=(lbl,key,html,has)=>`<label class="qd-f"><span class="qd-l">${E(lbl)}</span><span class="qd-w"><select data-ud="${key}"${has?' class="has"':''}>${html}</select></span></label>`;
function sectorOpts(d){const all=getSys().filter(x=>x.g!=='حسب المنشأ'),ph=`<option value="">${E(T('Any sector','أي قطاع'))}</option>`;
 const o=x=>`<option value="${E(x.n)}"${d.sys===x.n?' selected':''}>${E(lg()&&x.d?x.d:x.n)}</option>`;
 if(d.origin)return ph+all.filter(x=>x.g===d.origin).map(o).join('');
 const gs=(HU?HU.origins.map(x=>x.ar):[]).concat([...new Set(all.map(x=>x.g))].filter(g=>!(HU&&HU.origins.some(z=>z.ar===g))));
 return ph+gs.map(g=>{const l=all.filter(x=>x.g===g);if(!l.length)return '';const og=HU&&HU.origins.find(z=>z.ar===g);return `<optgroup label="${E(og?lb(og.ar,og.en):g)}">${l.map(o).join('')}</optgroup>`}).join('')}
function dmulti(f,d){const k=f.k,vals=d.f[k]||[],op=Q.open===k;
 let h=`<div class="qd-f"><span class="qd-l">${E(lb(f.ar,f.en))}</span><button type="button" class="qd-b${op?' op':''}${vals.length?' has':''}" data-q="ddt:${k}">${vals.length?E(vals.map(v=>{const o=f.opts.find(z=>z[0]===v);return o?lb(o[0],o[1]):v}).join('، ')):E(T('Choose (optional)','اختار (اختياري)'))}</button>`;
 if(op)h+=`<div class="qd-p">${f.opts.map(o=>`<label class="qd-c"><input type="checkbox" data-ud="m:${k}" value="${E(o[0])}"${vals.includes(o[0])?' checked':''}><span>${E(lb(o[0],o[1]))}</span></label>`).join('')}</div>`;
 h+='</div>';
 if(f.fixedDims)vals.forEach(s=>{const v=d.fxd[s]||{};h+=`<div class="qd-fx"><span>${E(T('Fixed ','ثابت '))}${E(lb(s,(f.opts.find(z=>z[0]===s)||[])[1]))}</span><input type="number" inputmode="decimal" min="0" data-ud="fx:${E(s)}:w" placeholder="${E(T('Width cm','عرض سم'))}" value="${E(v.w==null?'':v.w)}"><input type="number" inputmode="decimal" min="0" data-ud="fx:${E(s)}:h" placeholder="${E(T('Height cm','ارتفاع سم'))}" value="${E(v.h==null?'':v.h)}"></div>`});
 return h}
function uHTML(){const d=Q.cur||(Q.cur=newDraft('win')),cat=HU.cat(d.cat);
 let h=`<div class="qd-ic">${HU.cats.map(c=>`<button type="button" class="qd-i${c.k===d.cat?' on':''}" data-q="ucat:${c.k}" aria-label="${E(c.ar)}">${ICO[c.k]||''}<small>${E(lb(c.ar,c.en))}</small></button>`).join('')}</div><div class="qd-g">`;
 if(cat.sector.kind==='origin'){
  h+=dsel(T('Origin (material)','المنشأ (الخامة)'),'origin',oOpts(HU.origins.map(o=>[o.ar,o.en]),d.origin,T('Any origin','أي منشأ')),d.origin);
  h+=dsel(T('Sector','القطاع'),'sys',sectorOpts(d),d.sys)}
 else if(cat.sector.kind==='list')h+=dsel(lb(cat.sector.ar,cat.sector.en),'sys',oOpts(cat.sector.opts,d.sys,T('Any sector','أي قطاع')),d.sys);
 cat.fields.forEach(f=>{if(!HU.shown(f,d.f))return;
  if(f.multi){h+=dmulti(f,d);return}
  let ops=f.opts.map(o=>[o[0],o[1]]);
  if(f.k===cat.nameField){const kn=ops.map(o=>o[0]);(Q.prices||[]).filter(x=>x.group_key===d.cat).forEach(x=>{const b=baseN(x.name);if(b&&!kn.includes(b)){kn.push(b);ops.push([b,''])}})}
  h+=dsel(lb(f.ar,f.en)+(f.req?' *':''),'f:'+f.k,oOpts(ops,d.f[f.k],T('Choose','اختار')+'…'),d.f[f.k])});
 h+='<div class="qd-2">'+cat.dims.filter(x=>HU.shown(x,d.f)).map(x=>`<label class="qd-f"><span class="qd-l">${E(lb(x.ar,x.en))}${x.opt?'':' *'}</span><input type="number" inputmode="decimal" min="${x.min}" max="${x.max}" step="any" data-ud="d:${x.k}" value="${E(d.dims[x.k]==null?x.def:d.dims[x.k])}"></label>`).join('')+'</div>';
 h+=`<label class="qd-f qd-qty"><span class="qd-l">${E(T('Quantity','الكمية'))} *</span><input type="number" inputmode="numeric" min="1" step="1" data-ud="qty" value="${E(d.qty)}"></label>`;
 h+=`<label class="qd-f"><span class="qd-l">${E(T('Notes (optional)','ملاحظات (اختياري)'))}</span><input data-ud="note" value="${E(d.note)}" placeholder="${E(T('Anything else about this item','أي حاجة تانية عن البند ده'))}"></label></div>`;
 const cs=curSim();
 if(cs)h+=`<div class="qd-des" style="margin:6px 0 8px"><button type="button" class="pill" data-q="sim:cur" style="font-weight:700;border:2px solid #0f766e;padding:10px 16px">🧊 ${T('See it in 3D','شوفه 3D')} · ${E(cs.label)}</button></div>`;
 h+=`<div class="qd-des"><button type="button" class="pill" data-q="design">🪟 ${T('Design a window','صمّم الشباك بالرسم')}</button><button type="button" class="pill" data-q="design2:door">${T('Design a door','صمّم باب')}</button><button type="button" class="pill" data-q="design2:shutter">${T('Design a shutter','صمّم شتر')}</button></div>${simBtns()}`;
h+=`<button type="button" class="btn qd-add" data-q="uadd">+ ${T('Add to my request','أضف للطلب')}</button>`;
 if(Q.lines.length)h+=`<div class="qd-list"><div class="qd-l">${T('Added to your request','اللي اتضاف لطلبك')} (${Q.lines.length})</div>${Q.lines.map((l,i)=>`<div class="qd-it"><span><b>${E(l.name)} × ${E(l.qty)}</b><small>${(l.parts&&l.parts.length?l.parts:[l.note]).map(p=>E(p)).join('<br>')}</small></span><button type="button" data-q="uedit:${i}" title="${E(T('Edit','تعديل'))}">✎</button><button type="button" data-q="del:${i}" title="${E(T('Delete','حذف'))}">×</button></div>`).join('')}</div>`;
 if(isOwner()&&cat.sector.kind==='origin')h+=`<div class="qt-own"><button type="button" class="pill" data-q="sysadd">＋ ${T('Add a sector','إضافة قطاع')}</button>${getSys().filter(x=>window.hzSys&&hzSys.custom(x.n)).map(x=>`<span class="pill">${E(x.n)}<u data-q="sysrm:${E(x.n)}" title="حذف">×</u></span>`).join('')}</div>`;
 return h}
/* بنبني البند: الاسم للعرض + ملخص كل اختيارات العميل (عربي عشان المورد) + نسخة u للتسعير والتعديل */
function mkLine(d){const cat=HU.cat(d.cat),nm=cat.fixedName||d.f[cat.nameField]||'',parts=[];
 if(d.sys||d.origin)parts.push('القطاع: '+(d.sys||'أي قطاع')+(d.origin?' (المنشأ: '+d.origin+')':''));
 cat.fields.forEach(f=>{if(f.k===cat.nameField||!HU.shown(f,d.f))return;const v=d.f[f.k];if(!v||(Array.isArray(v)&&!v.length))return;
  let s;if(Array.isArray(v))s=v.map(x=>x+(f.fixedDims&&d.fxd[x]&&+d.fxd[x].w>0&&+d.fxd[x].h>0?' ('+d.fxd[x].w+'×'+d.fxd[x].h+')':'')).join('، ');else s=v+(f.unitSuffix||'');
  parts.push(f.ar+': '+s)});
 const dm=cat.dims.filter(x=>HU.shown(x,d.f)&&d.dims[x.k]!==''&&d.dims[x.k]!=null).map(x=>x.ar+': '+d.dims[x.k]);if(dm.length)parts.push(dm.join(' · '));
 if(d.note)parts.push(d.note);
 return{cat:d.cat,g:d.cat,name:cat.ar+(cat.fixedName?'':' · '+nm),qty:+d.qty>0?+d.qty:1,note:parts.join(' · '),parts:parts.slice(),u:clone(d)}}
function uAdd(){const d=Q.cur,cat=HU.cat(d.cat);Q.msg='';
 const nm=cat.fixedName||d.f[cat.nameField];
 if(!nm){Q.msg=T('Choose ','اختار ')+(cat.fixedName?'':lb((cat.fields.find(f=>f.k===cat.nameField)||{}).ar,(cat.fields.find(f=>f.k===cat.nameField)||{}).en))+(lg()?' first.':' الأول.');return false}
 for(const x of cat.dims.filter(z=>HU.shown(z,d.f)&&!z.opt)){const v=+d.dims[x.k];
  if(!(v>0)){Q.msg=T('Enter ','اكتب ')+lb(x.ar,x.en)+'.';return false}
  if(v<x.min||v>x.max){Q.msg=lb(x.ar,x.en)+': '+T('from ','من ')+x.min+T(' to ',' إلى ')+x.max+'.';return false}}
 if(!(+d.qty>0)){Q.msg=T('Enter the quantity.','اكتب الكمية.');return false}
 if(!Number.isInteger(+d.qty)){Q.msg=T('Quantity must be a whole number.','الكمية لازم تكون عدد صحيح (من غير كسور).');return false}
 if(d.cat==='curtain'){if(+d.dims.mw>+d.dims.w||+d.dims.mh>+d.dims.h){Q.msg=T('Module size cannot exceed the total size.','مقاس الموديول لازم يكون أصغر من أو يساوي المقاس الكلي.');return false}}
 if(d.cat==='handrail'&&d.dims.steps!==''&&d.dims.steps!=null&&!Number.isInteger(+d.dims.steps)){Q.msg=T('Number of steps must be a whole number.','عدد الدرجات لازم يكون عدد صحيح.');return false}
 Q.lines.push(mkLine(d));
 const keep=HU.cat(d.cat).sector.kind==='origin'?d:null;Q.cur=newDraft(d.cat,keep);Q.open='';return true}
function uChange(t,type){const d=Q.cur;if(!d||!t.dataset.ud)return;const k=t.dataset.ud,cat=HU.cat(d.cat);
 const txt=t.tagName==='INPUT'&&t.type!=='checkbox';
 if(type==='input'&&!txt)return;
 if(k==='qty'){d.qty=t.value;return}
 if(k==='note'){d.note=t.value;return}
 if(k.startsWith('d:')){d.dims[k.slice(2)]=t.value;return}
 if(k.startsWith('fx:')){const [,s,w]=k.split(':');(d.fxd[s]=d.fxd[s]||{})[w]=t.value;return}
 if(type!=='change')return;
 if(k==='origin'){d.origin=t.value;if(d.sys&&d.origin&&HU.originOf(d.sys)!==d.origin&&!(getSys().find(x=>x.n===d.sys&&x.g===d.origin)))d.sys=''}
 else if(k==='sys'){d.sys=t.value;if(t.value&&cat.sector.kind==='origin'){const o=(getSys().find(x=>x.n===t.value)||{}).g;if(HU.origins.some(z=>z.ar===o))d.origin=o}}
 else if(k.startsWith('f:')){const f=k.slice(2);if(t.value)d.f[f]=t.value;else delete d.f[f]}
 else if(k.startsWith('m:')){const f=k.slice(2),a=d.f[f]||[],v=t.value;d.f[f]=t.checked?a.concat(a.includes(v)?[]:[v]):a.filter(x=>x!==v);if(!d.f[f].length){delete d.f[f]}if(!t.checked&&d.fxd[v])delete d.fxd[v]}
 draw()}
/* بنود قديمة جاية من المصمم (شباك/باب/شتر): بنحوّلها للشكل الجديد */
function legacyU(l){const t=String(l.name||'')+' '+String(l.note||''),cat=/شتر/.test(t)?'shutter':/باب/.test(t)?'door':'win';
 const d=newDraft(cat,cat==='shutter'?null:{origin:Q.system?HU.originOf(Q.system):'',sys:Q.system||''});
 if(cat!=='shutter'){let ty='مفصلي ١ ضلفة';
  if(/سحاب|جرار/.test(t))ty='جرار';else if(/ضلفتين|ضلفتان/.test(t))ty=/قلاب/.test(t)?'مفصلي ٢ ضلفة قلاب':'مفصلي ٢ ضلفة';else if(/قلاب/.test(t))ty=/مفصلي/.test(t)?'مفصلي ١ ضلفة قلاب':'قلاب ١ ضلفة';
  d.f.type=ty}
 const cf=HU.cat('win').fields.find(f=>f.k==='color');if(cf&&cat!=='shutter')cf.opts.forEach(o=>{if(t.includes(o[0]))d.f.color=o[0]});if(cat==='win'||cat==='door'){const gl=['زجاج مفرد','دبل جلاس','سيكوريت','عاكس','ملون'].find(x=>t.includes(x));const gf=HU.cat(cat).fields.find(f=>f.k==='glass');if(gl&&gf&&gf.opts.some(o=>o[0]===gl))d.f.glass=gl}
 const sz=simSize(l.note);if(sz){d.dims.w=sz[0];d.dims.h=sz[1]}
 d.qty=Math.max(1,Math.round(+l.qty||1));d.note=l.note||'';return mkLine(d)}
/* المساحة: الشاور بيحسب العمق (ركن 90 = (عرض+عمق)×ارتفاع، U = (عرض+2×عمق)×ارتفاع)، والكريت وول بيتقرّب لموديولات كاملة */
const areaOf=u=>{const w=+u.dims.w,h=+u.dims.h;if(!(w>0&&h>0))return 0;
 if(u.cat==='shower'){const d=+u.dims.d,ly=u.f.layout||'';
  if(/ركن/.test(ly))return d>0?(w+d)*h/10000:0;
  if(/حرف U|٣ جوانب/.test(ly))return d>0?(w+2*d)*h/10000:0}
 if(u.cat==='curtain'){const mw=+u.dims.mw,mh=+u.dims.mh,bw=mw>0?Math.ceil(w/mw-1e-9)*mw:w,bh=mh>0?Math.ceil(h/mh-1e-9)*mh:h;return bw*bh/10000}
 return w*h/10000};
/* الطول: هاندريل السلم بيتحسب على الميل. لو في زاوية: الطول ÷ cos(الزاوية). لو في درجات بس: ارتفاع الدرجة 17 سم */
const lenOf=u=>{const L=+u.dims.len;
 if(L>0){if(u.cat==='handrail'&&u.f.place==='سلم'){const a=+u.dims.angle,s=+u.dims.steps;
   if(a>0&&a<90)return L/Math.cos(a*Math.PI/180);
   if(s>0)return Math.sqrt(L*L+Math.pow(s*0.17,2))}
  return L}
 return +u.dims.w>0?+u.dims.w/100:0};
const mult=(unit,u,q)=>unit==='m2'?areaOf(u)*q:unit==='m'?lenOf(u)*q:q;
const qtyOk=l=>Number.isInteger(+l.qty)||(Q.prices||[]).some(x=>x.group_key===l.g&&x.name===l.name&&(x.unit==='m2'||x.unit==='m'));
const baseN=n=>String(n||'').split(' | ')[0];
/* بنسعّر بند UPVC عند مورد: السعر الأساسي (النوع + القطاع) + الخيارات الإضافية (زجاج/سلك/ثوابت...) اللي المورد سعّرها */
/* أعلى سعر اختياري بيحطه المورد في تفاصيل البند (specs.price_max) */
const pmax=x=>{const mx=+(x.specs&&x.specs.price_max);return mx>+x.price?mx:+x.price};
function priceU(sp,l){const u=l.u,cat=HU.cat(u.cat),typ=cat.fixedName||u.f[cat.nameField],R=Math.round;
 const cand=sp.items.filter(x=>{const s=x.specs||{};return x.group_key===u.cat&&baseN(x.name)===typ&&(!s.system||!u.sys||s.system===u.sys)&&(!s.origin||!u.origin||s.origin===u.origin)});
 if(!cand.length)return null;
 let it,m,hi=null;
 if(!u.sys&&cat.sector.kind!=='none'){
  /* القطاع ما اتحددش: مش هنعرض أرخص قطاع كأنه السعر. بنحسب أرخص وأغلى قطاع ونعرض مدى من-إلى */
  const grp={};cand.forEach(x=>{const k=(x.specs&&x.specs.system)||'',mm=mult(x.unit,u,l.qty);if(!(mm>0))return;const v=Number(x.price)*mm;if(!grp[k]||v<grp[k].v)grp[k]={x:x,m:mm,v:v}});
  const g=Object.keys(grp).map(k=>grp[k]).sort((p,r)=>p.v-r.v);if(!g.length)return null;
  it=g[0].x;m=g[0].m;const top=Math.max.apply(null,g.map(z=>pmax(z.x)*z.m));if(R(top)>R(g[0].v))hi=R(top)}
 else{
  const ex1=x=>(u.sys&&x.specs&&x.specs.system===u.sys)?0:1;
  cand.sort((p,r)=>ex1(p)-ex1(r)||Number(p.price)-Number(r.price));
  it=cand[0];m=mult(it.unit,u,l.qty);if(!(m>0))return null;if(R(pmax(it)*m)>R(Number(it.price)*m))hi=R(pmax(it)*m)}
 const ex=[],miss=[];
 cat.fields.forEach(f=>{if(!f.priced||!HU.shown(f,u.f))return;const v=u.f[f.k];if(!v||!v.length)return;
  (Array.isArray(v)?v:[v]).forEach(o=>{
   if(o==='لا')return; /* "لا" مش إضافة مطلوب تسعيرها */
   const nm=HU.extraName(u.cat,f.k,o),x=sp.items.find(z=>z.group_key==='extras'&&z.name===nm);
   if(!x){miss.push(f.ar+': '+o);return}
   let mm;if(f.fixedDims&&x.unit==='m2'){const s=u.fxd[o]||{};mm=(+s.w>0&&+s.h>0?s.w*s.h/10000:0)*l.qty}else mm=mult(x.unit,u,l.qty);
   if(!(mm>0)){miss.push(f.ar+': '+o);return}
   ex.push({label:f.ar+': '+o,sub:R(Number(x.price)*mm)})})});
 return{it,main:R(Number(it.price)*m),mainHi:hi,mq:m,ex,miss}}
const qTxt=x=>{const un=x.it.unit;return un==='m2'?x.mq.toFixed(2)+' '+unit('m2'):un==='m'?x.mq.toFixed(2)+' '+unit('m'):x.l.qty+' '+unit(un)};
const rowH=x=>x.miss?`<tr><td>${E(x.l.name)}</td><td class="qt-s" style="text-align:end">${T('not offered','مش متوفر عنده')}</td></tr>`
 :x.u?`<tr><td>${E(x.l.name)} × ${E(x.l.qty)} <span class="qt-s">(${E(qTxt(x))})</span></td><td style="text-align:end">${x.mainHi!=null?fmN(x.main)+' – '+fmN(x.mainHi):fmN(x.main)}</td></tr>`+(x.mainHi!=null?`<tr><td class="qt-s" colspan="2">${T('Price depends on the sector. Pick a sector for an exact price.','السعر بيختلف حسب القطاع. اختار القطاع عشان تشوف سعر محدد.')}</td></tr>`:'')
  +x.ex.map(e=>`<tr><td class="qt-s">+ ${E(e.label)}</td><td class="qt-s" style="text-align:end">${fmN(e.sub)}</td></tr>`).join('')
  +(x.pmiss.length?`<tr><td class="qt-s" colspan="2">${T('Not priced by this supplier','مش مسعّر عند المورد')}: ${E(x.pmiss.join('، '))}</td></tr>`:'')
 :`<tr><td>${E(x.l.name)} × ${E(x.l.qty)} ${unit(x.it.unit)}${sec(Q.sec).groups[0].inst?instM(x.it,x.sub):''}</td><td style="text-align:end">${fmN(x.sub)}</td></tr>`;

/* ---- الخطوات: (1) النظام/النوع  (2) البنود  (3) التفاصيل  (4) العروض ---- */
function stepsBar(){const U3=isU(),n=U3?['المواصفات','التفاصيل','العروض']:['النوع','البنود','التفاصيل','العروض'],cur=U3?(Q.res?3:Q.step===1?1:2):(Q.res?4:Q.step);
 return `<div class="qt-st">${n.map((x,i)=>`<span class="${i+1===cur?'on':i+1<cur?'ok':''}"><i>${i+1<cur?'✓':i+1}</i><b>${x}</b></span>`).join('')}</div>`}
function step1HTML(){
 if(Q.sec==='furniture')return `<h4 class="qt-h">${T('What kind of furniture?','عايز موبيليا من أنهي نوع؟')}</h4><div class="qt-o">${Object.keys(FT).map(k=>`<label class="qt-tc"><input type="radio" name="qft" data-qf="ftype" value="${k}"${Q.ftype===k?' checked':''}><span><b>${FT[k].ico} ${FT[k].n}</b><small>${FT[k].d}</small><small class="qt-w">${FT[k].w}</small></span></label>`).join('')}</div>`;
  return ''}
/* موبيليا: أبعاد وخامة وتشطيب ولون بخانات واضحة، بتتجمّع في نص الملاحظة اللي المورد بيشوفه (وبتتقرا في معاينة 3D) */
const FUR_MAT=['MDF','خشب زان','موسكي','خشب طبيعي','أبلكاش','قشرة (فينير)'],FUR_FIN=['دوكو','بويه','لاكيه','قشرة','طبيعي'],FUR_COL=['جوزي','بلوط','ونجي','رمادي','أبيض'];
const FUR_VEN=['زان','أرو','بلوط','جوز','ماهوجني','ونجي','كرز','تيك'];
function furSel(i,f,ph,list,v){return `<select data-qi="${i}" data-f="${f}"><option value="">${ph}</option>${list.map(o=>`<option${o===v?' selected':''}>${E(o)}</option>`).join('')}</select>`}
function furRow(l,i){const dm=(f,ph)=>`<input type="number" min="1" step="any" inputmode="decimal" data-qi="${i}" data-f="${f}" value="${E(l[f]||'')}" placeholder="${ph}">`;
 const nd=(f,ph)=>`<input type="number" min="0" step="1" inputmode="numeric" data-qi="${i}" data-f="${f}" value="${E(l[f]??'')}" placeholder="${ph}">`;
 return `<div class="qt-2" style="margin-top:6px">${dm('fw',T('Width cm','العرض سم'))}${dm('fd',T('Depth cm','العمق سم'))}${dm('fh',T('Height cm','الارتفاع سم'))}</div>
 <div class="qt-2" style="margin-top:6px">${furSel(i,'fm',T('Material','الخامة'),FUR_MAT,l.fm)}${Q.ftype==='white'?'':furSel(i,'fn',T('Finish','التشطيب'),FUR_FIN,l.fn)}${furSel(i,'fc',T('Color','اللون'),FUR_COL,l.fc)}</div>
 <div class="qt-2" style="margin-top:6px">${l.fn==='قشرة'||l.fm==='قشرة (فينير)'?furSel(i,'fv',T('Veneer type','نوع القشرة'),FUR_VEN,l.fv):''}${nd('fs',T('Shelves','عدد الأرفف'))}${nd('fr',T('Drawers','عدد الأدراج'))}</div>${furDraw(l,i)}`}
function furSync(l){const dm=[l.fw&&('عرض '+l.fw),l.fd&&('عمق '+l.fd),l.fh&&('ارتفاع '+l.fh)].filter(Boolean).join(' × ');
 l.note=[dm?dm+' سم':'',l.fm&&('الخامة: '+l.fm),l.fn&&('التشطيب: '+l.fn),l.fv&&('القشرة: '+l.fv),l.fc&&('اللون: '+l.fc),(l.fs!=null&&l.fs!=='')&&('أرفف: '+l.fs),(l.fr!=null&&l.fr!=='')&&('أدراج: '+l.fr),l.nt!==undefined?l.nt:l.note].filter(Boolean).join(' · ')}
const FURK=['fw','fd','fh','fm','fn','fc','fv','fs','fr','nt'];
function furParts(l){const W=+l.fw||0,D=+l.fd||0,H=+l.fh||0,fs=+l.fs||0,fr=+l.fr||0;
 if(!W||!H)return [];
 const rows=[['جانبان',2,W,H],['سطح وقاعدة',2,W,D],['ظهر',1,W,H],['أرفف',fs,Math.max(0,W-2),Math.max(0,D-1)],['أبواب',2,Math.round(W/2),H],['واجهات أدراج',fr,W,20]];
 return rows.filter(r=>r[1]>0&&r[2]>0&&r[3]>0).map(r=>[r[0],r[1],r[2],r[3],Math.round(r[1]*r[2]*r[3]/100)]);}
function furDraw(l,i){const W0=+l.fw||0,H0=+l.fh||0,auto=!!(W0&&H0),on=(Q.d2&&Q.d2[i]!=null)?!!Q.d2[i]:auto;
 if(!on)return `<button type="button" class="pill" style="margin-top:6px" data-q="d2:${i}">📐 ${T('2D drawing + materials','رسم 2D + جدول المواد')}</button>`;
 const W=+l.fw||0,D=+l.fd||0,H=+l.fh||0,fs=+l.fs||0,fr=+l.fr||0,parts=furParts(l);
 const svg=(W&&H)?`<svg viewBox="0 0 ${W} ${H}" width="190" height="${Math.round(190*H/W)}" preserveAspectRatio="xMidYMid meet" style="background:#fff;border:1px solid var(--line);border-radius:8px;flex:none">`
  +`<rect x="0" y="0" width="${W}" height="${H}" fill="#F7F5F0" stroke="#111" stroke-width="${Math.max(W,H)/120}"/>`
  +`<line x1="${W/2}" y1="0" x2="${W/2}" y2="${H}" stroke="#111" stroke-width="${Math.max(W,H)/200}"/>`
  +Array.from({length:fs}).map((_,k)=>`<line x1="0" y1="${H*(k+1)/(fs+1)}" x2="${W}" y2="${H*(k+1)/(fs+1)}" stroke="#8a8a8a" stroke-width="${Math.max(W,H)/300}"/>`).join('')
  +Array.from({length:fr}).map((_,k)=>`<rect x="0" y="${Math.max(0,H-20*(k+1))}" width="${W}" height="20" fill="none" stroke="#8a8a8a" stroke-width="${Math.max(W,H)/300}"/>`).join('')
  +`</svg>`:'';
 const tbl=parts.length?`<table style="margin:0;font-size:12.5px"><tr><th>${T('Part','البند')}</th><th>${T('Count','عدد')}</th><th>${T('Size cm','المقاس سم')}</th><th>${T('m²','م²')}</th></tr>${parts.map(p=>`<tr><td>${p[0]}</td><td>${p[1]}</td><td>${p[2]}×${p[3]}</td><td>${(p[4]/100).toFixed(2)}</td></tr>`).join('')}<tr><td colspan="3"><b>${T('Total','الإجمالي')}</b></td><td><b>${(parts.reduce((a,p)=>a+p[4],0)/100).toFixed(2)}</b></td></tr></table>`:`<p class="qt-s">${T('Enter width and height to draw.','اكتب العرض والارتفاع عشان الرسم يظهر.')}</p>`;
 return `<div style="margin-top:8px;padding:10px;border:1px solid var(--line);border-radius:12px"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start">${svg}<div style="flex:1;min-width:170px">${tbl}</div></div><p class="qt-s" style="margin:6px 0 0">${T('Schematic for planning, not a manufacturing drawing.','رسم تخطيطي للتقدير، مش مقايسة تنفيذ.')}</p><button type="button" class="pill" style="margin-top:6px" data-q="d2:${i}">${T('Hide drawing','اقفل الرسم')}</button></div>`}
function step2HTML(){const s=sec(Q.sec),fur=Q.sec==='furniture';
 const lines=Q.lines.map((l,i)=>{const g=s.groups.find(x=>x.k===l.g)||s.groups[0],nn=names(g.k);
  return `<div class="qt-l"><button type="button" class="qt-x" data-q="del:${i}">×</button>
  ${fur?'':`<select data-qi="${i}" data-f="g">${s.groups.map(x=>`<option value="${x.k}"${x.k===l.g?' selected':''}>${x.ar}</option>`).join('')}</select>`}
  ${nn.length?`<select data-qi="${i}" data-f="name"><option value="">${T('Choose','اختار')}…</option>${nn.map(n=>`<option${n===l.name?' selected':''}>${E(n)}</option>`).join('')}</select>`
   :`<input data-qi="${i}" data-f="name" list="qtdl${i}" value="${E(l.name)}" placeholder="${T('Type or pick what you need','اكتب أو اختار اللي محتاجه')}"><datalist id="qtdl${i}">${g.pre.map(n=>`<option value="${E(n)}">`).join('')}</datalist>`}
  <div class="qt-2"><input type="number" min="1" step="1" inputmode="numeric" data-qi="${i}" data-f="qty" value="${E(l.qty)}" placeholder="${T('Quantity','الكمية')}"><input data-qi="${i}" data-f="${fur?'nt':'note'}" value="${E(fur&&l.nt===undefined?l.note:fur?l.nt:l.note)}" placeholder="${fur?T('Other details (optional)','تفاصيل تانية (اختياري)'):T('Size / color (optional)','المقاس / اللون (اختياري)')}"></div>${fur?furRow(l,i):''}</div>`}).join('');
 return `<h4 class="qt-h">${fur&&FT[Q.ftype]?FT[Q.ftype].ico+' '+FT[Q.ftype].n+' · ':''}${T('What do you need?','محتاج إيه؟')}</h4>
 ${Q.prices&&!Q.prices.length?`<p class="msg">${T('We will gather supplier offers once you send your request.','هنجمّع لك عروض الموردين بعد ما تبعت الطلب.')}</p>`:''}
 ${lines}<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="pill" data-q="add">+ ${T('Add another item','ضيف بند تاني')}</button>${Q.sec==='upvc'?'<button type="button" class="pill" data-q="design">🪟 صمّم الشباك بالرسم</button><button type="button" class="pill" data-q="design2:door">صمّم باب</button><button type="button" class="pill" data-q="design2:shutter">صمّم شتر</button>':'<button type="button" class="pill" data-q="design2:wardrobe">صمّم دولاب</button><button type="button" class="pill" data-q="design2:bedroom">صمّم غرفة نوم</button><button type="button" class="pill" data-q="design2:piece">صمّم قطعة</button>'}</div>${simBtns()}`}
function step3HTML(){return `<h4 class="qt-h">${T('Details','تفاصيل الطلب')}</h4>
 <label style="display:block"><span>${T('Extra notes (optional)','ملاحظات إضافية (اختياري)')}</span><textarea data-qf="custom" rows="3" placeholder="${T('Anything else the supplier should know','أي تفاصيل تانية عايز المورد يعرفها (مش لازم)')}">${E(Q.custom)}</textarea></label>
 <div class="qt-2" style="margin-top:10px"><label><span>${T('Budget (optional)','ميزانيتك كام (اختياري)')}</span><input type="number" min="0" inputmode="decimal" data-qf="budget" value="${E(Q.budget)}"></label><label><span>${T('City','المدينة')}</span><input data-qf="city" value="${E(Q.city)}"></label></div>
 <div class="qt-2" style="margin-top:10px"><label><span>${T('Request type','نوع الطلب')}</span><select data-qf="intent"><option value="buy"${Q.intent==='browse'?'':' selected'}>${T('Ready to buy','جاهز للتنفيذ')}</option><option value="browse"${Q.intent==='browse'?' selected':''}>${T('Just checking prices','بستطلع الأسعار بس')}</option></select></label><label><span>${T('Preferred payment (optional)','طريقة الدفع المفضلة (اختياري)')}</span><select data-qf="pay"><option value=""${Q.pay?'':' selected'}>${T('Not set','مش محدد')}</option><option value="cash"${Q.pay==='cash'?' selected':''}>${T('Cash on delivery','كاش عند الاستلام')}</option><option value="wallet"${Q.pay==='wallet'?' selected':''}>${T('Mobile wallet','محفظة إلكترونية')}</option><option value="instapay"${Q.pay==='instapay'?' selected':''}>${T('InstaPay','انستاباي')}</option><option value="bank"${Q.pay==='bank'?' selected':''}>${T('Bank transfer','تحويل بنكي')}</option></select></label></div>
 <div class="qt-photo" style="margin-top:14px;padding:12px;border:1px solid var(--line);border-radius:14px;background:var(--card)">
  <h5 style="margin:0 0 4px;font-size:14px;font-weight:800">${T('A photo of the piece (optional)','صورة القطعة (اختياري)')}</h5>
  <p class="qt-s" style="margin:0 0 10px">${T('A clear photo helps the supplier price it accurately.','صورة واضحة بتساعد المورد يسعّر القطعة بدقة أكتر.')}</p>
  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><label class="pill" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;margin:0">📷 ${T('Attach a photo','ارفع صورة القطعة')}<input type="file" id="qtImg" accept="image/*" style="display:none"></label> <span class="qt-s" id="qtImgN">${Q.att?'📎 '+Q.att+' '+T('photo(s) attached','مرفقة'):T('No photo yet','مفيش صورة لسه')}</span>${Q.att&&typeof SB_URL!=='undefined'?` <button type="button" class="pill" data-q="photo"${Q.busyPh?' disabled':''}>🪄 ${T('Turn photo into items','حوّل الصورة لبنود')}</button>`:''}</div>
 </div>
 ${simBtns(1)}`}
async function photoItems(){const im=(window.HZ_PENDING_MEDIA||[]).filter(x=>x.kind==='image').pop();if(!im||Q.busyPh)return;Q.busyPh=1;Q.msg=T('Reading the photo…','بقرا الصورة…');draw();
 try{const r=await fetch(SB_URL+'/functions/v1/hz-photo-items',{method:'POST',headers:{'Content-Type':'application/json',apikey:SB_KEY},body:JSON.stringify({image:im.data,section:Q.sec})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||r.status);
  const its=Array.isArray(j.items)?j.items:[];if(!its.length){Q.msg=T('Could not find items in the photo. Add them manually.','معرفتش أطلّع بنود من الصورة. اكتبها بنفسك.')}
  else{const sid=['upvc','furniture','glass','wood'].includes(j.section)?j.section:Q.sec;Q.busyPh=0;Q.msg='';await window.hzQuoteAdd(its.map(x=>({g:'',name:x.name,qty:x.qty||1,note:x.note||'',cat:x.cat||''})),'',sid);return}
 }catch(e){Q.msg=T('Could not read the photo. Try again.','مقدرناش نقرا الصورة. جرّب تاني.')}
 Q.busyPh=0;draw()}
function estHTML(){const lines=(Q.lines||[]).filter(l=>String(l.name||'').trim()&&+l.qty>0);if(!lines.length)return '';
 const by={};(Q.prices||[]).filter(okOrigin).forEach(x=>{(by[x.provider_id]=by[x.provider_id]||{items:[]}).items.push(x)});
 const sps=Object.keys(by).map(id=>by[id]);
 const one=l=>{let best=null;sps.forEach(sp=>{try{let v=null;
   if(l.u){const pr=priceU(sp,l);if(pr)v=pr.main+pr.ex.reduce((a,e)=>a+e.sub,0)}
   else{const it=sp.items.find(x=>x.group_key===l.g&&x.name===String(l.name).trim());if(it)v=Math.round(Number(it.price)*Number(l.qty))}
   if(v!=null&&(best==null||v<best))best=v}catch(_){}});return best};
 const vals=lines.map(one),known=vals.filter(v=>v!=null);
 if(!known.length)return `<div class="qt-est"><b>${T('Price after sending','السعر بيوصلك بعد الإرسال')}</b><span>${T('Send the request and suppliers will reply with prices.','ابعت الطلب والموردين هيرُدّوا عليك بالأسعار.')}</span></div>`;
 const sum=known.reduce((a,b)=>a+b,0);
 return `<div class="qt-est"><b>${T('Estimate','التقدير')}: ${fmN(sum)} ${T('EGP','جنيه')}${known.length<lines.length?'+':''}</b><span>${T('From supplier prices on Horizon, the final price comes with the offers','من أسعار الموردين على أفق، والسعر النهائي في العروض')}</span></div>`}
function formHTML(){const s=sec(Q.sec),st=Q.step,last=st===3;
 const body=st===1?(isU()?uHTML():step1HTML()):st===2?step2HTML():step3HTML();
 return `<div class="qt-b"><h3 style="margin:0 0 4px">${s.ico} ${T('Request a quote','طلب عرض سعر')} · ${s.ar}</h3>${stepsBar()}${body}<p class="msg">${E(Q.msg)}</p>
 ${(st===2||st===3)?estHTML():''}
 <div class="qt-nav">${st>1?`<button type="button" class="pill" data-q="prev">${lang==='ar'?'›':'‹'} ${T('Back','السابق')}</button>`:'<span></span>'}${last?`<button type="button" class="btn" data-q="calc"${Q.busy?' disabled':''}>${T('Show my quotes','اعرض عروض الأسعار')}</button>`:((st===2&&!Q.lines.length)?`<button type="button" class="btn" data-q="next" disabled style="opacity:.55">${T('Add an item first','أضف بند الأول')}</button>`:`<button type="button" class="btn" data-q="next">${T('Next','التالي')} ${lang==='ar'?'‹':'›'}</button>`)}</div></div>`}
function nextStep(){Q.msg='';
 if(isU()&&Q.step===1){const d=Q.cur,c=d&&HU.cat(d.cat),has=d&&(c.fixedName||d.f[c.nameField]);
  if(has&&!uAdd()){draw();return}
  if(!Q.lines.length){Q.msg=T('Add at least one item.','ضيف بند واحد على الأقل.');draw();return}
  Q.step=3;draw();const m0=$q('#qtModal .sheet');if(m0)m0.scrollTop=0;return}
 if(Q.step===1){if(Q.sec==='furniture'){if(!FT[Q.ftype]){Q.msg=T('Pick a furniture type first.','اختار نوع الموبيليا الأول.');draw();return}
   Q.lines.forEach(l=>{if(l.g!==Q.ftype){l.g=Q.ftype;l.name=''}})}Q.step=2}
 else if(Q.step===2){if(!Q.lines.some(l=>String(l.name).trim()&&+l.qty>0)){Q.msg=T('Add at least one item.','ضيف بند واحد على الأقل.');draw();return}
  if(Q.lines.some(l=>String(l.name).trim()&&!qtyOk(l))){Q.msg=T('Quantity must be a whole number.','الكمية لازم تكون عدد صحيح (من غير كسور).');draw();return}Q.step=3}
 draw();const m=$q('#qtModal .sheet');if(m)m.scrollTop=0}
function prevStep(){Q.msg='';if(isU()&&Q.step===3)Q.step=1;else if(Q.step>1)Q.step--;draw()}

async function qStats(){try{const ids=(Q.res?Q.res.res:[]).map(x=>x.id);if(!ids.length)return;const r=await sb.rpc('hzq_provider_stats',{p_ids:ids});if(!r.error&&r.data){Q.stats=r.data;if(Q.res)draw()}}catch(_){}}
const ageTag=u=>{if(!u)return '';const d=Math.floor((Date.now()-new Date(u))/864e5);return `<span class="qt-s"> · ${d<1?T('prices updated today','أسعاره محدّثة النهاردة'):T('prices updated '+d+'d ago','أسعاره محدّثة من '+d+' يوم')}</span>`};
const statLine=id=>{const s=(Q.stats||{})[id];return !s||!(+s.closed||+s.n)?'<span class="qt-s"> · مورد جديد على أفق</span>':`<span class="qt-s"> · ${+s.n?'★ '+Number(s.avg).toFixed(1)+' ('+s.n+' تقييم) · ':''}${+s.closed} صفقة اتقفلت</span>`};
function calc(){
 const lines=Q.lines.filter(l=>l.name.trim()&&+l.qty>0);
 const by={};(Q.prices||[]).filter(okOrigin).forEach(x=>{(by[x.provider_id]=by[x.provider_id]||{name:x.pname,items:[]}).items.push(x)});
 const res=Object.keys(by).map(id=>{const sp=by[id];let total=0,totalHi=0,hit=0,gaps=0;
  const rows=lines.map(l=>{if(l.u){const pr=priceU(sp,l);if(!pr)return{l,miss:1};
    const exs=pr.ex.reduce((a,e)=>a+e.sub,0),sub=pr.main+exs,subHi=pr.mainHi!=null?pr.mainHi+exs:sub;
    total+=sub;totalHi+=subHi;hit++;gaps+=pr.miss.length;
    return{l,it:pr.it,sub,main:pr.main,mainHi:pr.mainHi,mq:pr.mq,ex:pr.ex,pmiss:pr.miss,u:1}}
   const it=sp.items.find(x=>x.group_key===l.g&&x.name===l.name.trim());
   if(!it)return{l,miss:1};const sub=Math.round(Number(it.price)*Number(l.qty));total+=sub;totalHi+=sub;hit++;return{l,it,sub}});
  const ds=rows.filter(r=>r.it&&r.it.updated_at).map(r=>+new Date(r.it.updated_at));
  /* المورد "كامل" لو سعّر كل البنود وكل الإضافات اللي العميل اختارها. الإجمالي = مجموع السطور المقرّبة */
  return{id,name:sp.name,rows,total,totalHi,range:totalHi>total,key:(total+totalHi)/2,hit,gaps,full:hit===lines.length&&lines.length>0&&gaps===0,upd:ds.length?new Date(Math.min.apply(null,ds)).toISOString():null}}).filter(r=>r.hit>0);
 res.sort((a,b)=>(b.full-a.full)||(a.full&&b.full?a.key-b.key:(b.hit-a.hit)||(a.gaps-b.gaps)||(a.key-b.key)));
 Q.res={res,lines};return Q.res}

/* بيانات التواصل: بتتطلب عند "ابعت الطلب" بس. أي رقم دولي (كود الدولة جانب الحقل، ومصر هي الافتراضي) */
const normPhone=s=>typeof hzNormPhone==='function'?hzNormPhone(s):String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s\-().]/g,'');
function contactOk(){Q.cmsg='';
 const intl=typeof hzIntlPhone==='function'?hzIntlPhone(Q.contactCc||'+20',Q.contactPhone):'';
 if(!Q.contactName.trim())Q.cmsg=T('Enter your name.','اكتب اسمك.');
 else if(!intl)Q.cmsg=T('Check the mobile number with its country code (for example +20 1012345678).','راجع رقم الموبايل مع كود الدولة (مثال +20 1012345678).');
 if(Q.cmsg){draw();const b=$q('#qtContact');if(b&&b.scrollIntoView)b.scrollIntoView({block:'center'});return false}
 Q.contactPhone=intl;return true}
function contactHTML(){return `<div class="qt-l" id="qtContact"><b>${T('Your contact details (only needed to send the request)','بياناتك (مطلوبة عند إرسال الطلب بس)')}</b><label><span>الاسم</span><input data-qf="contactName" autocomplete="name" value="${E(Q.contactName)}" placeholder="اسم حضرتك"></label><label><span>رقم الموبايل / واتساب</span><div style="display:flex;gap:8px">${hzCcSelect('cc',Q.contactCc||'+20','flex:0 0 132px;margin-top:4px;padding:9px 6px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:14px;color-scheme:light dark')}<input data-qf="contactPhone" type="tel" inputmode="tel" autocomplete="tel" style="flex:1 1 auto;min-width:0" value="${E(Q.contactPhone)}" placeholder="1012345678"></div></label>${Q.cmsg?`<p class="msg">${E(Q.cmsg)}</p>`:''}</div>`}

function costsHTML(){const rs=(Q.res&&Q.res.res)||[],r=rs.find(x=>x.full)||rs[0];
 if(!r)return `<p class="hs-box">${T('No supplier has priced this yet. Send the request and the itemized offer will come back to you.','لسه مفيش مورد سعّر الطلب ده. ابعت الطلب وهيوصلك العرض مفصّل بند بند.')}</p>`;
 const fm0=n=>Math.round(n).toLocaleString('en-US');
 const rows=r.rows.map(x=>x.miss?`<tr><td>${E(x.l.name)}${x.l.note?`<br><small style="color:#555">${E(x.l.note)}</small>`:''}</td><td style="text-align:end;color:#B42318">${T('not priced','مش مسعّر')}</td></tr>`
  :`<tr><td>${E(x.l.name)} × ${E(x.l.qty)}${x.l.note?`<br><small style="color:#555">${E(x.l.note)}</small>`:''}</td><td style="text-align:end">${fm0(x.sub)} ${T('EGP','جنيه')}</td></tr>`).join('');
 return `<div style="background:#fff;color:#111;border-radius:14px;padding:16px;border:1px solid var(--line)"><h4 style="margin:0 0 2px">🧾 ${T('Costs - itemized invoice','التكاليف — فاتورة تفصيلية')}</h4><div style="font-size:12.5px;color:#555">${T('Supplier','المورد')}: ${E(r.name)}</div><table style="width:100%;border-collapse:collapse;margin:10px 0">${rows}</table><div style="font-weight:800;text-align:end">${T('Total','الإجمالي')}: ${fm0(r.total)}${r.range?' – '+fm0(r.totalHi):''} ${T('EGP','جنيه')}</div><p style="font-size:12px;color:#555;margin:8px 0 0">${T('Prices are the supplier\'s and can change at confirmation. Labour and installation are included in each line as priced by the supplier.','الأسعار من المورد وممكن تتغير وقت التأكيد. المصنعية والتركيب داخلين في سعر كل بند زي ما المورد سعّره.')}</p></div>`}
function marketHTML(){const lines=(Q.res&&Q.res.lines)||[],rs=(Q.res&&Q.res.res)||[],r=rs.find(x=>x.full)||rs[0];
 if(!r||!lines.length)return '';
 const by={};(Q.prices||[]).filter(okOrigin).forEach(x=>{(by[x.provider_id]=by[x.provider_id]||{items:[]}).items.push(x)});
 const sps=Object.keys(by).map(id=>by[id]);
 const subFor=(sp,l)=>{try{if(l.u){const pr=priceU(sp,l);if(!pr)return null;const exs=pr.ex.reduce((a,e)=>a+e.sub,0);return pr.main+exs}
  const it=sp.items.find(x=>x.group_key===l.g&&x.name===String(l.name).trim());return it?Math.round(Number(it.price)*Number(l.qty)):null}catch(_){return null}};
 const med=a=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2};
 const rows=r.rows.map((x,k)=>{const l=lines[k]||x.l,vals=sps.map(sp=>subFor(sp,l)).filter(v=>v!=null);
  const mine=x.miss?null:x.sub,md=med(vals),diff=(mine!=null&&md)?Math.round((mine-md)/md*100):null;
  return `<tr><td>${E(l.name)} × ${E(l.qty)}</td><td style="text-align:end">${mine!=null?fmN(mine):'—'}</td><td style="text-align:end">${vals.length?fmN(Math.min.apply(null,vals))+' – '+fmN(Math.max.apply(null,vals)):'—'}</td><td style="text-align:end">${md!=null?fmN(md):'—'}</td><td style="text-align:end;font-weight:700;color:${diff!=null&&diff>10?'#B42318':diff!=null&&diff<-10?'#067647':'#555'}">${diff!=null?(diff>0?'+':'')+diff+'%':'—'}</td></tr>`}).join('');
 return `<div style="background:#fff;color:#111;border-radius:14px;padding:16px;border:1px solid var(--line);margin:10px 0"><h4 style="margin:0 0 8px">📊 ${T('Your quote against the market, item by item','عرضك مقابل السوق، بند بند')}</h4><table style="width:100%;border-collapse:collapse"><tr><th>${T('Item','البند')}</th><th>${T('This supplier','المورد ده')}</th><th>${T('Market range','نطاق السوق')}</th><th>${T('Market median','متوسط السوق')}</th><th>${T('Difference','الفرق')}</th></tr>${rows}</table><p style="font-size:12px;color:#555;margin:8px 0 0">${T('Market = what suppliers listed on Horizon charge for the same item.','السوق = أسعار الموردين المسجّلين على أفق لنفس البند.')}</p></div>`}
function resultHTML(){const {res,lines}=Q.res,bud=+Q.budget||0,s=sec(Q.sec);
 const fm=n=>Math.round(n).toLocaleString('en-US'),cur=T('EGP','جنيه');
 const fmT=r=>(r.range?'<span dir="ltr" style="unicode-bidi:isolate">'+fm(r.total)+' – '+fm(r.totalHi)+'</span>':fm(r.total))+' '+cur;
 const best=res.find(r=>r.full);
 const head=!lines.length?`<p class="msg">${T('Add at least one item.','ضيف بند واحد على الأقل.')}</p>`
  :!res.length?`<p class="hs-box">${T('No supplier has these exact items priced yet. You can still send a custom request for our team to review.','مفيش مورد مسعّر البنود دي بالظبط لسه. ابعت الطلب لفريق Horizon وهنجيبلك عروض من الموردين.')}</p>`
  :best?`<p class="hs-box"><b>${T('Recommended','ترشيحنا')}: ${E(best.name)}</b><br>${T('Lowest total for everything you asked','أقل إجمالي لكل اللي طلبته')}: <b>${fmT(best)}</b>${bud?(best.total<=bud?' · '+T('within your budget','داخل ميزانيتك'):' · '+T('above your budget','أعلى من ميزانيتك')):''}${res.filter(r=>r.full).length>1?`<br><span class="qt-s">${T('Next best is','التاني بعده')} ${fmT(res.filter(r=>r.full)[1])}</span>`:''}</p>`
  :`<p class="hs-box">${T('No single supplier covers everything. Closest options are below.','مفيش مورد واحد بيغطي كل حاجة. دي أقرب العروض.')}</p>`;
 const missL=r=>{const a=[];r.rows.forEach(x=>{if(x.miss)a.push(x.l.name);else if(x.pmiss)x.pmiss.forEach(p=>a.push(p))});return Array.from(new Set(a))};
 const cards=res.map(r=>`<div class="qt-r${best&&r.id===best.id?' best':''}"><b>${E(r.name)}</b>${best&&r.id===best.id?`<span class="qt-tag">${T('Best','الأنسب')}</span>`:''}${r.full?'':(r.hit<lines.length?`<span class="qt-s"> · ${r.hit}/${lines.length}</span>`:'')+(r.gaps?`<span class="qt-tag" style="background:#B45309">${T('Total incomplete','الإجمالي ناقص')}</span>`:'')}${statLine(r.id)}${ageTag(r.upd)}
  ${r.full?`<div class="qt-t">${fmT(r)}</div>`:`<div class="qt-s" style="font-weight:700;color:#B45309">${T('Priced so far (NOT the final total)','المسعّر لحد دلوقتي (مش الإجمالي النهائي)')}</div><div class="qt-t">${fmT(r)}</div><p class="qt-s" style="color:#B45309;margin:4px 0">⚠ ${T('Not priced yet by this supplier','لسه مش مسعّر عند المورد')}: ${E(missL(r).join('، ')||T('some items','بعض البنود'))}. ${T('The final total will be higher once the supplier prices them.','الإجمالي النهائي هيبقى أعلى لما المورد يسعّرهم.')}</p>`}
  <table>${r.rows.map(rowH).join('')}</table>
  <button type="button" class="btn" style="margin-top:8px" data-q="send:${r.id}">${T('Send my request to this supplier','ابعت طلبي للمورد ده')}</button></div>`).join('');
 return `<div class="qt-b"><button type="button" class="pill" data-q="edit">${lang==='ar'?'› ':'‹ '}${T('Edit','تعديل')}</button><h3 style="margin:10px 0">${s.ico} ${T('Your quotes','عروض الأسعار')}</h3>${orgNote()?`<p class="qt-s">${E(orgNote())}</p>`:''}${head}${simBtns(1)}<p class="qt-s">🔒 بيانات تواصلك بتفضل مخفية عن المورد لحد ما تقبل عرضه. بعدها بتتابعوا التنفيذ والتقييم من أفق.</p>${contactHTML()}<button type="button" class="btn" data-q="sendall" style="margin:8px 0">📢 ابعت طلب عرض السعر لفريق Horizon والموردين المناسبين</button>${cards}<div style="margin:10px 0"><button type="button" class="pill" data-q="costs">🧾 ${T('Costs','التكاليف')}</button> <button type="button" class="pill" data-q="mkt">📊 ${T('Compare with market','مقارنة بالسوق')}</button></div>${Q.costs?costsHTML():''}${Q.mkt?marketHTML():''}<p class="msg${Q.ok?' ok':''}">${E(Q.msg)}</p>${Q.ok&&Q.sent?'<button type="button" class="btn" data-q="mine">🧾 تابع طلباتي وعروضك</button>':''}${Q.ok&&Q.sent&&Q.reqNo?guestSaveHTML():''}
  <p class="qt-s">${T('Prices come from suppliers and may change at confirmation.','الأسعار من الموردين وممكن تتغير وقت التأكيد.')}</p></div>`}

/* طلب الضيف: الرقم يبقى في إيده — نسخ + حفظ على واتساب + توضيح إنه محفوظ على الجهاز */
function guestSaveHTML(){const msg=encodeURIComponent('رقم طلبي في أفق: '+Q.reqNo);
 return `<div style="margin:10px 0;padding:14px;border:1.5px dashed #0f766e;border-radius:16px;text-align:center">`
 +`<div class="qt-s" style="margin:0 0 6px">${T('Your request number','رقم طلبك')}</div>`
 +`<div style="font-size:23px;font-weight:800;letter-spacing:.5px;margin:0 0 12px">${E(Q.reqNo)}</div>`
 +`<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">`
 +`<button type="button" class="pill" data-q="copyreq">📋 ${T('Copy the number','انسخ الرقم')}</button>`
 +`<a class="pill" href="https://wa.me/?text=${msg}" target="_blank" rel="noopener">💬 ${T('Save it on WhatsApp','احفظه على واتساب')}</a>`
 +`</div>`
 +`<p class="qt-s" style="margin:12px 0 0">${T('It is saved on this device under My requests. If you clear your browser data, keep this number to follow it up.','محفوظ على الجهاز ده في طلباتي. لو مسحت بيانات المتصفح، احتفظ بالرقم ده عشان تتابع طلبك.')}</p></div>`}
/* ---- عينة 3D لطلب العميل (بتشتغل من taxonomy.js: window.hzSim) ---- */
const SC=[[/أنثراسيت|انثراسيت/,'anth'],[/أسود|اسود/,'black'],[/بلوط|دهبي|ذهبي|خشبي/,'oak'],[/بني/,'brown'],[/رمادي|جراي/,'gray'],[/أبيض|ابيض/,'white']];
const SW=[[/جوز/,'walnut'],[/بلوط|زان|موسكي/,'oak'],[/ونجي/,'wenge'],[/رمادي/,'gray'],[/أبيض|ابيض/,'white']];
function simSize(t){const m=String(t||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/(\d+(?:[.,]\d+)?)\s*(?:[x×*✕]|في)\s*(\d+(?:[.,]\d+)?)/i);if(!m)return null;let a=parseFloat(m[1].replace(',','.')),b=parseFloat(m[2].replace(',','.'));if(a<10&&b<10){a*=100;b*=100}return a>=30&&b>=30&&a<=400&&b<=400?[Math.round(a),Math.round(b)]:null}
function pickC(list,t,d){for(const [re,c] of list)if(re.test(t))return c;return d}
function simSpecs(){const id=Q.sec,lines=(Q.res?Q.res.lines:Q.lines).filter(l=>l.name&&String(l.name).trim());
 const all=lines.map(l=>l.name+' '+(l.note||'')).join(' '),tint=/عاكس/.test(all)?'mirror':/ملون|برونز/.test(all)?'bronze':/أخضر|اخضر/.test(all)?'green':/رمادي.*زجاج|زجاج.*رمادي/.test(all)?'gray':'clear',mesh=/سلك/.test(all)?1:0;
 const out=[],seen={};
 lines.forEach(l=>{if(l.u){const s=simU(l);if(s)out.push(s);return}
  const n=String(l.name).trim(),nt=String(l.note||''),t=n+' '+nt,sz=simSize(nt);let sp=null;
  const ss=Q.sim?Q.sim[n+'|'+nt]:undefined;if(ss===null)return;
  if(ss){sp=Object.assign({},ss);sp.tint=sp.tint||tint}
  else if(id==='upvc'){
   const ty=String(n).split('·').pop().trim();
   if(/^شتر/.test(n))sp={kind:'shutter'};
   else if(/^باب/.test(n))sp={kind:'door',type:/جرار|سحاب/.test(ty)?'sliding':'hinged',w:90,h:215};
   else if(/قلاب/.test(ty))sp={kind:'window',type:/مفصلي/.test(ty)?'tt':(/٢|ضلفتين|ضلفتان/.test(ty)?'tilt2':'tilt'),mesh};
   else if(/جرار|سحاب/.test(ty))sp={kind:'window',type:'sliding',mesh};
   else if(/فيكس|ثابت/.test(ty))sp={kind:'window',type:'fixed'};
   else if(/مفصلي/.test(ty))sp={kind:'window',type:/٢|ضلفتين|ضلفتان/.test(ty)?'casement2':'casement1',mesh};
   else if(/زجاج|سيكوريت|دبل|عاكس|ملون/.test(n)){sp={kind:'glass',type:'fixed',tint:/عاكس/.test(n)?'mirror':/ملون/.test(n)?'bronze':tint};const th=(nt.match(/(\d+)\s*(?:مم|mm)?/)||[])[1];if(th&&[6,8,10,12].includes(+th))sp.thick=+th}
   if(sp){sp.color=pickC(SC,t,'white');if(sp.kind!=='glass'||!sp.tint)sp.tint=sp.tint||tint}
  }else if(id==='wood'||id==='furniture'){
   if(/غرفة نوم|غرفة أطفال/.test(n))sp={kind:'bedroom'};
   else if(/دورين|غرفة أطفال|سرير أطفال/.test(n))sp={kind:'bunk'};
   else if(/دولاب/.test(n))sp={kind:'wardrobe',type:/جرار|سحاب/.test(nt)?'sliding':'hinged'};
   else if(/دريسنج/.test(n))sp={kind:'wardrobe',type:'drawers',w:240};
   else if(/مطبخ/.test(n))sp={kind:'kitchen',type:'hinged',w:240,h:90,d:60};
   else if(/باب خشب/.test(n))sp={kind:'door',type:'hinged',glass:0,tint};
   else if(/سرير/.test(n))sp={kind:'bed'};
   else if(/تسريحة/.test(n))sp={kind:'dresser'};
   else if(/مكتب/.test(n)&&!/مكتبة/.test(n))sp={kind:'desk'};
   else if(/تلفزيون|TV/i.test(n))sp={kind:'tvunit'};
   else if(/مكتبة|نيش|بوفيه/.test(n))sp={kind:'bookcase'};
   else if(/كومودينو/.test(n))sp={kind:'commode'};
   else if(/جزامة|أحذية/.test(n))sp={kind:'shoe'};
   else if(/كونسول/.test(n))sp={kind:'console'};
   else if(/ركنة|أنتريه/.test(n))sp={kind:'sofa',type:'corner'};
   else if(/صالون|كنبة|غرفة معيشة|غرفة ضيوف/.test(n))sp={kind:'sofa',type:'plain'};
   else if(/سفرة|ترابيزة|كراسي/.test(n))sp={kind:'table',type:/ترابيزة/.test(n)&&!/سفرة/.test(n)?'coffee':'dining'};
   if(sp&&sp.kind!=='door'){const fxm=(re)=>{const m=nt.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(re);return m?+m[1]:0},fw=fxm(/عرض\s*(\d+(?:\.\d+)?)/),fd=fxm(/عمق\s*(\d+(?:\.\d+)?)/),fh=fxm(/ارتفاع\s*(\d+(?:\.\d+)?)/);if(fw)sp.w=fw;if(fd)sp.d=fd;if(fh)sp.hh=fh}
   if(sp)sp.color=sp.kind==='door'?pickC(SC,t,'brown'):pickC(SW,t,'walnut');
  }else if(id==='iron'){
   if(/باب حديد/.test(n))sp={kind:'door',type:'hinged',glass:0,color:'black',prof:60};
   else if(/شباك حديد/.test(n))sp={kind:'window',type:'casement1',color:'black',prof:60,tint};
   else if(/بوابة/.test(n))sp={kind:'door',type:'french',glass:0,color:'black',prof:60,w:300,h:200};
   if(sp)sp.color=pickC(SC,t,'black')}
  if(sp&&!seen[n+'|'+nt]){seen[n+'|'+nt]=1;if(sz&&!sp.hh&&!['kitchen','bedroom','bunk','dresser','desk','tvunit','bookcase','commode','shoe','console','sofa','table','bed'].includes(sp.kind)){sp.w=sz[0];sp.h=sz[1]}else if(sz&&sp.kind==='kitchen'&&!sp.w)sp.w=sz[0];out.push({label:n+(sp.w&&sp.kind!=='kitchen'&&(sp.hh||sp.h)?' '+sp.w+'×'+(sp.hh||sp.h):''),spec:sp})}});
 return out}
const FIN={'أنثراسيت':'#3F454B','بلوط ذهبي':'#B58B52','بني':'#6B4423','لامع':'#cfd4da','مط':'#9aa1a9','أسود':'#1f2937','ذهبي':'#d4af37','جولد روز':'#b76e79','رمادي':'#8D9196','فضي':'#cfd4da','أبيض':'#e5e7eb'};
function simU2(l){const u=l.u,f=u.f||{},d=u.dims||{},n=x=>+d[x]>0?+d[x]:0,lab=l.name;
 if(u.cat==='shutter'){if(!(n('w')>=60&&n('h')>=60))return null;return{label:lab+' '+n('w')+'×'+n('h'),spec:{kind:'shutter',w:n('w'),h:n('h'),motor:f.motor?1:0,color:f.color||''}}}
 if(u.cat==='handrail'){if(!(n('len')>0))return null;const sy=f.style||'',st=/كابل/.test(sy)?'cable':/سيخ/.test(sy)?'balusters':/زجاج بعواميد/.test(sy)?'glassposts':/زجاج/.test(sy)||f.material==='زجاج بدون عواميد'?'glass':'rails';
  return{label:lab+' '+n('len')+' م',spec:{kind:'handrail',len:n('len'),h:n('h')||100,style:st,top:/مربع/.test(f.top||'')?'square':/خشب/.test(f.top||'')?'wood':'round',place:f.place==='سلم'?'stair':'other',steps:n('steps'),angle:n('angle'),finish:f.finish||'',glass:/مزرجش/.test(f.glass||'')?'frost':'clear',gthick:/١٢/.test(f.gthick||'')?'12':'10'}}}
 if(u.cat==='curtain'){if(!(n('w')>=100&&n('h')>=100))return null;const sy=f.system||'';
  return{label:lab+' '+n('w')+'×'+n('h'),spec:{kind:'curtain',w:n('w'),h:n('h'),mw:n('mw'),mh:n('mh'),system:/Semi/i.test(sy)?'semi':/Unitized/i.test(sy)?'unit':/Structural/i.test(sy)?'sg':/Spider/i.test(sy)?'spider':'stick',cover:/سيليكون/.test(f.cover||'')?'flush':'cap',finish:f.finish||'',tint:/رفلكتيف/.test(f.tint||'')?'reflective':/Low/i.test(f.tint||'')?'lowe':'clear',gtype:/دبل/.test(f.gtype||'')?'igu':'single',vents:(f.vents||[]).map(x=>/قلاب/.test(x)?'tilt':/بروجكت/.test(x)?'project':'hinged').join(','),panels:(f.panels||[]).map(x=>/مصمتة/.test(x)?'solid':'fixed').join(',')}}}
 if(u.cat==='shower'){if(!(n('w')>=50&&n('h')>=150))return null;const ly=f.layout||'',lo=/ركن/.test(ly)?'corner':/ربع/.test(ly)?'quad':/U|٣/.test(ly)?'u':/بانيو/.test(ly)?'bath':'straight',dr=f.door||'';
  return{label:lab+' '+n('w')+(n('d')?'×'+n('d'):'')+'×'+n('h'),spec:{kind:'shower',w:n('w'),d:n('d')||90,h:n('h'),layout:lo,door:/جرار/.test(dr)?'sliding':/قلاب|فولدينج/.test(dr)?'folding':/ثابت/.test(dr)?'fixed':'hinged',tint:/مزرجش|مصنفر/.test(f.glass||'')?'frost':/برونز/.test(f.glass||'')?'bronze':/رمادي/.test(f.glass||'')?'grey':/مطبوع/.test(f.glass||'')?'pattern':'clear',frame:/إطار ألومنيوم/.test(f.frame||'')?1:0,hw:/أسود/.test(f.hw||'')?'#1f2937':/ذهبي/.test(f.hw||'')?'#d4af37':/ستانلس/.test(f.hw||'')?'#b8bdc4':'#d9dde2'}}}
 return null}
function simU(l){const u=l.u;if(u.cat!=='win'&&u.cat!=='door')return simU2(l);const t=u.f.type||'';
 let ty;if(/جرار/.test(t))ty='sliding';else if(/قلاب/.test(t)&&!/مفصلي/.test(t))ty='tilt';else if(/٢/.test(t))ty='casement2';else ty='casement1';
 const g=u.f.glass||'',sp={kind:u.cat==='win'?'window':'door',type:u.cat==='win'?ty:(ty==='sliding'?'sliding':'hinged'),color:pickC(SC,u.f.color||'','white'),tint:/عاكس/.test(g)?'mirror':/ملون/.test(g)?'bronze':'clear',mesh:u.f.screen?1:0};
 if(+u.dims.w>=30&&+u.dims.h>=30){sp.w=+u.dims.w;sp.h=+u.dims.h}return{label:l.name+(sp.w?' '+sp.w+'×'+sp.h:'')+(g?' · '+g:''),spec:sp}}
function curSim(){const d=Q.cur;if(!d)return null;if(d.cat!=='win'&&d.cat!=='door'){try{return simU2(mkLine(d))}catch(e){return null}}if(!d.f.type)return null;return simU(mkLine(d))}
const simPill=(x)=>`<button type="button" class="pill" data-q="simk:${encodeURIComponent(x.label)}">🧊 ${T('3D preview','3D')} · ${E(x.label)}</button>`;
function simBtns(){const a=simSpecs();if(!a.length)return '';return `<div class="qd-des">${a.map(x=>simPill(x)).join('')}</div>`}
const WH={walnut:'#6B4423',oak:'#B58B52',white:'#EDEBE6',wenge:'#3A2A22',gray:'#8D9196'};
const HEXU={white:'#F8FAFC',anth:'#3F454B',black:'#1F2937',oak:'#B58B52',brown:'#6B4423',gray:'#8D9196'},GLT={clear:'دبل جلاس',mirror:'عاكس',bronze:'ملون',green:'ملون',gray:'ملون'};
/* المعاينة بتفتح على اللي العميل كتبه بالظبط، من غير أي اختيارات جواها (locked) */
function sim3dArgs(x){const sp=x.spec,lab=x.label||'',k=sp.kind,wood=/^(wardrobe|kitchen|bed|bedroom|bunk|desk|dresser|tvunit|bookcase|commode|shoe|console|table)$/.test(k),col=wood?(WH[sp.color]||'#8B5A2B'):(HEXU[sp.color]||'#F8FAFC'),base={title:lab,locked:1,color:col};
 if(k==='window'||k==='glass'){const w=sp.w||120,h=sp.h||120,ty=k==='glass'?'fixed':sp.type;let cw=[w],cells={'0-0':'fix'};
  if(ty==='casement1')cells={'0-0':'hl'};else if(ty==='casement2'){cw=[w/2,w/2];cells={'0-0':'hl','0-1':'hr'}}else if(ty==='sliding'){cw=[w/2,w/2];cells={'0-0':'slide','0-1':'slide'}}else if(ty==='tilt')cells={'0-0':'tilt'};else if(ty==='tilt2'){cw=[w/2,w/2];cells={'0-0':'tilt','0-1':'tilt'}}else if(ty==='tt'){const two=/٢|ضلفتين|ضلفتان/.test(lab);cw=two?[w/2,w/2]:[w];cells=two?{'0-0':'tt','0-1':'tt'}:{'0-0':'tt'}};
  return['wdesign',Object.assign(base,{w,h,cw,cells,tr:0,glass:GLT[sp.tint]||'دبل جلاس',mesh:sp.mesh?'1':'0'})]}
 if(k==='door'){const sl=sp.type==='sliding',w=sp.w||(sl?180:90),h=sp.h||215,panel=sp.glass===0?'solid':(sl||/بلكونة|زجاج/.test(lab))?'glass':'half';
  return['ddoor',Object.assign(base,{w,h,type:sl?'sliding':'single',panel})]}
 if(k==='shutter')return['shutter',Object.assign(base,{w:sp.w,h:sp.h,motor:sp.motor?'1':'0',color:FIN[sp.color]||(sp.color==='أبيض'?'#f1f5f9':'#f1f5f9')})];
 if(k==='handrail')return['handrail',Object.assign(base,{len:sp.len,h:sp.h,style:sp.style,top:sp.top,place:sp.place,steps:sp.steps||'',angle:sp.angle||'',glass:sp.glass,gthick:sp.gthick,color:FIN[sp.finish]||'#cfd4da'})];
 if(k==='curtain')return['curtain',Object.assign(base,{w:sp.w,h:sp.h,mw:sp.mw||'',mh:sp.mh||'',system:sp.system,cover:sp.cover,tint:sp.tint,gtype:sp.gtype,vents:sp.vents,panels:sp.panels,color:FIN[sp.finish]||'#6b7280'})];
 if(k==='shower')return['shower',Object.assign(base,{w:sp.w,d:sp.d,h:sp.h,layout:sp.layout,door:sp.door,tint:sp.tint,frame:sp.frame?'1':'0',hw:sp.hw})];
 if(k==='wardrobe'){const w=sp.w||180,h=sp.hh||sp.h||210,o=Object.assign(base,{w,h,d:sp.d||60});if(sp.type==='sliding'){o.kind='sliding';o.doors=Math.max(2,Math.round(w/90))}else if(sp.type==='drawers'){o.doors=2;o.drawers=4}else o.doors=Math.max(2,Math.min(6,Math.round(w/60)));return['wardrobe',o]}
 if(k==='bedroom')return['bedroom',Object.assign(base,{bed:sp.w>=120&&sp.w<=220?sp.w:160,style:'classic'})];
 if(k==='bunk')return['bunk',Object.assign(base,{w:sp.w>=70&&sp.w<=120?sp.w:90})];
 if(['desk','dresser','tvunit','bookcase','commode','shoe','console'].includes(k))return[k,Object.assign(base,{w:sp.w||'',h:sp.hh||'',d:sp.d||''})];
 if(k==='sofa')return['sofa',Object.assign(base,{seats:Math.max(2,Math.min(5,Math.round((sp.w||(sp.type==='corner'?280:216))/72))),corner:sp.type==='corner'?'1':'0',color:''})];
 if(k==='table')return['table',Object.assign(base,{seats:sp.type==='coffee'?4:Math.max(4,Math.min(10,Math.round((sp.w||180)/35/2)*2)),shape:/دائر/.test(lab)?'round':'rect'})];
 if(k==='kitchen')return['kitchen',Object.assign(base,{len:sp.w||240})];
 if(k==='bed')return['bed',Object.assign(base,{w:sp.w,l:sp.d||sp.h})];
 return null}
function openSim(i){const a=simSpecs(),key=String(i||'').indexOf('simk:')===0?decodeURIComponent(String(i).slice(5)):'',x=i==='cur'?curSim():(key?a.find(y=>y.label===key):a[+i||0]);
 if(!x){if(typeof toast==='function')toast(T('Pick an item like a window, door, shutter, handrail or wardrobe first.','اختار بند زي شباك أو باب أو شتر أو هاندريل أو دولاب الأول.'));return}
 const r=sim3dArgs(x),fb=()=>{if(window.hzSim)hzSim.open(x.spec);else if(typeof toast==='function')toast(T('3D preview is not loaded yet.','العينة 3D لسه ما اتحمّلتش.'))};
 if(!r||typeof hzLoad!=='function'){fb();return}
 hzLoad('sec-3d').then(()=>{if(window.hz3d)hz3d.open(r[0],r[1]);else fb()}).catch(fb)}

function draw(){ensureModal();const sh=$q('#qtModal .sheet'),st=sh?sh.scrollTop:0;$q('#qtBody').innerHTML=Q.res?resultHTML():formHTML();if(sh)sh.scrollTop=st}

const fixL=l=>{if(l&&l.sim!==undefined){(Q.sim=Q.sim||{})[String(l.name).trim()+'|'+(l.note||'')]=l.sim}if(Q.sec==='upvc'&&HU&&!l.u)return legacyU(l);
 const it=(Q.prices||[]).find(x=>x.group_key===l.g&&x.name===l.name);const o={g:l.g,name:l.name,qty:l.area&&it&&it.unit==='m2'?l.area:(+l.qty>0?+l.qty:1),note:l.note||''};if(l.u)o.u=l.u;if(l.cat)o.cat=l.cat;['fw','fd','fh','fm','fn','fc','fv','fs','fr','nt'].forEach(k=>{if(l[k]!=null&&l[k]!=='')o[k]=l[k]});return o};
async function openQuote(secId,seed,opt){
 const id=MAP[secId]||secId;if(!sec(id)){return false}
 if(!OPEN_SECS.includes(id)){if(window.HZ_AVAIL)HZ_AVAIL.say();else if(typeof toast==='function')toast(T('Coming soon. We are focusing on UPVC and furniture for now.','قريبًا. دلوقتي بنركّز على UPVC والموبيليا.'));return true}
 if(!user){try{const g=await sb.auth.signInAnonymously({options:{data:{horizon_guest_quote:true}}});if(g.error)throw g.error;user=g.data.user||g.data.session?.user||null;if(!user)throw new Error('anonymous_session_missing')}catch(e){if(typeof toast==='function')toast('طلب الضيف يحتاج تفعيل Anonymous Sign-Ins في Supabase Auth.');Q.msg='تعذر بدء طلب ضيف. يلزم تفعيل Anonymous Sign-Ins في إعدادات Supabase.';return true}}
 Q.sec=id;Q.res=null;Q.msg='';Q.cmsg='';Q.ok=0;Q.lines=[];Q.sim={};Q.cur=null;Q.open='';Q.custom=typeof seed==='string'?seed:'';Q.intent='';Q.pay='';Q.att=0;Q.mkt=0;Q.d2={};Q.budget='';Q.origin='';Q.sent=0;Q.stats={};
 opt=opt||{};Q.step=1;Q.system=opt.system||'';Q.ftype=opt.type&&FT[opt.type]?opt.type:'';
 show();$q('#qtBody').innerHTML='<div class="qt-ld"><style>@keyframes qtsp{to{transform:rotate(360deg)}}.qt-ld{display:grid;justify-items:center;gap:12px;padding:70px 20px;color:var(--mut);font-weight:700;font-size:14px}.qt-ld i{width:30px;height:30px;border-radius:50%;border:3px solid var(--line);border-top-color:var(--p);animation:qtsp .8s linear infinite}</style><i></i><span>'+T('Loading…','جاري التحميل…')+'</span></div>';
 await Promise.all([loadPrices(id),id==='upvc'&&!SYSX.loaded?(SYSX.pre||loadSys()):0]);if(isU()){Q.lines=[];Q.cur=newDraft('win');if(Q.system){Q.cur.sys=Q.system;Q.cur.origin=HU.originOf(Q.system)}}else Q.lines=[newLine()];
 if(opt.skip&&(Q.system||Q.ftype)&&!isU())Q.step=2;
 if(opt.lines&&opt.lines.length){Q.lines=opt.lines.map(fixL);Q.step=isU()?1:2}
 draw();return true}

async function save(chosen){
 const r=Q.res;if(!r)return;
 if(!contactOk())return;
 if(!user||!user.id){Q.msg='تعذر تأمين جلسة الطلب. جرّب تاني.';draw();return}
 if(!OPEN_SECS.includes(Q.sec)){if(window.HZ_AVAIL)HZ_AVAIL.say();else if(typeof toast==='function')toast(T('Coming soon. We are focusing on UPVC and furniture for now.','قريبًا. دلوقتي بنركّز على UPVC والموبيليا.'));return}Q.msg='…';Q.ok=0;draw();
 const body={user_id:user.id,contact_name:Q.contactName.trim(),contact_phone:Q.contactPhone.trim(),request_source:user.is_anonymous?'guest':'account',section:Q.sec,lines:r.lines.map(l=>({g:l.g,name:l.name,qty:l.qty,note:l.note,cat:l.cat})),custom:[Q.custom,orgNote(),Q.intent==='browse'?'نوع الطلب: استطلاع أسعار بس':'',Q.pay?('طريقة الدفع المفضلة: '+({cash:'كاش عند الاستلام',wallet:'محفظة إلكترونية',instapay:'انستاباي',bank:'تحويل بنكي'})[Q.pay]):''].filter(Boolean).join('\\n')||null,budget:Q.budget?+Q.budget:null,city:Q.city||null,
  chosen_provider:chosen||null,quote:r.res.map(x=>({provider_id:x.id,total:x.total,covered:x.hit,full:x.full,price_date:x.upd||null})),status:'new'};
 try{
  const x=await sb.from('hz_quote_requests').insert(body).select('id,req_no').single();
  if(x.error)throw x.error;
  Q.ok=1;Q.sent=1;
  const reqNo=x.data.req_no;Q.reqNo=reqNo;try{const pr=(r.res||[]).find(z=>z.id===chosen);window.HZ_LAST_REQ={no:reqNo,sec:Q.sec,city:Q.city||'',budget:Q.budget?+Q.budget:'',lines:(body.lines||[]).map(l=>({name:l.name,qty:l.qty})),prov:pr?pr.name:'',provs:(r.res||[]).slice(0,5).map(z=>z.name)}}catch(_){}
  const media=Array.isArray(window.HZ_PENDING_MEDIA)?window.HZ_PENDING_MEDIA.slice(0,6):[];
  let mediaError=false;
  for(let i=0;i<media.length;i++){
    const item=media[i];if(!item||typeof item.data!=='string'||!item.data.startsWith('data:'))continue;
    try{
      const blob=await fetch(item.data).then(r=>r.blob());
      if(blob.size>20*1024*1024)throw new Error('attachment_too_large');
      const clean=String(item.name||('attachment-'+(i+1))).replace(/[^a-zA-Z0-9._-]/g,'_').slice(0,90)||('attachment-'+(i+1));
      const path=user.id+'/'+x.data.id+'/'+hzRnd()+'.'+hzExt(blob);
      const up=await sb.storage.from('hz-quote-attachments').upload(path,blob,{contentType:item.mime||blob.type||'application/octet-stream',upsert:false});
      if(up.error)throw up.error;
      const meta=await sb.from('hz_quote_attachments').insert({request_id:x.data.id,user_id:user.id,object_path:path,file_name:clean,mime_type:item.mime||blob.type||'application/octet-stream',file_size:blob.size,transcript:item.transcript||null});
      if(meta.error)throw meta.error;
    }catch(mediaErr){mediaError=true}
  }
  if(!mediaError){window.HZ_PENDING_MEDIA=[];window.HZ_PENDING_TRANSCRIPT='';Q.msg='✓ تم تسجيل طلبك بنجاح. رقم الطلب: '+reqNo+'. احتفظ بالرقم للمتابعة.'}
  else{window.HZ_PENDING_TRANSCRIPT='';Q.msg='✓ تم تسجيل طلبك برقم '+reqNo+'، لكن تعذر رفع مرفق واحد على الأقل. تواصل مع الفريق واذكر رقم الطلب.'}
}
 catch(e){Q.msg=(typeof hzErr==='function'?hzErr(e):T('Something went wrong. Please try again.','حصلت مشكلة. جرّب تاني بعد شوية.'))}
 draw()}

document.addEventListener('click',e=>{
 if(e.target.closest('[data-qcgo]')){const o=$q('#qtModal .qt-cf');if(o)o.remove();return}
 if(e.target.closest('[data-qcdrop]')){const o=$q('#qtModal .qt-cf');if(o)o.remove();try{Q.lines=[];Q.cur=null}catch(_){}hide();return}
 if(e.target.closest('[data-qclose]')){const has=!Q.res&&((Q.lines&&Q.lines.some(l=>String(l.name).trim()))||(Q.cur&&Q.cur.f&&Object.keys(Q.cur.f).some(k=>Q.cur.f[k])));if(has&&!$q('#qtModal .qt-cf')){const sh=$q('#qtModal .sheet');sh.insertAdjacentHTML('beforeend',`<div class="qt-cf"><div><b>${T('Close this request?','تقفل الطلب؟')}</b><span>${T('Your items will be cleared.','اللي ضفته هيتمسح.')}</span><button type="button" class="btn" data-qcgo>${T('Keep going','كمّل الطلب')}</button><button type="button" data-qcdrop>${T('Close and clear','اقفل وامسح')}</button></div></div>`);sh.scrollTop=0;return}hide();return}
 const c=e.target.closest('.qt-card');if(c){openQuote(c.dataset.qs);return}
 const a=e.target.closest('[data-q]');if(!a||!$q('#qtModal')||!$q('#qtModal').contains(a))return;
 const [k,v]=a.dataset.q.split(':');
 if(k==='add'){Q.lines.push(newLine());draw()}
 else if(k==='ucat'){const keep=HU.cat(v).sector.kind==='origin'&&Q.cur&&HU.cat(Q.cur.cat).sector.kind==='origin'?Q.cur:null;Q.cur=newDraft(v,keep);Q.open='';Q.msg='';draw()}
 else if(k==='uadd'){uAdd();draw()}
 else if(k==='uedit'){const l=Q.lines[+v];if(l&&l.u){Q.cur=clone(l.u);Q.lines.splice(+v,1);Q.open='';Q.msg='';draw()}}
 else if(k==='ddt'){Q.open=Q.open===v?'':v;draw()}
 else if(k==='design'){if(Q.cur&&Q.cur.sys)Q.system=Q.cur.sys;if(window.hzDesigner)hzDesigner.open({sys:Q.system})}
  else if(k==='design2'){if(window.hzDesign2){const sid=Q.sec;hzDesign2.open(v,{onDone:ls=>{window.hzQuoteAdd(ls,Q.system,sid,ls[0]&&ls[0].g)}})}}
 else if(k==='sysadd'){(async()=>{const n=await hzAsk(T('Sector name','اسم القطاع (مثلاً: كاترا)'),'');if(!n)return;const d=(await hzAsk(T('English name (optional)','الاسم بالإنجليزي (اختياري)'),''))||'';
  let g2=((await hzAsk(T('Origin','المنشأ (الخامة): اكتب مصري أو تركي أو بلجيكي'),''))||'').trim();if(!(HU&&HU.origins.some(o=>o.ar===g2)))g2='قطاعات إضافية';
  const x=await addSys(n,d,g2);if(x===-2&&typeof toast==='function')toast(T('Already exists.','موجود بالفعل.'));else if(x===0&&typeof toast==='function')toast(T('Saved on this device only. Run hz-hub.sql to share it with everyone.','اتحفظ على جهازك بس. شغّل hz-hub.sql عشان يظهر للكل.'));draw()})()}
 else if(k==='sysrm'){hzConfirm(T('Delete it?','تحذف '+v+'؟')).then(go=>{if(go)delSys(v).then(()=>{if(Q.system===v)Q.system='';if(Q.origin===v)Q.origin='';draw()})})}
 else if(k==='photo')photoItems()
 else if(k==='next')nextStep()
 else if(k==='prev')prevStep()
 else if(k==='del'){Q.lines.splice(+v,1);if(!Q.lines.length&&!isU())Q.lines.push(newLine());draw()}
 else if(k==='calc'){Q.msg='';Q.cmsg='';calc();draw();qStats()}
 else if(k==='edit'){Q.res=null;Q.msg='';Q.step=3;draw()}
 else if(k==='costs'){Q.costs=!Q.costs;draw()}
 else if(k==='mkt'){Q.mkt=!Q.mkt;draw()}
 else if(k.indexOf('d2:')===0){Q.d2=Q.d2||{};const n=+k.slice(3);const L0=Q.lines[n]||{},cur=(Q.d2[n]!=null)?!!Q.d2[n]:(+L0.fw>0&&+L0.fh>0);Q.d2[n]=!cur;draw()}
 else if(k==='sim')openSim(v)
 else if(k==='send'){if(contactOk())hzConfirm(T('Send your quote request?','تأكيد إرسال طلب عرض السعر؟')).then(go=>{if(go)save(v)})}
 else if(k==='sendall'){if(contactOk())hzConfirm(T('Send your quote request to suitable suppliers?','تأكيد إرسال طلب عرض السعر إلى الموردين المناسبين؟')).then(go=>{if(go)save(null)})}
 else if(k==='mine'){hide();if(window.hzQuotes)hzQuotes('mine')}
 else if(k==='copyreq'){const t=String(Q.reqNo||'');const okm=()=>{if(typeof toast==='function')toast(T('Copied','اتنسخ'))};try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(okm,okm);else throw 0}catch(_){try{const i=document.createElement('textarea');i.value=t;document.body.appendChild(i);i.select();document.execCommand('copy');i.remove();okm()}catch(__){}}}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='qtImg'){const fl=t.files&&t.files[0];t.value='';if(!fl)return;Q.msg='';(async()=>{try{const bl=typeof shrink==='function'?await shrink(fl):fl;const d=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(bl)});window.HZ_PENDING_MEDIA=Array.isArray(window.HZ_PENDING_MEDIA)?window.HZ_PENDING_MEDIA:[];window.HZ_PENDING_MEDIA.push({name:fl.name||'photo.jpg',data:d,mime:'image/jpeg',kind:'image'});Q.att=(Q.att||0)+1;Q.msg='';draw()}catch(_){Q.msg=T('Could not attach the photo. Try again.','مقدرناش نرفق الصورة. جرّب تاني.');draw()}})();return}
 if(!t.closest||!t.closest('#qtModal'))return;
 if(t.dataset.qi!=null){const l=Q.lines[+t.dataset.qi];l[t.dataset.f]=t.value;if(FURK.includes(t.dataset.f)){if(l.nt===undefined&&t.dataset.f!=='nt')l.nt=l.note||'';furSync(l)}if(t.dataset.f==='g'){l.name='';draw()}else if(t.dataset.f==='name'){draw()}else if(t.dataset.f==='fn'||t.dataset.f==='fm'||(Q.d2&&(t.dataset.f==='fw'||t.dataset.f==='fd'||t.dataset.f==='fh'||t.dataset.f==='fs'||t.dataset.f==='fr')))draw()}
 else if(t.dataset.ud!=null&&isU())uChange(t,'change');
 else if(t.dataset.qf)Q[t.dataset.qf]=t.value});
document.addEventListener('input',e=>{const t=e.target;if(!t.closest||!t.closest('#qtModal'))return;
 if(t.dataset.ud!=null&&isU())uChange(t,'input');
 else if(t.dataset.qi!=null&&t.tagName==='INPUT'){const l=Q.lines[+t.dataset.qi];l[t.dataset.f]=t.value;if(FURK.includes(t.dataset.f)){if(l.nt===undefined&&t.dataset.f!=='nt')l.nt=l.note||'';furSync(l)}}
 else if(t.dataset.qf)Q[t.dataset.qf]=t.value});

/* تحويل طلبات عرض السعر من بحث الـAI (قبل ما توصل لدالة askAI) */
function intercept(getEl,e){const el=getEl();if(!el)return;const q=(el.value||'').trim();
 if(!q)return;const g0=guess(q);
 if(!(INTENT.test(q)||(PRICEW.test(q)&&g0)))return;
 const id=g0||(MAP[cat]?MAP[cat]:null);
 if(!id){e.stopImmediatePropagation();e.preventDefault();el.value='';const ch0=$q('#chat');if(ch0)ch0.hidden=true;picker(q);return}
 if(!sec(MAP[id]||id))return;
 e.stopImmediatePropagation();e.preventDefault();el.value='';
 const ch=$q('#chat');if(ch)ch.hidden=true;const ai=$q('#ai');if(ai)ai.hidden=true;
 try{openQuote(id,q)}catch(err){if(typeof toast==='function')toast(T('Something went wrong. Please try again.','حصلت مشكلة. جرّب تاني بعد شوية.'))}}
document.addEventListener('click',e=>{if(e.target.closest('#aiGo'))intercept(()=>$q('#q'),e);else if(e.target.closest('#cGo'))intercept(()=>$q('#cIn'),e)},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;if(e.target&&e.target.id==='q')intercept(()=>$q('#q'),e);else if(e.target&&e.target.id==='cIn')intercept(()=>$q('#cIn'),e)},true);

/* كارت "طلب عرض سعر" في أول صفحة القسم */
function inject(){const g=$q('#grid');if(!g||typeof cat==='undefined')return;
 const id=MAP[cat];if(!id||!sec(id))return;
 if(HUB.includes(cat))return;
 if(g.querySelector('.qt-card'))return;
 g.insertAdjacentHTML('afterbegin',`<article class="card qt-card" data-qs="${cat}"><div class="thumb"><div class="ph" style="background:linear-gradient(135deg,#0F766E,#155E75);font-size:54px">🧾</div></div><div class="cb"><h3>${T('Request a quote','طلب عرض سعر')}</h3><small>${T('Answer a few questions, get prices from suppliers','جاوب كام سؤال وخد أسعار من الموردين')}</small><button class="btn" type="button">${T('Start','ابدأ')}</button></div></article>`)}
function boot(){const g=$q('#grid');if(!g){setTimeout(boot,300);return}
 new MutationObserver(()=>{if(!g.querySelector('.qt-card'))inject()}).observe(g,{childList:true});inject()}
boot();
function picker(seed){ensureModal();show();Q.res=null;if(!SYSX.loaded&&!SYSX.pre){SYSX.pre=loadSys().catch(function(){})}
 $q('#qtBody').innerHTML=`<div class="qt-b"><h3>🧾 ${T('Request a quote','طلب عرض سعر')}</h3><p class="qt-s">${T('Pick a section','اختار القسم')}</p><div class="hs-g">${sections().filter(s=>OPEN_SECS.includes(s.id)).map(s=>`<button type="button" class="hs-r" data-qpick="${s.id}"><span class="hs-i" style="--c:#0F766E">${s.ico}</span><span class="hs-t">${s.ar}</span></button>`).join('')}</div></div>`;
 Q.seed=seed||''}
document.addEventListener('click',e=>{const b=e.target.closest('[data-qpick]');if(b&&$q('#qtModal')&&$q('#qtModal').contains(b))openQuote(b.dataset.qpick,Q.seed)});

window.hzQuote=openQuote;
/* v17: القطعة اللي العميل صمّمها بتحل مكان السطر اللي كتبه بنفسه، مش تنضاف جنبه (كان الطلب بيتسجل ببندين).
   البند المكتوب اللي مالوش تصميم بيفضل سطر واحد زي ما هو، والكمية والملاحظة اللي كتبها بتتحفظ. */
const hzNormN=x=>String(x==null?'':x).replace(/[\u0640\u064B-\u065F\u0670]/g,'').replace(/\s+/g,' ').trim();
const hzPlainLine=l=>!!l&&!l.u&&l.fw==null&&l.fh==null&&l.fd==null&&!l.sim;
function hzMergeLines(cur,incoming){const out=(cur||[]).slice(),taken={};
 (incoming||[]).forEach(n=>{if(!n)return;const key=hzNormN(n.name);let at=-1;
  if(key)at=out.findIndex((l,i)=>!taken[i]&&hzPlainLine(l)&&hzNormN(l.name)===key);
  if(at<0)at=out.findIndex((l,i)=>!taken[i]&&hzPlainLine(l)&&!hzNormN(l.name));
  if(at>=0){taken[at]=1;const o=out[at],nn=Object.assign({},n);if(!(+nn.qty>1)&&+o.qty>1)nn.qty=o.qty;if(o.nt){const _a=hzNormN(o.nt),_b=hzNormN(nn.nt);if(!_b)nn.nt=o.nt;else if(_a&&_b!==_a&&_b.indexOf(_a)<0)nn.nt=o.nt+' · '+nn.nt}out[at]=nn}
  else out.push(n)});
 return out.filter(l=>String(l.name||'').trim())}
window.hzQuoteAdd=async(lines,sys,secId,g)=>{secId=secId||'upvc';const m=$q('#qtModal');
 if(!m||m.hidden||Q.sec!==secId||Q.res){await openQuote(secId,'',{system:sys||'',skip:1,lines,type:secId==='furniture'&&FT[g]?g:undefined});return}
 if(sys)Q.system=sys;Q.lines=hzMergeLines(Q.lines,lines.map(fixL));Q.step=secId==='upvc'?1:2;Q.msg='';draw();{const sh=$q('#qtModal .sheet');if(sh)sh.scrollTop=0}};
})();
