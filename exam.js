(function(){
"use strict";
const W=794,H=1123,S=2;
const shuffle=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function pool(subject,lesson,type,interactive){
 if(globalThis.StudyBookSource&&!StudyBookSource.allowed())return [];
 const obj=ObjectiveBank[subject][lesson.id]||[];
 if(type==="mc"||type==="tf")return obj.filter(q=>q.type===type);
 if(type==="open")return interactive?[]:(ExamBank.questions[subject][lesson.id]||[]).map(q=>({...q,type:"open"}));
 return [...obj,...(interactive?[]:(ExamBank.questions[subject][lesson.id]||[]).map(q=>({...q,type:"open"})))];
}
function available(subject,lessons,type="mixed",interactive=false){return lessons.reduce((n,l)=>n+pool(subject,l,type,interactive).length,0);}
function select(subject,lessons,wanted,type="mixed",interactive=false){
 const sets=lessons.map(l=>({id:l.id,items:shuffle(pool(subject,l,type,interactive))})).filter(x=>x.items.length);
 const size=Math.min(wanted,sets.reduce((n,s)=>n+s.items.length,0));
 if(!size)return [];
 const chosen=sets.length>size?Array.from({length:size},(_,i)=>sets[Math.floor((i+0.5)*sets.length/size)]):sets;
 const result=[];const counts={mc:0,tf:0,open:0};
 while(result.length<size){
  let progress=0;
  for(const set of chosen){
   if(!set.items.length)continue;
   const types=type==="mixed"?["mc","tf",...(interactive?[]:["open"])]:[type];
   types.sort((a,b)=>counts[a]-counts[b]);
   let idx=-1;
   for(const t of types){idx=set.items.findIndex(q=>q.type===t);if(idx>=0)break;}
   if(idx<0)idx=0;
   const q=set.items.splice(idx,1)[0];counts[q.type]++;
   result.push(q.type==="mc"?{...q,options:shuffle(q.options)}:q);
   progress++;
   if(result.length===size)break;
  }
  if(!progress)break;
 }
 return result;
}
function textLines(ctx,txt,max){
 const lines=[];let line="";
 for(const word of txt.split(/\s+/)){const t=line?line+" "+word:word;if(ctx.measureText(t).width>max&&line){lines.push(line);line=word;}else line=t;}
 if(line)lines.push(line);return lines;
}
function isolateMath(s){return s.replace(/[A-Za-z0-9(\[√∛⌊∣−±Δθλνπτω][A-Za-z0-9²³¹⁴⁵⁶⁺⁻₁₂₃₄₅₆√∛∣≠≤≥⌊⌋Δθλνπτω°±½×÷·=<>+−*/^.,;()\[\]{}%→∘– -]*/g,x=>{const t=x.trimEnd();return "\u2066"+t+"\u2069"+x.slice(t.length);});}
function objectiveAsset(q,answer){
 const c=document.createElement("canvas");c.width=658*S;c.height=850*S;const ctx=c.getContext("2d");
 ctx.scale(S,S);ctx.fillStyle="#fff";ctx.fillRect(0,0,658,850);
 ctx.direction="rtl";ctx.textAlign="right";ctx.textBaseline="top";ctx.fillStyle="#17384b";
 let y=4;
 const draw=(text,size,bold,color)=>{ctx.font=(bold?"bold ":"")+size+"px StudyArabic, Arial, sans-serif";ctx.fillStyle=color;const re=/\[\[([MD]):([^\]]+)\]\]/g;let start=0;
 const plain=t=>{for(const line of textLines(ctx,isolateMath(t.trim()),640)){ctx.fillText(line,650,y);y+=size+7;}};
 for(const m of String(text).matchAll(re)){plain(text.slice(start,m.index));const a=m[2].split(";").map(r=>r.split(","));const cw=Math.max(35,...a.flat().map(v=>ctx.measureText(v).width+22)),rh=size+9,w=cw*a[0].length,x=630-w;ctx.save();ctx.direction="ltr";ctx.textAlign="center";ctx.strokeStyle=color;ctx.lineWidth=1.6;for(let r=0;r<a.length;r++)for(let j=0;j<a[r].length;j++)ctx.fillText(a[r][j],x+j*cw+cw/2,y+r*rh+3);for(const side of [x-7,x+w+7]){ctx.beginPath();if(m[1]==="M")ctx.moveTo(side+(side<x?5:-5),y);else ctx.moveTo(side,y);ctx.lineTo(side,y);ctx.lineTo(side,y+a.length*rh);if(m[1]==="M")ctx.lineTo(side+(side<x?5:-5),y+a.length*rh);ctx.stroke();}ctx.restore();y+=a.length*rh+8;start=m.index+m[0].length;}plain(text.slice(start));};

 if(answer){draw("الإجابة: "+q.answer,19,true,"#147858");draw(q.explanation,17,false,"#17384b");if(q.sourceReview?.status==="skills-reviewed")draw("مرجع المهارة: كتاب "+(StudySubjectNames[q.subject]||q.subject)+" 1448هـ، ص "+q.sourceReview.page+"–"+q.sourceReview.endPage,13,false,"#526b78");}
 else {
  draw((q.type==="open"?"أجب: ":q.type==="tf"?"صح أم خطأ: ":"اختر الإجابة الصحيحة: ")+q.prompt,19,true,"#17384b");
  for(let i=0;i<q.options.length;i++)draw(["أ. ","ب. ","ج. ","د. "][i]+q.options[i],17,false,"#17384b");
 }
 const h=Math.ceil(y+4);if(h>850)throw Error("سؤال طويل جدًا للطباعة.");
 const cut=document.createElement("canvas");cut.width=c.width;cut.height=h*S;cut.getContext("2d").drawImage(c,0,0);
 return {w:658,h,png:cut.toDataURL("image/png").split(",")[1]};
}
function paginate(items,size){return Array.from({length:Math.ceil(items.length/size)},(_,i)=>items.slice(i*size,(i+1)*size));}
function browserAdapter(){
 return {
  create:()=>{let c=document.createElement("canvas");c.width=W*S;c.height=H*S;return c;},
  image:(asset)=>new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("تعذر تحميل رسم السؤال"));im.src="data:image/png;base64,"+asset.png;}),
  jpeg:async c=>{let blob=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error("تعذر تجهيز صفحة الاختبار")),"image/jpeg",0.92));return new Uint8Array(await blob.arrayBuffer());}
 };
}
async function render(subject,questions,adapter=browserAdapter()){
 StudyBookSource.assertAllowed();
 if(!questions.length)throw Error("لا توجد أسئلة لهذا التحديد.");
 if(document.fonts)await Promise.all([document.fonts.load("400 17px StudyArabic"),document.fonts.load("700 19px StudyArabic")]);
 const entries=questions.map((x,i)=>x.q&&x.a?{...x,n:i+1}:{...x,n:i+1,q:objectiveAsset(x,false),a:objectiveAsset(x,true)});
 const qPages=[];let batch=[],used=0;for(const e of entries){const h=Math.max(185,e.q.h+65);if(batch.length&&(used+h>850||batch.length===3)){qPages.push(batch);batch=[];used=0;}batch.push(e);used+=h;}if(batch.length)qPages.push(batch);
 const answerPages=[];let group=[],height=0;
 for(const entry of entries){const h=entry.a.h+22;if(group.length&&(height+h>850||group.length===9)){answerPages.push(group);group=[];height=0;}group.push(entry);height+=h;}
 if(group.length)answerPages.push(group);
 const pages=[...qPages.map(q=>({q,answer:false})),...answerPages.map(q=>({q,answer:true}))];
 const headers=ExamBank.headers[subject]?await Promise.all(ExamBank.headers[subject].map(adapter.image)):null;

 const out=[];
 for(let p=0;p<pages.length;p++){
  const page=pages[p],canvas=adapter.create(),ctx=canvas.getContext("2d");
  ctx.scale(S,S);ctx.fillStyle="white";ctx.fillRect(0,0,W,H);
  if(headers)ctx.drawImage(headers[Number(page.answer)],0,0,W,176);
  else {ctx.fillStyle="#155b48";ctx.fillRect(0,0,W,135);ctx.direction="rtl";ctx.textAlign="right";ctx.textBaseline="top";ctx.fillStyle="#fff";ctx.font="bold 31px StudyArabic, Arial";ctx.fillText(page.answer?"نموذج الإجابة والشرح":"اختبار تدريبي",750,20);ctx.font="20px StudyArabic, Arial";ctx.fillText(StudySubjectNames[subject]+(globalThis.StudyProfile?" · "+StudyProfile.label:" · ثاني ثانوي · الفصل الأول"),750,73);ctx.fillStyle="#49665a";ctx.font="16px StudyArabic, Arial";ctx.fillText(page.answer?"راجع الإجابات بعد إكمال الاختبار":"اختر الإجابة أو اكتب حلك في المساحة المخصصة",750,151);}
  ctx.strokeStyle="#d7e3e9";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(44,1071);ctx.lineTo(750,1071);ctx.stroke();
  ctx.font="14px Arial, sans-serif";ctx.fillStyle="#526b78";ctx.textAlign="left";ctx.fillText((p+1)+" / "+pages.length,44,1097);ctx.direction="rtl";ctx.textAlign="right";ctx.font="14px StudyArabic, Arial";ctx.fillText(page.q.every(q=>q.sourceReview?.status==="skills-reviewed")?"تدريبات مستقلة على مهارات الكتاب (1448هـ) · نسخة مراجعة":"غير موثق مقابل الكتاب المدرسي السعودي (1448هـ)",750,1097);

  const entries=page.q;
  if(page.answer){
   // Split longer tests across two balanced answer pages.
   const available=880;
   const sum=entries.reduce((n,v)=>n+v.a.h+22,0);
   const factor=Math.min(1,available/sum);
   let y=182;
   for(const e of entries){
    const asset=e.a,h=asset.h*factor;
    const im=await adapter.image(asset);
    ctx.strokeStyle="#d7e3e9";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(44,y+h+15);ctx.lineTo(750,y+h+15);ctx.stroke();
    num(ctx,e.n,733,y+19,true);
    ctx.drawImage(im,702-asset.w*factor,y+4,asset.w*factor,h);
    y+=h+22*factor;
   }
  }else{
   const available=880;let y=182;const total=entries.reduce((n,e)=>n+Math.max(185,e.q.h+65),0);const scale=Math.min(1,available/total);
   for(const e of entries){
    const h=Math.max(185,e.q.h+65)*scale;ctx.strokeStyle="#d7e3e9";ctx.lineWidth=1.1;ctx.strokeRect(44,y,706,h-12);
    num(ctx,e.n,733,y+22,false);
    const im=await adapter.image(e.q);
    const factor=Math.min(1,(h-55)/e.q.h);ctx.drawImage(im,702-e.q.w*factor,y+10,e.q.w*factor,e.q.h*factor);
    const lineStart=Math.max(y+e.q.h*factor+26,y+100);
    ctx.strokeStyle="#b9cbd1";ctx.lineWidth=0.8;
    for(let ly=lineStart;ly<y+h-25;ly+=38){ctx.beginPath();ctx.moveTo(64,ly);ctx.lineTo(725,ly);ctx.stroke();}
    y+=h;
   }
  }
  out.push(await adapter.jpeg(canvas));
 }
 return out;
}
function num(ctx,n,x,y,answer){
 ctx.fillStyle=answer?"#dceee6":"#e0edf4";
 ctx.beginPath();ctx.arc(x,y,15,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=answer?"#147858":"#175981";ctx.font="bold 17px Arial, sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(n),x,y+1);ctx.textBaseline="alphabetic";
}
globalThis.StudyExam={select,available,render,paginate};
})();
