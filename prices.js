/* Horizon: "منتجاتي وأسعاري" - لوحة أسعار المورد داخل الإعدادات.
   ملف مستقل: بيتحمّل بعد سكريبت الموقع الأساسي ومابيعدّلش فيه، وبيقرا/يكتب في hz_price_items بس.
   لإضافة قسم جديد: أضف عنصر في مصفوفة S (مجموعات + بنود جاهزة + حقول). */
(function(){
'use strict';
const T=(en,ar)=>typeof L==='function'?L(en,ar):ar;
const U={m2:'متر مربع',m:'متر طولي',piece:'قطعة',set:'طقم',kg:'كجم',ton:'طن',service:'خدمة',visit:'زيارة',hour:'ساعة',shift:'شيفت 12 ساعة',day:'يوم',month:'شهر',liter:'لتر'};
const COL=['color','اللون','t'],BR=['brand','الماركة','t'],SZ=['size','المقاسات','t'],TH=['thick','السُمك (مم)','n'],MT=['mat','الخامة','t'];
const INST=[['m2','piece'],['تركيب','فك وتركيب','تركيب وتشطيب']];
const RM=['غرفة نوم','غرفة أطفال','غرفة سفرة','ركنة / أنتريه','غرفة معيشة','دولاب','دريسنج','مطبخ','سرير','تسريحة','ترابيزة','مكتب','صالون / غرفة ضيوف','كنبة','نيش / بوفيه','مكتبة','وحدة تلفزيون','كومودينو','سرير أطفال / دورين','وحدة أحذية / جزامة','كونسول مدخل','كراسي سفرة'];
const HU=window.HZ_UPVC;
/* UPVC: الأقسام (شباك/باب/شتر/هاندريل/شاور/كريت وول) جاية من upvc-options.js، والإدخال بقوايم منسدلة. لو الملف مش متحمّل بنرجع للقايمة القديمة */
const UPG=HU?HU.cats.map(c=>({k:c.k,ar:c.ar,u:c.units,pre:[],f:[],dd:'main',cat:c})).concat([{k:'extras',ar:'الإضافات',u:['piece','m2','m','set'],pre:[],f:[],dd:'extra'}]):[
 {k:'sector',ar:'القطاعات',u:['m2','piece'],pre:['شباك مفصلي','شباك سحاب','باب بلكونة','باب مفصلي','فيكس','قلاب'],f:[['system','النظام (SETI / FRANKFORT / ...)','t'],['origin','المنشأ',['بلجيكي','تركي','مصري']],BR,COL,SZ]},
 {k:'glass',ar:'الزجاج',u:['m2'],pre:['زجاج مفرد','دبل جلاس','سيكوريت','عاكس','ملون'],f:[TH,COL]},
 {k:'acc',ar:'الإكسسوارات',u:['piece','set'],pre:['مقبض','قفل','سلك حشرات'],f:[BR,COL]},
 {k:'install',ar:'التركيب',u:['m2','piece'],pre:INST[1],f:[]}];
const S=[
{id:'upvc',ico:'🪟',ar:'UPVC',groups:UPG},
{id:'furniture',ico:'🛋️',ar:'موبيليا',groups:[
 {k:'commission',ar:'عمولة (نجارين)',u:['piece','set','m'],pre:RM,f:[MT,['finish','التشطيب',['دوكو','بويه','لاكيه','قشرة','طبيعي']],['days','مدة التنفيذ (يوم)','n']]},
 {k:'finished',ar:'متشطبة جاهزة (معارض)',u:['piece','set'],pre:RM,f:[MT,['finish','التشطيب',['دوكو','بويه','لاكيه','قشرة','طبيعي']],COL,SZ]},
 {k:'white',ar:'نجارة أبيض (قبل الدهان)',u:['piece','set'],pre:RM,f:[MT,COL,SZ]}]},
{id:'wood',ico:'🪵',ar:'الخشب',groups:[
 {k:'raw',ar:'الخامات',u:['m2','piece','m'],pre:['زان','موسكي','سويد','أبلكاش','MDF','HDF','قشرة / فينير'],f:[TH,SZ,['origin','المصدر',['محلي','مستورد']]]},
 {k:'work',ar:'التصنيع',u:['m','m2','piece'],pre:['مطبخ خشب','دولاب','باب خشب','دريسنج','سرير','تفصيل حسب الطلب'],f:[MT,['finish','التشطيب',['دوكو','بويه','لاكيه','قشرة','طبيعي']]]},
 {k:'install',ar:'التركيب',u:['m2','piece','m'],pre:INST[1],f:[]}]},
{id:'iron',ico:'🔩',ar:'الحدايد',groups:[
 {k:'raw',ar:'الخامات',u:['ton','kg','m','piece'],pre:['حديد تسليح','كمرة','زاوية','ماسورة','صاج','شبك'],f:[SZ,TH,['grade','الدرجة','t']]},
 {k:'work',ar:'أعمال الحدادة',u:['m2','m','piece','ton'],pre:['باب حديد','شباك حديد','سلم','درابزين','بوابة','سور / شبك','مظلة','هنجر / شيد'],f:[TH,['paint','الدهان',['زيت','بويه فرن','جلفنة','بدون']]]},
 {k:'install',ar:'التركيب',u:['m2','m','piece'],pre:INST[1],f:[]}]},
{id:'paints',ico:'🎨',ar:'البويات والدهانات',groups:[
 {k:'mat',ar:'الخامات',u:['piece','liter','kg'],pre:['دهان بلاستيك داخلي','دهان واجهات خارجي','بوية زيت','بوية دوكو','بوية فرن / إلكتروستاتيك','معجون','سيلر / أساس','ورنيش'],f:[BR,COL,['pack','العبوة (لتر / كجم)','t']]},
 {k:'work',ar:'أعمال الدهان',u:['m2','m','piece'],pre:['دهان حوائط داخلي','دهان واجهات','دهان أبواب وشبابيك خشب','دهان حديد','معجنة وتأسيس','دهانات ديكور'],f:[['coats','عدد الأوجه','n'],['incl','الخامات',['تشمل','لا تشمل']]]}]},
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
window.HZ_SECTIONS=S;window.HZ_UNITS=U;
const OPENS=(window.HZ_AVAIL?HZ_AVAIL.tradeList():['upvc','furniture']);
const PR={sec:null,gi:0,rows:null,del:[],msg:'',err:0,busy:0,f:{origin:'',sys:'',nm:'',cx:'',price:'',unit:'',xc:'win',xf:'',xo:''}};
const g$=()=>PR.sec.groups[PR.gi];
const mk=(g,n,it,pre)=>({id:it?it.id:null,g:g.k,name:n,pre,unit:it?it.unit:g.u[0],price:it&&it.price!=null?it.price:'',specs:(it&&it.specs)||{},note:(it&&it.note)||'',open:0,vd:(it&&it.validity_days)||7,vu:it?it.valid_until:null,ua:it?it.updated_at:null});

function css(){const s=document.createElement('style');s.textContent=`
.pr-t{display:flex;gap:6px;overflow-x:auto;padding:4px 18px 10px}.pr-c{flex:none;border:1px solid var(--line);background:var(--card);border-radius:999px;padding:7px 14px;font-weight:600;cursor:pointer}.pr-c.on{background:var(--p);color:#fff;border-color:var(--p)}
.pr-r{border:1px solid var(--line);background:var(--card);border-radius:14px;padding:10px;margin:8px 18px}.pr-n{display:flex;gap:6px;align-items:center;justify-content:space-between;margin-bottom:6px}.pr-n input{flex:1}
.pr-p{display:flex;gap:6px}.pr-p input{flex:1;min-width:0}.pr-p select{flex:1.2;min-width:0}
.pr-r input,.pr-r select{border:1px solid var(--line);border-radius:10px;padding:9px 10px;background:var(--bg);width:100%}
.pr-d,.pr-x{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:0 12px;cursor:pointer}
.pr-s{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.pr-s[hidden]{display:none}.pr-s label{font-size:12px;color:var(--mut);display:block}
.pr-m{font-size:12px;color:var(--p);margin-top:6px}.pr-v{display:flex;gap:8px;align-items:center;margin-top:6px;font-size:12px}.pr-v select{flex:none;width:auto;padding:6px 8px}.pr-a{color:var(--mut)}.pr-a.ex{color:#DC2626;font-weight:700}.pr-f{padding:6px 18px 18px;display:grid;gap:8px}
.pr-dd{display:grid;gap:10px;border:1px solid var(--line);background:var(--card);border-radius:16px;padding:12px;margin:8px 18px}.pr-df{display:grid;gap:5px;margin:0}.pr-df>span{font-size:12px;color:var(--mut);font-weight:600}.pr-2{display:grid;grid-template-columns:1.4fr 1fr;gap:8px}
.pr-sw{position:relative;display:block}.pr-sw select{appearance:none;-webkit-appearance:none;width:100%;border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;padding-inline-end:38px;background:var(--bg);color:inherit;font:inherit;font-weight:600;cursor:pointer}.pr-sw::after{content:'';position:absolute;inset-inline-end:15px;top:50%;width:7px;height:7px;border:solid var(--mut);border-width:0 2px 2px 0;transform:translateY(-70%) rotate(45deg);pointer-events:none}.pr-sw select:focus,.pr-dd input:focus{outline:0;border-color:var(--p);box-shadow:0 0 0 3px color-mix(in srgb,var(--p) 22%,transparent)}.pr-sw select option{background:var(--card);color:inherit}.pr-dd input{border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--bg);width:100%;color:inherit;font:inherit}.pr-sw select,.pr-dd input{box-sizing:border-box}.pr-h{font-size:12px;color:var(--mut);margin:2px 18px 0}`;document.head.appendChild(s)}

/* ---- إدخال أسعار الـUPVC بقوايم منسدلة ---- */
const en=()=>typeof lang!=='undefined'&&lang==='en';
const SEN={upvc:'UPVC',furniture:'Furniture',wood:'Wood',iron:'Ironwork',paints:'Paints & coatings',accessories:'Accessories',installment:'Installment sales',nursing:'Nursing',glass:'Glass'};const sl=s=>en()&&SEN[s.id]?SEN[s.id]:s.ar;
const base=n=>String(n||'').split(' | ')[0];
const opts=(a,v,ph)=>(ph!==undefined?`<option value="">${esc(ph)}</option>`:'')+a.map(o=>`<option value="${esc(o[0])}"${o[0]===v?' selected':''}>${esc(en()&&o[1]?o[1]:o[0])}</option>`).join('');
const sel=(lbl,key,html)=>`<label class="pr-df"><span>${esc(lbl)}</span><span class="pr-sw"><select data-pf="${key}">${html}</select></span></label>`;
function sectorsOf(origin){const out=[];if(!HU)return out;HU.origins.forEach(o=>{if(!origin||o.ar===origin)o.sectors.forEach(s=>out.push([s[0],s[1],o.ar]))});
 const ex=window.hzSys?hzSys.get().filter(x=>!HU.origins.some(o=>o.sectors.some(s=>s[0]===x.n))):[];ex.forEach(x=>{if(!origin||x.g===origin)out.push([x.n,x.d||'',x.g])});return out}
function ddMain(g){const c=g.cat,F=PR.f;
 let names=c.nameField?c.fields.find(x=>x.k===c.nameField).opts.map(o=>[o[0],o[1]]):[[c.fixedName,c.en]];
 const known=names.map(n=>n[0]);PR.rows.filter(r=>r.g===g.k).forEach(r=>{const b=base(r.name);if(b&&!known.includes(b)){known.push(b);names.push([b,''])}});
 let h='<div class="pr-dd">';
 if(c.sector.kind==='origin'){const sc=sectorsOf(F.origin);if(F.sys&&!sc.some(s=>s[0]===F.sys))F.sys='';
  h+=sel(T('Origin (material)','المنشأ (الخامة)'),'origin',opts(HU.origins.map(o=>[o.ar,o.en]),F.origin,T('All origins','أي منشأ')));
  h+=sel(T('Sector','القطاع'),'sys',opts(sc.map(s=>[s[0],s[1]]),F.sys,T('All sectors','كل القطاعات')))}
 else if(c.sector.kind==='list')h+=sel(T(c.sector.en,c.sector.ar),'sys',opts(c.sector.opts,F.sys,T('All sectors','كل القطاعات')));
 if(c.nameField){const f=c.fields.find(x=>x.k===c.nameField);
  h+=sel(T(f.en,f.ar),'nm',opts(names,F.nm,T('Choose','اختار')+'…')+`<option value="__new"${F.nm==='__new'?' selected':''}>＋ ${T('Another item','بند تاني')}…</option>`);
  if(F.nm==='__new')h+=`<label class="pr-df"><span>${T('Item name','اسم البند')}</span><input data-pf="cx" value="${esc(F.cx)}" placeholder="${T('Type the name','اكتب الاسم')}"></label>`}
 h+=`<div class="pr-2"><label class="pr-df"><span>${T('Price','السعر')}</span><input type="number" inputmode="decimal" min="0" data-pf="price" value="${esc(F.price)}"></label>${sel(T('Unit','الوحدة'),'unit',g.u.map(u=>`<option value="${u}"${(F.unit||g.u[0])===u?' selected':''}>${U[u]}</option>`).join(''))}</div>`;
 return h+`<button type="button" class="btn" data-pr="ddadd">+ ${T('Add price','أضف السعر')}</button></div>`}
function ddExtra(g){const F=PR.f,cats=HU.cats,c=HU.cat(F.xc)||cats[0],fs=c.fields.filter(f=>f.priced),f=fs.find(x=>x.k===F.xf);
 let h='<div class="pr-dd">'+sel(T('For','القسم'),'xc',cats.map(x=>`<option value="${x.k}"${x.k===c.k?' selected':''}>${esc(en()?x.en:x.ar)}</option>`).join(''))
 +sel(T('Option','الخانة'),'xf',`<option value="">${T('Choose','اختار')}…</option>`+fs.map(x=>`<option value="${x.k}"${x.k===F.xf?' selected':''}>${esc(en()?x.en:x.ar)}</option>`).join(''));
 if(f)h+=sel(T('Choice','الاختيار'),'xo',opts(f.opts,F.xo,T('Choose','اختار')+'…'));
 h+=`<div class="pr-2"><label class="pr-df"><span>${T('Price','السعر')}</span><input type="number" inputmode="decimal" min="0" data-pf="price" value="${esc(F.price)}"></label>${sel(T('Unit','الوحدة'),'unit',g.u.map(u=>`<option value="${u}"${(F.unit||g.u[0])===u?' selected':''}>${U[u]}</option>`).join(''))}</div>`;
 return h+`<button type="button" class="btn" data-pr="ddadd">+ ${T('Add price','أضف السعر')}</button></div><p class="pr-h">${T('Price of the extra options (glass, screen, fixed panels...) added on top of the main price.','سعر الخيارات الإضافية (زجاج، سلك، ثوابت...) بيتحسب فوق السعر الأساسي.')}</p>`}
function cardDD(r,i,g){const sp=r.specs||{};
 const title=g.dd==='main'?base(r.name)+(sp.system?' · '+sp.system+(sp.origin?' ('+sp.origin+')':''):' · '+T('all sectors','كل القطاعات')):r.name;
 return `<div class="pr-r"><div class="pr-n"><b>${esc(title)}</b><button type="button" class="pr-x" data-pr="x:${i}">×</button></div>
 <div class="pr-p"><input type="number" inputmode="decimal" min="0" data-pi="${i}" data-k="price" value="${esc(r.price)}" placeholder="${T('Price (EGP)','السعر (جنيه)')}" aria-label="${T('Price in EGP','السعر بالجنيه')}"><select data-pi="${i}" data-k="unit">${g.u.map(u=>`<option value="${u}"${u===r.unit?' selected':''}>${U[u]}</option>`).join('')}</select></div>
 <div class="pr-v"><select data-pi="${i}" data-k="vd">${VD.map(o=>`<option value="${o[0]}"${o[0]===+r.vd?' selected':''}>${T(o[2],o[1])}</option>`).join('')}</select>${age(r)}</div></div>`}
function rowsHTML(g){const rs=PR.rows.map((r,i)=>r.g===g.k?(g.dd?cardDD(r,i,g):card(r,i,g)):'').join('');
 return g.dd?(g.dd==='main'?ddMain(g):ddExtra(g))+(rs||`<p class="pr-h">${T('No prices added here yet.','لسه ما ضفتش أسعار هنا.')}</p>`)+(rs?`<p class="pr-h">${T('Tap Save after adding or editing.','بعد الإضافة أو التعديل دوس حفظ.')}</p>`:''):rs}
function ddAdd(){const g=g$(),F=PR.f,fail=m=>{PR.err=1;PR.msg=m;draw()};let name,sp={};
 if(g.dd==='main'){const c=g.cat,nm=c.fixedName||(F.nm==='__new'?String(F.cx||'').trim():F.nm);if(!nm)return fail(T('Choose the item first.','اختار البند الأول.'));
  if(F.sys){sp.system=F.sys;const o=c.sector.kind==='origin'?(HU.originOf(F.sys)||F.origin):'';if(o)sp.origin=o}else if(F.origin&&c.sector.kind==='origin')sp.origin=F.origin;
  name=nm+(sp.system?' | '+sp.system:'')}
 else{const f=(HU.cat(F.xc)||{fields:[]}).fields.find(x=>x.k===F.xf);name=f&&F.xo?HU.extraName(F.xc,F.xf,F.xo):'';if(!name)return fail(T('Choose the option first.','اختار الخانة والاختيار الأول.'))}
 const p=Number(F.price);if(!(p>0))return fail(T('Enter a price.','اكتب السعر.'));
 const unit=F.unit&&g.u.includes(F.unit)?F.unit:g.u[0],ex=PR.rows.find(r=>r.g===g.k&&r.name===name);
 if(ex){ex.price=p;ex.unit=unit}else{const r=mk(g,name,null,0);r.price=p;r.unit=unit;r.specs=sp;PR.rows.push(r)}
 F.price='';PR.err=0;PR.msg=T('Added. Tap Save to publish it.','اتضاف. دوس حفظ عشان يتنشر.');draw()}
function onDD(e,t){const d=t.dataset;
 if(d.pg!=null){PR.gi=+t.value;PR.f.nm='';PR.f.cx='';PR.f.unit='';draw();return}
 const k=d.pf;PR.f[k]=t.value;if(e.type!=='change')return;
 if(k==='origin'&&t.value&&PR.f.sys&&HU.originOf(PR.f.sys)&&HU.originOf(PR.f.sys)!==t.value)PR.f.sys='';
 if(k==='xc'){PR.f.xf='';PR.f.xo=''}if(k==='xf')PR.f.xo='';
 if(['origin','nm','xc','xf'].includes(k))draw()}

function inst(r){const p=+r.price,sp=r.specs||{},m=+sp.months;if(!p||!m)return '';
 const fin=p*(1-(+sp.down||0)/100),tot=fin*(1+(+sp.rate||0)/100*m/12)+(+sp.fee||0);
 return `القسط الشهري ≈ ${Math.round(tot/m).toLocaleString('en-US')} (إجمالي ${Math.round(tot+p-fin).toLocaleString('en-US')})`}

const VD=[[3,'ساري 3 أيام','3 days'],[7,'ساري أسبوع','1 week'],[30,'ساري شهر','1 month']];
function age(r){if(!r.id||!r.ua)return '';const d=Math.floor((Date.now()-new Date(r.ua))/864e5),ex=r.vu&&new Date(r.vu)<Date.now();
 const t=d<1?T('Updated today','محدّث النهاردة'):T('Updated '+d+'d ago','محدّث من '+d+' يوم');
 return `<span class="pr-a${ex?' ex':''}">${ex?T('Expired, update it','منتهي، حدّث السعر')+' · ':''}${t}</span>`}

function fld(f,i,r){const v=r.specs[f[0]]==null?'':r.specs[f[0]],a=`data-pi="${i}" data-sk="${f[0]}"`;
 const inp=Array.isArray(f[2])?`<select ${a}><option value=""></option>${f[2].map(o=>`<option${o===v?' selected':''}>${esc(o)}</option>`).join('')}</select>`
  :`<input ${a} ${f[2]==='n'?'type="number" inputmode="decimal"':''} value="${esc(v)}">`;
 return `<label>${f[1]}${inp}</label>`}

function card(r,i,g){return `<div class="pr-r"><div class="pr-n">${r.pre?`<b>${esc(r.name)}</b>`
 :`<input data-pi="${i}" data-k="name" value="${esc(r.name)}" placeholder="${T('Item name','اسم البند')}"><button type="button" class="pr-x" data-pr="x:${i}">×</button>`}</div>
 <div class="pr-p"><input type="number" inputmode="decimal" min="0" data-pi="${i}" data-k="price" value="${esc(r.price)}" placeholder="${T('Price (EGP)','السعر (جنيه)')}" aria-label="${T('Price in EGP','السعر بالجنيه')}"><select data-pi="${i}" data-k="unit">${g.u.map(u=>`<option value="${u}"${u===r.unit?' selected':''}>${U[u]}</option>`).join('')}</select><button type="button" class="pr-d" data-pr="t:${i}">⋯</button></div>
 <div class="pr-v"><select data-pi="${i}" data-k="vd">${VD.map(o=>`<option value="${o[0]}"${o[0]===+r.vd?' selected':''}>${T(o[2],o[1])}</option>`).join('')}</select>${age(r)}</div>
 <div class="pr-s"${r.open?'':' hidden'}>${g.f.map(f=>fld(f,i,r)).join('')}${fld(['price_max',T('Highest price (EGP, optional) if the price varies','أعلى سعر بالجنيه (اختياري لو السعر بيتغير)'),'n'],i,r)}<label style="grid-column:1/-1">${T('Note','ملاحظة')}<input data-pi="${i}" data-k="note" value="${esc(r.note)}"></label></div>
 ${g.inst?`<div class="pr-m" id="pri${i}">${inst(r)}</div>`:''}</div>`}

let PROV=null;
const bkA=()=>lang==='ar'?'›':'‹',fwA=()=>lang==='ar'?'‹':'›';
const root=h=>`<div class="pr-root">${h}</div>`;
async function getProv(){if(!user||!sb)return null;try{const r=await sb.from('hz_providers').select('*').eq('user_id',user.id).maybeSingle();return r.data||null}catch(_){return null}}

function draw(){const b=document.getElementById('hsBody');if(!b)return;
 if(!PR.sec){
  const gate=!user?T('Sign in first.','سجّل دخول الأول.'):!PROV?T('Register your provider details first (My store > Provider), then add your prices.','سجّل بياناتك كمورد الأول (متجري > مقدّم الخدمة) وبعدها ضيف أسعارك.')
   :(PROV.verified?'':T('Your prices appear in quotes after your account is verified.','أسعارك بتظهر في عروض الأسعار بعد توثيق حسابك.'));
  b.innerHTML=root(`<div class="hs-h"><button type="button" class="hs-b" data-pr="back">${bkA()}</button><h3>${T('My products & prices','منتجاتي وأسعاري')}</h3><span style="width:38px"></span></div>`+(gate?`<p class="hs-box">${gate}</p>`:'')+(user&&!PROV?`<button type="button" class="btn" data-pr="join">${T('Register as a supplier','سجّل كمورد')}</button>`:'')
   +`<div class="hs-g">`+(user&&PROV?S.map(s=>OPENS.includes(s.id)?`<button type="button" class="hs-r" data-pr="o:${s.id}"><span class="hs-i" style="--c:#0F766E">${s.ico}</span><span class="hs-t">${sl(s)}</span><i class="hs-c">${fwA()}</i></button>`:`<div class="hs-r" style="opacity:.45;filter:grayscale(1);pointer-events:none"><span class="hs-i" style="--c:#0F766E">${s.ico}</span><span class="hs-t">${sl(s)} · ${T('Coming soon','قريبًا')}</span></div>`).join(''):'')+`</div>`);return}
 const s=PR.sec,g=g$();
 b.innerHTML=root(`<div class="hs-h"><button type="button" class="hs-b" data-pr="list">${bkA()}</button><h3>${s.ico} ${sl(s)}</h3><span style="width:38px"></span></div>`
  +`<p class="hs-box" style="margin-bottom:6px">${T('Fill the price only for what you offer. Leave the rest empty.','اكتب السعر للي بتقدّمه بس، والباقي سيبه فاضي.')}${s.id==='nursing'&&PROV&&PROV.field!=='medical'?'<br><b>'+T('Medical services need a medical provider account with a license.','الخدمات الطبية محتاجة حساب مقدّم خدمة طبي بكارنيه.')+'</b>':''}</p>`
  +(s.groups[0].dd?`<div class="pr-dd"><label class="pr-df"><span>${T('Product','المنتج')}</span><span class="pr-sw"><select data-pg>${s.groups.map((x,i)=>`<option value="${i}"${i===PR.gi?' selected':''}>${esc(en()&&x.cat?x.cat.en:x.ar)}</option>`).join('')}</select></span></label></div>`:`<div class="pr-t">${s.groups.map((x,i)=>`<button type="button" class="pr-c${i===PR.gi?' on':''}" data-pr="g:${i}">${x.ar}</button>`).join('')}</div>`)
  +(PR.rows?rowsHTML(g)+`<div class="pr-f">${g.dd?'':`<button type="button" class="pr-c" data-pr="add">+ ${T('Add an item','إضافة بند')}</button>`}<button type="button" class="pr-c" data-pr="bulk">↑ ${T('Adjust all my prices %','زوّد كل أسعاري %')}</button><p class="msg${PR.err?'':' ok'}">${esc(PR.msg)}</p><button type="button" class="btn" data-pr="save"${PR.busy?' disabled':''}>${T('Save','حفظ')}</button></div>`:'<p class="hs-box">…</p>'))}

async function load(id,keep){PR.sec=S.find(x=>x.id===id);if(id==='upvc'&&window.hzSys&&!hzSys._pl){hzSys._pl=1;hzSys.load().then(()=>{if(PR.sec&&PR.sec.id==='upvc')draw()}).catch(()=>{})}PR.gi=keep?PR.gi:0;PR.rows=null;PR.del=[];if(!keep){PR.msg='';PR.err=0}draw();
 let d=[];try{const r=await sb.from('hz_price_items').select('*').eq('provider_id',user.id).eq('section',id).order('created_at');if(r.error)throw r.error;d=r.data||[]}catch(e){PR.err=1;PR.msg=e.message||String(e)}
 const rows=[];PR.sec.groups.forEach(g=>{g.pre.forEach(n=>rows.push(mk(g,n,d.find(x=>x.group_key===g.k&&x.name===n),1)));
  d.filter(x=>x.group_key===g.k&&!g.pre.includes(x.name)).forEach(x=>rows.push(mk(g,x.name,x,0)))});
 PR.rows=rows;draw()}

async function bulk(){const v=await hzAsk(T('Adjust ALL your prices (all sections) by % (e.g. 5 or -3):','زوّد (أو نزّل) كل أسعارك في كل الأقسام بنسبة % (مثال: 5 أو -3):'),'5',{type:'text'});
 if(v===null)return;const pct=parseFloat(String(v).replace(',','.'));
 if(isNaN(pct)||pct<-50||pct>100){PR.err=1;PR.msg=T('Invalid percentage','نسبة غير صحيحة');draw();return}
 if(!(await hzConfirm(T('Apply '+pct+'% to all your prices?','تطبيق '+pct+'% على كل أسعارك؟'))))return;
 PR.busy=1;PR.err=0;PR.msg='…';draw();
 try{const r=await sb.rpc('hz_bulk_adjust_prices',{p_pct:pct});if(r.error)throw r.error;
  PR.busy=0;await load(PR.sec.id,1);PR.msg='✓ '+T('Updated '+r.data+' prices','تم تحديث '+r.data+' سعر');draw()
 }catch(e){PR.busy=0;PR.err=1;PR.msg=typeof hzErr==='function'?hzErr(e):(e.message||String(e));draw()}}

async function save(){const s=PR.sec,ins=[],upd=[],del=PR.del.slice();
 if(!OPENS.includes(s.id)){PR.err=1;PR.msg=T('Coming soon','قريبًا');draw();return}
 PR.busy=1;PR.err=0;PR.msg='…';draw();
 PR.rows.forEach(r=>{const p=r.price===''?null:Number(r.price),ok=p!=null&&!isNaN(p)&&r.name.trim();
  if(!ok){if(r.id)del.push(r.id);return}
  const sp={};Object.keys(r.specs).forEach(k=>{if(r.specs[k]!=='')sp[k]=r.specs[k]});
  const o={name:r.name.trim(),unit:r.unit,price:p,specs:sp,note:r.note||null,validity_days:+r.vd||7};
  r.id?upd.push([r.id,o]):ins.push(Object.assign({provider_id:user.id,section:s.id,group_key:r.g,active:true},o))});
 try{
  if(del.length){const x=await sb.from('hz_price_items').delete().in('id',del).eq('provider_id',user.id);if(x.error)throw x.error}
  for(const [id,o] of upd){const x=await sb.from('hz_price_items').update(o).eq('id',id).eq('provider_id',user.id);if(x.error)throw x.error}
  if(ins.length){const x=await sb.from('hz_price_items').insert(ins);if(x.error)throw x.error}
  PR.busy=0;await load(s.id,1);PR.msg='✓ '+T('Saved','تم الحفظ');draw()
 }catch(e){PR.busy=0;PR.err=1;PR.msg=typeof hzErr==='function'?hzErr(e):(e.message||String(e));draw()}}

document.addEventListener('click',async e=>{const a=e.target.closest('[data-pr]'),hb=document.getElementById('hsBody');if(!a||!hb||!hb.contains(a))return;
 const [k,v]=a.dataset.pr.split(':');
 if(k==='home'){PR.sec=null;PR.rows=null;PROV=await getProv();draw()}
 else if(k==='join'){const m=document.getElementById('setModal');if(m)m.hidden=true;if(typeof showStore==='function')showStore('prov')}
  else if(k==='back'){PR.sec=null;if(typeof syncUI==='function')syncUI();else if(window.syncUI)window.syncUI()}
 else if(k==='list'){PR.sec=null;draw()}
 else if(k==='o'){load(v)}
 else if(k==='g'){PR.gi=+v;draw()}
 else if(k==='t'){const r=PR.rows[+v];r.open=!r.open;a.closest('.pr-r').querySelector('.pr-s').hidden=!r.open}
 else if(k==='x'){const r=PR.rows[+v];if(r.id)PR.del.push(r.id);PR.rows.splice(+v,1);draw()}
 else if(k==='add'){PR.rows.push(mk(g$(),'',null,0));draw()}
 else if(k==='ddadd')ddAdd()
 else if(k==='bulk')bulk()
 else if(k==='save')save()});

const on=e=>{const t=e.target;if(t&&t.dataset&&(t.dataset.pf!=null||t.dataset.pg!=null)){onDD(e,t);return}if(!t.dataset||t.dataset.pi==null||!PR.rows)return;const r=PR.rows[+t.dataset.pi];if(!r)return;
 if(t.dataset.sk)r.specs[t.dataset.sk]=t.value;else r[t.dataset.k]=t.value;
 if(g$().inst){const el=document.getElementById('pri'+t.dataset.pi);if(el)el.textContent=inst(r)}};
document.addEventListener('input',on);document.addEventListener('change',on);

/* الإعدادات جوه index.html مقفولة فمش بنعدّل فيها: بنراقب #hsBody ونضيف الصف بعد كل رسم للإعدادات */
function inject(){const b=document.getElementById('hsBody');if(!b||!user||b.querySelector('.pr-root')||b.querySelector('[data-pr="home"]'))return;
 const g=b.querySelector('.hs-g');if(!g||!g.querySelector('[data-hs="acc"]'))return;
 g.insertAdjacentHTML('beforeend',`<button type="button" class="hs-r" data-pr="home"><span class="hs-i" style="--c:#0F766E">💲</span><span class="hs-t">${T('My products & prices','منتجاتي وأسعاري')}</span><i class="hs-c">${fwA()}</i></button>`)}
function boot(){const b=document.getElementById('hsBody');if(!b){setTimeout(boot,300);return}new MutationObserver(inject).observe(b,{childList:true});inject()}
boot();
css();
})();
