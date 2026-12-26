(function(){
"use strict";
const $=id=>document.getElementById(id);
const subjectNames={math:"الرياضيات",physics:"الفيزياء",chemistry:"الكيمياء",biology:"الأحياء"};
const all=Object.values(ObjectiveBank).flatMap(s=>Object.values(s).flat());
const byId=new Map(all.map(q=>[q.id,q]));
const key="smart-study-errors-v3";let store={},persistent=true,session=null,view="study",lawSub="math",reviewSub="all";
try{const parsed=JSON.parse(localStorage.getItem(key)||"{}");if(parsed&&typeof parsed==="object")for(const [id,val] of Object.entries(parsed))if(byId.has(id)&&val&&typeof val==="object")store[id]=val;}catch{persistent=false;}
function save(){try{localStorage.setItem(key,JSON.stringify(store));}catch{persistent=false;}badge();}
function badge(){$("review-badge").textContent=Object.keys(store).length;}
function node(tag,cl,txt){const el=document.createElement(tag);if(cl)el.className=cl;if(txt!==undefined)el.textContent=txt;return el;}
function btn(text,cl,fn){const b=node("button",cl,text);b.type="button";b.onclick=fn;return b;}
function txt(parent,tag,cl,value){const el=node(tag,cl,value);parent.append(el);return el;}
function lessonName(q){return StudyCatalog[q.subject].find(l=>l.id===q.lesson)?.title||q.lesson;}
function setView(v,force=false){
 if(view==="quiz"&&session&&!session.done&&!force&&!window.confirm("هل تريد مغادرة الاختبار الحالي؟ ستفقد إجابات هذه المحاولة."))return false;
 view=v;
 $("study-form").hidden=v!=="study";
 if(v!=="study")$("result").hidden=true;
 for(const k of ["laws","review","quiz","photo","periodic"])$(k+"-panel").hidden=v!==k;
 for(const k of ["study","laws","review","photo","periodic"]){const b=$("nav-"+k);b.className=(k===v||(v==="quiz"&&k==="study"))?"navActive":"";b.setAttribute("aria-current",b.className?"page":"false");}
 if(v==="laws")renderLaws();if(v==="review")renderReview();if(v==="photo")StudyExtras.renderPhoto();if(v==="periodic")StudyExtras.renderPeriodic();
 if(v==="study"&&session)session=null;
 if(v!=="study")$(v+"-panel").scrollIntoView({behavior:"smooth",block:"start"});
 return true;
}
function tabs(target,selected,change,includeAll=false){
 const row=node("div","filterTabs");const list=includeAll?[["all","كل المواد"],...Object.entries(subjectNames)]:Object.entries(subjectNames);
 for(const [id,label] of list){const b=btn(label,id===selected?"modeActive":"mode",()=>change(id));b.setAttribute("aria-pressed",String(id===selected));row.append(b);}target.append(row);
}
function normalize(s){return s.trim().toLowerCase().replace(/[أإآ]/g,"ا").replace(/[\u064B-\u065F]/g,"");}
function renderLawFormula(card,item,subject){
 const rows=globalThis.LawLayout?.[subject]?.[item.title];
 if(!rows?.length){
  const formula=txt(card,"div","formulaBox",item.formula);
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
 const p=$("laws-panel");p.replaceChildren();txt(p,"h2","","مكتبة القوانين والعلاقات");
 txt(p,"p","note","ابحث عن القانون أو رقم الدرس. للأحياء: العلاقات والمفاهيم الأساسية.");
 tabs(p,lawSub,id=>{lawSub=id;renderLaws();});
 const inp=node("input","featureSearch");inp.type="search";inp.placeholder="ابحث عن قانون أو درس";inp.setAttribute("aria-label",inp.placeholder);p.append(inp);
 const list=node("div","lawList");p.append(list);
 function paint(){
  list.replaceChildren();const query=normalize(inp.value);
  const items=LawBank[lawSub].filter(l=>normalize([l.title,l.formula,l.description,l.lesson,lessonName({subject:lawSub,lesson:l.lesson})].join(" ")).includes(query));
  for(const item of items){
   const card=node("article","lawCard");
   txt(card,"small","muted",item.lesson+" · "+lessonName({subject:lawSub,lesson:item.lesson}));
   txt(card,"h3","",item.title);
   renderLawFormula(card,item,lawSub);
   txt(card,"p","lawDesc",item.description);list.append(card);
  }
  if(!items.length)txt(list,"p","empty","ما فيه قوانين مطابقة.");
 }
 inp.oninput=paint;paint();
}
function renderReview(){
 const p=$("review-panel");p.replaceChildren();txt(p,"h2","","مراجعة الأخطاء");
 txt(p,"p","note","تحفظ الأسئلة التي أخطأت فيها على هذا المتصفح فقط. عند الإجابة عنها بشكل صحيح في اختبار جديد، تزال من قائمة المراجعة.");
 if(!persistent)txt(p,"p","warningBox","التخزين المحلي غير متاح؛ قد تفقد الأخطاء عند إغلاق الصفحة.");
 tabs(p,reviewSub,id=>{reviewSub=id;renderReview();},true);
 const qs=Object.keys(store).map(id=>byId.get(id)).filter(q=>q&&(reviewSub==="all"||q.subject===reviewSub));
 txt(p,"p","reviewCount",qs.length+" سؤال يحتاج مراجعة");
 if(!qs.length){txt(p,"p","empty","ما عندك أخطاء محفوظة في هذا التحديد. جرّب اختبارًا تفاعليًا.");return;}
 const actions=node("div","quizActions");
 actions.append(btn("اختبرني في الأخطاء","primary",()=>start(qs,true)),btn("حذف الأخطاء المحددة","secondary",()=>{if(confirm("حذف "+qs.length+" سؤال من سجل الأخطاء؟")){qs.forEach(q=>delete store[q.id]);save();renderReview();}}));p.append(actions);
 for(const q of qs){
  const card=node("article","lawCard");txt(card,"small","muted",subjectNames[q.subject]+" · "+lessonName(q));
  txt(card,"h3","questionText",q.prompt);
  const a=txt(card,"p","wrongText","إجابتك السابقة: "+(store[q.id].chosen||"غير مجاب"));a.dir="auto";
  const detail=node("details","reviewDetail");txt(detail,"summary","","الإجابة الصحيحة وطريقة الحل");txt(detail,"p","correctText",q.answer);txt(detail,"p","lawDesc",q.explanation);card.append(detail);p.append(card);
 }
}
function shuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function start(qs,review=false){
 const questions=(review?shuffle(qs):qs).map(q=>({...q,options:q.type==="mc"?shuffle(q.options):q.options}));
 session={questions,index:0,answers:new Map(),done:false,review};setView("quiz",true);renderQuiz();
}
function renderQuiz(){
 if(!session)return;const p=$("quiz-panel");p.replaceChildren();
 const {questions,index,answers}=session;
 const q=questions[index],selected=answers.get(q.id),count=questions.length;
 const top=node("div","quizTop");txt(top,"h2","",session.review?"اختبار مراجعة الأخطاء":"اختبار تفاعلي");top.append(btn("إنهاء الاختبار","secondary",()=>{if(answers.size===count||confirm("إنهاء الاختبار؟ الأسئلة غير المجابة ستحسب خطأ."))finish();}));p.append(top);
 txt(p,"p","muted","السؤال "+(index+1)+" من "+count+" · أجبت عن "+answers.size);
 const progress=node("div","progress quizProgress");const bar=node("div");bar.style.width=(100*answers.size/count)+"%";progress.append(bar);p.append(progress);
 txt(p,"p","questionMeta",subjectNames[q.subject]+" · "+lessonName(q)+" · "+(q.type==="tf"?"صح أو خطأ":"اختيار من متعدد"));
 txt(p,"h3","questionText",q.prompt);
 const options=node("div","quizOptions");q.options.forEach((o,i)=>{
  const b=btn("",selected===o?"quizChoice chosen":"quizChoice",()=>{answers.set(q.id,o);renderQuiz();});b.setAttribute("aria-pressed",String(selected===o));
  txt(b,"span","choiceLetter",q.type==="tf"?(i===0?"✓":"×"):["أ","ب","ج","د"][i]);const t=txt(b,"span","choiceText",o);t.dir="auto";options.append(b);
 });p.append(options);
 const controls=node("div","quizActions");
 const back=btn("السابق","secondary",()=>{session.index--;renderQuiz();});back.disabled=index===0;controls.append(back);
 const next=btn(index===count-1?"عرض النتيجة":"التالي","primary",()=>{if(index===count-1){if(answers.size===count||confirm("بعض الأسئلة غير مجابة، هل تريد إنهاء الاختبار؟"))finish();}else{session.index++;renderQuiz();}});controls.append(next);p.append(controls);
}
function finish(){
 if(!session||session.done)return;session.done=true;const {questions,answers}=session;
 let correct=0;for(const q of questions){const chosen=answers.get(q.id);if(chosen===q.answer){correct++;delete store[q.id];}else{store[q.id]={chosen:chosen||"غير مجاب"};}}save();
 const p=$("quiz-panel");p.replaceChildren();txt(p,"h2","","نتيجة الاختبار");
 const score=node("div","scoreCard");txt(score,"strong","scoreNumber",Math.round(correct/questions.length*100)+"%");txt(score,"p","",correct+" إجابة صحيحة من "+questions.length);txt(score,"p","muted",(questions.length-correct)+" خطأ أو غير مجاب");p.append(score);
 if(!persistent)txt(p,"p","warningBox","لم يتوفر التخزين الدائم؛ الأخطاء متاحة خلال هذه الجلسة فقط.");
 const actions=node("div","quizActions");actions.append(btn("مراجعة الأخطاء","primary",()=>setView("review",true)),btn("اختبار جديد","secondary",()=>setView("study",true)));p.append(actions);
 txt(p,"h2","spaced","الإجابات وطريقة الحل");
 for(const q of questions){
  const chosen=answers.get(q.id),ok=chosen===q.answer;const card=node("article",ok?"lawCard correctCard":"lawCard wrongCard");
  txt(card,"small",ok?"correctText":"wrongText",ok?"✓ صحيحة":"× غير صحيحة");
  txt(card,"h3","questionText",q.prompt);txt(card,"p","muted","إجابتك: "+(chosen||"غير مجاب"));txt(card,"p","correctText","الصحيح: "+q.answer);txt(card,"p","lawDesc",q.explanation);p.append(card);
 }
 p.scrollIntoView({behavior:"smooth",block:"start"});
}
$("nav-study").onclick=()=>setView("study");$("nav-laws").onclick=()=>setView("laws");$("nav-review").onclick=()=>setView("review");$("nav-photo").onclick=()=>setView("photo");$("nav-periodic").onclick=()=>setView("periodic");badge();
globalThis.StudyInteractive={start};
})();
