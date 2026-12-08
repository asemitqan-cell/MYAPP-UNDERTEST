/* Horizon / أفق — سجل أنواع المنتجات (مصدر واحد للحقيقة).
   كل نوع (دولاب، سرير، مطبخ...) له سجل واحد هنا: الاسم، الحقول، الافتراضي، اللون، المقاسات اللي بتطلع في الواتساب،
   وحقول المصمم. index.html و sec-3d.js و sec-designer2.js بيبنوا جداولهم من هنا وقت التحميل.
   لازم يتحمّل قبل index.html (السكريبت الكبير) و sec-3d.js و sec-designer2.js.
   قواعد: مفاتيح الخصائص (w h d l len hb doors shelves drawers rod mirror kind storage seats corner shape color col exec piece qty type panel hand motor vent)
   هي العقد بين الفورم والمجسم والإعلانات المحفوظة (attrs._3p) — ممنوع تتغير. أضف بس.
   افتح ?kinds=1 علشان تشوف جدول الفحص (أحمر = ناقص). */
(function(){'use strict';
if(window.HZKIND)return;

/* ---- ألوان: مجموعات الـswatches (مشتركة بين الأنواع) ---- */
const UP=[['#F8FAFC','أبيض'],['#E8DCC0','بيج'],['#3F454B','رمادي غامق'],['#8B5A2B','شكل خشب']];
const FU=[['#8B5A2B','جوزي'],['#C9A06A','بلوط فاتح'],['#F3F4F6','أبيض'],['#475569','رمادي']];
const SF=[['#64748B','رمادي'],['#1E3A5F','كحلي'],['#C8B89A','بيج'],['#3F6B4E','أخضر زيتي']];
const KI=[['#E5E7EB','أبيض رمادي'],['#8B5A2B','جوزي'],['#1F2937','أسود'],['#B8A88A','بيج']];
const WOOD='#8B5A2B';

/* ---- منشئات الحقول ---- */
const YN=[['1','فيه'],['0','مفيش']];
const n=(k,ar,def,min,max,ar3)=>({k,ar,ar3,t:'num',def,min,max});   /* t: num | sel | col | chk */
const s=(k,ar,o)=>({k,ar,t:'sel',o});
const c=ar=>({k:'color',ar,t:'col'});                                  /* الافتراضي من color.def */
const col=(def,sw,g)=>({def,sw,g});
/* ---- حقول المصمم (نفس الشكل اللي sec-designer2 بيبنيه بـ N/S/C/K) ---- */
const dn=(k,l,min,max,def,step)=>({t:'num',k,l,min,max,def,step});
const ds=(k,l,o,def)=>({t:'sel',k,l,o,def});
const dc=(k,l,def)=>({t:'col',k,l,def});
const EXEC=[['commission','عمولة (نجارين)'],['finished','جاهزة من معرض'],['white','نجارة أبيض']];

/* ---- سطور المقاسات (بتروح للواتساب في quote() بنفس الترتيب والنص) ---- */
const SQ=' سم';
const deskSpec=(w,h)=>[{l:'العرض',k:'w',suf:SQ},{l:'الارتفاع',k:'h',suf:SQ}];

const R={
 wardrobe:{sec:'furniture',ar:'دولاب',ico:'ward',color:col(WOOD,FU,'fu'),d3:'wardrobe',dz:'wardrobe',
  fields:[n('w','العرض (سم)',180,60,400),n('h','الارتفاع (سم)',210,100,300),n('d','العمق (سم)',60,30,100),n('doors','عدد الضلف',3,1,6),n('shelves','عدد الرفوف',4,0,10),n('drawers','عدد الأدراج',2,0,5),s('rod','شماعة تعليق',YN),c('اللون')],
  post:['w','h','d','doors','shelves','drawers','rod','color'],
  spec:[{l:'المقاس',dims:['w','h','d'],suf:SQ},{l:'عدد الضلف',k:'doors',int:1},{l:'الأدراج',k:'drawers',int:1},{l:'الأرفف',k:'shelves',int:1},{l:'شماعة',flag:'rod',ne:'0',yes:'موجودة',no:'بدون'}],
  dz:{ar:'مصمم الدولاب',f:[ds('kind','نوع الفتح',[['hinged','ضلف مفصلي'],['sliding','سحاب']]),dn('w','العرض (سم)',60,600,240),dn('h','الارتفاع (سم)',150,300,240),dn('d','العمق (سم)',30,80,60),dn('doors','عدد الضلف',1,8,4,1),dc('col','اللون','oak'),ds('exec','طريقة التنفيذ',EXEC)]}},
 bed:{sec:'furniture',ar:'سرير',ico:'bed',color:col(WOOD,FU,'fu'),d3:'bed',dz:null,
  fields:[n('w','عرض السرير (سم)',160,90,220),n('l','الطول (سم)',200,160,230),n('hb','ارتفاع الظهر (سم)',110,60,160),s('storage','صندوق تخزين تحت المرتبة',YN),c('اللون')],
  post:['w','l','hb','storage','color'],
  spec:[{l:'المقاس',dims:['w','l'],suf:SQ},{l:'ارتفاع الراس',k:'hb',suf:SQ},{l:'التخزين',flag:'storage',ne:'0',yes:'بصندوق تخزين',no:'بدون'}]},
 kitchen:{sec:'furniture',ar:'مطبخ',color:col('#e5e7eb',KI,'ki'),d3:'kitchen',dz:null,
  fields:[n('len','طول المطبخ (سم)',240,120,480),c('لون الضلف')],
  post:['len','color'],
  spec:[{l:'الطول',k:'len',suf:SQ},{l:'عدد الوحدات',f:c=>Math.max(2,Math.ceil(c.cv('len')/60-1e-6))}]},
 sofa:{sec:'furniture',ar:'ركنة / كنب',color:col('#64748b',SF,'sf'),d3:'sofa',dz:null,
  fields:[n('seats','عدد المقاعد',3,2,5,'المقاعد'),s('corner','ركنة',[['0','لأ'],['1','أيوه']]),c('اللون'),n('w','',null,120,400,'العرض'),n('d','',90,60,140,'العمق'),n('h','',85,60,120,'الارتفاع')],
  post:['seats','corner','color'],
  edit:['w','d','h','seats'],
  edDef:(nv)=>{const sn=Math.round(nv('seats',3));return{w:sn*72,d:90,h:85,seats:3}},
  spec:c=>{const sn=Math.round(c.cv('seats')),w0=Math.round(c.nv('w',sn*72)),d0=Math.round(c.cv('d')),h0=Math.round(c.cv('h'));return[['المقاس',w0+' × '+d0+' × '+h0+' سم'],['عدد المقاعد',sn],['النوع',c.P.corner==='1'?'ركنة':'عادي']]}},
 table:{sec:'furniture',ar:'سفرة',color:col(WOOD,FU,'fu'),d3:'table',dz:null,
  fields:[n('seats','عدد الكراسي',6,4,10,'الكراسي'),s('shape','الشكل',[['rect','مستطيل'],['round','دايري']]),c('اللون'),n('w','',null,80,400,'العرض / القطر'),n('d','',90,50,200,'العمق'),n('h','',75,50,110,'الارتفاع')],
  post:['seats','shape','color'],
  edit:['w','d','h','seats'],
  edDef:(nv,P)=>{const k=Math.round(nv('seats',6)/2)*2,rd=P.shape==='round';return{w:rd?Math.max(80,Math.round(k*62/Math.PI)):Math.max(120,k/2*60),d:90,h:75,seats:6}},
  spec:c=>{const k=Math.round(c.cv('seats')/2)*2,rd=c.P.shape==='round',w0=Math.round(c.nv('w',rd?Math.max(80,Math.round(k*62/Math.PI)):Math.max(120,k/2*60))),d0=rd?w0:Math.round(c.cv('d')),h0=Math.round(c.cv('h'));return[['المقاس',w0+' × '+d0+' × '+h0+' سم'],['عدد الكراسي',k],['الشكل',rd?'دائرية':'مستطيلة']]}},
 window:{sec:'upvc',ar:'شباك',n3:'شباك UPVC',color:col('#f8fafc',UP,'up'),d3:'window',dz:null,
  fields:[n('w','العرض (سم)',120,50,300),n('h','الارتفاع (سم)',120,50,250),n('sashes','عدد الضلف',2,1,3),s('open','طريقة الفتح',[['swing','مفصلي'],['slide','سحاب']]),c('اللون')],
  post:['w','h','sashes','open','color'],
  spec:[{l:'المقاس',dims:['w','h'],suf:SQ},{l:'عدد الضلف',k:'sashes',int:1},{l:'الفتح',f:c=>c.P.open==='slide'&&c.int('sashes')>1?'جرّار':'مفصلي'}]},
 door:{sec:'upvc',also:['iron'],ar:'باب',ico:'door',color:col('#a16207',UP,'up'),d3:'door',dz:'door',
  fields:[n('w','العرض (سم)',90,60,140),n('h','الارتفاع (سم)',210,180,260),s('glass','فيه زجاج',[['0','لأ'],['1','أيوه']]),c('اللون')],
  post:['w','h','glass','color'],
  spec:[{l:'المقاس',dims:['w','h'],suf:SQ},{l:'الزجاج',flag:'glass',eq:'1',yes:'بزجاج',no:'بدون زجاج'}],
  dz:{ar:'مصمم الأبواب',f:[dn('w','العرض (سم)',60,320,90),dn('h','الارتفاع (سم)',180,280,210),ds('hand','اتجاه المقبض',[['R','يمين'],['L','شمال']]),dc('col','اللون'),dn('qty','العدد',1,50,1,1)]}},
 shutter:{sec:'upvc',also:['iron'],ar:'شتر',ico:'shutter',color:col('#f1f5f9',UP,'up'),d3:'shutter',dz:'shutter',
  fields:[n('w','العرض (سم)',150,60,300),n('h','الارتفاع (سم)',150,60,300),c('اللون')],
  post:['w','h','color'],
  spec:[{l:'المقاس',dims:['w','h'],suf:SQ}],
  dz:{ar:'مصمم الشتر',f:[dn('w','العرض (سم)',60,500,150),dn('h','الارتفاع (سم)',60,400,150),dc('col','لون الشرائح'),dn('qty','العدد',1,50,1,1)]}},
 profile:{sec:'upvc',ar:'قطاع UPVC',color:col('#f8fafc',UP,'up'),d3:'profile',dz:null,
  fields:[c('اللون')],post:['color'],spec:[]},
 planks:{sec:'wood',ar:'خشب',color:col('#b98a52'),d3:'planks',dz:null,
  fields:[c('لون الخشب')],post:['color'],spec:[]},
 glass:{sec:'glass',ar:'زجاج',color:col(null),d3:'glass',dz:null,
  fields:[s('type','نوع الزجاج',[['clear','شفاف / سيكوريت'],['frosted','مصنفر'],['bronze','برونز'],['laminated','لامينيت'],['mirror','مراية']])],post:['type'],spec:[]},
 car:{sec:'cars',ar:'سيارة',color:col('#b91c1c'),d3:'car',dz:null,
  fields:[c('لون السيارة')],post:['color'],spec:[]},
 house:{sec:'realestate',ar:'عقار (نموذج مبسّط)',color:col('#9a3412'),d3:'house',dz:null,
  fields:[c('لون السقف')],post:['color'],spec:[]},

 /* ---- أنواع بتظهر في معاينة 3D بس (مفيش فورم نشر ليها) ---- */
 handrail:{sec:'upvc',ar:'هاندريل',color:col('#cfd4da',UP,'up'),d3:'handrail',dz:null,
  fields:[n('len','الطول',3,.5,200),n('h','الارتفاع',100,60,150)],
  spec:[{l:'الطول',k:'len',suf:' م'},{l:'الارتفاع',k:'h',suf:SQ}]},
 curtain:{sec:'upvc',ar:'كريت وول',color:col('#6b7280',UP,'up'),d3:'curtain',dz:null,
  fields:[n('w','',600,100,5000),n('h','',600,100,5000)],
  spec:[{l:'المقاس',dims:['w','h'],suf:SQ}]},
 shower:{sec:'upvc',ar:'شاور',color:col('#c7ccd1',UP,'up'),d3:'shower',dz:null,
  fields:[n('w','',90,50,300),n('d','',90,50,300),n('h','',200,150,260)],
  spec:[{l:'المقاس',dims:['w','d','h'],suf:SQ}]},
 desk:{sec:'furniture',ar:'مكتب',color:col(WOOD,FU,'fu'),d3:'desk',dz:null,
  fields:[n('w','العرض',140,30,400),n('h','الارتفاع',75,30,260)],spec:deskSpec()},
 dresser:{sec:'furniture',ar:'تسريحة',color:col(WOOD,FU,'fu'),d3:'dresser',dz:null,
  fields:[n('w','العرض',120,30,400),n('h','الارتفاع',78,30,260)],spec:deskSpec()},
 tvunit:{sec:'furniture',ar:'وحدة تلفزيون',color:col(WOOD,FU,'fu'),d3:'tvunit',dz:null,
  fields:[n('w','العرض',200,30,400),n('h','الارتفاع',45,30,260)],spec:deskSpec()},
 bookcase:{sec:'furniture',ar:'مكتبة / نيش',color:col(WOOD,FU,'fu'),d3:'bookcase',dz:null,
  fields:[n('w','العرض',100,30,400),n('h','الارتفاع',200,30,260)],spec:deskSpec()},
 commode:{sec:'furniture',ar:'كومودينو',color:col(WOOD,FU,'fu'),d3:'commode',dz:null,
  fields:[n('w','العرض',50,30,400),n('h','الارتفاع',55,30,260)],spec:deskSpec()},
 bunk:{sec:'furniture',ar:'سرير دورين',color:col(WOOD,FU,'fu'),d3:'bunk',dz:null,
  fields:[n('w','العرض',90,70,120)],
  spec:[{l:'العرض',k:'w',suf:SQ},{l:'الطول',txt:'200 سم'}]},
 shoe:{sec:'furniture',ar:'جزامة / وحدة أحذية',color:col(WOOD,FU,'fu'),d3:'shoe',dz:null,
  fields:[n('w','العرض',80,30,400),n('h','الارتفاع',120,30,260)],spec:deskSpec()},
 console:{sec:'furniture',ar:'كونسول',color:col(WOOD,FU,'fu'),d3:'console',dz:null,
  fields:[n('w','العرض',110,30,400),n('h','الارتفاع',80,30,260)],spec:deskSpec()},

 /* ---- أنواع مركّبة: بتتصمم في المصمم وليها مجسم 3D، مش نوع منتج لوحده ---- */
 bedroom:{sec:'furniture',ar:'غرفة نوم',ico:'bed',color:col(null),d3:'bedroom',dz:'bedroom',fields:[],spec:[],
  dz:{ar:'مصمم غرفة النوم',f:[ds('bed','مقاس السرير (سم)',[[140,'140'],[160,'160'],[180,'180'],[200,'200']],160),ds('style','شكل ظهر السرير',[['classic','كلاسيك مكبّس'],['modern','مودرن']]),dn('ww','عرض الدولاب (سم)',120,500,240),dn('wh','ارتفاع الدولاب (سم)',200,300,240),dn('wdoors','ضلف الدولاب',2,8,4,1),dc('col','اللون','oak'),ds('exec','طريقة التنفيذ',EXEC)]}},
 piece:{sec:'furniture',ar:'قطعة موبيليا',ico:'sofa',color:col(null),d3:null,dz:'piece',fields:[],spec:[],
  dz:{ar:'مصمم قطعة موبيليا',f:[ds('piece','القطعة','@pieces'),dn('w','العرض (سم)',40,600,180),dn('h','الارتفاع (سم)',30,250,80),dn('d','العمق (سم)',20,300,90),dc('col','اللون','oak'),ds('exec','طريقة التنفيذ',EXEC),dn('qty','العدد',1,20,1,1)]}}
};
/* القطع اللي المصمم بيعرضها: [id, اسم قصير, اسم الأرتيكل, شكل الرسم/المجسم] */
const PIECES=[['dining','سفرة','غرفة سفرة','table'],['corner','ركنة / أنتريه','ركنة / أنتريه','sofa'],['living','غرفة معيشة','غرفة معيشة','sofa'],['table','ترابيزة','ترابيزة','table'],['desk','مكتب','مكتب','desk'],['dressing','تسريحة','تسريحة','dresser']];
const SECS=['furniture','wood','glass','upvc','cars','realestate','iron','paints'];

const KS=()=>Object.keys(R);
const fd=(r,k)=>r.fields.find(f=>f.k===k);
const nvOf=P=>(k,d)=>(P[k]!=null&&P[k]!==''&&!isNaN(+P[k]))?+P[k]:d;
function ctx(r,P){const nv=nvOf(P),cv=k=>{const f=fd(r,k);return Math.max(f.min,Math.min(f.max,nv(k,f.def)))};return{P,nv,cv,int:k=>Math.round(cv(k))}}
function row(cx,x){
 if(x.dims)return[x.l,x.dims.map(k=>cx.cv(k)).join(' × ')+x.suf];
 if(x.k){const v=x.int?cx.int(x.k):cx.cv(x.k);return[x.l,x.suf?v+x.suf:v]}
 if(x.flag)return[x.l,(x.eq!==undefined?cx.P[x.flag]===x.eq:cx.P[x.flag]!==x.ne)?x.yes:x.no];
 if(x.txt)return[x.l,x.txt];
 return[x.l,x.f(cx)]}

const $={
 PIECES,
 kinds:KS,
 /* index.html: نفس شكل PF القديم: {kind:[[key,label,'n'|'c'|'s',default|options],...]} */
 postFields(){const o={};KS().forEach(k=>{const r=R[k];if(!r.post)return;o[k]=r.post.map(key=>{const f=fd(r,key);return f.t==='num'?[key,f.ar,'n',f.def]:f.t==='col'?[key,f.ar,'c',r.color.def]:[key,f.ar,'s',f.o]})});return o},
 /* index.html: KL القديم */
 labels(){const o={};KS().forEach(k=>{if(R[k].post)o[k]=R[k].ar});return o},
 /* index.html: KINDS القديم (قسم -> أنواع) */
 sections(){const o={};SECS.forEach(s=>o[s]=[]);KS().forEach(k=>{const r=R[k];if(!r.post)return;[r.sec].concat(r.also||[]).forEach(s=>{(o[s]||(o[s]=[])).push(k)})});return o},
 /* sec-3d.js: PF القديم: {kind:[[key,label,min,max],...]} */
 editFields(){const o={};KS().forEach(k=>{const r=R[k];if(!r.edit)return;o[k]=r.edit.map(key=>{const f=fd(r,key);return[key,f.ar3,f.min,f.max]})});return o},
 /* sec-3d.js: pfDef القديم */
 edDef(kind,nv,P){const r=R[kind];return r&&r.edDef?r.edDef(nv,P||{}):null},
 /* sec-3d.js: specs() القديم (من غير سطر اللون) */
 specs(kind,P){const r=R[kind];if(!r||!r.spec)return[];const cx=ctx(r,P||{});return typeof r.spec==='function'?r.spec(cx):r.spec.map(x=>row(cx,x))},
 /* sec-3d.js: SW / SK / DEF القديمة */
 swGroups(){return{up:UP,fu:FU,sf:SF,ki:KI}},
 swKey(){const o={};KS().forEach(k=>{if(R[k].color.g)o[k]=R[k].color.g});return o},
 defColors(){const o={};KS().forEach(k=>{if(R[k].color.g)o[k]=R[k].color.def});return o},
 /* sec-designer2.js: حقول المصمم (بتتحوّل لـ N/S/C/K هناك) */
 dz(kind){return R[kind]&&R[kind].dz},
 dzFields(kind){const d=R[kind]&&R[kind].dz;return d?d.f.map(f=>f.o==='@pieces'?Object.assign({},f,{o:PIECES.map(x=>[x[0],x[1]])}):f):[]}
};
Object.defineProperty(R,'$',{value:$,enumerable:false});
window.HZKIND=R;

/* ---- فحص ?kinds=1: جدول بيبيّن النواقص (أحمر = ناقص) ---- */
function guard(){
 const OK='#15803d',BAD='#b91c1c',NA='#94a3b8';
 const cell=(v,na)=>na?`<td style="color:${NA}">—</td>`:`<td style="color:${v?OK:BAD};font-weight:700">${v?'✓':'✗'}</td>`;
 const go=()=>{
  const m3=(window.hz3d&&hz3d.kinds)||[],fk=(window.HZ3K&&HZ3K.fk)||null;
  const rows=KS().map(k=>{const r=R[k],fur=r.sec==='furniture'&&k!=='bedroom'&&k!=='piece';
   return `<tr><th style="text-align:start">${k}</th>${cell(!!r.ar)}<td>${r.ar||''}</td>${cell(!!r.d3&&m3.includes(r.d3),!r.d3&&k==='piece')}${cell(!!r.dz)}${cell(fk?fk.includes(k):false,!fur||!fk)}${cell(!!(r.color&&r.color.def),!(r.color&&r.color.g)&&!r.fields.some(f=>f.t==='col'))}${r.post?cell(true):cell(0,1)}${(Array.isArray(r.spec)?r.spec.length>0:!!r.spec)?cell(true):cell(0,1)}</tr>`}).join('');
  const d=document.createElement('div');d.id='hzKindsGuard';
  d.style.cssText='position:fixed;inset:0;z-index:2147483000;overflow:auto;background:#fff;color:#0f172a;padding:14px;font:13px/1.5 system-ui,sans-serif;direction:rtl';
  d.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:16px">فحص أنواع المنتجات (HZKIND)</b><button onclick="this.closest('#hzKindsGuard').remove()" style="padding:6px 12px">إغلاق</button></div><p style="margin:0 0 8px;color:#475569">✗ = ناقص. — = مش مطلوب للنوع ده. مجسم 3D بيتقارن مع اللي sec-3d.js بيبنيه فعلاً.</p><table border="1" cellpadding="5" style="border-collapse:collapse;text-align:center;min-width:640px"><tr style="background:#f1f5f9"><th>النوع</th><th>اسم عربي</th><th></th><th>مجسم 3D</th><th>مصمم</th><th>FKW (hz-core)</th><th>لون افتراضي</th><th>فورم النشر</th><th>مقاسات واتساب</th></tr>${rows}</table>`;
  document.body.appendChild(d)};
 const run=()=>{if(typeof hzLoad==='function'&&!window.hz3d)hzLoad('sec-3d').then(go,go);else go()};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>setTimeout(run,400));else setTimeout(run,400)}
if(/[?&]kinds=1(?:&|$)/.test(location.search))guard();
})();
