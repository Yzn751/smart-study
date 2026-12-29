(function(){
"use strict";
const P=StudyProfile,C=StudyCurriculum,N=StudySubjectNames, key="smart-study-school-scope-v121";
const p=P.profile, profileKey=[p.stage,p.grade,p.term,p.track].join(":");
const base=s=>s.replace(/^[gpm][1-6]-/,"");
const elective=s=>C.optional(p).includes(base(s));
const candidates=Object.entries(N).map(([id,name])=>({id,name,elective:elective(id),lessons:[...StudyCatalog[id]]}));
const unitKey=l=>l.v13?"chapter:"+l.chapter:l.topic?"topic:"+l.id:"chapter:"+l.chapter;
for(const s of candidates){
 const units=new Map();
 for(const l of s.lessons){const k=unitKey(l);if(!units.has(k))units.set(k,{key:k,title:l.v13?l.chapter:l.topic?l.title:l.chapter,topic:!!l.topic&&!l.v13,lessons:[]});units.get(k).lessons.push(l);}
 s.units=[...units.values()];
}
let saved={};try{const d=JSON.parse(localStorage.getItem(key)||"{}");if(d&&typeof d==="object"&&!Array.isArray(d))saved=d;}catch{}
const defaultScope=Object.fromEntries(candidates.filter(s=>!s.elective).map(s=>[s.id,s.units.filter(u=>!u.lessons.every(l=>l.historicalDraft)).map(u=>u.key)]));
function clean(config){const out={};if(!config||typeof config!=="object"||Array.isArray(config))return out;for(const s of candidates){if(!Array.isArray(config[s.id]))continue;const selected=s.units.filter(u=>(config[s.id].includes(u.key)||config[s.id].includes(u.key.replace("مراجعة سابقة محفوظة · ","")))).map(u=>u.key);if(selected.length)out[s.id]=selected;}return out;}
let pending=null;try{pending=JSON.parse(sessionStorage.getItem("smart-study-open-book-v122")||"null")}catch{}
const chemistry=candidates.find(s=>s.id==="chemistry"&&s.units.length===7);
const stored=clean(saved[profileKey]),confirmed=Object.keys(stored).length>0;
const active=confirmed?stored:defaultScope;
// V21: retain user choices; expand only a fully selected legacy book to its new index.
if(confirmed&&p.stage==="primary"&&p.grade<=2){
 for(const s of candidates){
  const draft=s.units.filter(u=>u.lessons.every(l=>l.historicalDraft)&&u.title.startsWith("مراجعة سابقة محفوظة · "));
  if(!draft.length||!Array.isArray(saved[profileKey]?.[s.id]))continue;
  const priorKeys=saved[profileKey][s.id], fresh=s.units.filter(u=>!u.lessons.every(l=>l.historicalDraft));
  const mapped=draft.filter(u=>priorKeys.includes(u.key)||priorKeys.includes(u.key.replace("مراجعة سابقة محفوظة · ","")));
  if(mapped.length===draft.length)active[s.id]=fresh.map(u=>u.key);
  else if(mapped.length)active[s.id]=[...new Set([...(active[s.id]||[]),...mapped.map(u=>u.key)])];
 }
}
if(confirmed&&p.stage==="primary"&&p.grade===1){
 for(const s of candidates){
  const legacy=s.units.filter(u=>u.lessons.every(l=>!l.v13));
  if(s.lessons.some(l=>l.v13)&&active[s.id]&&legacy.length&&legacy.every(u=>active[s.id].includes(u.key))&&active[s.id].every(k=>legacy.some(u=>u.key===k))){
   active[s.id]=s.units.map(u=>u.key);
  }
 }
}
// V20: a previously fully selected foundational subject gets the new textbook index.
if(confirmed&&p.stage==="primary"&&p.grade===2&&p.term===1){
 const s=candidates.find(x=>x.id==="p2-math");
 if(s&&active[s.id]){
  const legacy=s.units.filter(u=>u.lessons.every(l=>l.historicalDraft));
  if(legacy.length&&legacy.every(u=>active[s.id].includes(u.key))&&!s.units.some(u=>!u.lessons.every(l=>l.historicalDraft)&&active[s.id].includes(u.key)))
   active[s.id]=s.units.filter(u=>!u.lessons.every(l=>l.historicalDraft)).map(u=>u.key);
 }
}
// Add indexed chapters to a completely selected pre-V15 subject. Partial school choices stay intact.
if(confirmed){
 for(const s of candidates){
  const oldUnits=s.units.filter(u=>u.lessons.some(l=>!l.v15));
  const newUnits=s.units.filter(u=>u.lessons.every(l=>l.v15));
  if(newUnits.length&&oldUnits.length&&active[s.id]&&oldUnits.every(u=>active[s.id].includes(u.key))){
   active[s.id]=s.units.map(u=>u.key);
  }
 }
}
// V12.2: expand a previously selected chemistry book once, preserving the old distribution separately.
if(chemistry&&confirmed&&active.chemistry){
 const migrationKey="smart-study-chemistry-full-v122:"+profileKey;
 try{
  if(!localStorage.getItem(migrationKey)){
   if(active.chemistry.length<chemistry.units.length){
    const previous=[...active.chemistry];const expanded=chemistry.units.map(u=>u.key);
    localStorage.setItem(migrationKey,JSON.stringify(previous));
    active.chemistry=expanded;localStorage.setItem(key,JSON.stringify({...saved,[profileKey]:{...saved[profileKey],...active}}));saved[profileKey]={...saved[profileKey],...active};
   }else localStorage.setItem(migrationKey,"all");
  }
 }catch{}
}
if(chemistry&&pending?.subject==="chemistry"&&pending.full){
 active.chemistry=chemistry.units.map(u=>u.key);
 if(confirmed){try{localStorage.setItem(key,JSON.stringify({...saved,[profileKey]:{...saved[profileKey],...active}}));saved[profileKey]={...saved[profileKey],...active};}catch{}}
}
function openChemistryBook(){
 if(p.stage!=="secondary"||p.grade!==2||p.term!==1||!C.list(p).includes("chemistry"))return false;
 try{
  sessionStorage.setItem("smart-study-open-book-v122",JSON.stringify({subject:"chemistry",full:true}));
  location.hash="summary";location.reload();return true;
 }catch{alert("تعذر حفظ اختيار الكتاب في المتصفح.");return false;}
}
function consumeBook(){if(pending?.subject!=="chemistry"||!N.chemistry)return false;try{sessionStorage.removeItem("smart-study-open-book-v122")}catch{}return true;}
const allowed=new Map();
const banks=[StudyCatalog,ObjectiveBank,ExamBank.questions,CramData,LawBank,StudyData.glossary,StudyData.hints,StudyData.comparisons];
for(const s of candidates){
 const keep=new Set(s.lessons.filter(l=>active[s.id]?.includes(unitKey(l))).map(l=>l.id));allowed.set(s.id,keep);
 if(!keep.size){delete N[s.id];for(const bank of banks)delete bank[s.id];continue;}
 if(keep.size===s.lessons.length)continue;
 StudyCatalog[s.id]=s.lessons.filter(l=>keep.has(l.id));
 for(const bank of [ObjectiveBank,ExamBank.questions,CramData])for(const l of Object.keys(bank[s.id]||{}))if(!keep.has(l))delete bank[s.id][l];
 LawBank[s.id]=(LawBank[s.id]||[]).filter(x=>keep.has(x.lesson));
 StudyData.glossary[s.id]=(StudyData.glossary[s.id]||[]).filter(x=>keep.has(x[2]));
 // Legacy comparisons/hints lack lesson IDs. Hide unlinked items in a restricted scope.
 const titles=new Set(StudyCatalog[s.id].map(l=>l.title));
 StudyData.comparisons[s.id]=(StudyData.comparisons[s.id]||[]).filter(x=>titles.has(x[0]));
 StudyData.hints[s.id]=[];
}
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
const serial=o=>JSON.stringify(Object.entries(o).sort().map(([k,v])=>[k,[...v].sort()]));
const quizSuffix=serial(active)===serial(defaultScope)?"":"-scope-"+hash(serial(active));
function el(tag,cl,t){const e=document.createElement(tag);if(cl)e.className=cl;if(t!==undefined)e.textContent=t;return e;}
function button(t,cl,fn){const b=el("button",cl,t);b.type="button";b.onclick=fn;return b;}
function show(focus){
 const d=el("dialog","studyDialog scopeDialog");d.setAttribute("aria-label","تحديد مواد وفصول مدرستي");
 const body=el("div","studyDialogBody");body.append(el("h2","","مواد وفصول مدرستي"),el("p","note",P.label),el("p","note","اختر المواد المقررة في مدرستك لهذا الفصل، ثم الفصول الداخلة في توزيعها. التغيير يطبق على كل أدوات المذاكرة ولا يحذف تقدمك أو أخطاءك أو خطتك."));
 const controls=[],status=el("p","note");status.setAttribute("aria-live","polite");
 for(const s of candidates){
  const block=el("details","scopeSubject");block.open=s.id===focus;
  const head=el("summary","scopeHead");const row=el("label","scopeCheck"),check=el("input");check.type="checkbox";check.checked=!!active[s.id];check.onclick=e=>e.stopPropagation();row.append(check,el("strong","",s.name+(s.elective?" (اختياري؛ حدده فقط إذا كان مقررًا في مدرستك)":"")));head.append(row);block.append(head);
  const list=el("div","scopeUnits"),units=[];
  if(s.units.every(u=>u.topic))list.append(el("p","note","المتاح مراجعات تأسيسية، وليس فهرسًا موثقًا لفصول الكتاب."));
  for(const u of s.units){const label=el("label","scopeCheck"),b=el("input");b.type="checkbox";b.checked=active[s.id]?active[s.id].includes(u.key):true;b.disabled=!check.checked;const n=u.lessons[0].id.match(/^(\d+)-/);label.append(b,el("span","",(u.topic?"":n?n[1]+". ":"")+u.title));list.append(label);units.push({b,u});b.onchange=update;}
  function sync(){for(const {b} of units)b.disabled=!check.checked;update();}
  check.onchange=()=>{if(check.checked)block.open=true;sync();};
  const actions=el("div","scopeUnitActions");actions.append(button("تحديد الكل","textButton",()=>{check.checked=true;units.forEach(({b})=>b.checked=true);sync();}),button("إلغاء تحديد الفصول","textButton",()=>{units.forEach(({b})=>b.checked=false);update();}));list.append(actions);block.append(list);body.append(block);controls.push({s,check,units});
 }
 function update(){const selected=controls.filter(c=>c.check.checked);status.textContent=selected.length+" مواد محددة · "+selected.reduce((n,c)=>n+c.units.filter(x=>x.b.checked).length,0)+" فصول / موضوعات"; }
 const err=el("p","error");err.hidden=true;body.append(status,err);
 const foot=el("div","dialogFixedActions");const close=()=>{d.close();d.remove();};foot.append(button("إلغاء","secondary",close),button("حفظ التوزيع","primary",()=>{const config={};for(const {s,check,units} of controls){if(!check.checked)continue;const selected=units.filter(x=>x.b.checked).map(x=>x.u.key);if(!selected.length){err.hidden=false;err.textContent="حدد فصلًا أو موضوعًا واحدًا على الأقل في "+s.name+"، أو ألغِ اختيار المادة.";err.scrollIntoView();return;}config[s.id]=selected;}if(!Object.keys(config).length){err.hidden=false;err.textContent="اختر مادة واحدة على الأقل.";return;}try{let latest={};try{latest=JSON.parse(localStorage.getItem(key)||"{}")||{};}catch{}localStorage.setItem(key,JSON.stringify({...latest,[profileKey]:config}));location.reload();}catch{err.hidden=false;err.textContent="تعذر حفظ التوزيع. تحقق من إعدادات التخزين.";}}));d.append(body,foot);d.addEventListener("cancel",e=>{e.preventDefault();close();});document.body.append(d);update();d.showModal();
}
function setup(){const note=document.getElementById("coverage-note");if(note)note.textContent=confirmed?"يعرض التطبيق مواد وفصول التوزيع الذي حددته.":"تُعرض مواد الصف والمسار والفصل من الفهارس المتاحة. تحقق من جدول مدرستك؛ لا تُعرض الاختيارية إلا عند تحديدها بنفسك.";for(const id of ["home-school-scope","subject-school-scope"]){const b=document.getElementById(id);if(b)b.onclick=()=>show();}const h=document.getElementById("scope-home-note");if(h)h.textContent=confirmed?"توزيع المدرسة محفوظ لهذا الصف والمسار والفصل.":"حدد المواد والفصول المقررة في مدرستك لهذا الفصل الدراسي.";}
globalThis.StudySchoolScope={show,confirmed,quizSuffix,openChemistryBook,consumeBook,allowed:(s,l)=>allowed.get(s)?.has(l)||false,candidates};
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",setup);
})();
