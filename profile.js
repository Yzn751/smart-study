(function(){
"use strict";
const C=StudyCurriculum, key="smart-study-profile-v8", fallback={stage:"secondary",grade:2,term:1,track:"general"};
let stored=null;
function valid(p){return p&&Object.hasOwn(C.stageGrades,C.stage(p))&&Number.isInteger(p.grade)&&p.grade>=1&&p.grade<=C.stageGrades[C.stage(p)]&&[1,2].includes(p.term)&&Object.hasOwn(C.tracks,p.track);}
// Accept legacy/storage-variant shapes (string grade/term, missing or Arabic
// stage, "semester" field) by normalizing through the book-source helper.
const normalize=raw=>globalThis.StudyBookSource?.normalizeProfile?StudyBookSource.normalizeProfile(raw):null;
// Read order: URL > cookie > session > local. A fallback copy only exists
// because the newer choice could not be written to the store before it, so
// it must win over a stale profile left in that store.
try{const q=new URLSearchParams(location.search).get("profile"),parts=q?q.split("-"):[];if(parts.length===4)stored=normalize({stage:parts[0],grade:parts[1],term:parts[2],track:parts[3]});}catch{}
if(!valid(stored))try{const m=new RegExp("(?:^|;\\s*)"+key+"=([^;]*)").exec(document.cookie||"");if(m)stored=normalize(JSON.parse(decodeURIComponent(m[1])));}catch{}
if(!valid(stored))try{stored=normalize(JSON.parse(sessionStorage.getItem(key)||"null"));}catch{}
if(!valid(stored))try{stored=normalize(JSON.parse(localStorage.getItem(key)||"null"));}catch{}
if(!valid(stored))stored=null;
function clearCookie(){try{document.cookie=key+"=; max-age=0; path=/; SameSite=Lax";}catch{}}
function persist(p){
 const value=JSON.stringify(p);
 try{localStorage.setItem(key,value);try{sessionStorage.removeItem(key);}catch{}clearCookie();return"local";}catch{}
 try{sessionStorage.setItem(key,value);try{localStorage.removeItem(key);}catch{}clearCookie();return"session";}catch{}
 try{document.cookie=key+"="+encodeURIComponent(value)+"; max-age=15552000; path=/; SameSite=Lax";
  if(document.cookie.includes(key+"=")){try{localStorage.removeItem(key);}catch{}try{sessionStorage.removeItem(key);}catch{}return"cookie";}}catch{}
 return null;
}
// A choice carried in the URL: try to persist it for the next visit.
if(stored&&new URLSearchParams(location.search).has("profile"))persist(stored);
const invite=typeof location!=="undefined"&&/(?:[?&#](?:group|code|join)=\d{6})/.test(location.href);
const profile={...(stored||fallback),stage:C.stage(stored||fallback)},secondary=profile.stage==="secondary",legacy=secondary&&profile.grade===2&&profile.term===1;
const scope= C.scope(profile), annual=C.list(profile);
const all=[...new Set([...annual,...C.optional(profile)])];
const curriculumNames={},iconMap={},topics=new Set();
const suggested=new Set(!secondary?[]:profile.grade===1?scope:profile.track==="general"&&profile.grade===2?(profile.term===1?C.core:["math","english","chemistry","biology","arabic","digital","tawhid","arts","fitness"]):[]);
for(const base of all){
 const useExisting=legacy&&C.core.includes(base);
 // Term-specific chapter sets remain isolated from the existing V7 data.
 const id=useExisting?base:(secondary?"g":profile.stage==="primary"?"p":"m")+profile.grade+"-"+base;
 const review=secondary?(StudyReviewPacks[id]||StudyReviewPacks[base]):StudySchoolReview.get(profile,base);
 if(!useExisting&&!review)continue;
 curriculumNames[id]=useExisting&&base==="chemistry"?"الكيمياء 2-1":(base==="quranonly"&&secondary?"القرآن الكريم "+(profile.grade-1):C.names[base])+(secondary&&["math","english","physics","chemistry","biology"].includes(base)?" "+profile.grade:"");
 if(!useExisting){topics.add(id);NewStudyContent[id]=review.map((l,i)=>({...l,id:l.id||"r"+(i+1),facts:l.facts.map(f=>({...f}))}));}
 iconMap[id]=C.icon(base);
}
const order=Object.keys(curriculumNames).sort((a,b)=>Number(suggested.has(b.replace(/^g[123]-/,"")))-Number(suggested.has(a.replace(/^g[123]-/,""))));
const activeNames=Object.fromEntries(order.map(id=>[id,curriculumNames[id]]));
const profileKey=legacy&&profile.track==="general"?"":"-"+(secondary?"":profile.stage+"-")+profile.grade+"-"+profile.term+"-"+profile.track;
function note(id){return globalThis.StudyBookSource?.verifiedScope?"مبني على الكتاب المدرسي":"قيد مطابقة كتاب الوزارة";}
globalThis.StudyProfile={profile,names:activeNames,topics,icon:id=>iconMap[id]||C.icon(id),note,storage:k=>k+profileKey,label:C.label(profile),show};
function el(tag,cl,t){const e=document.createElement(tag);if(cl)e.className=cl;if(t!==undefined)e.textContent=t;return e;}
function show(){
 const screen=document.getElementById("profile-screen"),shell=document.querySelector(".shell");if(!screen||!shell)return;
 screen.hidden=false;shell.hidden=true;screen.replaceChildren();
 const box=el("div","profileCard");const brand=el("div","profileBrand");const img=el("img");img.src="./icon-v71.png";img.alt="";brand.append(img,el("strong","","المذاكر الذكي"));box.append(brand,el("h1","","خلّنا نضبط مذاكرتك"),el("p","","اختر المرحلة والصف والفصل الدراسي."));
 const draft=stored?{...profile}:{stage:null,grade:null,track:null,term:null};const savedDrafts=new Map();let trackLabel,trackSelect,save,confirmation,termHost;
 function keep(){if(draft.stage)savedDrafts.set(draft.stage,{grade:draft.grade,track:draft.track,term:draft.term})}
 function updateConfirmation(){if(!save)return;const ready=!!draft.stage&&valid(draft);save.disabled=!ready;confirmation.textContent=ready?"تأكيد اختيارك: "+C.stages[draft.stage]+" · "+C.label(draft):"اختر المرحلة والصف والفصل. المسار العام فقط حاليًا.";keep();}
 function choices(host,title,items,className,selected,change){host.append(el("label","",title));const row=el("div","profileChoices "+className);const btns=[];for(const [value,txt] of items){const b=el("button",value===selected?"active":"",txt);b.type="button";b.setAttribute("aria-pressed",String(value===selected));b.onclick=()=>{for(const [id,button] of btns){button.className=id===value?"active":"";button.setAttribute("aria-pressed",String(id===value));}change(value);};btns.push([value,b]);row.append(b);}host.append(row);return row;}
 let gradeHost=el("div","profileGrades");
 function updateTrack(){const hide=draft.stage!=="secondary"||!draft.grade||draft.grade===1;trackLabel.hidden=trackSelect.hidden=hide;if(draft.stage==="secondary"&&draft.grade)draft.track="general";trackSelect.value=draft.track||"";}
 function drawGrades(){gradeHost.replaceChildren();if(!draft.stage){gradeHost.append(el("p","note","اختر المرحلة لعرض الصفوف."));return;}choices(gradeHost,"الصف الدراسي",Array.from({length:C.stageGrades[draft.stage]},(_,i)=>[i+1,C.gradeName(draft.stage,i+1)]),"gradeChoices",draft.grade,g=>{draft.grade=g;updateTrack();updateConfirmation();});}
 function drawTerms(){termHost.replaceChildren();choices(termHost,"الفصل الدراسي",[[1,"الفصل الأول"],[2,"الفصل الثاني"]],"profileTerms",draft.term,t=>{draft.term=t;updateConfirmation();});}
 choices(box,"المرحلة الدراسية",Object.entries(C.stages),"stageChoices",draft.stage,st=>{if(st!==draft.stage){keep();const prev=savedDrafts.get(st)||{grade:null,track:null,term:null};Object.assign(draft,{stage:st,...prev});drawGrades();updateTrack();drawTerms();updateConfirmation();}});
 box.append(gradeHost);
 trackLabel=el("label","","المسار");trackSelect=el("select");trackLabel.htmlFor="profile-track";trackSelect.id="profile-track";const placeholder=el("option","","اختر المسار");placeholder.value="";placeholder.disabled=true;trackSelect.append(placeholder);{const op=el("option","","المسار العام فقط");op.value="general";trackSelect.append(op);}trackSelect.onchange=()=>{draft.track=trackSelect.value;updateConfirmation();};box.append(trackLabel,trackSelect);drawGrades();updateTrack();
 termHost=el("div","profileTermHost");box.append(termHost);drawTerms();confirmation=el("p","profileConfirmation");confirmation.setAttribute("aria-live","polite");box.append(confirmation);
 save=el("button","primary profileContinue","تأكيد وابدأ المذاكرة ←");save.type="button";save.onclick=()=>{if(!valid(draft))return;if(persist(draft)){location.hash="home";location.reload();}else{location.href=location.pathname+"?profile="+[draft.stage,draft.grade,draft.term,draft.track].join("-")+"#home";}};const err=el("p","error","تعذر حفظ الاختيار؛ تحقق من إعدادات تخزين المتصفح.");err.hidden=true;box.append(save,err);updateConfirmation();
 if(stored){const cancel=el("button","textButton","رجوع دون تغيير");cancel.type="button";cancel.onclick=()=>{screen.hidden=true;shell.hidden=false;};box.append(cancel);}screen.append(box);window.scrollTo(0,0);
}
function setup(){
 const header=document.getElementById("profile-label"),hero=document.getElementById("hero-profile"),change=document.getElementById("profile-change");
 if(header)header.textContent=C.label(profile);if(hero)hero.textContent=C.label(profile);if(change)change.onclick=show;
 const n=document.getElementById("coverage-note");if(n)n.textContent=globalThis.StudyBookSource?StudyBookSource.description():"المصدر المطلوب: الكتاب المدرسي السعودي. هذه القوائم قيد التحقق.";
 if(!stored&&!invite)show();
}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",setup);
})();
