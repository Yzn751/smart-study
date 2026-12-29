(function(){
"use strict";
const W=794,H=1123, LEFT=36, RIGHT=758, WIDTH=722, TOP=106, BOTTOM=1074;
const themes={
 chemistry:["#533b83","#f2edf9","#c9b7e4","#251b40","chemistry"],
 physics:["#155da2","#edf5fc","#a7cee8","#163755","physics"],
 biology:["#21764c","#edf7ee","#b3d5b8","#153e2b","biology"],
 math:["#145d85","#edf5f8","#b0d3df","#143a51","math"],
 english:["#126f81","#e9f6f8","#a8dce0","#17424a","english"],
 arabic:["#755234","#fbf3e6","#e5cba4","#45301c","book"],
 schoolarabic:["#755234","#fbf3e6","#e5cba4","#45301c","book"],
 history:["#92602c","#fbf2e4","#e6cba2","#533415","history"],
 social:["#92602c","#fbf2e4","#e6cba2","#533415","history"],
 science:["#267265","#edf7f3","#b2d8c8","#183e34","biology"],
 digital:["#4552a0","#eef0fc","#b8c0ef","#263267","digital"],
 schooldigital:["#4552a0","#eef0fc","#b8c0ef","#263267","digital"],
 islamic:["#367158","#f0f7ef","#bad7bd","#233e30","book"],
 default:["#34736a","#edf6f3","#b2d7ce","#203d3a","book"]
};
const base=s=>s.replace(/^[gpm]\d+-/,"");
Object.assign(themes,{
 art:["#a44570","#fceff5","#e6bad2","#572a45","art"],business:["#285f62","#eaf6f4","#acd1ce","#183f41","business"],
 health:["#a14448","#fbeded","#e7b9b9","#692f31","health"],law:["#645785","#f3eff9","#ccbedf","#3c3157","law"],
 physical:["#2d7862","#eaf7f1","#acd8c5","#204c3f","physical"],geo:["#346e82","#ebf6f7","#afd7df","#214c57","geo"]
});
const theme=s=>{const b=base(s);return themes[b]||(/quran|fiqh|tawhid|hadith|tafsir|tajwid|usul|readings|inheritance/.test(b)?themes.islamic:/data|cyber|software|engineering|^ai$|iot|citizenship|engdesign/.test(b)?themes.digital:/arts|fashion|design/.test(b)?themes.art:/finance|business|economics|administration|management|marketing|events|office|decision|finadmin|career|project|tourism/.test(b)?themes.business:/health|care|anatomy|firstaid/.test(b)?themes.health:/law/.test(b)?themes.law:/^pe$|schoolpe|fitness/.test(b)?themes.physical:/geo|earth|sustainability|ecology/.test(b)?themes.geo:/^stats$/.test(b)?themes.math:/writing|literature|linguistics|rhetoric/.test(b)?themes.arabic:themes.default);};
const legacy=new Set(["math","physics","chemistry","biology"]),cache={};
const load=url=>cache[url]??=(fetch("./"+url).then(r=>{if(!r.ok)throw Error("تعذر تحميل محتوى الملخص الجديد. أعد المحاولة.");return r.json()}).catch(e=>{delete cache[url];throw e;}));
const f=(n,b=false)=>(b?"700 ":"400 ")+n+"px StudyUI, StudyArabic, Arial, sans-serif";
const arab=/[\u0600-\u06ff]/;
const isolate=s=>String(s).replace(/[A-Za-z0-9{][A-Za-z0-9{}×÷’'.:/+%=²³⁻₀₁₂₃₄₅₆₇₈₉₊₋°−–()\[\], _-]*/g,m=>{let a=m.trimEnd();return "\u2066"+a+"\u2069"+m.slice(a.length)});
// Math notation for canvas summaries (2026-12-29): slash fractions become
// [[num::den]] stacked fractions, ^/_ become super/subscripts, chemical
// digits become subscripts, roots get an overline. Language slash
// alternatives and year pairs (1448/2026) stay untouched.
const SUPMAP={"0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","-":"⁻","−":"⁻","+":"⁺","n":"ⁿ","x":"ˣ"};
const SUBMAP={"0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉","n":"ₙ","a":"ₐ","x":"ₓ","i":"ᵢ"};
const sup=t=>[...t].map(ch=>SUPMAP[ch]||ch).join(""), sub=t=>[...t].map(ch=>SUBMAP[ch]||ch).join("");
const ELEMENTS=new Set("H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Fe Cu Zn Ag Au Hg Pb Sn I Br Mn Cr Ni Co Ba Sr".split(" "));
function notation(s){
 s=String(s);
 s=s.replace(/√\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g,(m,inner)=>"√"+[...inner].map(ch=>ch+"̅").join(""));
 s=s.replace(/\(([^()]{1,48})\)\s*\/\s*\(([^()]{1,48})\)/g,"[[$1::$2]]");
 s=s.replace(/\(([^()]{1,48})\)\s*\/\s*(\d+(?:\.\d+)?)/g,"[[$1::$2]]");
 s=s.replace(/(?<![\d/])(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)(?![\d/])/g,(m,a,b)=>Number(a)>=1000&&Number(b)>=1000?m:"[["+a+"::"+b+"]]");
 s=s.replace(/(كتلة [^/،؛.]{1,28}?)\s*\/\s*(كتلة [^/،؛.]{1,28}?)(?=[\s×،؛.]|$)/g,(m,a,b)=>"[["+a.trim()+"::"+b.trim()+"]]");
 s=s.replace(/\b(g|kg|mg|amu|mol|cm|mm|km|mL|L)\s*\/\s*(mol|cm3|cm³|m3|m³|s|h|L)\b/g,(m,a,b)=>"[["+a+"::"+b.replace(/3$/,"³")+"]]");
 s=s.replace(/\b([a-z])\s*\/\s*([a-z])\b/g,"[[$1::$2]]");
 s=s.replace(/½/g,"[[1::2]]").replace(/¼/g,"[[1::4]]").replace(/¾/g,"[[3::4]]").replace(/⅓/g,"[[1::3]]").replace(/⅔/g,"[[2::3]]");
 s=s.replace(/(\d+(?:\.\d+)?|[A-Za-z)\]])\^\{?(-?\d+|[A-Za-z])\}?/g,(m,a,b)=>a+sup(b));
 s=s.replace(/([A-Za-z])_([A-Za-z0-9]+)/g,(m,a,b)=>a+sub(b));
 s=s.replace(/\(([A-Za-z])(\d)\s*,\s*([A-Za-z])(\d)\)/g,(m,a,b,c2,d2)=>"("+a+sub(b)+", "+c2+sub(d2)+")");
 s=s.replace(/\b([xy])([12])\b/g,(m,a,b)=>a+sub(b));
 s=s.replace(/\b(?:[A-Z][a-z]?\d*){1,6}\b/g,tok=>{
  const parts=[...tok.matchAll(/([A-Z][a-z]?)(\d*)/g)].filter(x=>x[0]);
  if(!parts.length||!parts.every(x=>ELEMENTS.has(x[1]))||!parts.some(x=>x[2])||parts.map(x=>x[0]).join("")!==tok)return tok;
  return parts.map(x=>x[1]+sub(x[2])).join("");});
 return s;
}
function direction(s){return /^[\s\dA-Za-z(−+<>=√Δσπτ]/.test(s)&&!arab.test(s)?"ltr":"rtl"}
function write(c,s,x,y,n=18,b=false,color="#243d3a",dir=direction(s)){
 c.font=f(n,b);c.fillStyle=color;c.textBaseline="alphabetic";c.direction=dir;c.textAlign=dir==="rtl"?"right":"left";c.fillText(dir==="rtl"?isolate(s):s,x,y+n);
}
function measureRich(c,s){let extra=0;const plain=String(s).replace(/\[\[([^\]]+?)::([^\]]+?)\]\]/g,(m,a,b)=>{extra+=14;return a.length>b.length?a:b;});return c.measureText(plain).width+extra;}
const measureCache=new Map();function measureCached(c,word){const k=c.font+"|"+word;let v=measureCache.get(k);if(v===undefined){v=measureRich(c,word);if(measureCache.size>60000)measureCache.clear();measureCache.set(k,v)}return v}
function wrap(c,s,w,n,b=false){c.font=f(n,b);let result=[];for(const para of notation(s).split("\n")){let line="";for(let word of para.trim().split(/\s+/)){if(!word)continue;
 if(measureCached(c,word)>w&&!word.includes("[[")){if(line)result.push(line),line="";let part="";for(const ch of word){if(part&&measureCached(c,part+ch)>w)result.push(part),part=ch;else part+=ch}line=part;continue}
 const next=line?line+" "+word:word;if(line&&measureCached(c,next)>w){result.push(line);line=word}else line=next;
 }if(line)result.push(line)}return result}
function rect(c,x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill()}
function stroke(c,x1,y1,x2,y2,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function drawMotif(c,type,x,y,color){
 c.save();c.translate(x,y);c.strokeStyle=color;c.fillStyle=color;c.lineWidth=2.2;
 const line=(a,b,d,e)=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()};
 const circle=(a,b,r,fill=false)=>{c.beginPath();c.arc(a,b,r,0,Math.PI*2);fill?c.fill():c.stroke()};
 if(type==="chemistry"){for(const [a,b] of [[-25,-14],[24,-14],[0,25]]){line(0,0,a,b);circle(a,b,8)}circle(0,0,10,true);circle(0,-34,4)}
 else if(type==="physics"){for(const a of [0,Math.PI/3,-Math.PI/3]){c.beginPath();c.ellipse(0,0,36,11,a,0,Math.PI*2);c.stroke()}circle(0,0,5,true)}
 else if(type==="biology"){c.beginPath();c.ellipse(-3,-1,21,38,.8,0,Math.PI*2);c.stroke();line(-23,27,21,-27);line(-4,4,-14,-9);line(5,-5,17,1);line(13,-18,2,-22)}
 else if(type==="math"){line(-34,28,35,28);line(-28,35,-28,-35);c.beginPath();c.moveTo(-23,21);c.quadraticCurveTo(0,-39,32,11);c.stroke();circle(12,-8,4,true)}
 else if(type==="digital"){for(let a=-24;a<=24;a+=12){line(-35,a,-24,a);line(24,a,35,a);line(a,-35,a,-24);line(a,24,a,35)}c.strokeRect(-24,-24,48,48);c.strokeRect(-13,-13,26,26)}
 else if(type==="history"){line(-34,28,34,28);line(-30,-15,30,-15);line(-34,-15,0,-35);line(0,-35,34,-15);for(let a=-24;a<=24;a+=16)line(a,-12,a,25)}
 else if(type==="art"){c.beginPath();c.ellipse(0,0,36,29,0,0,Math.PI*2);c.stroke();for(const [a,b] of [[-17,-10],[0,-17],[18,-5],[-13,12]])circle(a,b,5,true);circle(15,15,9)}
 else if(type==="business"){line(-32,30,32,30);for(let a=0;a<3;a++){c.strokeRect(-28+a*20,12-a*14,13,18+a*14)}line(-28,-10,25,-33);line(25,-33,12,-32);line(25,-33,22,-20)}
 else if(type==="health"){line(-32,2,-12,2);line(-12,2,-4,-20);line(-4,-20,7,24);line(7,24,17,2);line(17,2,32,2);circle(0,0,35)}
 else if(type==="law"){line(0,-32,0,29);line(-31,-17,31,-17);line(-24,-17,-34,7);line(-24,-17,-14,7);line(24,-17,14,7);line(24,-17,34,7);line(-34,7,-14,7);line(14,7,34,7);line(-19,29,19,29)}
 else if(type==="physical"){circle(0,-24,7,true);line(0,-12,10,7);line(0,-12,-18,1);line(10,7,-4,31);line(10,7,28,20);line(0,-12,21,-8)}
 else if(type==="geo"){circle(0,0,33);c.beginPath();c.ellipse(0,0,14,33,0,0,Math.PI*2);c.stroke();line(-33,0,33,0);line(-25,-20,25,-20);line(-25,20,25,20)}
 else {line(0,-26,0,28);for(const s of [-1,1]){c.beginPath();c.moveTo(0,-22);c.quadraticCurveTo(s*20,-34,s*34,-26);c.lineTo(s*34,20);c.quadraticCurveTo(s*18,13,0,28);c.stroke()}}
 c.restore();
}
const textRow=text=>({text});
const section=(title,kind,rows)=>({title,kind,rows:rows.map(x=>typeof x==="string"?textRow(x):x)});
function shortenText(t,limit=235){if(t.length<=limit)return t;let parts=t.match(/[^.!؟؛]+[.!؟؛]?/g)||[t],out="";for(const p of parts){if(out&&out.length+p.length>limit)break;out+=p}return out.trim()||t;}
function shortenConcept(c){return {...c,rows:c.rows.filter(r=>r.text||r.image||r.diagram||r.table||r.math||r.format==="="||r.format==="~"||r.format==="%").map(r=>r.text?{text:shortenText(r.text,270)}:r)}}
function normalized(t){return String(t).replace(/[\u064b-\u065f\s،.؛:!؟]/g,"").replace(/[أإآ]/g,"ا").toLowerCase()}
function qCards(s,l,max=5){
 const items=(globalThis.ObjectiveBank?.[s]?.[l.id]||[]).filter(q=>q.prompt&&q.answer!=null&&q.explanation&&!/\[\[[MD]:/.test(q.prompt+q.answer+q.explanation));
 const seen=new Set(),good=[];
 for(const q of items){let key=normalized(q.explanation).replace(/[\d٠-٩]+/g,"#");if(seen.has(key))continue;seen.add(key);good.push(q)}
 const questions=good.filter(q=>q.type==="mc").slice(0,max);
 const tf=good.find(q=>q.type==="tf"&&!questions.some(x=>x.explanation===q.explanation));if(tf&&questions.length<max)questions.push(tf);
 return questions.map(q=>section("تدريب مع الإجابة","example",["س: "+q.prompt,"ج: "+q.answer,q.explanation]));
}
const fracRE=/\[\[([^\]]+)::([^\]]+)\]\]/g;
function mathRows(s){return String(s).split(/\s+;\s+/).map(math=>({math}))}
function baseSections(s,l,custom,extras,mode){
 if(custom){
  const key=custom.key,concepts=custom.sections.filter(x=>x.kind==="concept"),tail=custom.sections.filter(x=>x.kind!=="concept");
  if(mode==="full"){
   const gloss=(globalThis.StudyData?.glossary?.[s]||[]).filter(x=>x[2]===l.id);
   const terms=gloss.length?section("مصطلحات للمراجعة","concept",gloss.map(x=>x[0]+": "+x[1])):null;
   return [...concepts,...custom.extra,...(terms?[terms]:[]),...tail,...qCards(s,l,3)];
  }
  if(mode==="short"){
   const tip=tail.filter(x=>x.kind==="tip"),example=tail.find(x=>x.kind==="example");
   return [...concepts.map(shortenConcept),section("الخلاصة المهمة","key",[key]),...custom.extra.map(shortenConcept).slice(0,1),...tip.slice(0,1),...(example?[example]:[])];
  }
  let points=(globalThis.CramData?.[s]?.[l.id]||[]).map(r=>r.kind==="math"?mathRows(r.text):[textRow(r.text)]).flat();
  if(!points.length)points=concepts.flatMap(c=>c.rows.filter(r=>r.text)).slice(0,2);
  const clean=points.filter(r=>!r.text||normalized(r.text)!==normalized(key)).slice(0,5);
  return [section(l.title,"key",[textRow(key),...clean])];
 }
 const fs=l.facts||[];
 if(!fs.length)throw Error("المحتوى النصي لهذا الدرس غير متاح.");
 const extra=extras?.[s]?.[l.id]||null,supp=globalThis.StudyAllSummary?.get(s,l),unique=[];let seen=new Set();
 for(const a of fs){const k=normalized(a.term+" "+a.detail);if(!seen.has(k)){seen.add(k);unique.push(a)}}
 if(mode==="full"){
  const groups=[];for(let i=0;i<unique.length;i+=3)groups.push(section(i===0?"المفاهيم والقواعد":"تكملة المفاهيم","concept",unique.slice(i,i+3).map(a=>a.term+": "+a.detail)));
  return [...groups,...(extra?.sections||[]),...(supp?[section("شرح موسع · "+supp.title,"concept",[supp.detail]),section("مثال وتطبيق","example",[supp.example])]:[]),...(extra||supp?[section("الخلاصة المهمة","key",[extra?.key||supp.key])]:[]),...qCards(s,l,5)];
 }
 if(mode==="short"){
  const count=unique.length<=4?Math.min(3,unique.length):Math.max(3,Math.ceil(unique.length*.6)),selected=unique.slice(0,count),groups=[];
  for(let i=0;i<selected.length;i+=4)groups.push(section(i?"تكملة النقاط":"أهم المفاهيم والقواعد","concept",selected.slice(i,i+4).map(a=>a.term+": "+shortenText(a.detail,160))));
  return [...groups,...(extra||supp?[section("الخلاصة المهمة","key",[extra?.key||supp.key])]:[]),...(supp?[section("مثال سريع","example",[supp.example])]:qCards(s,l,1))];
 }
 const cramFacts=unique.slice(0,extra||supp?2:Math.min(3,unique.length)).map(a=>a.term+": "+shortenText(a.detail,140));
 return [section(l.title,"key",[...(extra||supp?[extra?.key||supp.key]:[]),...cramFacts])];
}
const fonts=async()=>{if(document.fonts){await Promise.all([document.fonts.load("18px StudyUI"),document.fonts.load("700 24px StudyUI"),document.fonts.load("18px StudyArabic"),document.fonts.load("18px StudyMath")])}};
const adapterDefault=()=>({create:()=>document.createElement("canvas"),image:src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error("تعذر عرض الرسم أو القانون."));i.src=src}),jpeg:async canvas=>{const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.86));if(!blob)throw Error("تعذر تجهيز صفحة PDF.");return new Uint8Array(await blob.arrayBuffer())}});
function fracParts(s){const tokens=[];let i=0;for(const m of s.matchAll(fracRE)){if(m.index>i)tokens.push({t:s.slice(i,m.index)});tokens.push({num:m[1],den:m[2]});i=m.index+m[0].length}if(i<s.length)tokens.push({t:s.slice(i)});return tokens}
function mathLayout(c,str,max,n=20){
 const ts=fracParts(notation(str));const measure=()=>{c.font=n+"px StudyMath, StudyArabic, Arial";return ts.reduce((sum,t)=>sum+(t.num?Math.max(c.measureText(t.num).width,c.measureText(t.den).width)+12:c.measureText(t.t).width),0)};
 let w=measure();while(w>max&&n>11){n--;w=measure()}return {ts,n,w,h:ts.some(t=>t.num)?44:28};
}
function drawMath(c,m,x,y,w,color){c.font=m.n+"px StudyMath, StudyArabic, Arial";c.textBaseline="middle";c.direction="ltr";c.textAlign="left";c.fillStyle=color;let a=x+(w-m.w)/2;for(const t of m.ts){if(t.num){const ww=Math.max(c.measureText(t.num).width,c.measureText(t.den).width)+12;c.textAlign="center";c.fillText(t.num,a+ww/2,y+10);c.fillText(t.den,a+ww/2,y+33);stroke(c,a+3,y+22,a+ww-3,y+22,color,1.2);a+=ww;c.textAlign="left"}else{c.fillText(t.t,a,y+m.h/2);a+=c.measureText(t.t).width}}}
function diagramLayout(d,w){const scale=Math.min(1,w/520,235/d.height);return {d,scale,h:d.height*scale};}
function tableLayout(c,t,w,forceN){const widths=t.headers.map(()=>w/t.headers.length),n=forceN||(t.headers.length>3?13:14),lh=n+6,pad=6;const rows=[t.headers,...t.rows].map((r,i)=>{const cells=r.map((v,j)=>wrap(c,v,widths[j]-pad*2,n,i===0||j===0));return {cells,h:Math.max(...cells.map(v=>v.length))*lh+2*pad};});return {widths,n,lh,pad,rows,h:rows.reduce((a,r)=>a+r.h,0)};}
function drawTable(c,t,x,y,theme){let yy=y;for(let i=0;i<t.rows.length;i++){const r=t.rows[i];let xx=x+t.widths.reduce((a,b)=>a+b,0);for(let j=0;j<t.widths.length;j++){let w=t.widths[j];xx-=w;rect(c,xx,yy,w,r.h,i===0?theme[0]:j===0?theme[1]:i%2===0?theme[1]:"#fff");c.strokeStyle=theme[2];c.lineWidth=1;c.strokeRect(xx,yy,w,r.h);for(let k=0;k<r.cells[j].length;k++){const txt=r.cells[j][k];const dir=direction(txt);const col=i===0?"#fff":theme[3];
 if(txt.includes("[["))drawRichLine(c,txt,dir==="rtl"?xx+w-t.pad:xx+t.pad,yy+t.pad+k*t.lh,t.n,col,dir);
 else write(c,txt,dir==="rtl"?xx+w-t.pad:xx+t.pad,yy+t.pad+k*t.lh,t.n,i===0||j===0,col,dir);}}yy+=r.h;}}
