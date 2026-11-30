/* Horizon: تحسينات المساعد الذكي + عمولة كل مورد.
   1) شكل "بفكّر": دايرة نقط بتلمّع + نص بيتبدّل (hzThinking) بدل النقط التلاتة القديمة.
   2) أسئلة الطلبات (في طلبات؟ جالي طلب؟ طلباتي؟): المساعد بيقرا الطلبات الحقيقية من قاعدة البيانات بحساب اللي سأل
      (الصلاحيات من Supabase نفسها: العميل يشوف طلباته، المورد يشوف المطابق لأقسامه، المالك يشوف الكل)، من غير ما يروح للـAI.
      أي سؤال تاني بيكمّل للـAI زي الأول. (hzAskLocal بيتندّه من askAI في index.html)
   3) للمالك بس: صف «عمولة الموردين» في الإعدادات لتحديد نسبة كل مورد (الفاضي = النسبة العامة). */
(function(){'use strict';
if(window.__hzAssist)return;window.__hzAssist=1;
const T=(en,ar)=>typeof L==='function'?L(en,ar):ar;
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SB=()=>{try{return typeof sb!=='undefined'?sb:null}catch(_){return null}};
const ME=()=>{try{return typeof user!=='undefined'?user:null}catch(_){return null}};
const isOwner=()=>{try{const u=ME();return !!(u&&OWNER_EMAILS.includes(String(u.email||'').toLowerCase()))}catch(_){return false}};

/* ================= 1) شكل التحميل "بفكّر" ================= */
function css(){if(document.getElementById('hzAsCss'))return;const s=document.createElement('style');s.id='hzAsCss';s.textContent=`
.hzth{display:flex;align-items:center;gap:10px;min-height:30px;color:var(--mut,#8b8b8b);font-size:14px;border-inline-start:2px solid rgba(127,127,127,.45);padding-inline-start:10px}
.hzth svg{width:26px;height:26px;flex:none;color:var(--ink,#222);animation:hzSpin 10s linear infinite}
.hzth svg circle{fill:currentColor;transform-box:fill-box;transform-origin:center;animation:hzTw 1.3s ease-in-out infinite}
.hzth .tx{display:inline-grid}.hzth .tx span{grid-area:1/1;opacity:0;animation:hzPh 7.8s ease-in-out infinite backwards}
.hzth .tx span:nth-child(2){animation-delay:2.6s}.hzth .tx span:nth-child(3){animation-delay:5.2s}
@keyframes hzTw{0%,100%{opacity:.18;transform:scale(.45)}50%{opacity:1;transform:scale(1.75)}}
@keyframes hzSpin{to{transform:rotate(360deg)}}
@keyframes hzPh{0%{opacity:0}5%{opacity:1}28%{opacity:1}33%{opacity:0}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.hzth svg,.hzth svg circle{animation:none}.hzth .tx span:first-child{opacity:1;animation:none}}
#hzCmP{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}
#hzCmP .bx{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:var(--card,#fff);color:var(--ink,#111);border-radius:22px 22px 0 0;padding:16px 14px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box}
#hzCmP h4{margin:0 0 4px;font-size:17px}#hzCmP p{margin:0 0 10px;font-size:12.5px;line-height:1.7;opacity:.8}
#hzCmP .cr{display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line,#eee)}
#hzCmP .cn{flex:1;min-width:0}#hzCmP .cn b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#hzCmP .cn small{display:block;font-size:11.5px;opacity:.7;margin-top:2px}
#hzCmP input{width:70px;box-sizing:border-box;border:1px solid var(--line,#ccc);border-radius:10px;padding:8px;font:inherit;text-align:center;background:var(--bg,#fff);color:inherit}
#hzCmP .pc{font-weight:800;opacity:.7}
#hzCmP .sv{border:0;border-radius:10px;padding:9px 12px;font:inherit;font-size:12.5px;font-weight:800;background:#0F766E;color:#fff;cursor:pointer}
#hzCmP .sv[disabled]{opacity:.5}
#hzCmP .em{min-height:16px;font-size:12.5px;color:#B42318;margin:6px 0 0}
#hzCmP .cl{width:100%;margin-top:12px;border:0;border-radius:14px;padding:12px;font:inherit;font-weight:800;background:#0F766E;color:#fff;cursor:pointer}`;document.head.appendChild(s)}
function dots(){let h='';const n=28,R=11.6,c=13,g=2.39996;
 for(let i=0;i<n;i++){const r=R*Math.sqrt((i+.5)/n),a=i*g;
  h+='<circle cx="'+(c+r*Math.cos(a)).toFixed(2)+'" cy="'+(c+r*Math.sin(a)).toFixed(2)+'" r="'+(.55+(i%4)*.28).toFixed(2)+'" style="animation-duration:'+(1.1+(i%5)*.17).toFixed(2)+'s;animation-delay:'+(-((i*.41)%1.6)).toFixed(2)+'s"/>'}
 return h}
window.hzThinking=function(){css();
 return '<div class="hzth" role="status" aria-live="polite"><svg viewBox="0 0 26 26" aria-hidden="true">'+dots()+'</svg><span class="tx"><span>'+E(T('Thinking','بفكّر…'))+'</span><span>'+E(T('Checking the sections','بدوّر في الأقسام…'))+'</span><span>'+E(T('Preparing the answer','بجهّز الإجابة…'))+'</span></span></div>'};
css();

/* ================= 2) أسئلة الطلبات ================= */
const AR='\\u0621-\\u064A\\u066E-\\u06D3';
const NOUN=[
 new RegExp('(?:^|[^'+AR+'])(?:[وبفلك]?ال)?طلب(?:ات|ي|اتي|ى|اتى|ين)?(?![' +AR+'])'),
 /عروض\s+(?:سعر|الاسعار|الأسعار|اسعار|أسعار|جالي|وصلت|الموردين)|عروضي/,
 /\b(?:requests?|orders?|quotes?|inquir(?:y|ies))\b/i
];
const ASK=/(في|فيه|كام|عندي|عندى|جالي|جاني|جالى|وصل|وصلني|وصلنى|وريني|اعرض|اشوف|شوف|حالة|حاله|مفيش|فيش|فين|لسه|لسة|اخر|آخر|جديد|جداد|هل|ايه|إيه|\bany\b|how many|show|\bmy\b|status|latest|new|pending|did|have|is there|are there|check|\bor\b)/i;
const MAKE=/(عاي[زس]|عاو[زس]|محتاج|اعمل|ابعت|اطلب|i want|i need|make|create|place|send)\s.{0,24}(طلب|عرض سعر|quote|order)/i;
const VIEW=/(اشوف|شوف|وريني|اعرض|كام|فين|حالة|حاله|جالي|جاني|وصل|status|show|check|how many)/i;
const NEWONLY=/(جديد|جداد|لسه|لسة|\bnew\b|pending)/i;
function wants(q){q=String(q||'');
 if(!NOUN.some(r=>r.test(q)))return false;
 if(!ASK.test(q))return false;
 if(MAKE.test(q)&&!VIEW.test(q))return false;
 return true}
const ST={new:['جديد','New'],accepted:['اتقبل عرض','Accepted'],closed:['اتنفّذ','Done'],cancelled:['ملغي','Cancelled']};
const stL=s=>{const x=ST[s];return x?T(x[1],x[0]):(s||'')};
const secL=id=>{try{const c=CATALOG.find(x=>x&&x.id===id);if(c)return T(c.en||id,c.ar||c.en||id)}catch(_){}return id||''};
const agoS=d=>{try{return typeof ago==='function'?ago(d):''}catch(_){return ''}};
function cnt(rows){const o={new:0,accepted:0,closed:0,cancelled:0};rows.forEach(r=>{if(o[r.status]!=null)o[r.status]++});return o}
function sum(rows){const c=cnt(rows);return T('new '+c.new+', accepted '+c.accepted+', done '+c.closed+', cancelled '+c.cancelled,'جديد '+c.new+'، اتقبل عرض '+c.accepted+'، اتنفّذ '+c.closed+'، ملغي '+c.cancelled)}
async function fetchReqs(){const s=SB();
 const r=await s.from('hz_quote_requests').select('id,req_no,user_id,section,city,status,created_at').order('created_at',{ascending:false}).limit(150);
 if(r.error)throw r.error;return r.data||[]}
async function offerCounts(ids){const out={};if(!ids.length)return out;
 try{const r=await SB().from('hzq_offers').select('request_id,status').in('request_id',ids.slice(0,40));
  (r.data||[]).forEach(o=>{if(o.status==='sent')out[o.request_id]=(out[o.request_id]||0)+1})}catch(_){}
 return out}

async function askLocal(q,w){
 if(!wants(q))return null;
 const u=ME(),s=SB();
 if(!u||!s){const t=T('Sign in first and I will show you the requests.','سجّل دخول الأول وأنا أعرض لك الطلبات.');w.textContent=t;return t}
 let rows;try{rows=await fetchReqs()}catch(_){return null}
 const owner=isOwner(),only=NEWONLY.test(q);
 const mine=rows.filter(r=>r.user_id===u.id),others=rows.filter(r=>r.user_id!==u.id);
 /* اللي هنعرضه (أقصى 5 من كل مجموعة) + عدد العروض على كل واحد */
 const pick=a=>(only?a.filter(r=>r.status==='new'):a).slice(0,5);
 const groups=[];
 if(owner){groups.push({k:'all',rows:rows,head:'📋 '+T('Platform requests','طلبات المنصة')+' ('+rows.length+'): '+sum(rows)+'.',list:pick(rows.filter(r=>r.status==='new').length||only?rows.filter(r=>r.status==='new'):rows),title:rows.some(r=>r.status==='new')?T('Latest new requests:','آخر الطلبات الجديدة:'):T('Latest requests:','آخر الطلبات:')})}
 else{
  if(others.length)groups.push({k:'in',rows:others,head:'📥 '+T('Requests matching your sections','طلبات مطابقة لأقسامك')+' ('+others.length+'): '+sum(others)+'.',list:pick(others),title:T('Latest:','آخرها:')});
  if(mine.length)groups.push({k:'mine',rows:mine,head:'🧾 '+T('Your requests','طلباتك')+' ('+mine.length+'): '+sum(mine)+'.',list:pick(mine),title:T('Latest:','آخرها:')})}
 const ids=[];groups.forEach(g=>g.list.forEach(r=>ids.push(r.id)));
 const oc=await offerCounts(ids);
 const lines=[];
 groups.forEach(g=>{lines.push(g.head);
  if(g.list.length){lines.push(g.title);g.list.forEach(r=>{const n=oc[r.id]||0,a=agoS(r.created_at);
   lines.push('• #'+r.req_no+' · '+secL(r.section)+(r.city?' · '+r.city:'')+' · '+stL(r.status)+(a?' · '+a:'')+(n?' · '+n+' '+T('offers','عروض'):''))});
   const more=(only?g.rows.filter(r=>r.status==='new'):g.rows).length-g.list.length;if(more>0)lines.push('… +'+more)}
  else if(only)lines.push(T('No new requests right now.','مفيش طلبات جديدة دلوقتي.'));
  lines.push('')});
 if(!groups.length){
  lines.push(owner?T('No requests on the platform yet.','لسه مفيش طلبات على المنصة.')
   :T('No requests yet on your account. You can send a quote request from UPVC or Furniture. If you are a supplier: make sure your account is verified and you have active price items, then requests for your sections will show up here.','لسه مفيش طلبات على حسابك. تقدر تبعت طلب عرض سعر من قسم UPVC أو الموبيليا. ولو إنت مورد: اتأكد إن حسابك متوثّق وإن عندك بنود أسعار مفعّلة، وساعتها طلبات أقسامك هتظهر هنا.'))}
 while(lines.length&&lines[lines.length-1]==='')lines.pop();
 const txt=lines.join('\n');
 w.innerHTML=lines.map(E).join('<br>');
 const fn=owner?window.hzOwner:window.hzOrders;
 if(groups.length&&typeof fn==='function'){const b=document.createElement('button');b.className='btn';b.style.marginTop='8px';b.textContent=T('Open requests','افتح الطلبات');
  b.onclick=()=>{fn();try{document.getElementById('chat').classList.add('min')}catch(_){}};w.append(document.createElement('br'),b)}
 try{document.getElementById('cB').scrollTop=1e9}catch(_){}
 return txt}
window.hzAskLocal=askLocal;

/* ================= 3) عمولة كل مورد (للمالك) ================= */
function pClose(){const d=document.getElementById('hzCmP');if(d)d.remove()}
async function commPanel(){
 if(!isOwner()){try{if(typeof toast==='function')toast(T('Owner only.','للمالك بس.'))}catch(_){}return}
 css();pClose();const d=document.createElement('div');d.id='hzCmP';
 d.innerHTML='<div class="bx"><h4>💼 '+E(T('Supplier commission','عمولة الموردين'))+'</h4><p>'+E(T('Loading…','بحمّل…'))+'</p></div>';
 document.body.appendChild(d);
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('#hzCmX'))pClose()});
 const s=SB();let res;
 try{res=await s.rpc('hzq_provider_commissions');if(res.error)throw res.error}
 catch(err){d.querySelector('.bx').innerHTML='<h4>💼 '+E(T('Supplier commission','عمولة الموردين'))+'</h4><p style="color:#B42318">'+E(T('Could not load: ','مقدرتش أحمّل: ')+((err&&err.message)||''))+'</p><button type="button" class="cl" id="hzCmX">'+E(T('Close','تم'))+'</button>';return}
 const data=res.data||{},def=Number(data.default_rate)||0,list=data.providers||[];
 const pct=v=>String(Math.round(v*1000)/10);
 d.querySelector('.bx').innerHTML='<h4>💼 '+E(T('Supplier commission','عمولة الموردين'))+'</h4>'
  +'<p>'+E(T('Set a percentage per supplier. Leave it empty to use the general rate (','حدّد نسبة لكل مورد. سيب الخانة فاضية علشان تتطبق النسبة العامة (')+pct(def)+'%'+T(').',').')+' '+T('The rate is recorded on each new deal when the customer accepts the offer. Old deals do not change.','النسبة بتتسجّل على كل صفقة جديدة وقت ما العميل يقبل العرض. الصفقات القديمة ما بتتغيّرش.'))+'</p>'
  +'<div id="hzCmRows">'+(list.length?list.map(p=>'<div class="cr" data-id="'+E(p.user_id)+'"><div class="cn"><b>'+E(p.name)+'</b><small>'+E(p.rate==null?T('General rate','النسبة العامة')+' '+pct(def)+'%':T('Custom rate','نسبة خاصة')+' '+pct(Number(p.rate))+'%')+'</small></div><input type="number" inputmode="decimal" min="0" max="50" step="0.1" placeholder="'+pct(def)+'" value="'+(p.rate==null?'':pct(Number(p.rate)))+'"><span class="pc">%</span><button type="button" class="sv">'+E(T('Save','حفظ'))+'</button></div>').join(''):'<p style="text-align:center;margin:18px 0">'+E(T('No verified suppliers yet.','مفيش موردين متحقق منهم لسه.'))+'</p>')+'</div>'
  +'<div class="em" id="hzCmE"></div><button type="button" class="cl" id="hzCmX">'+E(T('Done','تم'))+'</button>';
 d.addEventListener('click',async e=>{const b=e.target.closest('.sv');if(!b)return;
  const row=b.closest('.cr'),inp=row.querySelector('input'),em=d.querySelector('#hzCmE'),raw=String(inp.value).trim().replace(',','.');
  let rate=null;
  if(raw!==''){const n=parseFloat(raw);if(!isFinite(n)||n<0||n>50){em.textContent=T('Enter a number between 0 and 50.','اكتب رقم بين 0 و 50.');return}rate=Math.round(n*10)/1000}
  em.textContent='';b.disabled=true;
  try{const r=await s.rpc('hzq_set_commission',{p_user:row.dataset.id,p_rate:rate});if(r.error)throw r.error;
   row.querySelector('small').textContent=(rate==null?T('General rate','النسبة العامة')+' '+pct(def)+'%':T('Custom rate','نسبة خاصة')+' '+pct(rate)+'%')+' ✓'}
  catch(err){em.textContent=T('Could not save: ','مقدرتش أحفظ: ')+((err&&err.message)||'')}
  b.disabled=false})}
window.hzCommOpen=commPanel;
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#hzCmRow')){e.preventDefault();commPanel()}},true);
function addRow(){if(document.getElementById('hzCmRow')||!isOwner())return;
 const after=document.getElementById('hzVisRow')||document.getElementById('hzEd');if(!after)return;
 const b=document.createElement('button');b.type='button';b.className='hs-r';b.id='hzCmRow';
 b.innerHTML='<span class="hs-i" style="--c:#0F766E">💼</span><span class="hs-t">'+E(T('Supplier commission','عمولة الموردين'))+'</span>';
 after.insertAdjacentElement('afterend',b)}
let pend=0;new MutationObserver(()=>{if(!pend){pend=1;requestAnimationFrame(()=>{pend=0;try{addRow()}catch(_){}})}}).observe(document.body,{childList:true,subtree:true});
})();
