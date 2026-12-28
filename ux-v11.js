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
function content(target,str){
 const re=/\[\[M:([^\]]+)\]\]|\[\[D:([^\]]+)\]\]|\[\[([^\]]+?)::([^\]]+?)\]\]/g;let i=0;
 for(const m of String(str).matchAll(re)){target.append(document.createTextNode(str.slice(i,m.index)));if(m[1]||m[2]){const a=matrix(m[1]||m[2]);if(a){const grid=el("span","matrixGrid"+(m[2]?" determinant":""));grid.dir="ltr";grid.style.gridTemplateColumns="repeat("+a[0].length+",minmax(24px,auto))";grid.setAttribute("aria-label",a.map((r,i)=>"صف "+(i+1)+": "+r.join("، ")).join("؛ "));a.flat().forEach(v=>grid.append(el("span","matrixCell",v)));target.append(grid)}else target.append(document.createTextNode(m[0]));}else{const f=el("span","readerFraction");f.dir="ltr";f.append(el("span","",m[3]),el("span","",m[4]));target.append(f)}i=m.index+m[0].length;}
 target.append(document.createTextNode(String(str).slice(i)));return target;
}
globalThis.StudyUX={el,count,modal,visit,favorite,quick,button,subjectIcon,content,matrix};
})();