function drawDiagram(c,layout,x,y,t,w){const {d,scale}=layout;c.save();c.translate(x+(w-520*scale)/2,y);c.scale(scale,scale);
 for(const shape of d.shapes||[]){const [type,x,y,a,b,k]=shape,key=type==="circle"?b:k,palette={violet:"#8b4cc9",indigo:"#5146ae",blue:"#346ef0",green:"#31b85f",yellow:"#f3d23e",orange:"#ed9030",red:"#df3b34",dark:"#1f2833"};c.fillStyle=palette[key]||(key==="outline"?"#fff":key==="secondary"?"#f6d99a":t[2]);c.strokeStyle=palette[key]||(key==="secondary"?"#934f12":t[0]);c.lineWidth=2;c.beginPath();if(type==="circle")c.arc(x,y,a,0,Math.PI*2);else if(type==="rect")c.rect(x,y,a,b);else continue;c.fill();c.stroke();}
 for(const [x1,y1,x2,y2] of d.lines||[])stroke(c,x1,y1,x2,y2,t[0],3);
 for(const [x1,y1,x2,y2] of d.arrows||[]){stroke(c,x1,y1,x2,y2,t[3],2);const a=Math.atan2(y2-y1,x2-x1);c.fillStyle=t[3];c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-9*Math.cos(a-.45),y2-9*Math.sin(a-.45));c.lineTo(x2-9*Math.cos(a+.45),y2-9*Math.sin(a+.45));c.closePath();c.fill();}
 for(const [label,nx,ny,nw,nh=38] of d.nodes||[]){rect(c,nx-nw/2,ny-nh/2,nw,nh,t[1],8);c.strokeStyle=t[0];c.lineWidth=1.5;c.strokeRect(nx-nw/2,ny-nh/2,nw,nh);const fs=d.fontSize||19,lines=String(label).split("\n");c.font=f(fs,true);c.fillStyle=t[3];c.textAlign="center";c.textBaseline="middle";c.direction=direction(label);lines.forEach((ln,i)=>c.fillText(notation(ln),nx,ny+(i-(lines.length-1)/2)*(fs+3)));}
 for(const [label,nx,ny,lfs] of d.labels||[]){const fs=lfs||16,lines=String(label).split("\n");c.font=f(fs,true);c.textAlign="center";c.textBaseline="middle";c.direction=direction(label);lines.forEach((ln,i)=>{const ly=ny+(i-(lines.length-1)/2)*(fs+5);c.strokeStyle="rgba(255,255,255,.88)";c.lineWidth=4;c.lineJoin="round";c.strokeText(notation(ln),nx,ly);c.fillStyle=t[3];c.fillText(notation(ln),nx,ly);});}
 c.restore();}
