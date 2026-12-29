(function(){
"use strict";
const el=(tag,cl,t)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(t!=null)e.textContent=t;return e;};
const nfmt=n=>String(n);
const forms={question:["سؤال","سؤالان","أسئلة","سؤالًا"],lesson:["درس","درسان","دروس","درسًا"],page:["صفحة","صفحتان","صفحات","صفحة"],result:["نتيجة","نتيجتان","نتائج","نتيجة"],term:["مصطلح","مصطلحان","مصطلحات","مصطلحًا"],element:["عنصر","عنصران","عناصر","عنصرًا"],topic:["موضوع","موضوعان","موضوعات","موضوعًا"]};
function count(n,type){const a=forms[type]||forms.question;return n===1?"1 "+a[0]:n===2?a[1]:n+" "+(n===0||n%100>=3&&n%100<=10?a[2]:a[3]);}
function modal(title,message,items=[],actions=[]){
 const d=el("dialog","studyDialog"),head=el("h2","",title),p=el("p","",message),list=el("div","dialogItems"),footer=el("div","dialogActions");
 function end(){d.close();}d.append(head,p);
 for(const item of items){const b=el("button","mode",item.label);b.type="button";b.onclick=()=>{end();item.run()};list.append(b)}if(items.length)d.append(list);
 for(const a of actions){const b=el("button",a.primary?"primary":"secondary",a.label);b.type="button";b.onclick=()=>{end();a.run?.()};footer.append(b)}d.append(footer);document.body.append(d);d.addEventListener("close",()=>d.remove(),{once:true});d.showModal();
}
const k=()=>globalThis.StudyProfile?.storage("smart-study-quick-v11")||"smart-study-quick-v11";
function read(){try{return JSON.parse(localStorage.getItem(k())||"{}")}catch{return {}}}
function change(fn){const x=read();fn(x);try{localStorage.setItem(k(),JSON.stringify(x))}catch{}}
function visit(s,l){change(x=>{x.recent=[s,...(x.recent||[]).filter(y=>y!==s)].slice(0,5);if(l)x.last={s,id:l}})}
function favorite(s){change(x=>{x.favorites=x.favorites||[];x.favorites=x.favorites.includes(s)?x.favorites.filter(a=>a!==s):[...x.favorites,s]})}
function quick(){const x=read();return {favorites:x.favorites||[],recent:x.recent||[],last:x.last}}
function button(t,fn,cl="secondary"){const b=el("button",cl,t);b.type="button";b.onclick=fn;return b}
const icons={math:"رياض",physics:"فيز",chemistry:"كيم",biology:"أحياء",history:"تاريخ",arabic:"عربي",schoolarabic:"لغتي",english:"EN",science:"علوم",islamic:"إسلام",schooldigital:"رقمي",digital:"تقنية",schoolarts:"فن",arts:"فن",schoolpe:"رياضة",family:"أسرة",tajwid:"تجويد",quran:"قرآن",quranonly:"قرآن",tawhid:"توحيد",tawhid2:"توحيد",fiqh:"فقه",fiqh2:"فقه",hadith:"حديث",social:"مجتمع",geo:"خرائط",earth:"أرض",ecology:"بيئة",stats:"إحصاء",ai:"AI",iot:"IoT",cyber:"أمن",software:"برمجة",engineering:"هندسة",engdesign:"تصميم",health:"صحة",care:"رعاية",anatomy:"جسم",finance:"مالية",business:"أعمال",economics:"اقتصاد",law:"قانون",lawapply:"قانون",management:"إدارة",marketing:"تسويق",office:"مكتب"};
function subjectIcon(id,label){const b=id.replace(/^[gpm]\d+-/,"");if(["math","physics","chemistry","biology","history","arabic","english"].includes(b)){const img=el("img","subjectIcon");img.src="./subject-"+b+".png";img.alt="";return img;}
 const icon=el("span","subjectGlyph",icons[b]||label.split(" ").filter(w=>!["في","من","على"].includes(w)).slice(0,2).join(" "));icon.style.setProperty("--subject-accent",StudySummaryV10.theme(id)[0]);icon.setAttribute("aria-hidden","true");return icon;}
function matrix(str){const a=str.split(";").map(r=>r.split(",").map(x=>x.trim()));if(!a.length||!a[0].length||a.some(r=>r.length!==a[0].length))return null;return a}
// Math notation formatter (2026-12-29, Yzn feedback): fractions render as
// stacked numerator/denominator, roots with radical+overline, super/subscripts,
// matrices as bracketed grids, chemical subscripts, RTL-safe percents.
// Slash alternatives in language content (يؤسس/ينشئ, am/is/are), dates and
// deposit numbers (1448/2026) are deliberately NOT treated as fractions.
const ELEMENTS=new Set("H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Fe Cu Zn Ag Au Hg Pb Sn I Br Mn Cr Ni Co Ba Sr".split(" "));
function fracEl(num,den){const f=el("span","readerFraction");f.dir="ltr";f.setAttribute("role","math");f.setAttribute("aria-label",num+" على "+den);
 const n=el("span","fracNum"),d=el("span","fracDen");content(n,num);content(d,den);f.append(n,d);return f;}
function rootEl(inner){const r=el("span","readerRoot");r.dir="ltr";r.setAttribute("role","math");r.setAttribute("aria-label","جذر "+inner);
 const rad=el("span","rootSign","√"),body=el("span","rootBody");content(body,inner);r.append(rad,body);return r;}
function chemEl(tok){const span=el("span","chemFormula");span.dir="ltr";
 for(const m of tok.matchAll(/([A-Z][a-z]?)(\d*)/g)){if(!m[0])continue;span.append(document.createTextNode(m[1]));if(m[2])span.append(el("sub","",m[2]));}
 return span;}
function isChem(tok){const parts=[...tok.matchAll(/([A-Z][a-z]?)(\d*)/g)].filter(m=>m[0]);
 return parts.length>=1&&parts.every(m=>ELEMENTS.has(m[1]))&&parts.some(m=>m[2])&&parts.map(m=>m[0]).join("")===tok;}
const MATH_RE=/\[\[M:([^\]]+)\]\]|\[\[D:([^\]]+)\]\]|\[\[([^\]]+?)::([^\]]+?)\]\]|√\(([^()]*(?:\([^()]*\)[^()]*)*)\)|√(\d+(?:\.\d+)?)|\(([^()]{1,48})\)\s*\/\s*\(([^()]{1,48})\)|\(([^()]{1,48})\)\s*\/\s*(\d+(?:\.\d+)?)|(?<![\d/])(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)(?![\d/])|(كتلة [^/،؛.]{1,28}?)\s*\/\s*(كتلة [^/،؛.]{1,28}?)(?=[\s×،؛.]|$)|(عدد [^/،؛.]{1,28}?)\s*\/\s*(عدد [^/،؛.]{1,28}?)(?=[\s×،؛.]|$)|\b(g|kg|mg|amu|mol|cm|mm|km|mL|L)\s*\/\s*(mol|cm3|cm³|m3|m³|s|h|L)\b|\b([a-z])\s*\/\s*([a-z])\b|([½¼¾⅓⅔⅛])|(\d+(?:\.\d+)?|[A-Za-z)\]])\^\{?(-?\d+|[A-Za-z])\}?|([A-Za-z])_([A-Za-z0-9]+)|(\d+(?:\.\d+)?(?:\s*[-–]\s*\d+(?:\.\d+)?)?)\s*[%٪]|\|([A-Za-z0-9+\-− ]{1,24})\|/g;
const FRAC_UNI={"½":["1","2"],"¼":["1","4"],"¾":["3","4"],"⅓":["1","3"],"⅔":["2","3"],"⅛":["1","8"]};
function appendPlain(target,text){
 // chemical formulas + coordinates inside plain runs
 const re=/\b(?:[A-Z][a-z]?\d*){1,6}\b|\(\s*-?[A-Za-z0-9]+\s*,\s*-?[A-Za-z0-9]+\s*\)|\b[xy][12]\b/g;let i=0;
 for(const m of text.matchAll(re)){const tok=m[0];
  if(tok.startsWith("(")){if(!/[0-9]/.test(tok))continue;
   target.append(document.createTextNode(text.slice(i,m.index)));
   const c=el("span","mathCoord");c.dir="ltr";c.append(document.createTextNode("("));
   tok.slice(1,-1).split(",").forEach((part,j)=>{if(j)c.append(document.createTextNode(", "));content(c,part.trim());});
   c.append(document.createTextNode(")"));target.append(c);i=m.index+tok.length;}
  else if(/^[xy][12]$/.test(tok)){target.append(document.createTextNode(text.slice(i,m.index)));
   const w=el("span","mathSub");w.dir="ltr";w.append(document.createTextNode(tok[0]),el("sub","",tok[1]));target.append(w);i=m.index+tok.length;}
  else if(isChem(tok)){target.append(document.createTextNode(text.slice(i,m.index)));target.append(chemEl(tok));i=m.index+tok.length;}}
 target.append(document.createTextNode(text.slice(i)));
}
function content(target,str){
 str=String(str??"");let i=0;
 for(const m of str.matchAll(MATH_RE)){
  const plain=str.slice(i,m.index);
  if(m[11]!==undefined&&Number(m[11])>=1000&&Number(m[12])>=1000){continue;} // years/deposit, keep as text
  appendPlain(target,plain);i=m.index+m[0].length;
  if(m[1]||m[2]){const a=matrix(m[1]||m[2]);
   if(a){const grid=el("span","matrixGrid"+(m[2]?" determinant":""));grid.dir="ltr";grid.style.gridTemplateColumns="repeat("+a[0].length+",minmax(24px,auto))";grid.setAttribute("aria-label",a.map((r,j)=>"صف "+(j+1)+": "+r.join("، ")).join("؛ "));a.flat().forEach(v=>{const cell=el("span","matrixCell");content(cell,v);grid.append(cell)});target.append(grid);}
   else target.append(document.createTextNode(m[0]));}
  else if(m[3]!==undefined)target.append(fracEl(m[3],m[4]));
  else if(m[5]!==undefined)target.append(rootEl(m[5]));
  else if(m[6]!==undefined)target.append(rootEl(m[6]));
  else if(m[7]!==undefined)target.append(fracEl(m[7],m[8]));
  else if(m[9]!==undefined)target.append(fracEl(m[9],m[10]));
  else if(m[11]!==undefined)target.append(fracEl(m[11],m[12]));
  else if(m[13]!==undefined)target.append(fracEl(m[13].trim(),m[14].trim()));
  else if(m[15]!==undefined)target.append(fracEl(m[15].trim(),m[16].trim()));
  else if(m[17]!==undefined)target.append(fracEl(m[17],m[18].replace(/3$/,"³")));
  else if(m[19]!==undefined)target.append(fracEl(m[19],m[20]));
  else if(m[21]!==undefined)target.append(fracEl(...FRAC_UNI[m[21]]));
  else if(m[22]!==undefined){const w=el("span","mathPow");w.dir="ltr";content(w,m[22]);w.append(el("sup","",m[23]));target.append(w);}
  else if(m[24]!==undefined){const w=el("span","mathSub");w.dir="ltr";w.append(document.createTextNode(m[24]),el("sub","",m[25]));target.append(w);}
  else if(m[26]!==undefined){const w=el("span","mathPercent");w.dir="ltr";w.textContent=m[26].replace(/\s*[-–]\s*/,"–")+"%";target.append(w);}
  else if(m[27]!==undefined){const w=el("span","mathAbs");w.dir="ltr";w.append(document.createTextNode("|"));content(w,m[27].trim());w.append(document.createTextNode("|"));target.append(w);}
 }
 appendPlain(target,str.slice(i));return target;
}
globalThis.StudyUX={el,count,modal,visit,favorite,quick,button,subjectIcon,content,matrix};
})();
