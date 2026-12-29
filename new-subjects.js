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
 return {id:subject+"-"+l.id+"-"+(l.questionRevision?l.questionRevision+"-":"")+id,lesson:l.id,subject,type,prompt,options,answer,explanation,hint,...(l.sourceReview?{sourceReview:l.sourceReview}:{}),...(l.v13?{sourceV13:l.v13.source||"مراجعة تأسيسية مستقلة"}:{})};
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
   const hint=f.hint|| (f.prompt?"حدد قاعدة "+f.term+" قبل اختيار الكلمة.":"فكر في الدرس وعلاقة الوصف بالمصطلح، واستبعد الأسماء التي لا تنتمي للسياق.");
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
   if(!l.rules&&!l.sourceReview?.status?.includes("index-draft"))LawBank[s].push({lesson:l.id,title:f.term,formula:f.term,description:f.detail});
  });
  if(l.rules)for(const r of l.rules)LawBank[s].push({lesson:l.id,...r});
  ObjectiveBank[s][l.id]=list;ExamBank.questions[s][l.id]=open;
  StudyData.comparisons[s].push([l.title,"المفهوم","المعنى أو القاعدة",...fs.slice(0,4).map(f=>[f.term,f.detail])]);
 }
}
if(globalThis.StudyProfile){for(const bank of [StudyCatalog,ObjectiveBank,ExamBank.questions,CramData,LawBank,StudyData.glossary,StudyData.hints,StudyData.comparisons])for(const id of Object.keys(bank))if(!names[id])delete bank[id];}
globalThis.StudyNewPages=function(subject,l,a,b){
 if(l.historicalDraft||l.sourceReview?.status==="index-draft")return false;
 if(subject==="p2-math"&&StudyProfile.profile.term===1){
  if(l.historicalDraft)return false;
  if(l.sourceReview?.status==="toc-draft"){
   const ch=Number(l.id.match(/^v20-g2m-(\d)-/)?.[1]);
   const ranges={1:[8,9,21,22,32,34],2:[36,37,46,47,56,58],3:[60,61,70,71,78,80],4:[82,83,92,93,104,106],5:[108,109,120,121,132,134],6:[136,137,148,149,158,160]}[ch];
   if(ranges){const [start,prep,mid,rev,end,last]=ranges,overlap=(x,y)=>a<=y&&b>=x;
    if(overlap(start,prep)||overlap(end,last)||(overlap(mid,rev)&&l.fromPage<mid))return true;
   }
   if(ch===4&&a<=99&&b>=98&&l.fromPage<98)return true;
   if(ch===1&&a<=27&&b>=27&&l.fromPage===25)return true;
  }
 }

 if(subject==="p1-science"&&l.sourceReview?.status==="skills-reviewed"){
  const ch=Number(l.id.match(/^v13-sc-(\d)/)?.[1]),ranges={1:[12,13,25,27],2:[28,29,41,45],3:[46,47,64,67],4:[68,69,82,85],5:[86,87,106,108]}[ch];
  if(ranges){const [start,prepare,review,last]=ranges;if((a<=prepare&&b>=start)||(a<=last&&b>=review))return true;}
 }

 if(subject==="p1-math"&&l.sourceReview?.status==="skills-reviewed"){
  const page=l.fromPage,ch=Number(l.id.match(/^v13-ma-(\d+)-/)?.[1]);
  const ranges={1:[8,9,16,17,22,24],2:[26,27,34,35,42,44],3:[46,47,54,55,62,64],4:[66,67,76,77,86,88],5:[90,91,100,101,108,110],6:[112,113,122,123,134,136]}[ch];
  const overlap=(x,y)=>a<=y&&b>=x;
  if(ranges){const [start,prepare,mid,review,end,last]=ranges;
    if(overlap(start,prepare)||overlap(end,last)||(overlap(mid,review)&&page<mid))return true;
  }
 }

 if(subject==="chemistry"){
  const blocks={1:[10,11,39,47],2:[48,49,71,81],3:[82,83,106,115],4:[116,117,150,159],5:[160,161,199,215],6:[216,217,249,259],7:[260,261,286,295]}[Number(l.id.split("-")[0])];
  if(blocks&&((a<=blocks[1]&&b>=blocks[0])||(a<=blocks[3]&&b>=blocks[2])))return true;
 }
 if(subject==="english"){
  // Review units cover the topics from the corresponding preceding three units.
  const n=Number(l.id.split("-")[0]);
  if(a<=53&&b>=48&&n>=1&&n<=3)return true;
  if(a<=101&&b>=96&&n>=4&&n<=6)return true;
 }
 return l.fromPage<=b&&l.toPage>=a;
};
})();