function drawRichLine(c,line,edgeX,y,n,color,dir){
 c.font=f(n,false);c.fillStyle=color;
 const ts=fracParts(line);
 const segW=t=>t.num?Math.max(c.measureText(t.num).width,c.measureText(t.den).width)+14:c.measureText(t.t).width;
 const total=ts.reduce((a,t)=>a+segW(t),0);
 let cursor=dir==="rtl"?edgeX:edgeX+total; // right edge of next segment
 for(const t of ts){const w=segW(t),left=cursor-w;
  if(t.num){c.textAlign="center";c.textBaseline="middle";c.direction="ltr";
   c.fillText(t.num,left+w/2,y+n-9);c.fillText(t.den,left+w/2,y+n+13);
   stroke(c,left+3,y+n+2,left+w-3,y+n+2,color,1.2);}
  else{c.textBaseline="alphabetic";c.direction=dir;c.textAlign=dir==="rtl"?"right":"left";
   c.fillText(dir==="rtl"?isolate(t.t):t.t,dir==="rtl"?cursor:left,y+n);}
  cursor=left;}
}
function cardProbe(c,s,w,mode){
 const n=mode==="cram"||s.kind==="source"?14:15, titleN=mode==="cram"||s.kind==="source"?17:18,pad=mode==="cram"||s.kind==="source"?10:11,lh=mode==="cram"||s.kind==="source"?20:22;
 const title=wrap(c,s.title,w-2*pad,titleN,true);
 let y=pad+title.length*(titleN+6)+4;
 const rows=[];
 for(const r of s.rows){
  if(r.diagram){const layout=diagramLayout(r.diagram,w-2*pad);rows.push({diagram:layout,y});y+=layout.h+5;const ls=wrap(c,r.diagram.caption,w-2*pad-10,n);rows.push({lines:ls,dir:"rtl",y});y+=ls.length*lh+5}
  else if(r.table){let table=tableLayout(c,r.table,w-2*pad);for(let fn=table.n-1;table.h>820&&fn>=10;fn--)table=tableLayout(c,r.table,w-2*pad,fn);rows.push({table,y});y+=table.h+5}
  else if(r.image){let rw=Math.min(r.w,w-2*pad),rh=rw*r.h/r.w;if(rh>420){rw*=420/rh;rh=420}rows.push({image:r.image,w:rw,h:rh,y});y+=rh+7}
  else if(r.math){const m=mathLayout(c,r.math,w-2*pad-6,mode==="cram"?15:17);rows.push({m,y});y+=m.h+5}
  else if(r.text){let ls=wrap(c,(r.bullet?"• ":"")+r.text,w-2*pad-10,n);rows.push({lines:ls,dir:direction(r.text),y});y+=ls.length*lh+5}
 }
 return {...s,w,h:y+pad-4,title,titleN,n,lh,pad,rows};
}
function splitCards(c,sections,w,mode,maxHeight){
 const result=[];
 for(const s of sections){
  const whole=cardProbe(c,s,w,mode);if(whole.h<=maxHeight){result.push(whole);continue}
  let buf=[],part=0;
  const flush=()=>{if(buf.length){result.push(cardProbe(c,{...s,title:part?s.title+" (تابع)":s.title,rows:buf},w,mode));buf=[];part++}};
  for(const r of s.rows){
   if(buf.length&&cardProbe(c,{...s,rows:[...buf,r]},w,mode).h>maxHeight)flush();
   if(cardProbe(c,{...s,rows:[r]},w,mode).h>maxHeight&&r.text){
     const ls=wrap(c,r.text,w-46,mode==="cram"?14:15),size=mode==="cram"?20:24;
     for(let i=0;i<ls.length;i+=size){buf=[{text:ls.slice(i,i+size).join(" ")}];flush()}
   }else buf.push(r)
  }flush();
 }
 return result;
}
async function drawCard(c,r,x,y,t,adapter){
 const [accent,pale,border,ink]=t;
 const bg=r.kind==="tip"?"#fff5df":r.kind==="answer"?"#edf7ef":["key","goal","example","diagram","formula"].includes(r.kind)?pale:"#f8fafb";
 const titleColor=r.kind==="tip"?"#80511f":accent;
 rect(c,x,y,r.w,r.h,bg,13);rect(c,x+r.w-5,y+11,5,r.h-22,r.kind==="tip"?"#d69d42":accent,2);
 for(let i=0;i<r.title.length;i++){const l=r.title[i],dir=direction(l);write(c,l,dir==="rtl"?x+r.w-r.pad:x+r.pad,y+r.pad+i*(r.titleN+6),r.titleN,true,titleColor,dir)}
 for(const row of r.rows){
  if(row.diagram){drawDiagram(c,row.diagram,x+r.pad,y+row.y,t,r.w-2*r.pad)}
  else if(row.table){drawTable(c,row.table,x+r.pad,y+row.y,t)}
  else if(row.image){const im=await adapter.image(row.image);c.drawImage(im,x+(r.w-row.w)/2,y+row.y,row.w,row.h)}
  else if(row.m){rect(c,x+r.pad,y+row.y,r.w-2*r.pad,row.m.h,pale,7);drawMath(c,row.m,x+r.pad,y+row.y,r.w-2*r.pad,ink)}
  else {for(let i=0;i<row.lines.length;i++){const dir=row.dir,line=row.lines[i],ly=y+row.y+i*r.lh;
   if(line.includes("[["))drawRichLine(c,line,dir==="rtl"?x+r.w-r.pad-3:x+r.pad+3,ly,r.n,ink,dir);
   else write(c,line,dir==="rtl"?x+r.w-r.pad-3:x+r.pad+3,ly,r.n,false,ink,dir);}}
 }
}
function header(c,s,l,mode,index,total,t,topic){
 const [accent,pale,border,ink,icon]=t,name=StudySubjectNames[s]||s;
 rect(c,0,0,W,H,"#fff");rect(c,0,0,W,78,accent);rect(c,0,78,W,5,border);
 c.globalAlpha=.30;drawMotif(c,icon,66,40,"#fff");c.globalAlpha=1;
 const label=mode==="full"?"الملخص الشامل":mode==="short"?"الملخص المختصر":"زنقة | مراجعة قبل الاختبار";
 write(c,label+"  •  "+name,RIGHT,6,16,true,"#fff","rtl");
 let title=l?l.title:"أهم النقاط والقوانين";
 let ts=23,tl=wrap(c,title,620,ts,true);if(tl.length>1){ts=19;tl=wrap(c,title,630,ts,true)}
 write(c,tl[0]||title,direction(title)==="rtl"?RIGHT:120,28,ts,true,"#fff");
 const sub=l?.chapter||globalThis.StudyProfile?.label||"";
 if(sub&&typeof sub==="string")write(c,wrap(c,sub,620,13,true)[0],RIGHT,58,13,true,"#fff","rtl");
 const note=l?.sourceReview?.status==="book-verified"?"المصدر: "+l.sourceReview.book+" · طبعة "+l.sourceReview.edition+" · ص "+l.fromPage+"–"+l.toPage:l?.sourceReview?.status==="skills-reviewed"?"مرجع مهارة الدرس: كتاب "+(StudySubjectNames[s]||s)+" 1448هـ · ص "+l.sourceReview.page+"–"+l.sourceReview.endPage+" · نسخة مراجعة":StudyBookSource.draft;
 write(c,wrap(c,note,WIDTH,12,false)[0]||note,RIGHT,86,12,false,"#607170","rtl");
 stroke(c,LEFT,1080,RIGHT,1080,border,1);write(c,"المذاكر الذكي",RIGHT,1084,13,true,accent,"rtl");write(c,index+" / "+total,LEFT,1084,13,false,ink,"ltr");
}
// Include genuine equation rules from the existing lesson bank, without importing generic concept labels as equations.
function enrich(s,l,mode,ss){
 if(mode!=="full"||l.g1s1)return ss; // g1s1 laws section already carries symbolic form + legend
 const rules=(LawBank[s]||[]).filter(x=>x.lesson===l.id&&typeof x.formula==="string"&&/[=≤≥≈∝]/.test(x.formula)&&x.formula!==x.title);
 if(!rules.length)return ss;
 const found=new Set();const rows=[];
 for(const x of rules){const key=x.formula.trim();if(found.has(key))continue;found.add(key);rows.push(textRow(x.title),...mathRows(key),textRow(x.description||""));}
 const result=[...ss];const source=result.findIndex(x=>x.kind==="source");result.splice(source>=0?source:result.length,0,section("ورقة قوانين الدرس","formula",rows));return result;
}
async function getSections(s,lessons,mode){StudyBookSource.assertAllowed();const g1s1=lessons.every(l=>l.g1s1),custom=!g1s1&&legacy.has(s)?await load("summary-"+s+"-v10.json"):null,extras=!g1s1&&!custom&&!lessons.every(l=>l.v13||l.topic)?await load("summary-extra-v10.json"):null;return lessons.map(l=>{if(custom&&!custom[l.id])throw Error("محتوى الدرس غير متاح: "+l.title);return {l,sections:enrich(s,l,mode,StudySummaryV12.sections(s,l,mode,baseSections(s,l,custom?.[l.id],extras,mode))).filter(x=>x.rows.length)}})}

