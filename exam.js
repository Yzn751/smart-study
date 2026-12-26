(function(){
"use strict";
const W=794,H=1123,S=2;
const shuffle=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function select(subject,lessons,wanted){
 const sets=lessons.map(l=>({id:l.id,items:shuffle(ExamBank.questions[subject][l.id]||[])})).filter(x=>x.items.length);
 const size=Math.min(wanted,sets.reduce((n,s)=>n+s.items.length,0));
 // Cover as many different selected lessons as possible, evenly sampling a long range.
 const chosen=sets.length>size?Array.from({length:size},(_,i)=>sets[Math.floor((i+0.5)*sets.length/size)]):sets;
 const result=[];
 while(result.length<size){
  let progress=0;
  for(const set of chosen){
   if(!set.items.length)continue;
   result.push(set.items.pop());progress++;
   if(result.length===size)break;
  }
  if(!progress)break;
 }
 return result;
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
 if(!questions.length)throw Error("لا توجد أسئلة لهذا التحديد.");
 const qPages=paginate(questions.map((x,i)=>({...x,n:i+1})),3);
 const answerPages=paginate(questions.map((x,i)=>({...x,n:i+1})),questions.length<=6?6:Math.ceil(questions.length/2));
 const pages=[...qPages.map(q=>({q,answer:false})),...answerPages.map(q=>({q,answer:true}))];
 const headers=await Promise.all(ExamBank.headers[subject].map(adapter.image));
 const footer=await adapter.image(ExamBank.footer);
 const out=[];
 for(let p=0;p<pages.length;p++){
  const page=pages[p],canvas=adapter.create(),ctx=canvas.getContext("2d");
  ctx.scale(S,S);ctx.fillStyle="white";ctx.fillRect(0,0,W,H);
  ctx.drawImage(headers[Number(page.answer)],0,0,W,176);
  ctx.drawImage(footer,0,1068,W,55);
  ctx.font="14px Arial, sans-serif";ctx.fillStyle="#526b78";ctx.textAlign="left";ctx.fillText((p+1)+" / "+pages.length,44,1097);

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
   const h=279;let y=182;
   for(const e of entries){
    ctx.strokeStyle="#d7e3e9";ctx.lineWidth=1.1;ctx.strokeRect(44,y,706,h-12);
    num(ctx,e.n,733,y+22,false);
    const im=await adapter.image(e.q);
    ctx.drawImage(im,44,y+10,e.q.w,e.q.h);
    const lineStart=Math.max(y+e.q.h+26,y+100);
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
globalThis.StudyExam={select,render,paginate};
})();
