(function(){
"use strict";
const C=StudyCurriculum, key="smart-study-profile-v8", fallback={stage:"secondary",grade:2,term:1,track:"general"};
let stored=null;
function valid(p){return p&&Object.hasOwn(C.stageGrades,C.stage(p))&&Number.isInteger(p.grade)&&p.grade>=1&&p.grade<=C.stageGrades[C.stage(p)]&&[1,2].includes(p.term)&&Object.hasOwn(C.tracks,p.track);}
try{stored=JSON.parse(localStorage.getItem(key)||"null");}catch{}
if(!valid(stored))try{stored=JSON.parse(sessionStorage.getItem(key)||"null");}catch{}
if(!valid(stored))stored=null;
const invite=typeof location!=="undefined"&&/(?:[?&#](?:group|code|join)=\d{6})/.test(location.href);
const profile={...(stored||fallback),stage:C.stage(stored||fallback)},secondary=profile.stage==="secondary",legacy=secondary&&profile.grade===2&&profile.term===1;
const scope= C.scope(profile), annual=C.list(profile);
const all=[...new Set([...scope,...annual,...(secondary&&profile.grade===3&&profile.track==="general"?C.electives:[])])];
const curriculumNames={},iconMap={},topics=new Set();
const suggested=new Set(!secondary?[]:profile.grade===1?scope:profile.track==="general"&&profile.grade===2?(profile.term===1?C.core:["math","english","chemistry","biology","arabic","digital","tawhid","arts","fitness"]):[]);
for(const base of all){
 const useExisting=legacy&&C.core.includes(base);
 // Term-specific chapter sets remain isolated from the existing V7 data.
 const id=useExisting?base:(secondary?"g":profile.stage==="primary"?"p":"m")+profile.grade+"-"+base;
 const review=secondary?(StudyReviewPacks[id]||StudyReviewPacks[base]):StudySchoolReview.get(profile,base);
 if(!useExisting&&!review)continue;
 curriculumNames[id]=C.names[base]+(secondary&&["math","english","physics","chemistry","biology"].includes(base)?" "+profile.grade:"");
 if(!useExisting){topics.add(id);NewStudyContent[id]=review.map((l,i)=>({...l,id:"r"+(i+1),facts:l.facts.map(f=>({...f}))}));}
 iconMap[id]=C.icon(base);
}
const order=Object.keys(curriculumNames).sort((a,b)=>Number(suggested.has(b.replace(/^g[123]-/,"")))-Number(suggested.has(a.replace(/^g[123]-/,""))));
const activeNames=Object.fromEntries(order.map(id=>[id,curriculumNames[id]]));
const profileKey=legacy&&profile.track==="general"?"":"-"+(secondary?"":profile.stage+"-")+profile.grade+"-"+profile.term+"-"+profile.track;
function note(id){if(topics.has(id))return !secondary?"مراجعة تأسيسية · تحقق من توزيع مدرستك":"مراجعة تأسيسية للعام · "+(suggested.has(id.replace(/^g[123]-/,""))?"ضمن المواد المرجحة لهذا الفصل":"تحقق من توزيع مدرستك");return "دروس الإصدار السابق";}
globalThis.StudyProfile={profile,names:activeNames,topics,icon:id=>iconMap[id]||C.icon(id),note,storage:k=>k+profileKey,label:C.label(profile),show};
function el(tag,cl,t){const e=document.createElement(tag);if(cl)e.className=cl;if(t!==undefined)e.textContent=t;return e;}
function show(){
 const screen=document.getElementById("profile-screen"),shell=document.querySelector(".shell");if(!screen||!shell)return;
 screen.hidden=false;shell.hidden=true;screen.replaceChildren();
 const box=el("div","profileCard");const brand=el("div","profileBrand");const img=el("img");img.src="./icon-v71.png";img.alt="";brand.append(img,el("strong","","المذاكر الذكي"));box.append(brand,el("h1","","خلّنا نضبط مذاكرتك"),el("p","","اختر المرحلة والصف والفصل الدراسي."));
 const draft={...profile};let trackLabel,trackSelect;
 function choices(title,items,className,selected,change){box.append(el("label","",title));const row=el("div","profileChoices "+className);const btns=[];for(const [value,txt] of items){const b=el("button",value===selected?"active":"",txt);b.type="button";b.setAttribute("aria-pressed",String(value===selected));b.onclick=()=>{for(const [id,button] of btns){button.className=id===value?"active":"";button.setAttribute("aria-pressed",String(id===value));}change(value);};btns.push([value,b]);row.append(b);}box.append(row);}
 let gradeHost=el("div","profileGrades");
 function updateTrack(){const hide=draft.stage!=="secondary"||draft.grade===1;trackLabel.hidden=trackSelect.hidden=hide;}
 function drawGrades(){
  gradeHost.replaceChildren();const row=el("div","profileChoices gradeChoices");gradeHost.append(el("label","","الصف الدراسي"),row);
  const btns=[];for(let g=1;g<=C.stageGrades[draft.stage];g++){const b=el("button",draft.grade===g?"active":"",C.gradeName(draft.stage,g));b.type="button";b.setAttribute("aria-pressed",String(draft.grade===g));btns.push([g,b]);b.onclick=()=>{draft.grade=g;for(const [n,button] of btns){button.className=n===g?"active":"";button.setAttribute("aria-pressed",String(n===g));}updateTrack();};row.append(b);}
 }
 choices("المرحلة الدراسية",Object.entries(C.stages),"stageChoices",draft.stage,st=>{if(st!==draft.stage){draft.stage=st;draft.grade=1;draft.track="general";trackSelect.value="general";drawGrades();updateTrack();}});
 box.append(gradeHost);
 trackLabel=el("label","","المسار");trackSelect=el("select");trackLabel.htmlFor="profile-track";trackSelect.id="profile-track";for(const [k,v] of Object.entries(C.tracks)){const op=el("option","",v);op.value=k;trackSelect.append(op);}trackSelect.value=draft.track;trackSelect.onchange=()=>draft.track=trackSelect.value;box.append(trackLabel,trackSelect);drawGrades();updateTrack();
 choices("الفصل الدراسي",[[1,"الفصل الأول"],[2,"الفصل الثاني"]],"profileTerms",draft.term,t=>draft.term=t);
 const save=el("button","primary profileContinue","ابدأ المذاكرة ←");save.type="button";save.onclick=()=>{if(draft.stage!=="secondary"||draft.grade===1)draft.track="general";let ok=false;try{localStorage.setItem(key,JSON.stringify(draft));ok=true;}catch{try{sessionStorage.setItem(key,JSON.stringify(draft));ok=true;}catch{}}if(ok){location.hash="home";location.reload();}else{err.hidden=false;}};const err=el("p","error","تعذر حفظ الاختيار؛ تحقق من إعدادات تخزين المتصفح.");err.hidden=true;box.append(save,err);
 if(stored){const cancel=el("button","textButton","رجوع دون تغيير");cancel.type="button";cancel.onclick=()=>{screen.hidden=true;shell.hidden=false;};box.append(cancel);}screen.append(box);window.scrollTo(0,0);
}
function setup(){
 const header=document.getElementById("profile-label"),hero=document.getElementById("hero-profile"),change=document.getElementById("profile-change");
 if(header)header.textContent=C.label(profile);if(hero)hero.textContent=C.label(profile);if(change)change.onclick=show;
 const n=document.getElementById("coverage-note");if(n)n.textContent="المواد حسب خطة السنة الدراسية. المراجعات التأسيسية ليست تغطية كاملة للكتاب؛ تأكد من توزيع مدرستك للفصل المختار.";
 if(!stored&&!invite)show();
}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",setup);
})();
