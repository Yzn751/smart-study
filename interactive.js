(function(){
"use strict";
const $=id=>document.getElementById(id);
const subjectNames=StudySubjectNames,countText=StudyUX.count;
const all=Object.values(ObjectiveBank).flatMap(s=>Object.values(s).flat());
const byId=new Map(all.map(q=>[q.id,q]));
const key=globalThis.StudyProfile?.storage("smart-study-errors-v3")||"smart-study-errors-v3";let store={},inactiveErrors={},persistent=true,session=null,view="home",lawSub=Object.keys(subjectNames)[0],reviewSub="all";
try{const parsed=JSON.parse(localStorage.getItem(key)||"{}");if(parsed&&typeof parsed==="object")for(const [id,val] of Object.entries(parsed))if(val&&typeof val==="object")(byId.has(id)?store:inactiveErrors)[id]=val;}catch{persistent=false;}
function save(){try{localStorage.setItem(key,JSON.stringify({...inactiveErrors,...store}));}catch{persistent=false;}badge();}
function badge(){$("review-badge").textContent=Object.keys(store).length;}
function node(tag,cl,txt){const el=document.createElement(tag);if(cl)el.className=cl;if(txt!==undefined)el.textContent=txt;return el;}
function btn(text,cl,fn){const b=node("button",cl,text);b.type="button";b.onclick=fn;return b;}
function txt(parent,tag,cl,value){const el=node(tag,cl,value);parent.append(el);return el;}
function lessonName(q){return StudyCatalog[q.subject].find(l=>l.id===q.lesson)?.title||q.lesson;}
const flowViews=["summary","exam","interactive","cram","diagnostic","challenge"];
const panels=["home","exams","tools","progress","plan","search","glossary","compare","laws","review","quiz","periodic","group"];
const labels={home:"الرئيسية",exams:"الاختبارات",tools:"أدوات المذاكرة",progress:"مستواي",plan:"خطة المذاكرة",search:"البحث الشامل",glossary:"معجم المصطلحات",compare:"جداول المقارنة",laws:"مكتبة القوانين",review:"مراجعة الأخطاء",quiz:"الاختبار",periodic:"الجدول الدوري",group:"اختبار جماعي",summary:"الملخصات",exam:"اختبار PDF",interactive:"اختبار تفاعلي",cram:"زنقة",diagnostic:"تحديد المستوى",challenge:"محاكاة الاختبار النهائي"};
const quizKey=(globalThis.StudyProfile?.storage("smart-study-quiz-v6")||"smart-study-quiz-v6")+(globalThis.StudySchoolScope?.quizSuffix||"");let timer=null;
function storeQuiz(){try{if(session&&!session.done)localStorage.setItem(quizKey,JSON.stringify({ids:session.questions.map(x=>x.id),options:session.questions.map(x=>x.options),index:session.index,answers:[...session.answers],hints:[...session.hints],skipped:[...session.skipped],visited:[...session.visited],review:session.review,mode:session.mode,deadline:session.deadline}));else localStorage.removeItem(quizKey);}catch{}}
function loadQuiz(){try{const d=JSON.parse(localStorage.getItem(quizKey)||"null");if(!d||!d.ids?.length)return null;const questions=d.ids.map((id,i)=>{const q=byId.get(id);const options=d.options?.[i];if(!q||!Array.isArray(options)||options.length!==q.options.length||options.some(x=>!q.options.includes(x)))return null;return {...q,options};});if(questions.some(x=>!x))return null;return {questions,index:Math.max(0,Math.min(questions.length-1,Number(d.index)||0)),answers:new Map(d.answers||[]),hints:new Set(d.hints||[]),skipped:new Set(d.skipped||[]),visited:new Set(d.visited||[]),review:!!d.review,mode:d.mode||"interactive",deadline:Number(d.deadline)||null,done:false};}catch{return null;}}
session=loadQuiz();
function setView(v,force=false,sync=true){
 if(v==="study")v="home";
 if(!labels[v])v="home";
 if(globalThis.StudyFlow?.busy()&&!force)return false;
 if(v==="quiz"&&(!session||session.done))v="exams";
 const locked=StudyBookSource.isRestricted(v)&&!StudyBookSource.allowed();
 $("book-policy-text").textContent=StudyBookSource.description();
 $("book-pending-panel").hidden=!locked;
 if(locked){
  const gp=$("book-pending-profile"),gc=$("book-pending-change");
  if(gp)gp.textContent="الصف والفصل المختاران حاليًا: "+(globalThis.StudyProfile?.label||"غير محدد")+". المحتوى المبني على الكتب متاح حاليًا لأول وثاني ثانوي، الفصلين الأول والثاني. إذا كان اختيارك مختلفًا، غيّره من الزر التالي.";
  if(gc)gc.onclick=()=>globalThis.StudyProfile?.show();
 }
 if(view==="group"&&v!=="group")globalThis.StudyGroup?.leave();
 if(view!==v)globalThis.StudyFlow?.clearTransient();view=v;if(timer){clearInterval(timer);timer=null;}
 $("study-form").hidden=locked||!flowViews.includes(v);
 if(!flowViews.includes(v))$("result").hidden=true;
 for(const k of panels)$(k+"-panel").hidden=locked||v!==k;
 const active=["summary","cram"].includes(v)?"summary":v==="search"?"search":["exams","exam","interactive","challenge","quiz","review","group"].includes(v)?"exams":["progress","diagnostic"].includes(v)?"progress":v==="home"?"study":"tools";
 for(const k of ["study","summary","exams","progress","tools","search"]){const b=$("nav-"+k);b.className=k===active?"navActive":"";b.setAttribute("aria-current",k===active?"page":"false");}
 $("page-breadcrumb").hidden=v==="home";$("page-name").textContent=labels[v];$("back-page").onclick=()=>setView(["exam","interactive","challenge","review","quiz","group"].includes(v)?"exams":["laws","periodic","glossary","compare","search"].includes(v)?"tools":"home");
 if(locked){$("result").hidden=true;$("summary-reader").hidden=true;if(sync&&location.hash!=="#"+v)history.pushState(null,"","#"+v);window.scrollTo({top:0,behavior:"instant"});return false;}
 if(flowViews.includes(v))globalThis.StudyFlow?.enter(v);
 if(v==="home")StudyDashboard.home();if(v==="laws")renderLaws();if(v==="review")renderReview();if(v==="periodic")StudyExtras.renderPeriodic();
 if(v==="progress")StudyDashboard.renderProgress();if(v==="plan")StudyDashboard.planView();if(v==="search")StudyDashboard.search();if(v==="glossary")StudyDashboard.glossary();if(v==="compare")StudyDashboard.compare();
 if(v==="quiz")renderQuiz();if(v==="group")globalThis.StudyGroup?.enter();
 if(sync&&location.hash!=="#"+v)history.pushState(null,"","#"+v);window.scrollTo({top:0,behavior:"instant"});return true;
}
globalThis.StudyNav={go:setView,current:()=>view};
function tabs(target,selected,change,includeAll=false){
 const row=node("div","filterTabs");const list=includeAll?[["all","كل المواد"],...Object.entries(subjectNames)]:Object.entries(subjectNames);
 for(const [id,label] of list){const b=btn(label,id===selected?"modeActive":"mode",()=>change(id));b.setAttribute("aria-pressed",String(id===selected));row.append(b);}target.append(row);
}
function normalize(s){return s.trim().toLowerCase().replace(/[أإآ]/g,"ا").replace(/[\u064B-\u065F]/g,"");}
function renderLawFormula(card,item,subject){
 if(item.symbolic||item.verbal){
  if(item.verbal)txt(card,"p","lawVerbal","قاعدة لفظية");
  const formula=StudyUX.content(txt(card,"div","formulaBox"),item.symbolic||item.formula);
  formula.dir=/[\u0600-\u06ff]/.test(item.symbolic||item.formula)?"rtl":"ltr";
  if(item.symbols?.length){
   const legend=node("div","symbolLegend");txt(legend,"h4","","معنى كل رمز");
   const list=node("ul","symbolList");
   for(const sy of item.symbols){const li=node("li");const b=StudyUX.content(txt(li,"b","symbolName"),sy.symbol);b.dir="auto";
    StudyUX.content(txt(li,"span",""),": "+sy.meaning+(sy.unit?" ("+sy.unit+")":""));list.append(li);}
   legend.append(list);card.append(legend);
  }
  return;
 }
 const rows=globalThis.LawLayout?.[subject]?.[item.title];
 if(!rows?.length){
  const formula=StudyUX.content(txt(card,"div","formulaBox"),item.formula);
  formula.dir=/[\u0600-\u06ff]/.test(item.formula)?"rtl":"ltr";
  return;
 }
 const box=node("div","formulaBox mathStack");
 box.setAttribute("aria-label",item.formula);
 for(const r of rows){
  if(r.kind==="math"){
   const row=node("div","mathRow");row.dir="ltr";
   // Only pre-rendered, local, static law markup; no user input is injected.
   row.innerHTML=r.html;box.append(row);
  }else if(r.kind==="text"){
   const row=txt(box,"div","formulaPlain",r.text);row.dir="rtl";
  }else if(r.kind==="fraction"){
   const label=txt(box,"div","fractionLabel",r.label);label.dir="auto";
   const row=node("div","fractionRow");row.dir="ltr";
   const frac=node("div","arabicFraction");frac.dir="rtl";
   txt(frac,"div","fractionNumerator",r.numerator);
   txt(frac,"div","fractionDenominator",r.denominator);
   row.append(frac);
   if(r.suffix)txt(row,"span","fractionSuffix",r.suffix);
   box.append(row);
  }
 }
 card.append(box);
}
function renderLaws(){
 const p=$("laws-panel");p.replaceChildren();txt(p,"h2","","مكتبة القواعد والقوانين");
 txt(p,"p","note","ابحث عن القانون أو القاعدة أو المفهوم أو رقم الدرس.");
 tabs(p,lawSub,id=>{lawSub=id;renderLaws();});
 const inp=node("input","featureSearch");inp.type="search";inp.placeholder="ابحث عن قانون أو درس";inp.setAttribute("aria-label",inp.placeholder);p.append(inp);
 const list=node("div","lawList");p.append(list);
 function paint(){
  list.replaceChildren();const query=normalize(inp.value);
  const items=(LawBank[lawSub]||[]).filter(l=>normalize([l.title,l.formula,l.symbolic||"",l.description,l.lesson,lessonName({subject:lawSub,lesson:l.lesson})].join(" ")).includes(query));
  if(!items.length){list.append(node("p","empty","لا توجد نتائج"),btn("مسح البحث","secondary",()=>{inp.value="";paint();inp.focus()}));return;}
  StudyDashboard.pager(list,items,item=>{
   const card=node("article","lawCard");
   txt(card,"small","muted",item.lesson+" · "+lessonName({subject:lawSub,lesson:item.lesson}));
   txt(card,"h3","",item.title);
   renderLawFormula(card,item,lawSub);
   StudyUX.content(txt(card,"p","lawDesc"),item.description);return card;
  });
 }
 inp.oninput=paint;paint();
}
const cardKey=key+"-flash-v11";
function flashcards(p,qs){let schedule={};try{schedule=JSON.parse(localStorage.getItem(cardKey)||"{}")}catch{}for(const q of qs)if(!schedule[q.id])schedule[q.id]={due:0,level:0};const saveCards=()=>{try{localStorage.setItem(cardKey,JSON.stringify(schedule))}catch{}};saveCards();
 const due=Object.entries(schedule).filter(([id,v])=>byId.has(id)&&v.due<=Date.now()&&(reviewSub==="all"||byId.get(id).subject===reviewSub));const box=node("section","readerCard");txt(box,"h3","","بطاقات من أخطائك");txt(box,"p","note",due.length?countText(due.length,"question")+" للمراجعة اليوم.":"لا توجد بطاقات مستحقة اليوم.");p.append(box);if(!due.length)return;
 const [id,v]=due[0],q=byId.get(id);StudyUX.content(txt(box,"p","questionText"),q.prompt);const answer=node("div","feedback");answer.hidden=true;StudyUX.content(txt(answer,"p","correctText"),q.answer);StudyUX.content(txt(answer,"p",""),q.explanation);box.append(answer);const show=btn("اكشف الإجابة","secondary",()=>{answer.hidden=false;show.hidden=true;actions.hidden=false});box.append(show);const actions=node("div","dialogActions");actions.hidden=true;for(const [label,known] of [["أحتاج مراجعة",false],["عرفت الإجابة",true]])actions.append(btn(label,"mode",()=>{v.level=known?Math.min(3,v.level+1):0;v.due=Date.now()+[1,1,3,7][v.level]*86400000;saveCards();renderReview()}));box.append(actions);}
function renderReview(){
 const p=$("review-panel");p.replaceChildren();txt(p,"h2","","مراجعة الأخطاء");txt(p,"p","note sourceNotice",StudyBookSource.verifiedScope?"الأسئلة مبنية على دروس الكتاب المدرسي، وطبعة كل مادة موضحة عند حل كل سؤال.":"الأسئلة تدريبات مستقلة؛ تظهر حالة المصدر عند حل كل سؤال، ولم تتم المطابقة الكاملة مع الكتاب المدرسي.");
 txt(p,"p","note","تحفظ الأسئلة التي أخطأت فيها على هذا المتصفح فقط. عند الإجابة عنها بشكل صحيح في اختبار جديد، تزال من قائمة المراجعة.");
 if(!persistent)txt(p,"p","warningBox","التخزين المحلي غير متاح؛ قد تفقد الأخطاء عند إغلاق الصفحة.");
 tabs(p,reviewSub,id=>{reviewSub=id;renderReview();},true);
 const qs=Object.keys(store).map(id=>byId.get(id)).filter(q=>q&&(reviewSub==="all"||q.subject===reviewSub));
 flashcards(p,qs);txt(p,"p","reviewCount",countText(qs.length,"question")+" تحتاج مراجعة");
 if(!qs.length){txt(p,"p","empty","ما عندك أخطاء محفوظة في هذا التحديد. جرّب اختبارًا تفاعليًا.");return;}
 const actions=node("div","quizActions");
 actions.append(btn("اختبرني في الأخطاء","primary",()=>start(qs,true)),btn("حذف الأخطاء المحددة","secondary",()=>{if(confirm("حذف "+qs.length+" سؤال من سجل الأخطاء؟")){qs.forEach(q=>delete store[q.id]);save();renderReview();}}));p.append(actions);
 StudyDashboard.pager(p,qs,q=>{
  const card=node("article","lawCard");txt(card,"small","muted",subjectNames[q.subject]+" · "+lessonName(q));
  StudyUX.content(txt(card,"h3","questionText"),q.prompt);
  const a=StudyUX.content(txt(card,"p","wrongText"),"إجابتك السابقة: "+(store[q.id].chosen||"غير مجاب"));a.dir="auto";
  const detail=node("details","reviewDetail");txt(detail,"summary","","الإجابة الصحيحة وطريقة الحل");StudyUX.content(txt(detail,"p","correctText"),q.answer);StudyUX.content(txt(detail,"p","lawDesc"),q.explanation);card.append(detail);return card;
 });
}
function shuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function start(qs,review=false,options={}){
 if(!StudyBookSource.allowed())return;
 if(!qs.length)return;
 if(session&&!session.done&&!options.replace){StudyUX.modal("اختبار غير مكتمل","يمكنك استكمال المحاولة السابقة أو بدء اختبار جديد.",[],[{label:"استكمال السابق",run:resume},{label:"بدء جديد",primary:true,run:()=>start(qs,review,{...options,replace:true})}]);return;}
 const questions=(review?shuffle(qs):qs).map(q=>({...q,options:q.type==="mc"?shuffle(q.options):q.options}));
 session={questions,index:0,answers:new Map(),hints:new Set(),skipped:new Set(),visited:new Set(),done:false,review,mode:options.mode||"interactive",deadline:options.minutes?Date.now()+options.minutes*60000:null};storeQuiz();setView("quiz",true);
}
function resume(){if(session&&!session.done)setView("quiz",true);}
function moveTo(i,skipCurrent=false){const current=session.questions[session.index];if(skipCurrent&&!session.answers.has(current.id))session.skipped.add(current.id);session.index=i;storeQuiz();renderQuiz();}
function missingDialog(skip=false){
 const missing=session.questions.map((q,i)=>({q,i})).filter(x=>!session.answers.has(x.q.id));
 if(!missing.length){finish();return;}
 const skipped=missing.filter(x=>session.skipped.has(x.q.id));
 const remaining=missing.filter(x=>!session.skipped.has(x.q.id));
 const items=(skip?skipped:missing).map(x=>({label:(session.skipped.has(x.q.id)?"متخطّى · سؤال ":session.visited.has(x.q.id)?"مفتوح بلا إجابة · سؤال ":"لم تصل إليه · سؤال ")+(x.i+1),run:()=>moveTo(x.i)}));
 const msg=skip?(skipped.length?"هذه الأسئلة تخطيتها بالفعل.":"لم تتخطَّ أي سؤال سابقًا.")+" يمكنك متابعة السؤال الحالي أو تخطيه.":("المتخطاة: "+skipped.length+" · أسئلة أخرى بلا إجابة: "+remaining.length+". ستُحسب الإجابات الناقصة ضمن الأخطاء إذا أنهيت الاختبار.");
 StudyUX.modal(skip?"تخطي السؤال الحالي":"أسئلة لم تجب عنها",msg,items,[{label:"متابعة الحل"},{label:skip?"تخطي السؤال":"إنهاء الاختبار",primary:true,run:()=>{if(skip)moveTo(Math.min(session.questions.length-1,session.index+1),true);else finish()}}]);
}
function renderQuiz(){
 if(!session)return;const p=$("quiz-panel");p.replaceChildren();
 const {questions,index,answers}=session;
 session.visited.add(questions[index].id);storeQuiz();const q=questions[index],selected=answers.get(q.id),count=questions.length,training=session.mode==="interactive"||session.review;
 const top=node("div","quizTop");txt(top,"h2","",session.review?"اختبار مراجعة الأخطاء":session.mode==="diagnostic"?"تحديد المستوى":session.mode==="challenge"?"محاكاة النهائي":"اختبار تفاعلي");top.append(btn("إنهاء الاختبار","secondary",()=>{if(answers.size===count)finish();else missingDialog(false);}));p.append(top);
 if(timer){clearInterval(timer);timer=null;}
 if(training&&!session.deadline)txt(p,"p","note","تدريب دون مؤقّت.");txt(p,"p","note sourceNotice",q.sourceReview?.status==="book-verified"?"المصدر: "+q.sourceReview.book+" · طبعة "+q.sourceReview.edition:q.sourceReview?.status==="skills-reviewed"?q.sourceReview.book+" · ص "+q.sourceReview.page+"–"+q.sourceReview.endPage+" · تدريب مستقل على مهارة الدرس":StudyBookSource.draft);
 if(session.deadline){const clock=txt(top,"span","quizClock","");function tick(){const sec=Math.max(0,Math.ceil((session.deadline-Date.now())/1000));clock.textContent=Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");if(sec===0){clearInterval(timer);timer=null;finish();}}timer=setInterval(tick,1000);tick();if(session.done)return;}
 txt(p,"p","muted","السؤال "+(index+1)+" من "+count+" · أجبت عن "+answers.size);
 const progress=node("div","progress quizProgress");const bar=node("div");bar.style.width=(100*answers.size/count)+"%";progress.append(bar);p.append(progress);
 const meta=node("div","questionMetaRow"),specificHint=StudyDashboard.hint(q);const hint=btn(session.hints.has(q.id)?"إخفاء التلميح":"تلميح","hintButton",()=>{if(hintBox.hidden){session.hints.add(q.id);storeQuiz();hintBox.hidden=false;hint.textContent="إخفاء التلميح";}else{hintBox.hidden=true;hint.textContent="تلميح";}});hint.disabled=training&&selected!=null;hint.hidden=!training||!specificHint;meta.append(hint);txt(meta,"p","questionMeta",subjectNames[q.subject]+" · "+lessonName(q)+" · "+(q.type==="tf"?"صح أو خطأ":"اختيار من متعدد"));p.append(meta);
 StudyUX.content(txt(p,"h3","questionText"),q.prompt);const hintBox=StudyUX.content(txt(p,"p","hintBox"),specificHint);hintBox.hidden=!training||!specificHint||!session.hints.has(q.id);
 const options=node("div","quizOptions");q.options.forEach((o,i)=>{
  const b=btn("",selected===o?"quizChoice chosen":"quizChoice",()=>{if(training&&answers.has(q.id))return;answers.set(q.id,o);session.skipped.delete(q.id);storeQuiz();renderQuiz();});if(training&&selected!=null){b.disabled=true;if(o===q.answer)b.classList.add("answerRight");else if(o===selected)b.classList.add("answerWrong");}b.setAttribute("aria-pressed",String(selected===o));
  txt(b,"span","choiceLetter",q.type==="tf"?(i===0?"✓":"×"):["أ","ب","ج","د"][i]);const t=StudyUX.content(txt(b,"span","choiceText"),o);t.dir="auto";options.append(b);
 });p.append(options);
 if(training&&selected!=null){const ok=selected===q.answer,f=node("section",ok?"feedback correctCard":"feedback wrongCard");f.setAttribute("role","status");txt(f,"h3",ok?"correctText":"wrongText",ok?"إجابة صحيحة":"إجابة خاطئة");StudyUX.content(txt(f,"p",""),"الإجابة الصحيحة: "+q.answer);StudyUX.content(txt(f,"p",""),q.explanation);p.append(f)}
 const jump=node("div","quizJump");questions.forEach((item,i)=>{const b=btn(String(i+1),i===index?"modeActive":"mode",()=>moveTo(i,i>index));b.classList.toggle("answered",answers.has(item.id));b.classList.toggle("skipped",session.skipped.has(item.id)&&!answers.has(item.id));b.setAttribute("aria-label","سؤال "+(i+1)+(answers.has(item.id)?" مجاب":" غير مجاب"));jump.append(b)});p.append(jump);
 const controls=node("div","quizActions");
 const back=btn("السابق","secondary",()=>{moveTo(index-1);});back.disabled=index===0;controls.append(back);
 const next=btn(index===count-1?"عرض النتيجة":"التالي","primary",()=>{if(index===count-1){if(answers.size===count)finish();else missingDialog(false);}else if(!answers.has(q.id))missingDialog(true);else{moveTo(index+1);}});controls.append(next);p.append(controls);
}
function finish(){
 if(!session||session.done)return;session.done=true;if(timer){clearInterval(timer);timer=null;}const {questions,answers}=session;StudyDashboard.record(questions,answers,session.hints);storeQuiz();
 let correct=0;for(const q of questions){const chosen=answers.get(q.id);if(chosen===q.answer){correct++;delete store[q.id];}else{store[q.id]={chosen:chosen||"غير مجاب"};}}save();
 const p=$("quiz-panel");p.replaceChildren();txt(p,"h2","","نتيجة الاختبار");txt(p,"p","note sourceNotice",StudyBookSource.verifiedScope?"الأسئلة مبنية على دروس الكتاب المدرسي، وطبعة كل مادة موضحة عند حل كل سؤال.":"الأسئلة تدريبات مستقلة؛ تظهر حالة المصدر عند حل كل سؤال، ولم تتم المطابقة الكاملة مع الكتاب المدرسي.");
 const score=node("div","scoreCard");txt(score,"strong","scoreNumber",Math.round(correct/questions.length*100)+"%");txt(score,"p","",correct+" إجابة صحيحة من "+questions.length);txt(score,"p","muted",(questions.length-correct)+" خطأ أو غير مجاب");if(session.hints.size)txt(score,"p","muted",session.hints.size+" سؤال استُخدم فيه التلميح (لا يدخل في إتقان الدروس)");p.append(score);
 if(!persistent)txt(p,"p","warningBox","لم يتوفر التخزين الدائم؛ الأخطاء متاحة خلال هذه الجلسة فقط.");
 if(session.mode==="diagnostic"){
 const lessonResults=new Map();for(const q of questions){if(!lessonResults.has(q.lesson))lessonResults.set(q.lesson,{q,n:0,c:0});const st=lessonResults.get(q.lesson);if(!answers.has(q.id)||session.hints.has(q.id))continue;st.n++;if(answers.get(q.id)===q.answer)st.c++;}
 txt(p,"h3","spaced","دروس تحتاج مراجعة");
 const needs=[...lessonResults.values()].filter(x=>!x.n||x.c<x.n).sort((a,b)=>(a.n?a.c/a.n:-1)-(b.n?b.c/b.n:-1));
 if(!needs.length)txt(p,"p","note","أجبت بشكل مستقل عن كل الأسئلة في هذه العينة. جرّب أسئلة إضافية للتأكد.");
 else StudyDashboard.pager(p,needs,x=>{const card=node("article","browseCard");txt(card,"strong","",lessonName(x.q));txt(card,"p","muted",x.n?x.c+" من "+x.n+" إجابة مستقلة صحيحة":"لا توجد إجابات مستقلة كافية");card.append(btn("راجع الدرس","textButton",()=>StudyFlow.openLesson(x.q.subject,x.q.lesson)));return card;},6);
 }
 const actions=node("div","quizActions");actions.append(btn("مراجعة الأخطاء","primary",()=>setView("review",true)),btn("اختبار جديد","secondary",()=>setView("exams",true)),btn("مستواي","secondary",()=>setView("progress",true)));p.append(actions);
 txt(p,"h2","spaced","الإجابات وطريقة الحل");
 StudyDashboard.pager(p,questions,q=>{
  const chosen=answers.get(q.id),ok=chosen===q.answer;const card=node("article",ok?"lawCard correctCard":"lawCard wrongCard");
  txt(card,"small",ok?"correctText":"wrongText",ok?"✓ صحيحة":"× غير صحيحة");
  StudyUX.content(txt(card,"h3","questionText"),q.prompt);StudyUX.content(txt(card,"p","muted"),"إجابتك: "+(chosen||"غير مجاب"));StudyUX.content(txt(card,"p","correctText"),"الصحيح: "+q.answer);StudyUX.content(txt(card,"p","lawDesc"),q.explanation);return card;
 },8);
 p.scrollIntoView({behavior:"smooth",block:"start"});
}
function openLaw(s,q){lawSub=s;setView("laws");const inp=$("laws-panel").querySelector("input");if(inp){inp.value=q;inp.oninput();}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-view]");if(b){setView(b.dataset.view);}});
window.addEventListener("popstate",()=>setView(location.hash.slice(1)||"home",false,false));
window.addEventListener("hashchange",()=>{const v=location.hash.slice(1)||"home";if(v!==view)setView(v,false,false);});
badge();
globalThis.StudyInteractive={start,resume,hasResume:()=>!!session&&!session.done,openLaw,errors:()=>Object.keys(store).map(id=>byId.get(id)).filter(Boolean)};
})();
