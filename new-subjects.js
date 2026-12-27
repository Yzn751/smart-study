(function(){
"use strict";
const defaultNames={math:"الرياضيات",physics:"الفيزياء",chemistry:"الكيمياء",biology:"الأحياء",arabic:"الكفايات اللغوية",english:"اللغة الإنجليزية",history:"التاريخ"};
const names=globalThis.StudyProfile?.names||defaultNames;
globalThis.StudySubjectNames=names;
const unique=xs=>[...new Set(xs)];
const isEn=s=>s==="english"||s.endsWith("-english");
function promptFor(f,s){return f.prompt|| (isEn(s)?"Choose the correct word or expression: ":"ما المصطلح أو الاسم الأنسب لهذا الوصف؟ ")+f.detail;}
function distractors(lesson,f,ls){
 const group=ls.filter(l=>l.chapter===lesson.chapter);
 const all=unique([...lesson.facts,...group.flatMap(l=>l.facts),...ls.flatMap(l=>l.facts)].map(x=>x.term)).filter(x=>x!==f.term);
 // Spread across neighboring lessons, avoiding repeated options.
 return all.slice(0,3);
}
function base(subject,l,id,type,prompt,options,answer,explanation,hint){
 return {id:subject+"-"+l.id+"-"+id,lesson:l.id,subject,type,prompt,options,answer,explanation,hint};
}
for(const [s,ls] of Object.entries(NewStudyContent)){
 if(!names[s])continue;
 StudyCatalog[s]=ls.map(l=>({...l,short:1,full:1,file:null,text:true}));
 ObjectiveBank[s]={};ExamBank.questions[s]={};CramData[s]={};LawBank[s]=[];StudyData.glossary[s]=[];StudyData.hints[s]=[];
 StudyData.comparisons[s]=[];
 for(const l of ls){
  const list=[],open=[],fs=l.facts;
  CramData[s][l.id]=fs.map(f=>({kind:"text",text:f.term+": "+f.detail}));
  StudyData.hints[s].push("راجع معنى المصطلحات في "+l.title+"، وميّز القاعدة من الأمثلة.");
  fs.forEach((f,i)=>{
   const ans=f.answer||f.term,wrong=f.wrong||distractors(l,f,ls),explain=f.term+": "+f.detail;
   const hint=f.prompt?"حدد قاعدة "+f.term+" قبل اختيار الكلمة.":"فكر في الدرس وعلاقة الوصف بالمصطلح، واستبعد الأسماء التي لا تنتمي للسياق.";
   if(wrong.length!==3||new Set([ans,...wrong]).size!==4)throw Error("خيارات غير صالحة "+l.id+" "+f.term);
   list.push(base(s,l,i+"-mc","mc",promptFor(f,s),[ans,...wrong],ans,explain,hint));
   // True/false: evaluate a complete example or association; alternate false and true.
   let tf=i%2===0,shown=tf?ans:wrong[0],q;
   if(f.prompt&&f.prompt.includes("___"))q="هل الجملة صحيحة؟ "+f.prompt.replace("___",shown);
   else if(f.prompt)q=f.prompt+" — الإجابة المقترحة: "+shown;
   else q="«"+shown+"» يدل على الآتي: "+f.detail;
   list.push(base(s,l,i+"-tf","tf",q,["صح","خطأ"],tf?"صح":"خطأ",(tf?"صحيح. ":"التصحيح: "+ans+". ")+explain,hint));
   // Short-answer item differs from multiple choice: write an explanation or complete an example.
   if(i<3){
    const question=f.prompt||"اشرح المقصود بـ "+f.term+" بأسلوبك، واذكر أهم ما يميزه.";
    open.push(base(s,l,i+"-open","open",question,[],f.prompt?ans:f.detail,f.prompt?explain:"يُراعى وضوح المعنى في الإجابة، ولا يشترط التطابق الحرفي.",hint));
   }
   StudyData.glossary[s].push([f.term,f.detail,l.id]);
   LawBank[s].push({lesson:l.id,title:f.term,formula:f.term,description:f.detail});
  });
  ObjectiveBank[s][l.id]=list;ExamBank.questions[s][l.id]=open;
  StudyData.comparisons[s].push([l.title,"المفهوم","المعنى أو القاعدة",...fs.slice(0,4).map(f=>[f.term,f.detail])]);
 }
}
if(globalThis.StudyProfile){for(const bank of [StudyCatalog,ObjectiveBank,ExamBank.questions,CramData,LawBank,StudyData.glossary,StudyData.hints,StudyData.comparisons])for(const id of Object.keys(bank))if(!names[id])delete bank[id];}
globalThis.StudyNewPages=function(subject,l,a,b){
 if(subject==="english"){
  // Review units cover the topics from the corresponding preceding three units.
  const n=Number(l.id.split("-")[0]);
  if(a<=53&&b>=48&&n>=1&&n<=3)return true;
  if(a<=101&&b>=96&&n>=4&&n<=6)return true;
 }
 return l.fromPage<=b&&l.toPage>=a;
};
})();
