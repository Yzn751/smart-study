(function(){
"use strict";
// An explicit release gate. Never infer verification from a lesson title, a web index,
// a previous source label, or a successful automated question check.
const edition="1448";
const official=Object.freeze({ien:"https://www.ien.edu.sa/",madrasati:"https://schools.madrasati.sa/",ministry:"https://moe.gov.sa/ar/services/unified-services-guide/courses"});
const host=typeof location==="undefined"?"":location.hostname;
const preview=["localhost","127.0.0.1","[::1]","::1"].includes(host);
const restricted=new Set(["summary","exam","interactive","cram","diagnostic","challenge","quiz","review","group","laws","glossary","compare","search","periodic"]);
// V17 has no content verified against the full official edition. A reviewed release
// must explicitly replace this gate after textbook-page and question-level review.
const verifiedRelease=false;
// 2026-12-29: grade-1 (common year) semester-1 and semester-2 content was built
// from the actual textbooks and verified lesson by lesson, so those profiles are released.
// Every other grade/semester keeps the gate until its content is built the same way.
// Profile shapes vary across app versions and storage fallbacks: grade/term may
// be strings, stage may be missing (profile.js defaults it to secondary) or in
// Arabic, the term may live in a "semester" field, and the profile may be in
// sessionStorage when localStorage was unavailable. Normalize all of that here
// so a grade-1 semester-1/2 student is never gated by storage shape alone.
function normalizeProfile(raw){
  if(!raw||typeof raw!=="object")return null;
  const stageMap={secondary:"secondary","الثانوية":"secondary",middle:"middle","المتوسطة":"middle",primary:"primary","الابتدائية":"primary"};
  const stage=stageMap[raw.stage]||(raw.stage?null:"secondary");
  if(!stage)return null;
  const grade=Number(raw.grade),term=Number(raw.term??raw.semester);
  if(!Number.isInteger(grade)||![1,2].includes(term))return null;
  return{stage,grade,term,track:raw.track||"general"};
}
function readProfile(){
  // Same order as profile.js: URL > cookie > session > local, so a fallback
  // copy written when storage was full/blocked wins over a stale profile.
  try{
    const q=new URLSearchParams(location.search).get("profile");
    const parts=q?q.split("-"):[];
    if(parts.length===4){const p=normalizeProfile({stage:parts[0],grade:parts[1],term:parts[2],track:parts[3]});if(p)return p;}
  }catch{}
  try{
    const m=/(?:^|;\s*)smart-study-profile-v8=([^;]*)/.exec(document.cookie||"");
    if(m){const p=normalizeProfile(JSON.parse(decodeURIComponent(m[1])));if(p)return p;}
  }catch{}
  for(const store of[typeof sessionStorage!=="undefined"?sessionStorage:null,typeof localStorage!=="undefined"?localStorage:null]){
    if(!store)continue;
    try{const p=normalizeProfile(JSON.parse(store.getItem("smart-study-profile-v8")||"null"));if(p)return p;}catch{}
  }
  return null;
}
const inVerifiedScope=p=>!!p&&p.stage==="secondary"&&[1,2].includes(p.grade)&&[1,2].includes(p.term);
const allowed=()=>preview||verifiedRelease||inVerifiedScope(readProfile());
const isRestricted=view=>restricted.has(view);
const notice="المصدر المطلوب: الكتاب المدرسي السعودي. لم يُبنَ محتوى هذا الصف أو الفصل على كتابه بعد، فلا تُعرض ملخصات أو أسئلة غير مبنية على الكتاب. المتاح حاليًا أول وثاني ثانوي بالفصلين الأول والثاني.";
const draft="نسخة مراجعة محلية — محتوى غير موثق بعد مقابل كتاب الوزارة.";
const released="محتوى أول وثاني ثانوي · الفصلان الأول والثاني مبني على الكتب المدرسية السعودية، وطبعة كل مادة موضحة في قسم المصدر داخل دروسها، ولا تُنسب مادة لطبعة 1448هـ إلا إذا كان مصدرها كذلك فعلًا.";
function description(){return inVerifiedScope(readProfile())?released:preview?draft:notice;}
function assertAllowed(){if(!allowed())throw Error("المحتوى قيد المطابقة مع الكتب المدرسية المعتمدة.");}
globalThis.StudyBookSource=Object.freeze({edition,official,preview,verifiedRelease,get verifiedScope(){return inVerifiedScope(readProfile());},profile:readProfile,normalizeProfile,allowed,isRestricted,notice,draft,released,description,assertAllowed});
})();
