/* Horizon: بيانات خيارات الـUPVC (شباك / باب / شتر / سوكريت كباين شاور / هاندريل / كريت وول).
   بيانات بس من غير واجهة: فورم عرض السعر (quote.js) وشاشة تسعير المورد (prices.js) بيقروا منها.
   لإضافة أو تعديل خيار: غيّر القوايم هنا بس. كل خيار = [العربي, الإنجليزي]. العربي هو الأصل، والإنجليزي تقديري تراجعه.
   مقاسات الباب والشباك (min / max / def) قيم تقدر تغيّرها من هنا. */
(function(){
'use strict';
/* المنشأ (الخامة) والقطاعات التابعة له */
const ORIGINS=[
 {ar:'مصري',en:'Egyptian',sectors:[['كاترا','Katra'],['منازل','Manazel'],['كرافت لاين','Craft Line'],['فوكسي وين','Foxy Win'],['بريمير','Premier']]},
 {ar:'تركي',en:'Turkish',sectors:[['اكابن','Akaben'],['فرات بن','Firat Pen'],['وينتك','Wintech'],['كومبن','Komben']]},
 {ar:'بلجيكي',en:'Belgian',sectors:[['ديكونيك','Deceuninck']]}];

const WTYPES=[['مفصلي ٢ ضلفة','Hinged, 2 leaves'],['مفصلي ١ ضلفة','Hinged, 1 leaf'],['قلاب ١ ضلفة','Tilt only, 1 leaf'],['قلاب ٢ ضلفة','Tilt only, 2 leaves'],['مفصلي ٢ ضلفة قلاب','Tilt & turn, 2 leaves'],['مفصلي ١ ضلفة قلاب','Tilt & turn, 1 leaf'],['جرار','Sliding']];
const FIXED=[['فوق','Top'],['تحت','Bottom'],['يمين','Right'],['شمال','Left']];
const SCREEN=[['ثابت','Fixed'],['جرار','Sliding'],['بيليسيه ١ ضلفة','Pleated, 1 leaf'],['بيليسيه ٢ ضلفة','Pleated, 2 leaves'],['بلاك اوت ١ ضلفة','Blackout, 1 leaf'],['بلاك اوت ٢ ضلفة','Blackout, 2 leaves'],['بيليسيه مع بلاك اوت','Pleated with blackout'],['ضلفة على الضلفة','Leaf on leaf']];
const GLASS=[['زجاج مفرد','Single glass'],['دبل جلاس','Double glazed'],['سيكوريت','Tempered'],['عاكس','Reflective'],['ملون','Tinted']];
const COLORS=[['أبيض','White'],['أنثراسيت','Anthracite'],['بلوط ذهبي','Golden oak'],['رمادي','Grey'],['أسود','Black'],['بني','Brown']];
const WACC=[['مقبض','Handle'],['قفل','Lock']];
const INSTALL=[['تركيب','Installation'],['فك وتركيب','Remove & install'],['تركيب وتشطيب','Install & finish']];
const TORQUE=[];for(let n=10;n<=100;n+=10)TORQUE.push([n+' نيوتن',n+' N·m']);

/* شباك وباب: نفس الشجرة، بس مقاسات مختلفة (مش بنكرر البيانات) */
function openable(k,ar,en,dims){return{k:k,ar:ar,en:en,units:['m2','piece'],
 sector:{kind:'origin'},nameField:'type',
 fields:[
  {k:'type',ar:'النوع',en:'Type',opts:WTYPES,req:1},
  {k:'fixed',ar:'ثوابت',en:'Fixed panels',opts:FIXED,multi:1,priced:1,fixedDims:1},
  {k:'glass',ar:'الزجاج',en:'Glass',opts:GLASS,priced:1},
  {k:'screen',ar:'السلك',en:'Mosquito screen',opts:SCREEN,priced:1},
  {k:'color',ar:'اللون',en:'Color',opts:COLORS},
  {k:'acc',ar:'إضافات',en:'Add-ons',opts:WACC,multi:1,priced:1},
  {k:'install',ar:'التركيب',en:'Installation',opts:INSTALL,priced:1}],
 dims:dims}}

const CATS=[
 openable('win','شباك','Window',[
  {k:'w',ar:'العرض (سم)',en:'Width (cm)',min:30,max:400,def:''},
  {k:'h',ar:'الارتفاع (سم)',en:'Height (cm)',min:30,max:300,def:''}]),
 openable('door','باب','Door',[
  {k:'w',ar:'العرض (سم)',en:'Width (cm)',min:60,max:400,def:''},
  {k:'h',ar:'الارتفاع (سم)',en:'Height (cm)',min:180,max:350,def:''}]),
 {k:'shutter',ar:'شتر',en:'Shutter',units:['m2','piece'],
  sector:{kind:'list',ar:'القطاع',en:'Sector',opts:[['مدار','Madar'],['النيل','El Nil']]},
  fixedName:'شتر',
  fields:[
   {k:'motor',ar:'نوع الماتور',en:'Motor type',opts:[['سوفت','Soft'],['زانكاليوم','Zankalium']],priced:1},
   {k:'torque',ar:'النيوتن للماتور',en:'Motor torque',opts:TORQUE,priced:1},
   {k:'color',ar:'لون الشرائح',en:'Slat color',opts:COLORS}],
  dims:[{k:'w',ar:'العرض (سم)',en:'Width (cm)',min:60,max:600,def:''},{k:'h',ar:'الارتفاع (سم)',en:'Height (cm)',min:60,max:500,def:''}]},
 {k:'handrail',ar:'هاندريل',en:'Handrail',units:['m','piece'],
  sector:{kind:'none'},
  nameField:'material',
  fields:[
   {k:'material',ar:'الخامة',en:'Material',opts:[['ستانلس ستيل','Stainless steel'],['حديد مطلي','Coated iron'],['ألومنيوم','Aluminum'],['زجاج بدون عواميد','Frameless glass']],req:1},
   {k:'style',ar:'الشكل',en:'Style',opts:[['عواميد مع ماسورة أفقية','Posts with horizontal rails'],['عواميد مع سيخ رأسي','Vertical balusters'],['زجاج بعواميد','Glass with posts'],['زجاج بدون عواميد','Clamped glass'],['كابلات','Cable']],priced:1},
   {k:'place',ar:'المكان',en:'Location',opts:[['سلم','Stair'],['بلكونة','Balcony'],['رواق / ميزانين','Mezzanine'],['خارجي','Exterior']]},
   {k:'top',ar:'الإيد',en:'Handrail top',opts:[['ماسورة دائرية','Round pipe'],['مربعة','Square'],['خشب','Wood']],priced:1},
   {k:'glass',ar:'الزجاج',en:'Glass',opts:[['شفاف','Clear'],['مزرجش','Frosted']],priced:1,showIf:[['style',['زجاج بعواميد','زجاج بدون عواميد']],['material',['زجاج بدون عواميد']]]},
   {k:'gthick',ar:'سُمك الزجاج',en:'Glass thickness',opts:[['١٠ مم','10 mm'],['١٢ مم','12 mm']],priced:1,showIf:[['style',['زجاج بعواميد','زجاج بدون عواميد']],['material',['زجاج بدون عواميد']]]},
   {k:'finish',ar:'اللون',en:'Finish / color',opts:[['لامع','Glossy'],['مط','Matte'],['أسود','Black'],['ذهبي','Gold'],['جولد روز','Rose gold']]}],
  dims:[{k:'len',ar:'الطول (متر طولي)',en:'Total length (m)',min:0.5,max:200,def:''},{k:'h',ar:'الارتفاع (سم)',en:'Height (cm)',min:60,max:150,def:''},
   {k:'steps',ar:'عدد الدرجات',en:'Number of steps',min:1,max:100,def:'',showIf:[['place',['سلم']]],opt:1},
   {k:'angle',ar:'زاوية الميل (درجة)',en:'Slope angle (deg)',min:0,max:60,def:'',showIf:[['place',['سلم']]],opt:1}]},
 {k:'shower',ar:'شاور',en:'Shower cabin',units:['piece','m2'],
  sector:{kind:'none'},
  nameField:'layout',
  fields:[
   {k:'layout',ar:'التصميم',en:'Layout',opts:[['مستقيم','Straight'],['ركن ٩٠ درجة','Corner 90°'],['ربع دائرة','Quadrant'],['على شكل حرف U / ٣ جوانب','U-shape / 3 sides'],['بانيو شاشة','Bath screen']],req:1},
   {k:'door',ar:'نوع الباب',en:'Door type',opts:[['مفصلي','Hinged'],['جرار','Sliding'],['قلاب / فولدينج','Folding'],['ثابت فقط','Fixed panel only']],priced:1},
   {k:'glass',ar:'الزجاج',en:'Glass',opts:[['شفاف','Clear'],['مزرجش / مصنفر','Frosted'],['برونز','Bronze'],['رمادي','Grey'],['مطبوع','Patterned']],priced:1},
   {k:'gthick',ar:'سُمك الزجاج',en:'Glass thickness',opts:[['٨ مم','8 mm'],['١٠ مم','10 mm']],priced:1},
   {k:'frame',ar:'الإطار',en:'Frame',opts:[['بدون إطار','Frameless'],['بإطار ألومنيوم','Aluminum frame']],priced:1},
   {k:'hw',ar:'لون الاكسسوار',en:'Hardware color',opts:[['كروم','Chrome'],['ستانلس','Stainless'],['أسود مط','Matte black'],['ذهبي','Gold']]},
   {k:'extras',ar:'اضافات',en:'Extras',opts:[['حامل مناشف','Towel holder'],['حاجز مياه سفلي','Bottom seal'],['طبقة حماية ضد الترسبات','Easy-clean coating']],multi:1,priced:1}],
  dims:[{k:'w',ar:'العرض (سم)',en:'Width (cm)',min:50,max:300,def:''},
   {k:'d',ar:'العمق (سم)',en:'Depth (cm)',min:50,max:300,def:'',showIf:[['layout',['ركن ٩٠ درجة','ربع دائرة','على شكل حرف U / ٣ جوانب']]]},
   {k:'h',ar:'الارتفاع (سم)',en:'Height (cm)',min:150,max:260,def:''}]},
 {k:'curtain',ar:'كريت وول',en:'Curtain wall',units:['m2'],
  sector:{kind:'none'},
  nameField:'system',
  fields:[
   {k:'system',ar:'النظام',en:'System',opts:[['عواميد وعوارض (Stick)','Stick'],['وحدات جاهزة (Unitized)','Unitized'],['Semi-unitized','Semi-unitized'],['زجاج مثبت بالسيليكون (Structural glazing)','Structural glazing'],['سبايدر (Spider / Point-fixed)','Spider / Point-fixed']],req:1},
   {k:'cover',ar:'شكل الواجهة',en:'Appearance',opts:[['كاب ظاهر','Capped'],['سيليكون من الخارج','Flush / structural']],priced:1},
   {k:'finish',ar:'لون الألومنيوم',en:'Aluminum finish',opts:[['أسود','Black'],['رمادي','Grey'],['فضي','Silver'],['أبيض','White']]},
   {k:'gtype',ar:'الزجاج',en:'Glass',opts:[['سنجل','Single'],['دبل (IGU)','Double glazed (IGU)']],priced:1},
   {k:'tint',ar:'نوع الزجاج',en:'Glass tint',opts:[['شفاف','Clear'],['رفلكتيف','Reflective'],['لو-اي (Low-E)','Low-E']],priced:1},
   {k:'lam',ar:'لامينيتد',en:'Laminated',opts:[['نعم','Yes'],['لا','No']],priced:1},
   {k:'vents',ar:'فتحات تهوية',en:'Openable vents',opts:[['مفصلي','Hinged'],['قلاب','Tilt'],['بروجكت','Project']],multi:1,priced:1},
   {k:'panels',ar:'إضافات',en:'Panels',opts:[['ألواح ألومنيوم مصمتة','Solid aluminum panels'],['ثوابت','Fixed panels']],multi:1,priced:1}],
  dims:[{k:'w',ar:'العرض الكلي (سم)',en:'Total width (cm)',min:100,max:5000,def:''},{k:'h',ar:'الارتفاع الكلي (سم)',en:'Total height (cm)',min:100,max:5000,def:''},
   {k:'mw',ar:'عرض الموديول (سم)',en:'Module width (cm)',min:30,max:400,def:'',opt:1},{k:'mh',ar:'ارتفاع الموديول (سم)',en:'Module height (cm)',min:30,max:600,def:'',opt:1}]}
];

const byK={};CATS.forEach(c=>byK[c.k]=c);

/* هل الخانة تظهر؟ showIf = مجموعة شروط [مفتاح، قيم] بيكفي واحد منها */
function shown(x,vals){if(!x.showIf)return true;return x.showIf.some(c=>{const v=vals[c[0]];return Array.isArray(v)?v.some(a=>c[1].includes(a)):c[1].includes(v)})}

/* اسم بند الإضافات اللي المورد بيسعّره: «شباك · السلك: ثابت» */
function extraName(cat,field,opt){const c=byK[cat],f=c&&c.fields.find(x=>x.k===field);return c&&f?c.ar+' · '+f.ar+': '+opt:''}
function extraList(){const out=[];CATS.forEach(c=>c.fields.forEach(f=>{if(f.priced)f.opts.forEach(o=>{if(o[0]==='لا')return;out.push({cat:c.k,field:f.k,fieldAr:f.ar,opt:o[0],optEn:o[1],name:extraName(c.k,f.k,o[0])})})}));return out}

window.HZ_UPVC={origins:ORIGINS,cats:CATS,cat:k=>byK[k],shown:shown,extraName:extraName,extraList:extraList,
 originOf:s=>{const o=ORIGINS.find(x=>x.sectors.some(y=>y[0]===s));return o?o.ar:''}};
})();
