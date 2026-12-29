(function(){
"use strict";
// Grade 1 (common year) semester 2 textbook-based content, built 2026-12-29.
// Registers lessons into StudyCatalog only for grade-1 semester-2 profiles,
// so other grades' catalogs and saved student data are untouched.
// Fix 2026-12-29: the grade-1 UI subject ids are "g1-<subject>" (profile.js),
// so register under those ids (and the plain ids) and fill ObjectiveBank /
// ExamBank / CramData, otherwise summaries and quizzes never see this content.
const data=globalThis.StudyG1S2Data||{};
globalThis.StudyG1S2=data;
const profile=globalThis.StudyBookSource?.profile?StudyBookSource.profile():null;
const active=!!profile&&profile.stage==="secondary"&&profile.grade===1&&profile.term===2;
if(!active||!globalThis.StudyCatalog)return;
// Short, honest edition label per subject; biology stays flagged, never 1448.
function editionLabel(subjectId,subject){
  const e=String(subject.source.edition||"");
  if(e==="1448")return "1448هـ الرسمية";
  if(e.includes("1445"))return e+"هـ — تنبيه: أقدم من النطاق المعتمد 1446–1448هـ، بانتظار نسخة أحدث";
  if(e.includes("إيداع"))return e.endsWith("هـ")?e:e+"هـ";
  if(/144[6-8]/.test(e))return "طبعة "+e.replace(/هـ$/,"")+"هـ";
  return e;
}
for(const [subjectId,subject] of Object.entries(data)){
  const edition=editionLabel(subjectId,subject);
  const sourceReview={status:"book-verified",edition,book:subject.source.book};
  const lessons=subject.lessons.map(l=>({
    id:l.id,
    chapter:l.unit,
    title:l.title,
    fromPage:l.fromPage,
    toPage:l.toPage,
    full:Math.max(1,Math.ceil(l.summaryComprehensive.length)),
    short:1,
    text:true,
    g1s1:l,
    sourceReview,
    facts:l.questions.map(q=>({
      term:q.objective||l.title,
      detail:q.explanation,
      prompt:q.q,
      answer:q.choices[q.answerIndex],
      wrong:q.choices.filter((_,i)=>i!==q.answerIndex),
      hint:q.hint
    })),
    rules:(l.laws||[]).map(x=>({name:x.name,formula:x.symbolic||x.formula,meaning:x.meaning,symbolic:x.symbolic||null,symbols:x.symbols||[],verbal:!!x.verbal}))
  }));
  if(!lessons.length)continue;
  const glossary=(subject.glossary||[]).map(t=>[t.term,t.definition,t.lessonId]);
  const laws=(subject.lawsAll||[]).map(x=>({lesson:x.lessonId,title:x.name,formula:x.symbolic||x.formula,description:x.meaning,symbolic:x.symbolic||null,symbols:x.symbols||[],verbal:!!x.verbal}));
  for(const key of [subjectId,"g1-"+subjectId]){
    globalThis.StudyCatalog[key]=lessons;
    if(globalThis.ObjectiveBank){
      globalThis.ObjectiveBank[key]={};
      for(const l of subject.lessons)
        globalThis.ObjectiveBank[key][l.id]=l.questions.map((q,i)=>({
          id:key+"-"+l.id+"-g1s2-"+i,lesson:l.id,subject:key,type:"mc",
          prompt:q.q,options:q.choices,answer:q.choices[q.answerIndex],
          explanation:q.explanation,hint:q.hint,sourceReview
        }));
    }
    if(globalThis.ExamBank&&globalThis.ExamBank.questions){
      globalThis.ExamBank.questions[key]={};
      for(const l of subject.lessons)
        globalThis.ExamBank.questions[key][l.id]=l.questions.slice(0,3).map((q,i)=>({
          id:key+"-"+l.id+"-g1s2-open-"+i,lesson:l.id,subject:key,
          prompt:q.q,options:[],answer:q.choices[q.answerIndex],
          explanation:q.explanation,hint:q.hint,sourceReview
        }));
    }
    if(globalThis.CramData){
      globalThis.CramData[key]={};
      for(const l of subject.lessons)
        globalThis.CramData[key][l.id]=[
          ...(l.cram||[]).map(t=>({kind:"text",text:t})),
          ...(l.laws||[]).map(x=>({kind:"text",text:x.name+": "+(x.symbolic||x.formula)+" — "+x.meaning+((x.symbols||[]).length?" | الرموز: "+x.symbols.map(sy=>sy.symbol+" = "+sy.meaning+(sy.unit?" ("+sy.unit+")":"")).join("، "):"")}))
        ];
    }
    if(globalThis.StudyData&&globalThis.StudyData.glossary&&glossary.length)
      globalThis.StudyData.glossary[key]=glossary;
    if(globalThis.LawBank&&laws.length)
      globalThis.LawBank[key]=laws;
    if(globalThis.StudyData&&globalThis.StudyData.comparisons)
      globalThis.StudyData.comparisons[key]=subject.lessons.flatMap(l=>
        (l.summaryComprehensive||[]).filter(x=>x.table&&Array.isArray(x.table.headers)&&Array.isArray(x.table.rows))
        .map(x=>[x.table.title+" · "+l.title,...x.table.headers,...x.table.rows]));
  }
}
})();
