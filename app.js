(function(){
"use strict";
const $=id=>document.getElementById(id);
const subjects=Object.entries(StudySubjectNames);
const catalog=globalThis.StudyCatalog;
const state={subject:subjects[0][0],ids:new Set(),selection:"lessons",mode:"full",kind:"summary",step:1,examCount:10,examType:"mixed",busy:false,url:null};
const lessons=()=>catalog[state.subject];
const selected=()=>{
 if(state.selection==="lessons")return lessons().filter(l=>state.ids.has(l.id));
 const a=Number($("from").value),b=Number($("to").value);
 return Number.isInteger(a)&&Number.isInteger(b)&&a>=1&&b>=a&&b<=maxPage()?lessons().filter(l=>StudyNewPages(state.subject,l,a,b)):[];
};
const isInteractive=()=>["interactive","diagnostic","challenge"].includes(state.kind);
const examAvailable=sel=>StudyExam.available(state.subject,sel,state.kind==="diagnostic"||state.kind==="challenge"?"mixed":state.examType,isInteractive());
const expanded=new Set();
const maxPage=()=>state.subject==="english"?101:Math.max(1,...lessons().map(l=>l.toPage));
function el(tag,cl,t){const e=document.createElement(tag);if(cl)e.className=cl;if(t!==undefined)e.textContent=t;return e;}
function normalize(s){return s.trim().replace(/[٠-٩]/g,c=>String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/[أإآ]/g,"ا").replace(/[\u064B-\u065F]/g,"");}
function renderSubjects(){
 $("subjects").replaceChildren();
 subjects.forEach(([id,label])=>{
  const b=el("button",id===state.subject?"subjectActive":"subjectIdle");b.type="button";b.setAttribute("aria-pressed",String(id===state.subject));
  const icon=el("img","subjectIcon");icon.src=globalThis.StudyProfile?.icon(id)||"./subject-"+id+".png";icon.alt="";icon.width=64;icon.height=64;const info=el("span","subjectInfo");info.append(el("strong","",label),el("small","",catalog[id].length+" "+(catalog[id][0]?.topic?"موضوع · "+StudyProfile.note(id):"درس")));const mark=el("span","subjectMark");mark.setAttribute("aria-hidden","true");b.append(icon,info,mark);b.onclick=()=>{if(state.busy)return;if(id===state.subject)return;state.subject=id;state.selection="lessons";state.ids.clear();expanded.clear();if(state.kind==="diagnostic")state.ids=new Set(lessons().map(l=>l.id));$("query").value="";$("from").value="";$("to").value="";hideResult();render();};$("subjects").append(b);
 });
}
function renderLessons(){
 const target=$("lesson-list");target.replaceChildren();const query=normalize($("query").value);const chapters=[...new Set(lessons().map(l=>l.chapter))];let any=false;
 chapters.forEach((chapter,index)=>{
  const group=lessons().filter(l=>l.chapter===chapter);const shown=group.filter(l=>normalize(l.title).includes(query)||l.id.includes(query));if(!shown.length)return;any=true;
  const block=el("details","chapter");block.open=!!query||expanded.has(chapter);block.ontoggle=()=>{if(!query){if(block.open)expanded.add(chapter);else expanded.delete(chapter);}};const head=el("summary","chapterHead");head.append(el("h3","",String(index+1)+". "+chapter));
  const all=group.every(l=>state.ids.has(l.id));const b=el("button","textButton",all?"إلغاء الفصل":"تحديد الفصل");b.type="button";b.onclick=e=>{e?.preventDefault();e?.stopPropagation();if(state.busy)return;const allNow=group.every(l=>state.ids.has(l.id));group.forEach(l=>allNow?state.ids.delete(l.id):state.ids.add(l.id));renderLessons();update();};head.append(b);block.append(head);
  shown.forEach(l=>{
   const label=el("label",state.ids.has(l.id)?"lessonChecked":"lesson");const check=el("input");check.type="checkbox";check.checked=state.ids.has(l.id);check.disabled=state.busy;
   check.onchange=()=>{check.checked?state.ids.add(l.id):state.ids.delete(l.id);label.className=check.checked?"lessonChecked":"lesson";update();b.textContent=group.every(x=>state.ids.has(x.id))?"إلغاء الفصل":"تحديد الفصل";};
   const name=el("span","lessonName");name.append(el("strong","",l.title),el("small","",l.topic?"مراجعة تأسيسية":"الدرس "+l.id+" · "+(l.text?"مرجع صفحات ":"الصفحات ")+l.fromPage+"–"+l.toPage));label.append(check,name);block.append(label);
  });target.append(block);
 });
 if(!any)target.append(el("p","empty","لا توجد نتائج مطابقة."));
}
function update(){
 const topicOnly=lessons().every(l=>l.topic);$("by-pages").hidden=topicOnly;if(topicOnly)state.selection="lessons";
 const sel=selected(),pages=sel.reduce((n,l)=>n+l[state.mode],0);
 const cram=state.kind==="cram",diagnostic=state.kind==="diagnostic",challenge=state.kind==="challenge",interactive=isInteractive(),exam=state.kind==="exam"||interactive,available=examAvailable(sel),count=Math.min(diagnostic?Math.max(12,sel.length):state.examCount,available);
 $("cram-options").hidden=!cram;
 $("open-type").hidden=interactive;
 for(const b of $("exam-types").querySelectorAll("button")){b.className=b.dataset.type===state.examType?"modeActive":"mode";b.setAttribute("aria-pressed",String(b.dataset.type===state.examType));}
 $("summary-options").hidden=exam||cram;$("exam-options").hidden=!exam||diagnostic;$("diagnostic-options").hidden=!diagnostic;$("challenge-options").hidden=!challenge;$("exam-types").hidden=challenge;$("exam-types").previousElementSibling.hidden=challenge;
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
 $("generate").textContent=state.busy?"جاري تجهيز الملف...":interactive?"ابدأ الاختبار":exam?"إنشاء الاختبار PDF":cram?"إنشاء زنقة PDF":"إنشاء الملخص PDF";
 $("by-lessons").classList.toggle("on",state.selection==="lessons");$("by-pages").classList.toggle("on",state.selection==="pages");
 $("lesson-picker").hidden=state.selection!=="lessons";$("page-picker").hidden=state.selection!=="pages";
 $("from").max=$("to").max=String(maxPage());$("page-note").textContent=["arabic","english","history"].includes(state.subject)?"الأرقام مرجعية بحسب الفهارس المتاحة؛ في الكفايات والإنجليزي يختار التطبيق موضوعات الدرس أو الوحدة المرتبطة. إذا اختلف ترقيم كتابك اختر حسب الدروس.":"استخدم رقم الصفحة المطبوع في الكتاب. يختار التطبيق الدروس التي تتقاطع مع تحديدك.";
 $("full").className=state.mode==="full"?"modeActive":"mode";$("short").className=state.mode==="short"?"modeActive":"mode";
 $("page-lessons").replaceChildren(...sel.map(l=>el("span","",l.title)));
 $("flow-subject").hidden=state.step!==1;$("flow-lessons").hidden=state.step!==2;$("flow-options").hidden=state.step!==3;
 $("wizard-prev").hidden=state.step===1;$("wizard-prev").disabled=state.busy;$("wizard-next").hidden=state.step===3;$("wizard-next").disabled=state.step===2&&!sel.length;
 for(const [i,id] of ["wizard-one","wizard-two","wizard-three"].entries())$(id).className=i+1===state.step?"currentStep":i+1<state.step?"completeStep":"";
 if(sel.length&&state.step>=2&&globalThis.StudyNav&&["summary","exam","interactive","cram","diagnostic","challenge"].includes(StudyNav.current()))StudyDashboard.remember(snapshot());

}
function render(){renderSubjects();renderLessons();update();}
function hideResult(){if(state.url){URL.revokeObjectURL(state.url);state.url=null;}$("result").hidden=true;$("preview").removeAttribute("src");}
function error(t){$("error").textContent=t;$("error").hidden=!t;}
function setMode(m){if(!state.busy){state.mode=m;update();}}
function setSelection(s){if(!state.busy){state.selection=s;update();}}
const titles={summary:["الملخصات","حدد المادة ثم الدروس ونوع الملخص."],exam:["اختبار PDF","ورقة تدريبية للطباعة مع الحلول."],interactive:["اختبار تفاعلي","تدرب وشاهد شرح إجاباتك بعد الاختبار."],cram:["زنقة","مراجعة مركزة في ملف PDF قصير."],diagnostic:["تحديد المستوى","اختبر نفسك لتحديد الدروس التي تحتاج إلى مراجعتها."],challenge:["محاكاة الاختبار النهائي","اختبار تدريبي مؤقت من الدروس المختارة."]};
function kind(k){if(state.busy)return;state.kind=k;state.step=1;if(k==="exam"&&state.examCount>60)state.examCount=60;if(["interactive","diagnostic","challenge"].includes(k)&&state.examType==="open")state.examType="mixed";if(k==="challenge"){state.examType="mixed";state.examCount=30;}if(k==="diagnostic"){state.examType="mixed";state.selection="lessons";state.ids=new Set(lessons().map(l=>l.id));}hideResult();error("");$("flow-title").textContent=titles[k][0];$("flow-description").textContent=titles[k][1];render();}
function snapshot(){return {kind:state.kind,subject:state.subject,ids:[...state.ids],selection:state.selection,from:$("from").value,to:$("to").value,mode:state.mode,examCount:state.examCount,examType:state.examType,step:state.step,title:titles[state.kind][0]};}
function setTarget(s,ids,k){if(!catalog[s])return;state.subject=s;state.kind=k||state.kind;state.selection="lessons";state.ids=new Set(ids.length?ids:state.kind==="diagnostic"?catalog[s].map(l=>l.id):[]);expanded.clear();$("query").value="";$("from").value="";$("to").value="";state.step=2;render();}
function restore(d){if(!d||!catalog[d.subject]||!titles[d.kind])return;StudyNav.go(d.kind);state.subject=d.subject;state.ids=new Set((d.ids||[]).filter(id=>catalog[d.subject].some(l=>l.id===id)));state.selection=d.selection==="pages"?"pages":"lessons";$("from").value=d.from||"";$("to").value=d.to||"";state.mode=d.mode==="short"?"short":"full";state.examCount=Number(d.examCount)||10;state.examType=["mixed","mc","tf","open"].includes(d.examType)?d.examType:"mixed";state.step=Math.max(1,Math.min(3,Number(d.step)||2));render();}
function openLesson(s,id){StudyNav.go("summary");setTarget(s,[id],"summary");state.step=3;update();}
$("wizard-next").onclick=()=>{if(state.step===2&&!selected().length)return;state.step=Math.min(3,state.step+1);update();window.scrollTo({top:0,behavior:"smooth"});};
$("wizard-prev").onclick=()=>{if(state.busy)return;state.step=Math.max(1,state.step-1);hideResult();update();window.scrollTo({top:0,behavior:"smooth"});};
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
 const clean=[];for(const b64 of pages){const bytes=StudyPDF.base64(b64); const dims=StudyPDF.jpegSize(bytes);if(dims.width/dims.height<.69||dims.width/dims.height>.72){clean.push(bytes);continue;}const blob=new Blob([bytes],{type:"image/jpeg"});const bitmap=typeof createImageBitmap==="function"?await createImageBitmap(blob):await new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(blob);img.onload=()=>{URL.revokeObjectURL(url);resolve(img);};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error("تعذر قراءة الصفحة"));};img.src=url;});const canvas=document.createElement("canvas");canvas.width=bitmap.width;canvas.height=bitmap.height;const ctx=canvas.getContext("2d");ctx.drawImage(bitmap,0,0);bitmap.close?.();ctx.fillStyle="#fff";ctx.fillRect(canvas.width*535/794,canvas.height*1076/1123,canvas.width*259/794,canvas.height*47/1123);const cleaned=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("تعذر تجهيز الصفحة")),"image/jpeg",.94));clean.push(new Uint8Array(await cleaned.arrayBuffer()));}return clean;
}
$("study-form").onsubmit=async e=>{
 e.preventDefault();if(state.busy||state.step!==3)return;const sel=selected();if(!sel.length)return;
 const mode=state.mode,subject=state.subject,exam=state.kind==="exam",cram=state.kind==="cram";error("");
 if(isInteractive()){hideResult();const k=state.kind;const qs=StudyExam.select(subject,sel,k==="diagnostic"?Math.max(12,sel.length):state.examCount,k==="diagnostic"||k==="challenge"?"mixed":state.examType,true);if(qs.length)StudyInteractive.start(qs,false,{mode:k,minutes:k==="challenge"?Number($("challenge-time").value)||30:null});return;}hideResult();state.busy=true;renderLessons();update();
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
  async function worker(){while(idx<sel.length){const i=idx++;groups[i]=sel[i].text?await StudyTextSummary.render(subject,sel[i],mode):await loadLesson(sel[i],mode);done++;$("bar").style.width=String(100*done/sel.length)+"%";$("status").textContent="تم تجهيز "+done+" من "+sel.length+" درس";}}
  await Promise.all(Array.from({length:Math.min(4,sel.length)},worker));
  pages=groups.flat();}
  const blob=StudyPDF.makePdf(pages);state.url=URL.createObjectURL(blob);
  $("download").href=$("open").href=state.url;$("download").download="smart-study-"+(exam?"exam-":cram?"cram-":"summary-")+subject+".pdf";
  $("preview").src=state.url;$("result-title").textContent=exam?"اختبارك جاهز":cram?"زنقة جاهزة":"ملخصك جاهز";$("result-info").textContent=(exam?questionCount+" سؤال · ":sel.length+" درس · ")+pages.length+" صفحة PDF";
  $("result").hidden=false;$("status").textContent="الملف جاهز للتحميل.";
  $("result").scrollIntoView({behavior:"smooth",block:"start"});
 }catch(err){error(err.message||"تعذر إنشاء الملف.");$("status").textContent="";}
 finally{state.busy=false;$("progress").hidden=true;renderLessons();update();}
};
window.addEventListener("pagehide",()=>{if(state.url)URL.revokeObjectURL(state.url);});
globalThis.StudyFlow={enter:kind,busy:()=>state.busy,setTarget,restore,openLesson};
render();StudyNav.go(globalThis.StudyGroup?.inviteCode()?"group":location.hash.slice(1)||"home",true,false);
})();
