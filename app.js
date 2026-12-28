(function(){
"use strict";
const $=id=>document.getElementById(id);
const subjects=Object.entries(StudySubjectNames),countText=StudyUX.count;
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
 if(!any){target.append(el("p","empty","لا توجد نتائج مطابقة."),StudyUX.button("مسح البحث",()=>{$("query").value="";renderLessons()}));}
}
function update(){
 const topicOnly=lessons().every(l=>l.topic);$("by-pages").hidden=topicOnly;if(topicOnly)state.selection="lessons";
 const sel=selected(),pages=sel.reduce((n,l)=>n+l[state.mode],0);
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
 $("exam-note").textContent=note;
 $("lesson-count").textContent=countText(sel.length,"lesson");
 $("selection-count").textContent=exam?countText(sel.length,"lesson")+" · "+countText(count,"question"):cram?countText(sel.length,"lesson")+" · مراجعة سريعة":countText(sel.length,"lesson")+" · قراءة أو تصدير PDF";
 $("select-all").textContent=state.ids.size===lessons().length?"إلغاء الكل":"تحديد الكل";
 $("generate").disabled=state.busy||sel.length===0||(exam&&count===0);
 $("read-summary").hidden=exam;$("read-summary").disabled=state.busy||!sel.length;$("generate").textContent=state.busy?"جاري تجهيز الملف...":interactive?"ابدأ الاختبار":exam?"إنشاء الاختبار PDF":cram?"تصدير زنقة PDF":"تصدير PDF";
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
let readerToken=0;
function clearReader(){readerToken++;const r=$("summary-reader");r.hidden=true;r.replaceChildren();}
function hideResult(){clearReader();$("status").textContent="";$("progress").hidden=true;$("error").hidden=true;if(state.url){URL.revokeObjectURL(state.url);state.url=null;}$("result").hidden=true;$("preview").removeAttribute("src");}
function error(t){$("error").textContent=t;$("error").hidden=!t;}
function setMode(m){if(!state.busy){hideResult();state.mode=m;update();if(state.step===3&&["summary","cram"].includes(state.kind))readSummary();}}
function setSelection(s){if(!state.busy){state.selection=s;update();}}
const titles={summary:["الملخصات","حدد المادة ثم الدروس ونوع الملخص."],exam:["اختبار PDF","ورقة تدريبية للطباعة مع الحلول."],interactive:["اختبار تفاعلي","تدرب وشاهد شرح إجاباتك بعد الاختبار."],cram:["زنقة","مراجعة مركزة في ملف PDF قصير."],diagnostic:["تحديد المستوى","اختبر نفسك لتحديد الدروس التي تحتاج إلى مراجعتها."],challenge:["محاكاة الاختبار النهائي","اختبار تدريبي مؤقت من الدروس المختارة."]};
function kind(k){if(state.busy)return;state.kind=k;state.step=1;if(k==="exam"&&state.examCount>60)state.examCount=60;if(["interactive","diagnostic","challenge"].includes(k)&&state.examType==="open")state.examType="mixed";if(k==="challenge"){state.examType="mixed";state.examCount=30;}if(k==="diagnostic"){state.examType="mixed";state.selection="lessons";state.ids=new Set(lessons().map(l=>l.id));}hideResult();error("");$("flow-title").textContent=titles[k][0];$("flow-description").textContent=titles[k][1];render();}
function snapshot(){return {kind:state.kind,subject:state.subject,ids:[...state.ids],selection:state.selection,from:$("from").value,to:$("to").value,mode:state.mode,examCount:state.examCount,examType:state.examType,step:state.step,title:titles[state.kind][0]};}
function setTarget(s,ids,k){if(!catalog[s])return;state.subject=s;state.kind=k||state.kind;state.selection="lessons";state.ids=new Set(ids.length?ids:state.kind==="diagnostic"?catalog[s].map(l=>l.id):[]);expanded.clear();$("query").value="";$("from").value="";$("to").value="";state.step=2;render();}
function restore(d){if(!d||!catalog[d.subject]||!titles[d.kind])return;StudyNav.go(d.kind);state.subject=d.subject;state.ids=new Set((d.ids||[]).filter(id=>catalog[d.subject].some(l=>l.id===id)));state.selection=d.selection==="pages"?"pages":"lessons";$("from").value=d.from||"";$("to").value=d.to||"";state.mode=d.mode==="short"?"short":"full";state.examCount=Number(d.examCount)||10;state.examType=["mixed","mc","tf","open"].includes(d.examType)?d.examType:"mixed";state.step=Math.max(1,Math.min(3,Number(d.step)||2));render();}
function openLesson(s,id){StudyNav.go("summary");setTarget(s,[id],"summary");state.step=3;update();readSummary();}
$("wizard-next").onclick=()=>{if(state.step===2&&!selected().length)return;state.step=Math.min(3,state.step+1);if(state.step===2)StudyUX.visit(state.subject);update();if(state.step===3&&["summary","cram"].includes(state.kind))readSummary();window.scrollTo({top:0,behavior:"smooth"});};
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
 const mode=state.mode,subject=state.subject,exam=state.kind==="exam",cram=state.kind==="cram";error("");StudyUX.visit(subject,sel[0].id);
 if(isInteractive()){hideResult();const k=state.kind;const qs=StudyExam.select(subject,sel,k==="diagnostic"?Math.max(12,sel.length):state.examCount,k==="diagnostic"||k==="challenge"?"mixed":state.examType,true);if(qs.length)StudyInteractive.start(qs,false,{mode:k,minutes:k==="challenge"?Number($("challenge-time").value)||30:null});return;}hideResult();state.busy=true;renderLessons();update();
 $("progress").hidden=false;$("bar").style.width="0%";$("status").textContent="تحميل صفحات الدروس...";
 try{
  let pages,questionCount=0;
  if(cram){
   $("status").textContent="تجهيز أهم النقاط للمراجعة السريعة...";
   pages=await StudySummaryV10.render(subject,sel,"cram",(done,total)=>{$("bar").style.width=(100*done/total)+"%";$("status").textContent="تم تجهيز "+done+" من "+total+" صفحة";});
   $("bar").style.width="100%";
  }else if(exam){
   $("status").textContent="ترتيب الأسئلة وتجهيز نموذج الإجابة...";
   const qs=StudyExam.select(subject,sel,Math.min(60,state.examCount),state.examType,false);questionCount=qs.length;
   pages=await StudyExam.render(subject,qs);
   $("bar").style.width="100%";
  }else{
  pages=await StudySummaryV10.render(subject,sel,mode,(done,total)=>{$("bar").style.width=(100*done/total)+"%";$("status").textContent="تم تجهيز "+done+" من "+total+" صفحة";});}
  const blob=StudyPDF.makePdf(pages);state.url=URL.createObjectURL(blob);
  $("download").href=$("open").href=state.url;const filename=[exam?"اختبار":cram?"زنقة":"ملخص",StudySubjectNames[subject],sel.length===1?sel[0].title:sel[0].chapter+"-"+sel.length+"-دروس"].join("-").replace(/[\\/:*?"<>|]/g,"-").slice(0,155);$("download").download=filename+".pdf";
  $("preview").src=state.url;$("result-title").textContent=exam?"اختبارك جاهز":cram?"زنقة جاهزة":"ملخصك جاهز";$("result-info").textContent=(exam?countText(questionCount,"question")+" · ":countText(sel.length,"lesson")+" · ")+countText(pages.length,"page")+" PDF";
  $("result").hidden=false;$("status").textContent="الملف جاهز للتحميل.";
  $("result").scrollIntoView({behavior:"smooth",block:"start"});
 }catch(err){error(err.message||"تعذر إنشاء الملف.");$("status").textContent="";}
 finally{state.busy=false;$("progress").hidden=true;renderLessons();update();}
};
window.addEventListener("pagehide",()=>{if(state.url)URL.revokeObjectURL(state.url);});
async function readSummary(){
 if(state.busy||!selected().length||!["summary","cram"].includes(state.kind))return;
 hideResult();const token=++readerToken,subject=state.subject,ls=selected(),mode=state.kind==="cram"?"cram":state.mode;
 StudyUX.visit(subject,ls[0].id);const r=$("summary-reader");r.hidden=false;r.replaceChildren(el("h2","","قارئ الملخص"),el("p","note","جاري تحميل المحتوى…"));
 try{const data=await StudySummaryV10.getSections(subject,ls,mode);if(token!==readerToken)return;
 r.replaceChildren();const t=StudySummaryV10.theme(subject);r.style.setProperty("--reader-accent",t[0]);r.style.setProperty("--reader-pale",t[1]);
 const heading=el("div","readerHeader");heading.append(el("h2","",StudySubjectNames[subject]+" · "+(mode==="cram"?"زنقة":mode==="short"?"مختصر":"شامل")),StudyUX.button("تصدير PDF",()=>$("study-form").requestSubmit(),"primary"));r.append(heading,el("p","note","اقرأ المحتوى هنا، أو صدّره للطباعة. المراجعات التأسيسية لا تحل محل الكتاب."));for(const {l,sections} of data){const group=el("article","readerLesson");group.append(el("h3","",l.title));for(const section of sections){const c=el("section","readerCard reader-"+section.kind);c.append(el("h4","",section.title));for(const row of section.rows){if(row.image){const im=el("img","readerImage");im.src=row.image;im.alt="رسم أو صيغة مرتبطة بالفقرة";im.loading="lazy";c.append(im)}else if(row.math){const f=el("div","readerMath");f.dir="ltr";StudyUX.content(f,row.math);c.append(f)}else if(row.text){const p=el("p");p.dir="auto";StudyUX.content(p,row.text);c.append(p)}}group.append(c)}r.append(group)}r.scrollIntoView({behavior:"smooth",block:"start"});
 }catch(e){if(token===readerToken){r.replaceChildren(el("p","error",e.message||"تعذر تحميل الملخص"),StudyUX.button("إعادة المحاولة",readSummary));}}
}
$("read-summary").onclick=readSummary;
globalThis.StudyFlow={enter:kind,busy:()=>state.busy,setTarget,restore,openLesson,clearTransient:hideResult};
render();StudyNav.go(globalThis.StudyGroup?.inviteCode()?"group":location.hash.slice(1)||"home",true,false);
})();
