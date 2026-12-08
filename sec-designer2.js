/* أفق: مصممين إضافيين بالرسم (أبواب، شتر، دولاب، غرفة نوم، قطعة موبيليا)
   مستقل عن sec-designer.js (مصمم الشبابيك). بيدّي بنود جاهزة لعرض السعر.
   الاستخدام: hzDesign2.open('door'|'shutter'|'wardrobe'|'bedroom'|'piece'[, {onDone}]) */
(function(){'use strict';
if(window.hzDesign2)return;
const $q=s=>document.querySelector(s);
const T=(en,ar)=>typeof L==='function'?L(en,ar):ar;
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COL={white:['أبيض','#F4F6F8'],anth:['أنثراسيت','#3C4249'],brown:['بني','#7B4B26'],oak:['سنديان','#B98B55'],black:['أسود','#1D2125'],beige:['بيج','#D9C9A3']};
const COLO=Object.keys(COL).map(k=>[k,COL[k][0]]);
const EXEC=[['commission','عمولة (نجارين)'],['finished','جاهزة من معرض'],['white','نجارة أبيض']];
const fit=(W,H,mw,mh)=>{const s=Math.min(mw/W,mh/H);return{w:W*s,h:H*s,s}};
const DEFS='<defs><linearGradient id="dg2g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DCEEF7"/><stop offset="1" stop-color="#9CC7DB"/></linearGradient><linearGradient id="dg2m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4FAFD"/><stop offset=".5" stop-color="#C8DDE8"/><stop offset="1" stop-color="#EAF3F8"/></linearGradient></defs>';
const SVG=(b,w,h)=>`<svg viewBox="0 0 ${w||320} ${h||330}" role="img" aria-label="preview">${DEFS}${b}</svg>`;
const dim=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="12" fill="#64748B" font-family="inherit">${t}</text>`;
const st='#0F172A';
const lc=c=>COL[c]?COL[c][1]:'#F4F6F8';
const dk=c=>c==='white'||c==='beige'||c==='oak'?'#94A3B8':'#0F172A';

/* ---------- رسم الأبواب ---------- */
function leaf(x,y,w,h,panel,c,hand){const lw=Math.max(5,w*.1),col=lc(c);let o=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${col}" stroke="${dk(c)}" stroke-width="1.5"/>`;
 const ix=x+lw,iy=y+lw,iw=w-2*lw,ih=h-2*lw;
 if(panel==='glass')o+=`<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="url(#dg2g)" stroke="${dk(c)}"/><path d="M${ix+iw*.2} ${iy+ih*.9}L${ix+iw*.6} ${iy+ih*.1}" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>`;
 else if(panel==='half'){const gh=ih*.58;o+=`<rect x="${ix}" y="${iy}" width="${iw}" height="${gh}" fill="url(#dg2g)" stroke="${dk(c)}"/><rect x="${ix}" y="${iy+gh+lw*.6}" width="${iw}" height="${ih-gh-lw*.6}" fill="${col}" stroke="${dk(c)}"/>`}
 else{const gh=(ih-lw*.8)/2;o+=`<rect x="${ix}" y="${iy}" width="${iw}" height="${gh}" fill="${col}" stroke="${dk(c)}" stroke-opacity=".6"/><rect x="${ix}" y="${iy+gh+lw*.8}" width="${iw}" height="${gh}" fill="${col}" stroke="${dk(c)}" stroke-opacity=".6"/>`}
 const hx=hand==='L'?x+lw*.35:x+w-lw*.35-5;o+=`<rect x="${hx}" y="${y+h*.5}" width="5" height="${Math.min(46,h*.16)}" rx="2.5" fill="#64748B"/>`;return o}
function drawDoor(p){const m=fit(p.w,p.h,230,285),x=(320-m.w)/2,y=18,fr=Math.max(6,m.w*.05),c=p.col;
 let o=`<rect x="${x}" y="${y}" width="${m.w}" height="${m.h}" fill="${lc(c)}" stroke="${dk(c)}" stroke-width="2"/>`;
 const ix=x+fr,iy=y+fr,iw=m.w-2*fr,ih=m.h-2*fr;
 if(p.type==='single')o+=leaf(ix,iy,iw,ih,p.panel,c,p.hand);
 else if(p.type==='double'){const w2=iw/2;o+=leaf(ix,iy,w2-1,ih,p.panel,c,'R')+leaf(ix+w2+1,iy,w2-1,ih,p.panel,c,'L')}
 else if(p.type==='sliding'){const w2=iw*.55;o+=leaf(ix,iy,w2,ih,p.panel,c,'R')+leaf(ix+iw-w2,iy,w2,ih,p.panel,c,'L')+`<path d="M${x+m.w/2-18} ${y+m.h+10}h36m-6 -5l6 5-6 5m-24 -10l-6 5 6 5" stroke="#64748B" fill="none" stroke-width="1.5"/>`}
 else{const fw=iw*.33;o+=leaf(ix,iy,iw-fw-1,ih,p.panel,c,p.hand)+`<rect x="${ix+iw-fw}" y="${iy}" width="${fw}" height="${ih}" fill="url(#dg2g)" stroke="${dk(c)}"/>`}
 o+=dim(160,y+m.h+(p.type==='sliding'?34:24),p.w+' سم')+`<text x="${x+m.w+14}" y="${y+m.h/2}" font-size="12" fill="#64748B" text-anchor="middle" transform="rotate(90 ${x+m.w+14} ${y+m.h/2})">${p.h} سم</text>`;
 return SVG(o)}

/* ---------- رسم الشتر ---------- */
function drawShutter(p){const m=fit(p.w,p.h,240,280),x=(320-m.w)/2,y=18,c=p.col,col=lc(c),boxH=Math.max(26,m.h*.13),rail=8;
 let o=`<rect x="${x-rail}" y="${y}" width="${rail}" height="${m.h}" fill="#CBD5E1"/><rect x="${x+m.w}" y="${y}" width="${rail}" height="${m.h}" fill="#CBD5E1"/>`;
 const sh=m.h-boxH,n=Math.max(8,Math.round(sh/7));
 for(let i=0;i<n;i++){const yy=y+boxH+i*sh/n;o+=`<rect x="${x}" y="${yy}" width="${m.w}" height="${sh/n+.6}" fill="${col}" stroke="${dk(c)}" stroke-opacity=".55" stroke-width=".8"/>`;if(p.vent&&i%3===1){for(let j=1;j<8;j++)o+=`<rect x="${x+j*m.w/8-4}" y="${yy+sh/n*.35}" width="8" height="${sh/n*.3}" rx="1" fill="#0F172A" fill-opacity=".35"/>`}}
 o+=`<rect x="${x-rail}" y="${y}" width="${m.w+2*rail}" height="${boxH}" rx="8" fill="${col}" stroke="${dk(c)}" stroke-width="1.5"/><rect x="${x}" y="${y+m.h-6}" width="${m.w}" height="6" fill="#475569"/>`;
 if(p.motor)o+=`<circle cx="${x+m.w-14}" cy="${y+boxH/2}" r="8" fill="#0F766E"/><text x="${x+m.w-14}" y="${y+boxH/2+4}" font-size="10" fill="#fff" text-anchor="middle" font-weight="700">M</text>`;
 o+=dim(160,y+m.h+24,p.w+' سم')+`<text x="${x+m.w+rail+14}" y="${y+m.h/2}" font-size="12" fill="#64748B" text-anchor="middle" transform="rotate(90 ${x+m.w+rail+14} ${y+m.h/2})">${p.h} سم</text>`;
 return SVG(o)}

/* ---------- رسم الدولاب ---------- */
function wardrobeShapes(x,y,W,H,s,p,ox){const c=p.col,col=lc(c),n=p.doors,w=W*s,h=H*s,pl=Math.max(6,h*.04),dh=p.drawers?Math.min(h*.14,(h-pl)*.16):0;
 let o=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" stroke="${dk(c)}" stroke-width="1.6"/>`;
 const bh=h-pl-dh*p.drawers,dw=w/n;
 for(let i=0;i<n;i++){const xx=x+i*dw,mir=p.mirror&&i===n-1;
  o+=`<rect x="${xx+1}" y="${y+1}" width="${dw-2}" height="${bh-2}" fill="${mir?'url(#dg2m)':col}" stroke="${dk(c)}" stroke-opacity=".7"/>`;
  if(p.kind==='sliding'){if(i%2)o+=`<rect x="${xx+1}" y="${y+1}" width="${dw-2}" height="${bh-2}" fill="#000" fill-opacity=".05"/>`;o+=`<rect x="${xx+dw/2-2}" y="${y+bh*.4}" width="4" height="${bh*.2}" rx="2" fill="#64748B"/>`}
  else{const left=i%2===0;o+=`<rect x="${left?xx+dw-9:xx+5}" y="${y+bh*.45}" width="4" height="${Math.min(46,bh*.12)}" rx="2" fill="#64748B"/>`}}
 for(let d=0;d<p.drawers;d++){const yy=y+bh+d*dh;o+=`<rect x="${x+1}" y="${yy}" width="${w-2}" height="${dh-1}" fill="${col}" stroke="${dk(c)}" stroke-opacity=".7"/><rect x="${x+w/2-14}" y="${yy+dh/2-2}" width="28" height="4" rx="2" fill="#64748B"/>`}
 o+=`<rect x="${x+4}" y="${y+h-pl}" width="${w-8}" height="${pl}" fill="#0F172A" fill-opacity=".55"/>`;return o}
function wardrobeInside(x,y,w,h,p){const c=p.col,col=lc(c),str=dk(c),pl=Math.max(7,h*.035),ix=x+pl,iy=y+pl,iw=w-2*pl,ih=h-2*pl;
 let o=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" stroke="${str}" stroke-width="1.8"/><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="#FFFFFF" fill-opacity=".72" stroke="${str}" stroke-opacity=".45"/>`;
 const nd=Math.max(0,Math.min(6,+p.drawers||0)),dh=nd?Math.min(ih*.15,ih*.62/nd):0;
 for(let d=0;d<nd;d++){const yy=iy+ih-(d+1)*dh;
  o+=`<rect x="${ix+1}" y="${yy}" width="${iw-2}" height="${Math.max(4,dh-1)}" fill="${col}" stroke="${str}" stroke-opacity=".85"/><rect x="${ix+iw/2-13}" y="${yy+dh/2-2}" width="26" height="4" rx="2" fill="#64748B"/>`}
 const rodY=iy+Math.max(11,ih*.075);
 if(p.rod){o+=`<path d="M${ix+5} ${rodY} H${ix+iw-5}" stroke="#64748B" stroke-width="2.6" stroke-linecap="round"/>`;
  for(let k=1;k<=3;k++){const hx=ix+iw*k/4;o+=`<path d="M${hx-6} ${rodY+2} L${hx} ${rodY+13} L${hx+6} ${rodY+2}" fill="none" stroke="#94A3B8" stroke-width="1.6"/>`}}
 const ns=Math.max(0,Math.min(6,+p.shelves||0)),zTop=p.rod?rodY+16:iy+6,zBot=iy+ih-nd*dh;
 for(let i=1;i<=ns;i++){const yy=zTop+(zBot-zTop)*i/(ns+1);
  o+=`<rect x="${ix+2}" y="${yy}" width="${iw-4}" height="4.5" fill="${col}" stroke="${str}" stroke-opacity=".9"/>`}
 return o}
function drawWardrobe(p){const m=fit(p.w,p.h,285,260),x=(320-m.w)/2,y=14;let o=(VIEW==='in')?wardrobeInside(x,y,m.w,m.h,p):wardrobeShapes(x,y,p.w,p.h,m.s,p);
 o+=dim(160,y+m.h+22,p.w+' سم')+`<text x="${x+m.w+14}" y="${y+m.h/2}" font-size="12" fill="#64748B" text-anchor="middle" transform="rotate(90 ${x+m.w+14} ${y+m.h/2})">${p.h} سم</text>`+dim(160,y+m.h+40,'العمق '+p.d+' سم');return SVG(o)}

/* ---------- رسم غرفة النوم ---------- */
function drawBedroom(p){const parts=[];const GAP=12;
 const nw=Math.max(0,Math.min(3,+p.nw||0)),nd=Math.max(0,Math.min(2,+p.nd||0)),nn=Math.max(0,Math.min(4,p.nights==null?2:+p.nights));const items=[];for(let q=0;q<nw;q++)items.push({t:'w',w:p.ww,h:p.wh});for(let q=0;q<Math.ceil(nn/2);q++)items.push({t:'n',w:42,h:52});items.push({t:'b',w:p.bed+12,h:p.hb});for(let q=0;q<Math.floor(nn/2);q++)items.push({t:'n',w:42,h:52});for(let q=0;q<nd;q++)items.push({t:'d',w:100,h:150});
 const tot=items.reduce((n,i)=>n+i.w,0)+GAP*(items.length-1),mh=Math.max(...items.map(i=>i.h)),s=Math.min(300/tot,235/mh);
 const VH=Math.round(mh*s)+64;let x=(320-tot*s)/2,base=VH-44,o='',col=lc(p.col),c=p.col;
 items.forEach(i=>{const w=i.w*s,h=i.h*s,y=base-h;
  if(i.t==='w'){o+=wardrobeShapes(x,y,i.w,i.h,s,{col:p.col,doors:p.wdoors,kind:'hinged',drawers:0,mirror:false})}
  else if(i.t==='n'){o+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${col}" stroke="${dk(c)}" stroke-width="1.5"/><rect x="${x+3}" y="${y+h*.1}" width="${w-6}" height="${h*.34}" fill="${col}" stroke="${dk(c)}" stroke-opacity=".7"/><rect x="${x+w/2-6}" y="${y+h*.25}" width="12" height="3" rx="1.5" fill="#64748B"/><rect x="${x+3}" y="${y+h*.5}" width="${w-6}" height="${h*.34}" fill="${col}" stroke="${dk(c)}" stroke-opacity=".7"/><rect x="${x+w/2-6}" y="${y+h*.65}" width="12" height="3" rx="1.5" fill="#64748B"/>`}
  else if(i.t==='b'){const hbH=i.h*s,baseH=40*s,mw=w;
   o+=`<rect x="${x}" y="${y}" width="${mw}" height="${hbH}" rx="${p.style==='classic'?hbH*.12:3}" fill="${col}" stroke="${dk(c)}" stroke-width="1.5"/>`;
   if(p.style==='classic'){for(let k=1;k<4;k++)o+=`<rect x="${x+k*mw/4-10}" y="${y+hbH*.15}" width="20" height="${hbH*.5}" rx="6" fill="${col}" stroke="${dk(c)}" stroke-opacity=".6"/>`}
   else o+=`<rect x="${x+mw*.06}" y="${y+hbH*.12}" width="${mw*.88}" height="${hbH*.42}" fill="#000" fill-opacity=".07" stroke="${dk(c)}" stroke-opacity=".4"/>`;
   o+=`<rect x="${x+mw*.04}" y="${base-baseH-22*s}" width="${mw*.92}" height="${22*s+3}" rx="${6*s}" fill="#F8FAFC" stroke="#94A3B8"/><rect x="${x+mw*.04}" y="${base-baseH+1}" width="${mw*.92}" height="${baseH-1}" fill="${col}" stroke="${dk(c)}" stroke-width="1.2"/>`}
  else{o+=`<rect x="${x}" y="${y+h*.5}" width="${w}" height="${h*.5}" fill="${col}" stroke="${dk(c)}" stroke-width="1.5"/><rect x="${x+w*.08}" y="${y}" width="${w*.84}" height="${h*.44}" rx="4" fill="url(#dg2m)" stroke="${dk(c)}"/><rect x="${x+w/2-8}" y="${y+h*.72}" width="16" height="3" rx="1.5" fill="#64748B"/>`}
  x+=w+GAP*s});
 o+=`<rect x="10" y="${base}" width="300" height="2" fill="#CBD5E1"/>`+dim(160,base+22,'سرير '+p.bed+' سم');return SVG(o,320,VH)}

/* ---------- قطعة موبيليا ---------- */
const PIECES=[['dining','سفرة','غرفة سفرة','table'],['corner','ركنة / أنتريه','ركنة / أنتريه','sofa'],['living','غرفة معيشة','غرفة معيشة','sofa'],['table','ترابيزة','ترابيزة','table'],['desk','مكتب','مكتب','desk'],['dressing','تسريحة','تسريحة','dresser']];
function drawPiece(p){const sh=(PIECES.find(x=>x[0]===p.piece)||PIECES[0])[3],m=fit(p.w,p.h,270,170),x=(320-m.w)/2,y=40,c=p.col,col=lc(c),str=dk(c);let o='';
 if(sh==='table'){o+=`<rect x="${x}" y="${y}" width="${m.w}" height="${m.h*.1}" rx="3" fill="${col}" stroke="${str}" stroke-width="1.5"/>`;[x+m.w*.06,x+m.w*.94-8].forEach(lx=>o+=`<rect x="${lx}" y="${y+m.h*.1}" width="8" height="${m.h*.9}" fill="${col}" stroke="${str}"/>`);const nsf=Math.max(0,Math.min(3,+p.shelves||0));for(let i=1;i<=nsf;i++){const sy=y+m.h*.1+(m.h*.9)*i/(nsf+1);o+=`<rect x="${x+m.w*.06}" y="${sy}" width="${m.w*.88}" height="5" fill="${col}" stroke="${str}"/>`}}
 else if(sh==='sofa'){o+=`<rect x="${x+m.w*.08}" y="${y}" width="${m.w*.84}" height="${m.h*.5}" rx="10" fill="${col}" stroke="${str}" stroke-width="1.5"/><rect x="${x}" y="${y+m.h*.3}" width="${m.w*.12}" height="${m.h*.55}" rx="8" fill="${col}" stroke="${str}"/><rect x="${x+m.w*.88}" y="${y+m.h*.3}" width="${m.w*.12}" height="${m.h*.55}" rx="8" fill="${col}" stroke="${str}"/><rect x="${x+m.w*.1}" y="${y+m.h*.42}" width="${m.w*.8}" height="${m.h*.38}" rx="8" fill="${col}" stroke="${str}"/>`;for(let i=1;i<3;i++)o+=`<path d="M${x+m.w*.1+i*m.w*.8/3} ${y+m.h*.45}V${y+m.h*.78}" stroke="${str}" stroke-opacity=".5"/>`}
 else if(sh==='desk'){o+=`<rect x="${x}" y="${y}" width="${m.w}" height="${m.h*.1}" rx="3" fill="${col}" stroke="${str}" stroke-width="1.5"/><rect x="${x+m.w*.66}" y="${y+m.h*.1}" width="${m.w*.3}" height="${m.h*.9}" fill="${col}" stroke="${str}"/>`;const nd=Math.max(0,Math.min(4,+p.drawers||0)),dstep=nd?Math.min(m.h*.28,(m.h*.8-4)/nd):0;for(let i=0;i<nd;i++)o+=`<rect x="${x+m.w*.69}" y="${y+m.h*.14+i*dstep}" width="${m.w*.24}" height="${Math.max(4,Math.min(m.h*.24,dstep-4))}" fill="${col}" stroke="${str}" stroke-opacity=".7"/>`;o+=`<rect x="${x+m.w*.06}" y="${y+m.h*.1}" width="8" height="${m.h*.9}" fill="${col}" stroke="${str}"/>`}
 else{o+=`<rect x="${x}" y="${y}" width="${m.w}" height="${m.h*.7}" rx="3" fill="${col}" stroke="${str}" stroke-width="1.5"/><rect x="${x+m.w*.3}" y="${y-m.h*.45}" width="${m.w*.4}" height="${m.h*.42}" rx="6" fill="url(#dg2m)" stroke="${str}"/>`;const nd2=Math.max(0,Math.min(4,+p.drawers||0)),rstep=nd2?Math.min(m.h*.21,(m.h*.66)/nd2):0;for(let i=0;i<nd2;i++)o+=`<rect x="${x+m.w*.05}" y="${y+m.h*.06+i*rstep}" width="${m.w*.9}" height="${Math.max(4,Math.min(m.h*.18,rstep-3))}" fill="${col}" stroke="${str}" stroke-opacity=".7"/>`;[x+4,x+m.w-12].forEach(lx=>o+=`<rect x="${lx}" y="${y+m.h*.7}" width="8" height="${m.h*.3}" fill="${col}" stroke="${str}"/>`)}
 o+=dim(160,y+m.h+26,'العرض '+p.w+' سم · العمق '+p.d+' سم · الارتفاع '+p.h+' سم');return SVG(o,320,260)}

/* ---------- تعريف المصممين ---------- */
const N=(k,l,min,max,def,step)=>({k,l,t:'num',min,max,def,step:step||5}),S=(k,l,o,def)=>({k,l,t:'sel',o,def:def!==undefined?def:o[0][0]}),C=(k,l,def)=>({k,l,t:'col',def:def||'white'}),K=(k,l,def)=>({k,l,t:'chk',def:!!def});
const PAN=[['glass','زجاج كامل'],['half','نص زجاج'],['solid','بانيل صلب']];
const FNAME={white:'أبيض',anth:'رمادي',brown:'ونجي',oak:'بلوط',black:'أسود',beige:'بيج'},FC_OK=['أبيض','رمادي','ونجي','بلوط'];
function cnm(col){const d=typeof K0!=='undefined'&&KINDS[K0];return d&&d.sec==='furniture'?(FNAME[col]||col):(COL[col]?COL[col][0]:col)}
function furLine(g,name,qty,d,fs,fr,col,rest){
 const cn=FNAME[col]||'',fc=FC_OK.includes(cn)?cn:'';
 const dm=[d.w&&('عرض '+d.w),d.d&&('عمق '+d.d),d.h&&('ارتفاع '+d.h)].filter(Boolean).join(' × ');
 const nt=(rest||[]).concat(fc?[]:(cn?['اللون: '+cn]:[])).filter(Boolean).join(' · ');
 const note=[dm?dm+' سم':'',fc?'اللون: '+fc:'',fs!=null?'أرفف: '+fs:'',fr!=null?'أدراج: '+fr:'',nt].filter(Boolean).join(' · ');
 const o={g:g,name:name,qty:qty,note:note,nt:nt};
 if(d.w)o.fw=d.w;if(d.d)o.fd=d.d;if(d.h)o.fh=d.h;if(fs!=null)o.fs=fs;if(fr!=null)o.fr=fr;if(fc)o.fc=fc;
 return o}
const KINDS={
 door:{sec:'upvc',ico:'door',ar:'مصمم الأبواب',draw:drawDoor,f:[N('w','العرض (سم)',60,320,90),N('h','الارتفاع (سم)',180,280,210),S('hand','اتجاه المقبض',[['R','يمين'],['L','شمال']]),C('col','اللون'),N('qty','العدد',1,50,1,1)],
  lines:p=>{const nm=p.type==='balcony'||p.type==='sliding'?'باب بلكونة':'باب مفصلي',a=+(p.w*p.h/10000*p.qty).toFixed(2),tn={single:'ضلفة واحدة',double:'ضلفتين',sliding:'سحاب',balcony:'بلكونة + فيكس'}[p.type],pn=PAN.find(x=>x[0]===p.panel)[1];
   return [{g:'sector',name:nm,area:a,qty:p.qty,note:`باب ${tn} ${p.w}×${p.h} سم · ${pn} · ${COL[p.col][0]} · العدد ${p.qty}`}]}},
 shutter:{sec:'upvc',ico:'shutter',ar:'مصمم الشتر',draw:drawShutter,f:[N('w','العرض (سم)',60,500,150),N('h','الارتفاع (سم)',60,400,150),C('col','لون الشرائح'),N('qty','العدد',1,50,1,1)],
  lines:p=>[{g:'sector',name:'شتر UPVC',area:+(p.w*p.h/10000*p.qty).toFixed(2),qty:p.qty,note:`شتر ${p.w}×${p.h} سم · ${COL[p.col][0]}${p.motor?' · بموتور':' · يدوي'}${p.vent?' · بتهوية':''} · العدد ${p.qty}`}]},
 wardrobe:{sec:'furniture',ico:'ward',ar:'مصمم الدولاب',draw:drawWardrobe,f:[S('kind','نوع الفتح',[['hinged','ضلف مفصلي'],['sliding','سحاب']]),N('w','العرض (سم)',60,600,240),N('h','الارتفاع (سم)',150,300,240),N('d','العمق (سم)',30,80,60),N('doors','عدد الضلف',1,8,4,1),C('col','اللون','oak'),S('exec','طريقة التنفيذ',EXEC)],
  lines:p=>[furLine(p.exec,'دولاب',1,{w:p.w,d:p.d,h:p.h},+p.shelves||0,+p.drawers||0,p.col,[`${p.doors} ضلف ${p.kind==='sliding'?'سحاب':'مفصلي'}`,p.rod?'قضيب علاقة':'',p.mirror?'مراية':'']),]},
 bedroom:{sec:'furniture',ico:'bed',ar:'مصمم غرفة النوم',draw:drawBedroom,f:[S('bed','مقاس السرير (سم)',[[140,'140'],[160,'160'],[180,'180'],[200,'200']],160),S('style','شكل ظهر السرير',[['classic','كلاسيك مكبّس'],['modern','مودرن']]),N('ww','عرض الدولاب (سم)',120,500,240),N('wh','ارتفاع الدولاب (سم)',200,300,240),N('wdoors','ضلف الدولاب',2,8,4,1),C('col','اللون','oak'),S('exec','طريقة التنفيذ',EXEC)],
  lines:p=>{const nw=+p.nw||0,nd=+p.nd||0,nn=+p.nights||0;
   const desc=`غرفة نوم: سرير ${p.bed} سم (${p.style==='classic'?'كلاسيك':'مودرن'})${nn?' + '+(nn>1?nn+' ':'')+'كومودينو':''}${nw?' + '+(nw>1?nw+' ':'')+'دولاب '+p.ww+'×'+p.wh+' ('+p.wdoors+' ضلف)':''}${nd?' + '+(nd>1?nd+' ':'')+'تسريحة':''}`;
   return [furLine(p.exec,'غرفة نوم',1,nw?{w:p.ww,d:60,h:p.wh}:{},null,null,p.col,[desc+(nw?' (المقاس ده للدولاب)':'')])]},
  pre:p=>{p.hb=p.style==='classic'?125:110}},
 piece:{sec:'furniture',ico:'sofa',ar:'مصمم قطعة موبيليا',draw:drawPiece,f:[S('piece','القطعة',PIECES.map(x=>[x[0],x[1]])),N('w','العرض (سم)',40,600,180),N('h','الارتفاع (سم)',30,250,80),N('d','العمق (سم)',20,300,90),C('col','اللون','oak'),S('exec','طريقة التنفيذ',EXEC),N('qty','العدد',1,20,1,1)],
  lines:p=>{const it=PIECES.find(x=>x[0]===p.piece),dr=(p.piece==='desk'||p.piece==='dressing'),sh=(p.piece==='table'||p.piece==='dining');
   return [furLine(p.exec,it[2],p.qty,{w:p.w,d:p.d,h:p.h},sh?(+p.shelves||0):null,dr?(+p.drawers||0):null,p.col,[it[1],'العدد '+p.qty])]}}
};
const ICO={door:'<rect x="6" y="3" width="12" height="18" rx="1.5"/><circle cx="15" cy="12" r=".9"/>',shutter:'<rect x="4" y="3" width="16" height="4" rx="1"/><path d="M5 9h14M5 12h14M5 15h14M5 18h14"/>',ward:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M12 3v18M9.5 11v2M14.5 11v2"/>',bed:'<path d="M3 19V6M3 14h18v5M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',sofa:'<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 13a2 2 0 0 1 4 0v1h10v-1a2 2 0 0 1 4 0v5H3z"/>'};
const icon=k=>`<svg class="hzi" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]||''}</svg>`;

/* ---------- واجهة التصميم v2: رف قطع على الجنب + سحب وإفلات ---------- */
const css=document.createElement('style');css.textContent=`
#dg2Modal{position:fixed;inset:0;z-index:75;background:var(--bg);overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
#dg2Modal[hidden]{display:none}
.dg2-top{position:sticky;top:0;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:var(--bg);border-bottom:1px solid var(--line)}
.dg2-top .tt{display:flex;align-items:center;gap:9px;min-width:0}
.dg2-top .tt .hzi{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.dg2-top .tt b{display:block;font-size:16px;line-height:1.2}
.dg2-top small{display:block;font-weight:500;font-size:11.5px;color:var(--mut);margin-top:2px}
.dg2-x{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:8px 13px;font:inherit;font-weight:800;font-size:13px;cursor:pointer;flex:none}
#dg2Body{padding:10px 12px 0;display:grid;gap:10px}
.dg2-stage{display:flex;gap:8px;align-items:flex-start;direction:rtl}
.dg2-canvas{position:relative;flex:1;min-width:0;background:linear-gradient(180deg,color-mix(in srgb,var(--p) 6%,var(--card)),var(--card));border:1px solid var(--line);border-radius:18px;padding:6px;min-height:300px;display:grid;place-items:center;transition:border-color .15s,box-shadow .15s}
.dg2-canvas.hit{border-color:var(--p);box-shadow:0 0 0 3px color-mix(in srgb,var(--p) 22%,transparent)}
.dg2-canvas svg{display:block;width:100%;max-height:320px}
.dg2-rail{flex:0 0 108px;display:flex;flex-direction:column;gap:12px;max-height:420px;overflow-y:auto;padding:10px;touch-action:pan-y}
.dg2-rh{font-size:10.5px;font-weight:800;color:var(--mut);text-align:center;padding:2px 0 1px}
.dg2-part{position:relative;display:grid;justify-items:center;gap:1px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:14px;padding:8px 3px 7px;font:inherit;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;transition:border-color .15s,background .15s,transform .1s}
.dg2-part:active{transform:scale(.96)}
.dg2-part i{font-style:normal;font-size:17px;line-height:1.05}
.dg2-part span{font-size:11px;font-weight:800;text-align:center;line-height:1.15}
.dg2-part.on{border-color:var(--p);background:color-mix(in srgb,var(--p) 12%,var(--card))}
.dg2-part b{position:absolute;top:-6px;inset-inline-start:-6px;min-width:19px;height:19px;border-radius:10px;background:var(--p);color:#fff;font-size:11px;display:grid;place-items:center;padding:0 4px;box-shadow:0 2px 6px rgba(0,0,0,.2)}
.dg2-part b[hidden]{display:none}
.dg2-st{display:flex;align-items:center;justify-content:center;gap:2px;margin-top:5px}.dg2-st em{font-style:normal;min-width:18px;text-align:center;font-weight:800;font-size:13px}
.dg2-pm{width:27px;height:27px;border-radius:50%;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:20px;font-weight:800;line-height:1;display:grid;place-items:center;padding:0;cursor:pointer;touch-action:manipulation}.dg2-pm:active{background:var(--p);color:#fff;border-color:var(--p)}.dg2-pm:disabled{opacity:.35}
.dg2-pm[hidden]{display:none}
.dg2-bar{display:flex;gap:8px}
.dg2-seg{display:flex;gap:6px;flex:1}
.dg2-seg button{flex:1;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:9px 4px;font:inherit;font-weight:800;font-size:13px;cursor:pointer}
.dg2-seg button:not(.on){background:var(--card);color:var(--ink);-webkit-tap-highlight-color:transparent}
.dg2-seg button.on{background:var(--p);border-color:var(--p);color:#fff}
.dg2-set{border:1px solid var(--line);background:var(--card);border-radius:14px;padding:0 12px}
.dg2-set>summary{list-style:none;padding:12px 2px;font-weight:800;font-size:13.5px;cursor:pointer;display:flex;justify-content:space-between;align-items:center}
.dg2-set>summary::-webkit-details-marker{display:none}
.dg2-set>summary::after{content:'▾';color:var(--mut)}
.dg2-set[open]>summary::after{content:'▴'}
.dg2-f{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 0 12px}
.dg2-f label{display:grid;gap:4px;font-size:12.5px;color:var(--mut)}
.dg2-f label.w{grid-column:1/-1}
.dg2-f input[type=number],.dg2-f select{width:100%;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:9px 10px;font:inherit;font-size:14.5px}
.dg2-f .k{display:flex;align-items:center;gap:8px;color:var(--ink);font-size:14px;padding:8px 2px}
.dg2-sw{display:flex;gap:8px;flex-wrap:wrap}.dg2-sw button{width:34px;height:34px;border-radius:50%;border:2px solid var(--line);cursor:pointer;padding:0}
.dg2-sw button.on{border-color:var(--p);box-shadow:0 0 0 2px color-mix(in srgb,var(--p) 25%,transparent)}
.dg2-sm{margin:0;padding:11px 12px;border-radius:14px;background:color-mix(in srgb,var(--p) 8%,var(--card));font-size:13px;line-height:1.7}
.dg2-a{display:flex;gap:8px;position:sticky;bottom:0;z-index:3;margin:0 -12px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--bg);border-top:1px solid var(--line)}.dg2-a .btn{flex:1;width:100%}
.dg2-ghost{position:fixed;z-index:99999;left:0;top:0;pointer-events:none;display:flex;align-items:center;gap:6px;background:var(--p);color:#fff;border-radius:999px;padding:9px 15px;font:inherit;font-weight:800;font-size:13px;box-shadow:0 12px 26px -8px rgba(0,0,0,.5);transform:translate(-50%,-50%)}
.dg2-ghost i{font-style:normal;font-size:15px}
.dg2-toast{position:absolute;top:8px;left:50%;transform:translateX(-50%);background:var(--p);color:#fff;border-radius:999px;padding:5px 13px;font-size:12px;font-weight:800;opacity:0;transition:opacity .18s;pointer-events:none;z-index:2;white-space:nowrap}
.dg2-toast.on{opacity:1}
@media(min-width:560px){.dg2-rail{flex-basis:124px}}
`;document.head.appendChild(css);

let K0=null,P=null,OPT={},VW='2d',VIEW='out',DRG=null;

const DEFX={door:{type:'single',panel:'glass'},shutter:{motor:false,vent:false},
 wardrobe:{shelves:0,drawers:0,rod:true,mirror:false},
 bedroom:{nw:1,nd:1,nights:2},
 piece:{drawers:3,shelves:0}};

/* القطع اللي بتتسحب: get = رقم على الشيب، on = علامة الاختيار، apply/remove */
const PARTS={
 door:()=>[
  {id:'t-single',l:'ضلفة واحدة',i:'▯',on:p=>p.type==='single',apply:p=>{p.type='single'}},
  {id:'t-double',l:'ضلفتين',i:'▯▯',on:p=>p.type==='double',apply:p=>{p.type='double'}},
  {id:'t-sliding',l:'سحاب',i:'↔',on:p=>p.type==='sliding',apply:p=>{p.type='sliding'}},
  {id:'t-balcony',l:'بلكونة',i:'▤│',on:p=>p.type==='balcony',apply:p=>{p.type='balcony'}},
  {id:'p-glass',l:'زجاج كامل',i:'◫',on:p=>p.panel==='glass',apply:p=>{p.panel='glass'}},
  {id:'p-half',l:'نص زجاج',i:'◨',on:p=>p.panel==='half',apply:p=>{p.panel='half'}},
  {id:'p-solid',l:'بانيل صلب',i:'▩',on:p=>p.panel==='solid',apply:p=>{p.panel='solid'}}],
 shutter:()=>[
  {id:'motor',l:'موتور',i:'⚡',get:p=>p.motor?1:0,apply:p=>{p.motor=true},remove:p=>{p.motor=false}},
  {id:'vent',l:'تهوية',i:'≋',get:p=>p.vent?1:0,apply:p=>{p.vent=true},remove:p=>{p.vent=false}}],
 wardrobe:()=>[
  {id:'shelf',l:'رف',i:'▤',inside:1,get:p=>+p.shelves||0,apply:p=>{p.shelves=Math.min(6,(+p.shelves||0)+1)},remove:p=>{p.shelves=Math.max(0,(+p.shelves||0)-1)}},
  {id:'drawer',l:'درج',i:'▭',inside:1,get:p=>+p.drawers||0,apply:p=>{p.drawers=Math.min(6,(+p.drawers||0)+1)},remove:p=>{p.drawers=Math.max(0,(+p.drawers||0)-1)}},
  {id:'rod',l:'قضيب',i:'⌐',inside:1,get:p=>p.rod?1:0,apply:p=>{p.rod=true},remove:p=>{p.rod=false}},
  {id:'door',l:'ضلفة',i:'▯',get:p=>+p.doors||0,apply:p=>{p.doors=Math.min(8,(+p.doors||2)+1)},remove:p=>{p.doors=Math.max(1,(+p.doors||2)-1)}},
  {id:'mirror',l:'مراية',i:'◧',get:p=>p.mirror?1:0,apply:p=>{p.mirror=true},remove:p=>{p.mirror=false}}],
 bedroom:()=>[
  {id:'wardrobe',l:'دولاب',i:'▯▯',get:p=>+p.nw||0,apply:p=>{p.nw=Math.min(3,(+p.nw||0)+1)},remove:p=>{p.nw=Math.max(0,(+p.nw||0)-1)}},
  {id:'dresser',l:'تسريحة',i:'◫',get:p=>+p.nd||0,apply:p=>{p.nd=Math.min(2,(+p.nd||0)+1)},remove:p=>{p.nd=Math.max(0,(+p.nd||0)-1)}},
  {id:'night',l:'كومودينو',i:'▭',get:p=>+p.nights||0,apply:p=>{p.nights=Math.min(4,(+p.nights||0)+1)},remove:p=>{p.nights=Math.max(0,(+p.nights||0)-1)}},
  {id:'bed',l:'سرير',i:'▬',get:p=>+p.bed||160,apply:p=>{const a=[140,160,180,200],n=a.indexOf(+p.bed);p.bed=a[(n+1)%a.length]}}],
 piece:()=>{const pc=P&&P.piece,a=[];
  if(pc==='desk'||pc==='dressing')a.push({id:'drawer',l:'درج',i:'▭',get:p=>+p.drawers||0,apply:p=>{p.drawers=Math.min(4,(+p.drawers||0)+1)},remove:p=>{p.drawers=Math.max(0,(+p.drawers||0)-1)}});
  if(pc==='table'||pc==='dining')a.push({id:'shelf',l:'رف',i:'▤',get:p=>+p.shelves||0,apply:p=>{p.shelves=Math.min(3,(+p.shelves||0)+1)},remove:p=>{p.shelves=Math.max(0,(+p.shelves||0)-1)}});
  return a}};

function parts(){const f=PARTS[K0];return f?f():[]}
function partById(id){const a=parts().filter(x=>x.id===id);return a[0]}
function def(k){const o={};KINDS[k].f.forEach(f=>{o[f.k]=f.def});const x=DEFX[k]||{};Object.keys(x).forEach(n=>{if(o[n]===undefined)o[n]=x[n]});return o}
function norm(){const d=KINDS[K0];if(!d)return;d.f.forEach(f=>{if(f.t==='num'){let n=+P[f.k];if(!isFinite(n))n=f.def;P[f.k]=Math.min(f.max,Math.max(f.min,Math.round(n)))}});if(d.pre)d.pre(P)}

function p3d(){const c=lc(P.col),n=(v,a,b,df)=>Math.max(a,Math.min(b,Math.round(+v)||df));
 if(K0==='door')return ['ddoor',{w:P.w,h:P.h,type:P.type,panel:P.panel,hand:P.hand,color:c}];
 if(K0==='shutter')return ['shutter',{w:P.w,h:P.h,color:c,motor:P.motor?'1':'0',vent:P.vent?'1':'0'}];
 if(K0==='wardrobe')return ['wardrobe',{w:P.w,h:P.h,d:P.d,doors:P.doors,drawers:P.drawers,shelves:P.shelves,kind:P.kind,mirror:P.mirror?'1':'0',color:c}];
 if(K0==='bedroom')return ['bedroom',{bed:P.bed,style:P.style,wardrobe:(+P.nw||0)>0,ww:P.ww,wh:P.wh,wdoors:P.wdoors,dresser:(+P.nd||0)>0,color:c}];
 if(K0==='piece'){const w=+P.w||180;
  if(P.piece==='dining')return ['table',{seats:n(Math.round(w/35/2)*2,4,10,6),shape:'rect',color:c}];
  if(P.piece==='table')return ['table',{seats:4,shape:'rect',color:c}];
  if(P.piece==='corner')return ['sofa',{seats:n(w/72,2,5,3),corner:'1',color:c}];
  if(P.piece==='living')return ['sofa',{seats:n(w/72,2,5,3),corner:'0',color:c}];
  if(P.piece==='desk')return ['desk',{w:+P.w||180,d:+P.d||90,h:+P.h||80,color:c}];
  if(P.piece==='dressing')return ['dresser',{w:+P.w||180,d:+P.d||45,h:+P.h||80,color:c}]}
 return [null,{}]}
function load3d(){return (typeof hzLoad==='function'?hzLoad('sec-3d'):Promise.resolve()).then(()=>window.hz3d)}
function mount3d(){const pv=$q('#dg2Pv');if(!pv)return;const a=p3d();
 if(!a[0]){if(window.hz3d&&hz3d.unmount)hz3d.unmount();pv.innerHTML='<p style="padding:34px 14px;text-align:center;color:var(--mut);line-height:1.8">'+T('3D preview is not available for this piece yet. Use 2D.','المعاينة 3D مش متاحة للقطعة دي لسه (المكتب والتسريحة). استخدم 2D.')+'</p>';return}
 load3d().then(h=>{if(h&&h.mount&&VW==='3d'&&$q('#dg2Pv')===pv)h.mount(pv,a[0],a[1])}).catch(()=>{pv.innerHTML='<p style="padding:34px;text-align:center">'+T('3D preview not loaded.','المعاينة 3D لسه ما اتحمّلتش.')+'</p>'})}

function ctl(f){const v=P[f.k];
 if(f.t==='num')return `<label><span>${f.l}</span><input type="number" inputmode="numeric" data-dg2f="${f.k}" min="${f.min}" max="${f.max}" step="${f.step}" value="${v}"></label>`;
 if(f.t==='sel')return `<label><span>${f.l}</span><select data-dg2f="${f.k}">${f.o.map(o=>`<option value="${o[0]}"${String(o[0])===String(v)?' selected':''}>${E(o[1])}</option>`).join('')}</select></label>`;
 if(f.t==='col')return `<label class="w"><span>${f.l} · ${cnm(v)}</span><div class="dg2-sw">${COLO.map(c=>`<button type="button" data-dg2c="${f.k}:${c[0]}" class="${v===c[0]?'on':''}" aria-pressed="${v===c[0]}" style="background:${COL[c[0]][1]}" aria-label="${cnm(c[0])}" title="${cnm(c[0])}"></button>`).join('')}</div></label>`;
 return `<label class="k"><input type="checkbox" data-dg2f="${f.k}"${v?' checked':''}> ${f.l}</label>`}

function rail(){const ps=parts();
 return '<div class="dg2-rh">القطع</div>'+(ps.length?ps.map(p=>{
  const v=p.get?+p.get(P)||0:0,on=p.on?!!p.on(P):v>0;
  return `<div class="dg2-part${on?' on':''}" data-dg2p="${p.id}" role="button" aria-label="${E(p.l)}"><i>${p.i||'▫'}</i><span>${E(p.l)}</span>${p.remove?`<div class="dg2-st"><button type="button" class="dg2-pm" data-dg2m="${p.id}" aria-label="شيل"${v>0?'':' disabled'}>−</button><em>${v}</em><button type="button" class="dg2-pm" data-dg2a="${p.id}" aria-label="زوّد">+</button></div>`:`<b${v>0?'':' hidden'}>${v}</b>`}</div>`}).join(''):'<div class="dg2-rh">مفيش قطع للتصميم ده</div>')}

function ensure(){if($q('#dg2Modal'))return;document.body.insertAdjacentHTML('beforeend','<div id="dg2Modal" hidden><div class="dg2-top"><div class="tt"><span id="dg2Ico"></span><div><b id="dg2Tt"></b><small>اسحب القطعة من اليمين وارميها على التصميم</small></div></div><button type="button" class="dg2-x" data-dg2x="close">✕ إغلاق</button></div><div id="dg2Body"></div></div>')}

function render(){const d=KINDS[K0];if(!d)return;ensure();
 $q('#dg2Ico').innerHTML=icon(d.ico);$q('#dg2Tt').textContent=d.ar;
 const inside=(K0==='wardrobe');
 $q('#dg2Body').innerHTML=`<div class="dg2-stage"><div class="dg2-rail" id="dg2Rail">${rail()}</div><div class="dg2-canvas" id="dg2Cv"><div id="dg2Pv"></div><div class="dg2-toast" id="dg2Toast"></div></div></div>
 <div class="dg2-bar"><div class="dg2-seg"><button type="button" data-dg2v="2d" class="${VW==='2d'?'on':''}">2D</button><button type="button" data-dg2v="3d" class="${VW==='3d'?'on':''}">3D</button></div>${inside?`<div class="dg2-seg"><button type="button" data-dg2view="out" class="${VIEW==='out'?'on':''}" aria-pressed="${VIEW==='out'}">من برّه</button><button type="button" data-dg2view="in" class="${VIEW==='in'?'on':''}" aria-pressed="${VIEW==='in'}">من جوّه</button></div>`:''}</div>
 <details class="dg2-set" open><summary>المقاسات والإعدادات</summary><div class="dg2-f">${d.f.map(ctl).join('')}</div></details>
 <div class="dg2-sm" id="dg2Sm"></div>
 <div class="dg2-a"><button type="button" class="btn" data-dg2="add">${T('Add to my request','أضف للطلب')}</button></div>`;
 preview()}

function preview(){const d=KINDS[K0];if(!d)return;norm();const pv=$q('#dg2Pv');if(!pv)return;
 if(VW==='3d'){mount3d()}
 else{try{window.hz3d&&hz3d.unmount()}catch(_){}pv.innerHTML=d.draw(P)}
 const sm=$q('#dg2Sm');if(sm)sm.innerHTML=d.lines(P).map(l=>E(l.note)).join('<br>')}
function refreshRail(){const r=$q('#dg2Rail');if(r)r.innerHTML=rail()}
function syncFields(){const d=KINDS[K0];if(!d)return;d.f.forEach(f=>{const el=$q('[data-dg2f="'+f.k+'"]');if(!el||el===document.activeElement)return;if(f.t==='chk')el.checked=!!P[f.k];else el.value=P[f.k]})}
function flash(msg){const t=$q('#dg2Toast');if(!t)return;t.textContent=msg;t.classList.add('on');clearTimeout(flash._t);flash._t=setTimeout(()=>{t.classList.remove('on')},1200)}

function applyPart(id){const p=partById(id);if(!p)return;
 p.apply(P);norm();
 if(p.inside&&VIEW==='out'&&VW==='2d'){VIEW='in';render();flash('اتحوّلت لعرض من جوّه')}
 preview();refreshRail();syncFields();
 flash((p.i||'')+' '+p.l+(p.get&&+p.get(P)>0?' · '+p.get(P):''))}
function removePart(id){const p=partById(id);if(!p||!p.remove)return;
 p.remove(P);norm();preview();refreshRail();syncFields();flash('شيلنا '+p.l)}

/* ---------- السحب والإفلات (لمس + ماوس) ---------- */
function overCanvas(x,y){const c=$q('#dg2Cv');if(!c)return false;const r=c.getBoundingClientRect();return x>=r.left-8&&x<=r.right+8&&y>=r.top-8&&y<=r.bottom+8}
function endDrag(e,cancel){
 if(!DRG)return;const d=DRG;DRG=null;
 if(d.ghost&&d.ghost.parentNode)d.ghost.parentNode.removeChild(d.ghost);
 const c=$q('#dg2Cv');if(c)c.classList.remove('hit');
 if(cancel||!e||d.scroll)return;
 if(d.moved){if(overCanvas(e.clientX,e.clientY))applyPart(d.id)}
 else applyPart(d.id)}

document.addEventListener('pointerdown',e=>{
 if(!P||!$q('#dg2Modal')||$q('#dg2Modal').hidden)return;
 const chip=e.target.closest&&e.target.closest('[data-dg2p]');if(!chip)return;
 if(e.target.closest('[data-dg2m],[data-dg2a]'))return;
 const p=partById(chip.dataset.dg2p);if(!p)return;
 const rail=chip.parentNode;
 DRG={id:p.id,sx:e.clientX,sy:e.clientY,moved:false,scroll:false,ghost:null,rail:rail,st:rail?rail.scrollTop:0};
 try{chip.setPointerCapture(e.pointerId)}catch(_){}
},{passive:true});
document.addEventListener('pointermove',e=>{
 if(!DRG)return;
 const dx=e.clientX-DRG.sx,dy=e.clientY-DRG.sy;
 if(!DRG.moved&&!DRG.scroll){
  if(DRG.rail&&DRG.rail.scrollHeight>DRG.rail.clientHeight+4&&Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)*1.7)DRG.scroll=true;
  else if(Math.abs(dx)+Math.abs(dy)>9){
   DRG.moved=true;const p=partById(DRG.id);
   const g=document.createElement('div');g.className='dg2-ghost';
   g.innerHTML=(p&&p.i?'<i>'+p.i+'</i>':'')+'<span>'+(p?E(p.l):'')+'</span>';
   document.body.appendChild(g);DRG.ghost=g}}
 if(DRG.scroll){if(DRG.rail)DRG.rail.scrollTop=DRG.st-dy;return}
 if(DRG.ghost){DRG.ghost.style.left=e.clientX+'px';DRG.ghost.style.top=e.clientY+'px';
  const c=$q('#dg2Cv');if(c)c.classList.toggle('hit',overCanvas(e.clientX,e.clientY))}
},{passive:true});
document.addEventListener('pointerup',e=>endDrag(e,false));
document.addEventListener('pointercancel',()=>endDrag(null,true));

/* ---------- أحداث الواجهة ---------- */
document.addEventListener('input',e=>{
 const t=e.target;if(!t||!t.dataset||!t.dataset.dg2f||!P)return;
 if(!$q('#dg2Modal')||$q('#dg2Modal').hidden)return;
 P[t.dataset.dg2f]=t.type==='checkbox'?t.checked:t.value;
 if(t.tagName==='SELECT'&&/^\d+$/.test(t.value))P[t.dataset.dg2f]=+t.value;
 if(t.type==='number'&&t.value==='')return;
 preview()});
document.addEventListener('change',e=>{
 const t=e.target;if(!t||!t.dataset||!t.dataset.dg2f||!P)return;
 if(!$q('#dg2Modal')||$q('#dg2Modal').hidden)return;
 if(t.type==='number'){norm();t.value=P[t.dataset.dg2f]}
 preview();refreshRail()});
document.addEventListener('click',e=>{
 const m=$q('#dg2Modal');if(!m||m.hidden||!m.contains(e.target)||!P)return;
 const x=e.target.closest('[data-dg2x]');if(x){close();return}
 const ad=e.target.closest('[data-dg2a]');if(ad){applyPart(ad.dataset.dg2a);return}
 const rm=e.target.closest('[data-dg2m]');if(rm){removePart(rm.dataset.dg2m);return}
 const vt=e.target.closest('[data-dg2v]');if(vt){VW=vt.dataset.dg2v;render();return}
 const vw=e.target.closest('[data-dg2view]');if(vw){VIEW=vw.dataset.dg2view;render();return}
 const c=e.target.closest('[data-dg2c]');if(c){const q=c.dataset.dg2c.split(':');P[q[0]]=q[1];render();return}
 const a=e.target.closest('[data-dg2="add"]');if(a){norm();done(KINDS[K0].lines(P))}});

function show(){ensure();const el=$q('#dg2Modal');el.hidden=false;document.body.style.overflow='hidden';
 try{if(typeof MS!=='undefined'&&MS&&MS[MS.length-1]!=='#dg2Modal')MS.push('#dg2Modal')}catch(_){}}
function close(){const el=$q('#dg2Modal');if(!el)return;el.hidden=true;document.body.style.overflow='';
 try{window.hz3d&&hz3d.unmount()}catch(_){}
 try{if(typeof MS!=='undefined'&&MS&&MS[MS.length-1]==='#dg2Modal')MS.pop()}catch(_){}}
function done(lines){const d=KINDS[K0];
 if(OPT.onDone){close();OPT.onDone(lines);return}
 if(typeof window.hzQuoteAdd==='function'){close();window.hzQuoteAdd(lines,'',d.sec,lines[0]&&lines[0].g)}
 else if(typeof window.hzQuote==='function'){close();window.hzQuote(d.sec,'',{lines})}}

window.hzDesign2={kinds:Object.keys(KINDS),label:k=>KINDS[k]&&KINDS[k].ar,sec:k=>KINDS[k]&&KINDS[k].sec,version:'v2',
 open(k,opt){if(!KINDS[k])return;K0=k;OPT=opt||{};P=def(k);VW='2d';VIEW='out';DRG=null;show();render()}};
})();
