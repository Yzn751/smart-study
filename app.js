(function(){
"use strict";
const $=id=>document.getElementById(id);
const subjects=[["math","الرياضيات","∑"],["physics","الفيزياء","⚛"],["chemistry","الكيمياء","⚗"],["biology","الأحياء","◈"]];
const catalog=globalThis.StudyCatalog;
const state={subject:"math",ids:new Set(),selection:"lessons",mode:"full",kind:"summary",examCount:10,examType:"mixed",busy:false,url:null};
const lessons=()=>catalog[state.subject];
const selected=()=>{
 if(state.selection==="lessons")return lessons().filter(l=>state.ids.has(l.id));
 const a=Number($("from").value),b=Number($("to").value);
 return Number.isInteger(a)&&Number.isInteger(b)&&a>=1&&b>=a&&b<=maxPage()?lessons().filter(l=>l.fromPage<=b&&l.toPage>=a):[];
};
const examAvailable=sel=>StudyExam.available(state.subject,sel,state.examType,state.kind==="interactive");
const maxPage=()=>Math.max(...lessons().map(l=>l.toPage));
function el(tag,cl,t){const e=document.createElement(tag);if(cl)e.className=cl;if(t!==undefined)e.textContent=t;return e;}
function normalize(s){return s.trim().replace(/[٠-٩]/g,c=>String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/[أإآ]/g,"ا").replace(/[\u064B-\u065F]/g,"");}
function renderSubjects(){
 $("subjects").replaceChildren();
 subjects.forEach(([id,label,symbol])=>{
  const b=el("button",id===state.subject?"subjectActive":"subjectIdle");b.type="button";b.setAttribute("aria-pressed",String(id===state.subject));
  b.append(el("span","symbol",symbol),el("strong","",label));b.onclick=()=>{if(state.busy)return;if(id===state.subject)return;state.subject=id;state.ids.clear();$("query").value="";$("from").value="";$("to").value="";hideResult();render();};$("subjects").append(b);
 });
}
function renderLessons(){
 const target=$("lesson-list");target.replaceChildren();const query=normalize($("query").value);const chapters=[...new Set(lessons().map(l=>l.chapter))];let any=false;
 chapters.forEach((chapter,index)=>{
  const group=lessons().filter(l=>l.chapter===chapter);const shown=group.filter(l=>normalize(l.title).includes(query)||l.id.includes(query));if(!shown.length)return;any=true;
  const block=el("div","chapter");const head=el("div","chapterHead");head.append(el("h3","",String(index+1)+". "+chapter));
  const all=group.every(l=>state.ids.has(l.id));const b=el("button","textButton",all?"إلغاء الفصل":"تحديد الفصل");b.type="button";b.onclick=()=>{if(state.busy)return;const allNow=group.every(l=>state.ids.has(l.id));group.forEach(l=>allNow?state.ids.delete(l.id):state.ids.add(l.id));renderLessons();update();};head.append(b);block.append(head);
  shown.forEach(l=>{
   const label=el("label",state.ids.has(l.id)?"lessonChecked":"lesson");const check=el("input");check.type="checkbox";check.checked=state.ids.has(l.id);check.disabled=state.busy;
   check.onchange=()=>{check.checked?state.ids.add(l.id):state.ids.delete(l.id);label.className=check.checked?"lessonChecked":"lesson";update();b.textContent=group.every(x=>state.ids.has(x.id))?"إلغاء الفصل":"تحديد الفصل";};
   const name=el("span","lessonName");name.append(el("strong","",l.title),el("small","","الدرس "+l.id+" · الصفحات "+l.fromPage+"–"+l.toPage));label.append(check,name);block.append(label);
  });target.append(block);
 });
 if(!any)target.append(el("p","empty","لا توجد نتائج مطابقة."));
}
function update(){
 const sel=selected(),pages=sel.reduce((n,l)=>n+l[state.mode],0);
 const cram=state.kind==="cram",exam=state.kind==="exam"||state.kind==="interactive",interactive=state.kind==="interactive",available=examAvailable(sel),count=Math.min(state.examCount,available);
 $("study-summary").className=state.kind==="summary"?"modeActive":"mode";
 $("study-exam").className=state.kind==="exam"?"modeActive":"mode";
 $("study-interactive").className=interactive?"modeActive":"mode";
 $("study-cram").className=cram?"modeActive":"mode";
 $("cram-options").hidden=!cram;
 $("open-type").hidden=interactive;
 for(const b of $("exam-types").querySelectorAll("button")){b.className=b.dataset.type===state.examType?"modeActive":"mode";b.setAttribute("aria-pressed",String(b.dataset.type===state.examType));}
 $("summary-options").hidden=exam||cram;$("exam-options").hidden=!exam;
 for(const b of $("exam-counts").querySelectorAll("button")){
  b.hidden=Number(b.dataset.count)>60&&!interactive;
  b.className=Number(b.dataset.count)===state.examCount?"modeActive":"mode";
  b.setAttribute("aria-pressed",String(Number(b.dataset.count)===state.examCount));
 }
 const note=available===0?"حدد درسًا أو أكثر.":("المتاح في التحديد "+available+" سؤالًا. ")+(sel.length>count?"الاختبار عينة من الدروس المحددة، وقد لا يشملها جميعًا. ":"")+(interactive?"التصحيح والنتيجة بعد الحل، وتحفظ الأخطاء على هذا الجهاز.":"الحلول والخطوات في صفحات الإجابات في نهاية الملف.");
 $("exam-note").textContent=note;
 $("lesson-count").textContent=sel.length+" درس";
 $("selection-count").textContent=exam?sel.length+" درس · "+count+" سؤال":cram?sel.length+" درس · مراجعة سريعة":sel.length+" درس · "+pages+" صفحة PDF";
 $("select-all").textContent=state.ids.size===lessons().length?"إلغاء الكل":"تحديد الكل";
 $("generate").disabled=state.busy||sel.length===0||(exam&&count===0);
 $("generate").textContent=state.busy?"جاري تجهيز الملف...":interactive?"ابدأ الاختبار":exam?"إنشاء الاختبار PDF":cram?"إنشاء زنقة كلب PDF":"إنشاء الملخص PDF";
 $("by-lessons").classList.toggle("on",state.selection==="lessons");$("by-pages").classList.toggle("on",state.selection==="pages");
 $("lesson-picker").hidden=state.selection!=="lessons";$("page-picker").hidden=state.selection!=="pages";
 $("from").max=$("to").max=String(maxPage());
 $("full").className=state.mode==="full"?"modeActive":"mode";$("short").className=state.mode==="short"?"modeActive":"mode";
 $("page-lessons").replaceChildren(...sel.map(l=>el("span","",l.title)));
}
function render(){renderSubjects();renderLessons();update();}
function hideResult(){if(state.url){URL.revokeObjectURL(state.url);state.url=null;}$("result").hidden=true;$("preview").removeAttribute("src");}
function error(t){$("error").textContent=t;$("error").hidden=!t;}
function setMode(m){if(!state.busy){state.mode=m;update();}}
function setSelection(s){if(!state.busy){state.selection=s;update();}}
function kind(k){if(state.busy)return;state.kind=k;if(k==="exam"&&state.examCount>60)state.examCount=60;if(k==="interactive"&&state.examType==="open")state.examType="mixed";hideResult();error("");update();}
$("study-cram").onclick=()=>kind("cram");
$("study-summary").onclick=()=>kind("summary");$("study-exam").onclick=()=>kind("exam");$("study-interactive").onclick=()=>kind("interactive");
for(const b of $("exam-types").querySelectorAll("button"))b.onclick=()=>{if(state.busy)return;state.examType=b.dataset.type;update();};
for(const b of $("exam-counts").querySelectorAll("button"))b.onclick=()=>{if(state.busy)return;state.examCount=Number(b.dataset.count);update();};
$("full").onclick=()=>setMode("full");$("short").onclick=()=>setMode("short");
$("by-lessons").onclick=()=>setSelection("lessons");$("by-pages").onclick=()=>setSelection("pages");
$("query").oninput=renderLessons;$("from").oninput=$("to").oninput=update;
$("select-all").onclick=()=>{if(state.busy)return;state.ids=state.ids.size===lessons().length?new Set():new Set(lessons().map(l=>l.id));renderLessons();update();};
async function loadLesson(l,mode){
 const r=await fetch("./"+l.file);if(!r.ok)throw Error("تعذر تحميل درس "+l.id+"؛ أعد المحاولة.");
 const d=await r.json();const pages=d[mode];
 if(!Array.isArray(pages)||pages.length!==l[mode])throw Error("ملف الدرس غير مكتمل.");
 return pages.map(StudyPDF.base64);
}
$("study-form").onsubmit=async e=>{
 e.preventDefault();if(state.busy)return;const sel=selected();if(!sel.length)return;
 const mode=state.mode,subject=state.subject,exam=state.kind==="exam",cram=state.kind==="cram";error("");
 if(state.kind==="interactive"){hideResult();const qs=StudyExam.select(subject,sel,state.examCount,state.examType,true);if(qs.length)StudyInteractive.start(qs);return;}hideResult();state.busy=true;renderLessons();update();
 $("progress").hidden=false;$("bar").style.width="0%";$("status").textContent="تحميل صفحات الدروس...";
 try{
  let pages,questionCount=0;
  if(cram){
   $("status").textContent="تجهيز أهم النقاط للمراجعة السريعة...";
   pages=await StudyCram.render(subject,sel);
   $("bar").style.width="100%";
  }else if(exam){
   $("status").textContent="ترتيب الأسئلة وتجهيز نموذج الإجابة...";
   const qs=StudyExam.select(subject,sel,state.examCount,state.examType,false);questionCount=qs.length;
   pages=await StudyExam.render(subject,qs);
   $("bar").style.width="100%";
  }else{
  let done=0,idx=0;const groups=new Array(sel.length);
  async function worker(){while(idx<sel.length){const i=idx++;groups[i]=await loadLesson(sel[i],mode);done++;$("bar").style.width=String(100*done/sel.length)+"%";$("status").textContent="تم تجهيز "+done+" من "+sel.length+" درس";}}
  await Promise.all(Array.from({length:Math.min(4,sel.length)},worker));
  pages=groups.flat();}
  const blob=StudyPDF.makePdf(pages);state.url=URL.createObjectURL(blob);
  $("download").href=$("open").href=state.url;$("download").download="smart-study-"+(exam?"exam-":cram?"cram-":"summary-")+subject+".pdf";
  $("preview").src=state.url;$("result-title").textContent=exam?"اختبارك جاهز":cram?"زنقة كلب جاهزة":"ملخصك جاهز";$("result-info").textContent=(exam?questionCount+" سؤال · ":sel.length+" درس · ")+pages.length+" صفحة PDF";
  $("result").hidden=false;$("status").textContent="الملف جاهز للتحميل.";
  $("result").scrollIntoView({behavior:"smooth",block:"start"});
 }catch(err){error(err.message||"تعذر إنشاء الملف.");$("status").textContent="";}
 finally{state.busy=false;$("progress").hidden=true;renderLessons();update();}
};
window.addEventListener("pagehide",()=>{if(state.url)URL.revokeObjectURL(state.url);});
render();
})();
