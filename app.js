(function(){
"use strict";
const $=id=>document.getElementById(id);
const subjects=Object.entries(StudySubjectNames),countText=StudyUX.count;
const catalog=globalThis.StudyCatalog;
const state={subject:subjects[0][0],ids:new Set(),selection:"lessons",mode:"full",kind:"summary",step:1,examCount:10,examType:"mixed",busy:false,url:null,gen:0};
const lessons=()=>catalog[state.subject];
const selected=()=>{
 if(state.selection==="lessons")return lessons().filter(l=>state.ids.has(l.id));
 const a=Number($("from").value),b=Number($("to").value);
 return Number.isInteger(a)&&Number.isInteger(b)&&a>=1&&b>=a&&b<=maxPage()?lessons().filter(l=>StudyNewPages(state.subject,l,a,b)):[];
};
const isInteractive=()=>["interactive","diagnostic","challenge"].includes(state.kind);
const examAvailable=sel=>StudyExam.available(state.subject,sel,state.kind==="diagnostic"||state.kind==="challenge"?"mixed":state.examType,isInteractive());
const expanded=new Set();
const indexedSecondMath=()=>state.subject==="p2-math"&&lessons().some(l=>l.sourceReview?.status==="toc-draft");
const maxPage=()=>indexedSecondMath()?160:state.subject==="p1-science"&&lessons().some(l=>l.sourceReview?.status==="skills-reviewed")?108:state.subject==="p1-math"&&lessons().some(l=>l.sourceReview?.status==="skills-reviewed")?136:state.subject==="chemistry"?295:state.subject==="english"?101:Math.max(1,...lessons().filter(l=>!l.historicalDraft).map(l=>l.toPage));
function chemistryShortcut(host,lessonScreen=false){
 if(!host)return;
 host.replaceChildren();const p=StudyProfile.profile, available=p.stage==="secondary"&&p.grade===2&&p.term===1&&StudyCurriculum.list(p).includes("chemistry");
 host.hidden=!available||(catalog.chemistry||[]).some(l=>l.sourceReview?.status==="book-verified")||(lessonScreen&&!/^(?:g2-)?chemistry$/.test(state.subject));
 if(host.hidden)return;
 const full=catalog.chemistry&&catalog.chemistry.length===28;
 if(lessonScreen&&full){host.append(el("strong","","فهرس مسودة الكيمياء 2-1 · 7 فصول · 28 درسًا"),el("p","note","اختر الدروس مباشرة، أو أدخل أرقام الصفحات المطبوعة من الكتاب. ترقيم الصفحات استرشادي وغير موثق مقابل صفحات طبعة 1448."));return;}
 const label=p.term===1?"فتح كتاب الكيمياء 2-1 كاملًا":"فتح كتاب الكيمياء 2-1 (الفصل الأول)";
 host.append(el("strong","","فهرس مسودة الكيمياء 2-1 · 7 فصول · 28 درسًا"),el("p","note",p.term===1?"عرض الفهرس الكامل دون تقييد الفصول؛ لا تُحذف بيانات المذاكرة.":"الكتاب المتاح يخص الفصل الأول. فتحه يغيّر الفصل الدراسي إلى الأول دون حذف بيانات الفصل الثاني."),StudyUX.button(label,()=>StudySchoolScope.openChemistryBook(),"secondary"));
}
function el(tag,cl,t){const e=document.createElement(tag);if(cl)e.className=cl;if(t!==undefined)e.textContent=t;return e;}
function normalize(s){return s.trim().replace(/[٠-٩]/g,c=>String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/[أإآ]/g,"ا").replace(/[\u064B-\u065F]/g,"");}
function renderSubjects(){
 $("subjects").replaceChildren();chemistryShortcut($("book-shortcut"));
 const quick=$("quick-subjects");quick.replaceChildren();const q=StudyUX.quick();
 for(const [label,ids] of [["المواد الأخيرة",q.recent],["المفضلة",q.favorites]]){const valid=ids.filter(id=>catalog[id]);if(!valid.length)continue;const row=el("div","quickRow");row.append(el("strong","",label));for(const id of valid){row.append(StudyUX.button(StudySubjectNames[id],()=>{chooseSubject(id);state.step=2;render()}));}quick.append(row)}
 function chooseSubject(id){if(state.busy)return;StudyUX.visit(id);state.subject=id;state.selection="lessons";state.ids.clear();expanded.clear();if(state.kind==="diagnostic")state.ids=new Set(lessons().map(l=>l.id));$("query").value="";$("from").value="";$("to").value="";hideResult();render();}
 subjects.forEach(([id,label])=>{
  const b=el("button",id===state.subject?"subjectActive":"subjectIdle");b.type="button";b.setAttribute("aria-pressed",String(id===state.subject));
  const icon=StudyUX.subjectIcon(id,label);const info=el("span","subjectInfo");info.append(el("strong","",label),el("small","",countText(catalog[id].length,catalog[id][0]?.topic?"topic":"lesson")+(catalog[id][0]?.topic?" · "+StudyProfile.note(id):"")));const mark=el("span","subjectMark");mark.setAttribute("aria-hidden","true");b.append(icon,info,mark);b.onclick=()=>chooseSubject(id);
  const wrap=el("div","subjectWrap");wrap.append(b);const fav=StudyUX.button(q.favorites.includes(id)?"★":"☆",()=>{StudyUX.favorite(id);renderSubjects()},"favoriteButton");fav.setAttribute("aria-label",(q.favorites.includes(id)?"إزالة من المفضلة: ":"إضافة إلى المفضلة: ")+label);fav.setAttribute("aria-pressed",String(q.favorites.includes(id)));wrap.append(fav);$("subjects").append(wrap);
 });
}
function renderLessons(){
 const topicOnly=lessons().every(l=>l.topic),indexed=lessons().some(l=>l.v13?.source);$("lesson-heading").textContent=(lessons().some(l=>l.sourceReview?.status==="skills-reviewed")?"حدد الدروس أو الصفحات · مرجع مهارات الكتاب":indexedSecondMath()?"حدد الدروس أو الصفحات · فهرس طبعة 1448 (قيد التدقيق)":indexed?"حدد الفصول والدروس · فهرس استرشادي":topicOnly?"الموضوعات المتاحة · فهرس الكتاب غير متوفر":"حدد الدروس أو الصفحات")+" · "+StudySubjectNames[state.subject];chemistryShortcut($("book-lesson-info"),true);
 const sourceHost=$("book-lesson-info"),schoolProfile=StudyProfile.profile;
 if(/-islamic$/.test(state.subject)){sourceHost.hidden=false;sourceHost.replaceChildren(el("strong","","حالة مطابقة الكتاب"),el("p","note",StudyBookSource.notice));}
 const scopeButton=document.getElementById("lesson-school-scope");if(scopeButton){scopeButton.textContent=topicOnly&&!indexed?"تحديد موضوعات المراجعة حسب توزيع مدرستي":"تحديد الفصول حسب توزيع مدرستي";scopeButton.onclick=()=>StudySchoolScope.show(state.subject);}
 const target=$("lesson-list");target.replaceChildren();const query=normalize($("query").value);const chapters=[...new Set(lessons().map(l=>l.chapter))];let any=false;
 chapters.forEach((chapter,index)=>{
  const group=lessons().filter(l=>l.chapter===chapter);const shown=group.filter(l=>normalize(l.title).includes(query)||l.id.includes(query));if(!shown.length)return;any=true;
  const block=el("details","chapter");block.open=!!query||expanded.has(chapter)||((state.subject==="chemistry"||indexed)&&index===0);block.ontoggle=()=>{if(!query){if(block.open)expanded.add(chapter);else expanded.delete(chapter);}};const head=el("summary","chapterHead");head.append(el("h3","",(group.every(l=>l.topic)?"":(group[0].id.match(/^(\d+)-/)?.[1]||index+1)+". ")+chapter),el("span","note chapterCount",countText(group.length,"lesson")+(group.every(l=>l.topic)?"":" · ص "+group[0].fromPage+"–"+group.at(-1).toPage)));
  const all=group.every(l=>state.ids.has(l.id));const b=el("button","textButton",all?(topicOnly&&!indexed?"إلغاء تحديد الموضوعات":"إلغاء الفصل"):(topicOnly&&!indexed?"تحديد الموضوعات":"تحديد الفصل"));b.type="button";b.onclick=e=>{e?.preventDefault();e?.stopPropagation();if(state.busy)return;const allNow=group.every(l=>state.ids.has(l.id));group.forEach(l=>allNow?state.ids.delete(l.id):state.ids.add(l.id));renderLessons();update();};head.append(b);block.append(head);
  shown.forEach(l=>{
   const label=el("label",state.ids.has(l.id)?"lessonChecked":"lesson");const check=el("input");check.type="checkbox";check.checked=state.ids.has(l.id);check.disabled=state.busy;
   check.onchange=()=>{check.checked?state.ids.add(l.id):state.ids.delete(l.id);label.className=check.checked?"lessonChecked":"lesson";update();b.textContent=group.every(x=>state.ids.has(x.id))?(topicOnly&&!indexed?"إلغاء تحديد الموضوعات":"إلغاء الفصل"):(topicOnly&&!indexed?"تحديد الموضوعات":"تحديد الفصل");};
   const name=el("span","lessonName");name.append(el("strong","",l.title),el("small",l.sourceReview?.status==="index-draft"?"sourceIndexDraft":"",l.sourceReview?.status==="book-verified"?"مبني على الكتاب · "+l.sourceReview.edition+" · ص "+l.fromPage+"–"+l.toPage:l.sourceReview?.status==="skills-reviewed"?"مرجع مهارة الدرس · ص "+l.fromPage+"–"+l.toPage:l.sourceReview?.status==="index-draft"?"فهرس 1448 · صفحات غير متحققة · مسودة":l.sourceReview?.status==="toc-draft"?"مرجع الفهرس · ص "+l.fromPage+"–"+l.toPage+" · مسودة":"غير موثق مقابل الكتاب · الدرس "+l.id+" · "+(l.text?"مرجع صفحات ":"الصفحات ")+l.fromPage+"–"+l.toPage));label.append(check,name);block.append(label);
  });target.append(block);
 });
 if(!any){target.append(el("p","empty","لا توجد نتائج مطابقة."),StudyUX.button("مسح البحث",()=>{$("query").value="";renderLessons()}));}
}
function update(){
 const topicOnly=lessons().every(l=>l.topic);$("by-pages").hidden=topicOnly;$("by-lessons").textContent=topicOnly&&!lessons().some(l=>l.v13?.source)?"حسب الموضوعات":"حسب الدروس";if(topicOnly)state.selection="lessons";
 const sel=selected(),pages=sel.reduce((n,l)=>n+(l[state.mode]||l.short||1),0);
 const cram=state.kind==="cram",diagnostic=state.kind==="diagnostic",challenge=state.kind==="challenge",interactive=isInteractive(),exam=state.kind==="exam"||interactive,available=examAvailable(sel),limit=interactive?available:Math.min(60,available);
 if(exam&&state.examCount!==9999&&(state.examCount>limit||state.examCount<1))state.examCount=limit||10;
 const count=Math.min(diagnostic?Math.max(12,sel.length):state.examCount,limit);
 $("cram-options").hidden=!cram;
 $("open-type").hidden=interactive;
 for(const b of $("exam-types").querySelectorAll("button")){b.className=b.dataset.type===state.examType?"modeActive":"mode";b.setAttribute("aria-pressed",String(b.dataset.type===state.examType));}
 $("summary-options").hidden=exam||cram;$("exam-options").hidden=!exam||diagnostic;$("diagnostic-options").hidden=!diagnostic;$("challenge-options").hidden=!challenge;$("exam-types").hidden=challenge;$("exam-types").previousElementSibling.hidden=challenge;
 for(const b of $("exam-counts").querySelectorAll("button")){
  const n=Number(b.dataset.count);b.hidden=n!==9999&&(n>limit||!limit);b.disabled=!limit||(n!==9999&&n>limit);b.textContent=n===9999?(limit<available?"أقصى عدد ("+limit+")":"كل المتاح ("+available+")"):countText(n,"question");
  b.className=(Number(b.dataset.count)===state.examCount||(Number(b.dataset.count)===9999&&count===limit&&!Array.from($("exam-counts").children).some(x=>Number(x.dataset.count)===state.examCount)))?"modeActive":"mode";
  b.setAttribute("aria-pressed",String(b.className==="modeActive"));
 }
 const note=available===0?"لا توجد أسئلة لهذا التحديد. اختر درسًا أو نوعًا آخر.":("المتاح في التحديد: "+countText(available,"question")+". "+(!interactive&&available>60?"حد التصدير 60 سؤالًا في الملف. ":""))+(sel.length>count?"الاختبار عينة من الدروس المحددة، وقد لا يشملها جميعًا. ":"")+(interactive?"في التدريب يظهر التصحيح بعد كل إجابة؛ في المحاكاة والتحديد تظهر النتيجة بعد الانتهاء.":"الحلول والخطوات في صفحات الإجابات في نهاية الملف.");
 $("exam-note").textContent=note+(exam?" · بنك الأسئلة السابق غير مراجع مقابل طبعة الكتاب.":"");
 $("lesson-count").textContent=countText(sel.length,"lesson");
 $("selection-count").textContent=exam?countText(sel.length,"lesson")+" · "+countText(count,"question"):cram?countText(sel.length,"lesson")+" · مراجعة سريعة":countText(sel.length,"lesson")+" · قراءة أو تصدير PDF";
 $("select-all").textContent=state.ids.size===lessons().length?"إلغاء الكل":"تحديد الكل";
 $("generate").disabled=state.busy||sel.length===0||(exam&&count===0);
 $("read-summary").hidden=exam;$("read-summary").disabled=!sel.length;$("generate").textContent=state.busy?"جاري تجهيز الملف...":interactive?"ابدأ الاختبار":exam?"إنشاء الاختبار PDF":cram?"تصدير زنقة PDF":"تصدير PDF";
 $("by-lessons").classList.toggle("on",state.selection==="lessons");$("by-pages").classList.toggle("on",state.selection==="pages");
 $("lesson-picker").hidden=state.selection!=="lessons";$("page-picker").hidden=state.selection!=="pages";
 $("from").max=$("to").max=String(maxPage());$("page-note").textContent=["arabic","english","history"].includes(state.subject)?"الأرقام مرجعية بحسب الفهارس المتاحة؛ في الكفايات والإنجليزي يختار التطبيق موضوعات الدرس أو الوحدة المرتبطة. إذا اختلف ترقيم كتابك اختر حسب الدروس.":"استخدم رقم الصفحة المطبوع في الكتاب. يختار التطبيق الدروس التي تتقاطع مع تحديدك.";
 $("full").className=state.mode==="full"?"modeActive":"mode";$("short").className=state.mode==="short"?"modeActive":"mode";$("cram-mode").className=state.mode==="cram"?"modeActive":"mode";for(const [id,m] of [["full","full"],["short","short"],["cram-mode","cram"]])$(id).setAttribute("aria-pressed",String(state.mode===m));
 $("page-lessons").replaceChildren(...sel.map(l=>el("span","",l.id+" · "+l.title+" · ص "+l.fromPage+"–"+l.toPage)));
 if(state.subject==="p1-science"&&lessons().some(l=>l.sourceReview?.status==="skills-reviewed")&&state.selection==="pages"){
 $("page-note").textContent="الأرقام المطبوعة في كتاب العلوم (حتى ص108). صفحات التهيئة والتقويم تختار دروس الفصل ذات الصلة؛ ليست ملخصات مستقلة لتلك الصفحات.";
}
 if(state.subject==="p1-math"&&lessons().some(l=>l.sourceReview?.status==="skills-reviewed")&&state.selection==="pages"){
 $("page-note").textContent="الأرقام المطبوعة في كتاب الفصل الأول (حتى ص136). صفحات التهيئة والتقويم تختار الدروس المرتبطة بها؛ ليست ملخصات مستقلة لتلك الصفحات.";
}
 if(indexedSecondMath()&&state.selection==="pages")$("page-note").textContent="الأرقام المطبوعة حتى ص160. التهيئة والتقويم تربط بالدروس ذات الصلة. الفهرس مطابق للنسخة المعروضة والشرح قيد التدقيق.";
 if(state.subject==="chemistry"&&state.selection==="pages"){
 const a=Number($("from").value),b=Number($("to").value);
 $("page-note").textContent="أدخل الصفحات المطبوعة. صفحات مدخل الفصل وتقويمه تربط بملخص دروس الفصل؛ لا يتم إنشاء شرح مستقل لصفحات الملاحق.";
 if(a&&b&&!sel.length)$("page-lessons").append(el("p","note","لا توجد دروس مطابقة لنطاق الصفحات المحدد أو أن الفصول مستبعدة من توزيعك."));
 }
 $("flow-subject").hidden=state.step!==1;$("flow-lessons").hidden=state.step!==2;$("flow-options").hidden=state.step!==3;
 $("wizard-prev").hidden=state.step===1;$("wizard-prev").disabled=state.busy;$("wizard-next").hidden=state.step===3;$("wizard-next").disabled=state.step===2&&!sel.length;
 for(const [i,id] of ["wizard-one","wizard-two","wizard-three"].entries())$(id).className=i+1===state.step?"currentStep":i+1<state.step?"completeStep":"";
 if(sel.length&&state.step>=2&&globalThis.StudyNav&&["summary","exam","interactive","cram","diagnostic","challenge"].includes(StudyNav.current()))StudyDashboard.remember(snapshot());

}
function render(){renderSubjects();renderLessons();update();}
let readerToken=0;
function clearReader(){readerToken++;const r=$("summary-reader");r.hidden=true;r.replaceChildren();}
function hideResult(){clearReader();$("status").textContent="";$("progress").hidden=true;$("error").hidden=true;if(state.url){URL.revokeObjectURL(state.url);state.url=null;}$("result").hidden=true;$("preview").removeAttribute("src");}
function error(t){$("error").textContent=t;$("error").hidden=!t;}
function setMode(m){if(!state.busy){hideResult();state.mode=m;update();if(state.step===3&&["summary","cram"].includes(state.kind))readSummary();}}
function setSelection(s){if(!state.busy){state.selection=s;update();}}
const titles={summary:["الملخصات","حدد المادة ثم الدروس ونوع الملخص."],exam:["اختبار PDF","ورقة تدريبية للطباعة مع الحلول."],interactive:["اختبار تفاعلي","تدريب دون مؤقّت، شاهد شرح إجاباتك بعد الاختبار."],cram:["زنقة","مراجعة مركزة في ملف PDF قصير."],diagnostic:["تحديد المستوى","اختبر نفسك لتحديد الدروس التي تحتاج إلى مراجعتها."],challenge:["محاكاة الاختبار النهائي","اختبار تدريبي مؤقت من الدروس المختارة."]};
function kind(k){if(state.busy)return;state.kind=k;state.step=1;if(k==="exam"&&state.examCount>60)state.examCount=60;if(["interactive","diagnostic","challenge"].includes(k)&&state.examType==="open")state.examType="mixed";if(k==="challenge"){state.examType="mixed";state.examCount=30;}if(k==="diagnostic"){state.examType="mixed";state.selection="lessons";state.ids=new Set(lessons().map(l=>l.id));}hideResult();error("");$("flow-title").textContent=titles[k][0];$("flow-description").textContent=titles[k][1];render();}
function snapshot(){return {kind:state.kind,subject:state.subject,ids:[...state.ids],selection:state.selection,from:$("from").value,to:$("to").value,mode:state.mode,examCount:state.examCount,examType:state.examType,step:state.step,title:titles[state.kind][0]};}
function setTarget(s,ids,k){if(!StudyBookSource.allowed()||!catalog[s])return;state.subject=s;state.kind=k||state.kind;state.selection="lessons";state.ids=new Set(ids.length?ids.filter(id=>catalog[s].some(l=>l.id===id)):state.kind==="diagnostic"?catalog[s].map(l=>l.id):[]);expanded.clear();$("query").value="";$("from").value="";$("to").value="";state.step=2;render();}
function restore(d){if(!d||!catalog[d.subject]||!titles[d.kind])return;if(!StudyNav.go(d.kind))return;state.subject=d.subject;state.ids=new Set((d.ids||[]).filter(id=>catalog[d.subject].some(l=>l.id===id)));state.selection=d.selection==="pages"?"pages":"lessons";$("from").value=d.from||"";$("to").value=d.to||"";state.mode=["short","cram"].includes(d.mode)?d.mode:"full";state.examCount=Number(d.examCount)||10;state.examType=["mixed","mc","tf","open"].includes(d.examType)?d.examType:"mixed";state.step=Math.max(1,Math.min(3,Number(d.step)||2));render();}
function openLesson(s,id){if(!catalog[s]?.some(l=>l.id===id))return;if(!StudyNav.go("summary"))return;setTarget(s,[id],"summary");state.step=3;hideResult();update();$("flow-options").scrollIntoView({behavior:"smooth",block:"start"});$("summary-level-heading").focus({preventScroll:true});}
$("wizard-next").onclick=()=>{if(state.step===2&&!selected().length)return;state.step=Math.min(3,state.step+1);if(state.step===2)StudyUX.visit(state.subject);update();if(state.step===3&&state.kind==="cram")readSummary();window.scrollTo({top:0,behavior:"smooth"});if(state.step===3&&state.kind==="summary")$("summary-level-heading").focus({preventScroll:true});};
$("wizard-prev").onclick=()=>{if(state.busy)return;state.step=Math.max(1,state.step-1);hideResult();update();window.scrollTo({top:0,behavior:"smooth"});};
for(const b of $("exam-types").querySelectorAll("button"))b.onclick=()=>{if(state.busy)return;state.examType=b.dataset.type;update();};
for(const b of $("exam-counts").querySelectorAll("button"))b.onclick=()=>{if(state.busy)return;state.examCount=Number(b.dataset.count);update();};
$("full").onclick=()=>setMode("full");$("short").onclick=()=>setMode("short");$("cram-mode").onclick=()=>setMode("cram");
$("by-lessons").onclick=()=>setSelection("lessons");$("by-pages").onclick=()=>setSelection("pages");
$("query").oninput=renderLessons;$("from").oninput=$("to").oninput=update;
$("select-all").onclick=()=>{if(state.busy)return;state.ids=state.ids.size===lessons().length?new Set():new Set(lessons().map(l=>l.id));renderLessons();update();};
async function loadLesson(l,mode){
 const r=await fetch("./"+l.file);if(!r.ok)throw Error("تعذر تحميل درس "+l.id+"؛ أعد المحاولة.");
 const d=await r.json();const pages=d[mode];
 if(!Array.isArray(pages)||pages.length!==l[mode])throw Error("ملف الدرس غير مكتمل.");
 const clean=[];for(const b64 of pages){const bytes=StudyPDF.base64(b64); const dims=StudyPDF.jpegSize(bytes);if(dims.width/dims.height<.69||dims.width/dims.height>.72){clean.push(bytes);continue;}const blob=new Blob([bytes],{type:"image/jpeg"});const bitmap=typeof createImageBitmap==="function"?await createImageBitmap(blob):await new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(blob);img.onload=()=>{URL.revokeObjectURL(url);resolve(img);};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error("تعذر قراءة الصفحة"));};img.src=url;});const canvas=document.createElement("canvas");canvas.width=bitmap.width;canvas.height=bitmap.height;const ctx=canvas.getContext("2d");ctx.drawImage(bitmap,0,0);bitmap.close?.();ctx.fillStyle="#fff";ctx.fillRect(canvas.width*535/794,canvas.height*1076/1123,canvas.width*259/794,canvas.height*47/1123);const cleaned=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("تعذر تجهيز الصفحة")),"image/jpeg",.94));clean.push(new Uint8Array(await cleaned.arrayBuffer()));}return clean;
}
$("study-form").onsubmit=async e=>{if(!StudyBookSource.allowed()){e.preventDefault();return;}
 e.preventDefault();if(state.busy||state.step!==3)return;const sel=selected();if(!sel.length)return;
 const mode=state.mode,subject=state.subject,exam=state.kind==="exam",cram=state.kind==="cram"||state.mode==="cram";error("");StudyUX.visit(subject,sel[0].id);
 if(isInteractive()){hideResult();const k=state.kind;const qs=StudyExam.select(subject,sel,k==="diagnostic"?Math.max(12,sel.length):state.examCount,k==="diagnostic"||k==="challenge"?"mixed":state.examType,true);if(qs.length)StudyInteractive.start(qs,false,{mode:k,minutes:k==="challenge"?Number($("challenge-time").value)||30:null});return;}hideResult();state.busy=true;const gen=++state.gen;renderLessons();update();
 $("progress").hidden=false;$("bar").style.width="0%";$("status").textContent="تحميل صفحات الدروس...";
 try{
  let pages,questionCount=0;
  if(cram){
   $("status").textContent="تجهيز أهم النقاط للمراجعة السريعة...";
   pages=await StudySummaryV10.render(subject,sel,"cram",(done,total)=>{$("bar").style.width=(100*done/total)+"%";$("status").textContent="تم تجهيز "+done+" من "+total+" صفحة";},undefined,()=>gen!==state.gen);
   $("bar").style.width="100%";
  }else if(exam){
   $("status").textContent="ترتيب الأسئلة وتجهيز نموذج الإجابة...";
   const qs=StudyExam.select(subject,sel,Math.min(60,state.examCount),state.examType,false);questionCount=qs.length;
   pages=await StudyExam.render(subject,qs);
   $("bar").style.width="100%";
  }else{
  pages=await StudySummaryV10.render(subject,sel,mode,(done,total)=>{$("bar").style.width=(100*done/total)+"%";$("status").textContent="تم تجهيز "+done+" من "+total+" صفحة";},undefined,()=>gen!==state.gen);}
  const blob=StudyPDF.makePdf(pages);state.url=URL.createObjectURL(blob);
  $("download").href=$("open").href=state.url;const filename=[StudySubjectNames[subject],sel.length===1?sel[0].title:sel[0].chapter+"-"+sel.length+"-دروس",...(exam?["اختبار"]:cram?["زنقة"]:[])].join("-").replace(/[\\/:*?"<>|]/g,"-").slice(0,155);$("download").download=filename+".pdf";
  $("preview").src=state.url;$("result-title").textContent=exam?"اختبارك جاهز":cram?"زنقة جاهزة":"ملخصك جاهز";$("result-info").textContent=(exam?countText(questionCount,"question")+" · ":countText(sel.length,"lesson")+" · ")+countText(pages.length,"page")+" PDF";
  $("result").hidden=false;$("status").textContent="الملف جاهز للتحميل.";
  $("result").scrollIntoView({behavior:"smooth",block:"start"});
 }catch(err){if(!err.cancelled){error(err.message||"تعذر إنشاء الملف.");$("status").textContent="";}}
 finally{if(gen===state.gen){state.busy=false;$("progress").hidden=true;renderLessons();update();}}
};
window.addEventListener("pagehide",()=>{if(state.url)URL.revokeObjectURL(state.url);});
function readerDiagram(d){const fig=el("figure","modelDiagram"),svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 520 "+d.height);svg.setAttribute("role","img");svg.setAttribute("aria-label",d.alt);const ns=(tag,attrs={},t)=>{const n=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(t!=null)n.textContent=t;svg.append(n);return n;};ns("title",{},d.alt);
 for(const shape of d.shapes||[]){
 const [type,x,y,a,b,k]=shape, key=type==="circle"?b:k,palette={violet:"#8b4cc9",indigo:"#5146ae",blue:"#346ef0",green:"#31b85f",yellow:"#f3d23e",orange:"#ed9030",red:"#df3b34",dark:"#1f2833"},stroke=palette[key]|| (key==="secondary"?"#934f12":"#276851"),fill=palette[key]|| (key==="outline"?"#ffffff":key==="secondary"?"#f6d99a":"#b6e3d2");
 if(type==="circle")ns("circle",{cx:x,cy:y,r:a,fill,stroke,"stroke-width":2});
 else if(type==="rect")ns("rect",{x,y,width:a,height:b,fill,stroke,"stroke-width":2,rx:1});
 }
 for(const [x1,y1,x2,y2] of d.lines||[])ns("line",{x1,y1,x2,y2,stroke:"#276851","stroke-width":3});
 for(const [x1,y1,x2,y2] of d.arrows||[]){ns("line",{x1,y1,x2,y2,stroke:"#263e37","stroke-width":2});const a=Math.atan2(y2-y1,x2-x1);ns("polygon",{points:[[x2,y2],[x2-10*Math.cos(a-.45),y2-10*Math.sin(a-.45)],[x2-10*Math.cos(a+.45),y2-10*Math.sin(a+.45)]].map(v=>v.join(",")).join(" "),fill:"#263e37"});}
 for(const [label,x,y,w,h=38] of d.nodes||[]){ns("rect",{x:x-w/2,y:y-h/2,width:w,height:h,rx:8,fill:"#e5f3eb",stroke:"#276851","stroke-width":1.5});const lines=String(label).split("\n"),fs=d.fontSize||19;const t=ns("text",{x,y:y+1,"text-anchor":"middle",fill:"#143c30","font-size":fs,"font-weight":"700"});lines.forEach((ln,i)=>{const ts=document.createElementNS("http://www.w3.org/2000/svg","tspan");ts.setAttribute("x",x);ts.setAttribute("dy",i===0?String(-(lines.length-1)*(fs+3)/2+fs*0.35):String(fs+3));ts.textContent=ln;t.append(ts);});}
 for(const [label,x,y,lfs] of d.labels||[]){const fs=lfs||Math.max(12,(d.fontSize||19)-3),lines=String(label).split("\n");const t=ns("text",{x,y,"text-anchor":"middle",fill:"#143c30","font-size":fs,"font-weight":"700",stroke:"rgba(255,255,255,.88)","stroke-width":4,"paint-order":"stroke","stroke-linejoin":"round"});lines.forEach((ln,i)=>{const ts=document.createElementNS("http://www.w3.org/2000/svg","tspan");ts.setAttribute("x",x);ts.setAttribute("dy",i===0?String(-(lines.length-1)*(fs+5)/2+fs*0.35):String(fs+5));ts.textContent=ln;t.append(ts);});}
 fig.append(svg,el("figcaption","",d.caption));return fig;}
function readerTable(t){const scroll=el("div","modelTableScroll");scroll.tabIndex=0;scroll.setAttribute("role","region");scroll.setAttribute("aria-label",t.title+"، جدول قابل للتمرير أفقيًا");const tb=el("table","modelTable"),head=el("thead"),tr=el("tr");for(const v of t.headers){const th=el("th","");StudyUX.content(th,v);th.scope="col";tr.append(th)}head.append(tr);tb.append(head);const body=el("tbody");for(const r of t.rows){const row=el("tr");for(const [i,v] of r.entries()){const cell=el(i?"td":"th","");StudyUX.content(cell,v);if(!i)cell.scope="row";row.append(cell)}body.append(row)}tb.append(body);scroll.append(tb);return scroll;}
function readerReview(q){const d=el("details","modelReview"),s=el("summary","","");StudyUX.content(s,q.prompt);const body=el("div","reviewAnswer");const a=el("p","correctText");StudyUX.content(a,"الإجابة: "+q.answer);const b=el("p","");StudyUX.content(b,q.explanation);body.append(a,b);d.append(s,body);return d;}
async function readSummary(){
 if(!StudyBookSource.allowed()||!selected().length||!["summary","cram"].includes(state.kind))return;
 if(state.busy){state.gen++;state.busy=false;$("progress").hidden=true;update();}
 hideResult();const token=++readerToken,subject=state.subject,ls=selected(),mode=state.kind==="cram"?"cram":state.mode;
 StudyUX.visit(subject,ls[0].id);const r=$("summary-reader");r.hidden=false;r.replaceChildren(el("h2","","قارئ الملخص"),el("p","note","جاري تحميل المحتوى…"));
 try{const data=await StudySummaryV10.getSections(subject,ls,mode);if(token!==readerToken)return;
 r.replaceChildren();const t=StudySummaryV10.theme(subject);r.style.setProperty("--reader-accent",t[0]);r.style.setProperty("--reader-pale",t[1]);r.style.setProperty("--reader-border",t[2]);r.style.setProperty("--reader-ink",t[3]);r.dataset.motif=t[4];
 const heading=el("div","readerHeader");heading.append(el("h2","",StudySubjectNames[subject]+" · "+(mode==="cram"?"زنقة":mode==="short"?"مختصر":"شامل")),StudyUX.button("تصدير PDF",()=>$("study-form").requestSubmit(),"primary"));const levels=el("nav","readerLevels");levels.setAttribute("aria-label","مستوى الملخص");for(const [m,label] of [["full","شامل"],["short","مختصر"],["cram","زنقة"]]){const b=StudyUX.button(label,()=>setMode(m),mode===m?"levelActive":"");b.setAttribute("aria-pressed",String(mode===m));levels.append(b);}r.append(heading,levels,el("p","note","بدّل مستوى الملخص من الأزرار أعلاه في أي وقت. حالة مراجعة المصدر موضحة أسفل كل درس."));
 // Model-style front matter for grade 2: cover counts, tools, law sheet, glossary self-test.
 try{const prof=StudyBookSource.profile?StudyBookSource.profile():null;
 if(prof&&prof.grade===2){const base=String(subject).replace(/^g2-/,"");const subj=(prof.term===1?globalThis.StudyG2S1Data:globalThis.StudyG2S2Data)?.[base];
 if(subj){const fm=el("section","readerCard reader-front");fm.append(el("h3","",subj.subjectName+" · شرح الدروس ودليل المراجعة"));
 const talil=subj.lessons.reduce((n,l)=>n+(l.talil||[]).length,0);
 fm.append(el("p","note",subj.lessons.length+" درسًا · "+(subj.glossary||[]).length+" مصطلحًا · "+(subj.lawsAll||[]).length+" قانونًا/قاعدة · "+talil+" سؤال تعليل محلول · مبني على الكتاب: "+(subj.source?.edition||"")));
 if(subj.frontMatter?.tools?.length){fm.append(el("h4","","أدوات المادة أولًا"));for(const t of subj.frontMatter.tools){const p2=el("p","readerBullet");p2.dir="auto";StudyUX.content(p2,t);fm.append(p2);}}
 if((subj.lawsAll||[]).length){const d=el("details","modelReview");d.append(el("summary","","ورقة مراجعة القوانين والقواعد ("+subj.lawsAll.length+")"));
  for(const x of subj.lawsAll){const p2=el("p","readerBullet");p2.dir="auto";StudyUX.content(p2,x.name+(x.verbal?" (قاعدة لفظية)":"")+": "+(x.symbolic||x.formula||"")+((x.symbols||[]).length?" | الرموز: "+x.symbols.map(sy=>sy.symbol+" = "+sy.meaning+(sy.unit?" ("+sy.unit+")":"")).join("، "):""));d.append(p2);}fm.append(d);}
 if((subj.glossary||[]).length){const d=el("details","modelReview");d.append(el("summary","","قاموس التعاريف · اختبر نفسك بتغطية التعريف ("+subj.glossary.length+")"));
  for(const t of subj.glossary){const dd=el("details","modelReview");const sm=el("summary","");StudyUX.content(sm,t.term);const pp=el("p","");pp.dir="auto";StudyUX.content(pp,t.definition);dd.append(sm,pp);d.append(dd);}fm.append(d);}
 r.append(fm);}}}catch(e){}
if(data.length>1){const nav=el("nav","readerContents");nav.setAttribute("aria-label","فهرس الملخص");nav.append(el("h3","","فهرس الدروس المختارة"));for(const [i,{l}] of data.entries()){const b=StudyUX.button((i+1)+". "+l.title+(l.fromPage?" · ص"+l.fromPage+" من الكتاب":""),()=>r.querySelectorAll(".readerLesson")[i]?.scrollIntoView({behavior:"smooth",block:"start"}),"secondary");nav.append(b);}r.append(nav);}
 for(const {l,sections} of data){const group=el("article","readerLesson");group.append(el("h3","",l.title));for(const section of sections){const c=el("section","readerCard reader-"+section.kind);c.append(el("h4","",section.title));for(const row of section.rows){if(row.diagram)c.append(readerDiagram(row.diagram));else if(row.table)c.append(readerTable(row.table));else if(row.review)c.append(readerReview(row.review));else if(row.image){const im=el("img","readerImage");im.src=row.image;im.alt="رسم أو صيغة مرتبطة بالفقرة";if(["=","~","%"].includes(row.format)){im.classList.add("readerEquation");if(Number.isFinite(row.w))im.style.width=Math.min(row.w,520)+"px";}im.loading="lazy";c.append(im)}else if(row.math){const f=el("div","readerMath");f.dir="ltr";StudyUX.content(f,row.math);c.append(f)}else if(row.text){const p=el("p",row.bullet?"readerBullet":"");p.dir="auto";StudyUX.content(p,row.text);c.append(p);}}group.append(c)}r.append(group)}r.scrollIntoView({behavior:"smooth",block:"start"});
 }catch(e){if(token===readerToken){r.replaceChildren(el("p","error",e.message||"تعذر تحميل الملخص"),StudyUX.button("إعادة المحاولة",readSummary));}}
}
$("read-summary").onclick=readSummary;
globalThis.StudyFlow={enter:kind,busy:()=>state.busy,setTarget,restore,openLesson,clearTransient:hideResult};
render();StudyNav.go(globalThis.StudyGroup?.inviteCode()?"group":location.hash.slice(1)||"home",true,false);if(!globalThis.StudyGroup?.inviteCode()&&StudySchoolScope.consumeBook()){StudyNav.go("summary");setTarget("chemistry",[],"summary");}
})();