async function render(s,lessons,mode="full",progress=()=>{},adapter,shouldCancel){
 if(!lessons.length)throw Error("حدد درسًا أولًا.");if(!["full","short","cram"].includes(mode))throw Error("نوع الملخص غير صالح.");
 if(!adapter)await fonts();adapter=adapter||adapterDefault();
 const t=theme(s);
 let plans=[],probe=adapter.create().getContext("2d");
 const raw=await getSections(s,lessons,mode);
 // PDF-only compaction: review Q+A in one card (no duplicated split cards),
 // per-lesson source cards collapse into one closing source card.
 let closingSource=null;
 const sections=raw.map(({l,sections:ss})=>({l,sections:ss.flatMap(x=>{
   if(x.kind==="source"){closingSource=closingSource||x;return[]}
   if(x.kind==="review")return[section(x.title,"example",x.rows.flatMap((r,i)=>[(i+1)+". "+r.review.prompt,"الإجابة: "+r.review.answer,...(r.review.explanation?[r.review.explanation]:[])]))];
   return[x]})}));
 if(mode==="cram"){
  const cw=355,cols=[RIGHT-cw,LEFT];let page={l:null,cards:[]},col=0,y=TOP;
  const push=(r,l)=>{if(y+r.h>BOTTOM){col++;y=TOP;if(col===2){plans.push(page);page={l,cards:[]};col=0}}if(!page.l)page.l=l;page.cards.push({r,x:cols[col],y});y+=r.h+8;};
  for(const {l,sections:ss} of sections){
   if(lessons.length>1)push(splitCards(probe,[section(l.title,"key",[])],cw,mode,BOTTOM-TOP)[0],l);
   for(const r of splitCards(probe,ss,cw,mode,BOTTOM-TOP))push(r,l);
  }
  if(closingSource)for(const r of splitCards(probe,[closingSource],cw,mode,BOTTOM-TOP))push(r,lessons.at(-1));
  if(page.cards.length)plans.push(page);
 }else{
  // Continuous flow across lessons (model-style): no page break per lesson.
  let page={l:lessons[0],cards:[]},y=TOP;
  const push=(r,l)=>{if(y+r.h>BOTTOM&&page.cards.length){plans.push(page);page={l,cards:[]};y=TOP}if(r.h>BOTTOM-TOP)throw Error("فقرة طويلة في "+l.title);page.cards.push({r,x:LEFT,y});y+=r.h+8;};
  if(mode==="full"&&lessons.length>1){
   const indexLesson={title:"فهرس الدروس المختارة",chapter:"دليل المراجعة"};
   const indexRows=lessons.map((l,i)=>({text:(i+1)+". "+l.title+" — "+l.chapter+(l.fromPage?" · ص"+l.fromPage+" من الكتاب":""),bullet:true}));
   page.l=indexLesson;
   for(const r of splitCards(probe,[section("الدروس","concept",indexRows)],WIDTH,mode,BOTTOM-TOP))push(r,indexLesson);
  }
  for(const {l,sections:ss} of sections){
   if(lessons.length>1)push(splitCards(probe,[section(l.title+(l.fromPage?" · ص"+l.fromPage+"–"+l.toPage+" من الكتاب":""),"key",[l.chapter||""])],WIDTH,mode,BOTTOM-TOP)[0],l);
   for(const r of splitCards(probe,ss,WIDTH,mode,BOTTOM-TOP))push(r,l);
  }
  if(closingSource)for(const r of splitCards(probe,[closingSource],WIDTH,mode,BOTTOM-TOP))push(r,lessons.at(-1));
  if(page.cards.length)plans.push(page);
 }
 const S=plans.length>50?1.35:1.75;
 let out=[];
 for(let i=0;i<plans.length;i++){
  if(shouldCancel&&shouldCancel()){const e=Error("cancelled");e.cancelled=true;throw e}
  const p=plans[i],canvas=adapter.create();canvas.width=Math.round(W*S);canvas.height=Math.round(H*S);const c=canvas.getContext("2d");c.scale(S,S);
  header(c,s,p.l,mode,i+1,plans.length,t,lessons.some(l=>l.topic));
  for(const {r,x,y} of p.cards)await drawCard(c,r,x,y,t,adapter);
  out.push(await adapter.jpeg(canvas));progress(i+1,plans.length);
  if(i%4===3)await new Promise(r=>setTimeout(r,0)); // let progress paint; keep UI responsive
 }
 return out;
}
globalThis.StudySummaryV10={render,theme,baseSections,splitCards,getSections};
})();
