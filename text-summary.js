(function(){
"use strict";
const W=794,H=1123,S=2;
const colors={arabic:["#6a4c91","#f3eef9"],english:["#166c98","#eaf4fa"],history:["#9a5c21","#fcf3e5"]};
const isolate=t=>String(t).replace(/[A-Za-z0-9][A-Za-z0-9’'.,:;!?+\/()=<>%– _-]*/g,m=>{const a=m.trimEnd();return "\u2066"+a+"\u2069"+m.slice(a.length);});
const font=(size,bold=false)=> (bold?"bold ":"")+size+"px StudyArabic, Arial, sans-serif";
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
function lines(c,t,w,n,b=false){c.font=font(n,b);let arr=[],line="";const tokens=String(t).match(/[A-Za-z0-9][A-Za-z0-9’'.,:;!?+\/()=<>%– _-]*|[^\s]+/g)||[];for(const token of tokens){const word=token.trim();if(!word)continue;const parts=c.measureText(word).width>w?word.split(/\s+/):[word];for(const part of parts){if(line&&c.measureText(line+" "+part).width>w){arr.push(line);line=part;}else line+=(line?" ":"")+part;}}if(line)arr.push(line);return arr;}
function text(c,t,x,y,n,b,color,dir="rtl"){c.font=font(n,b);c.fillStyle=color;c.textBaseline="top";c.textAlign=dir==="rtl"?"right":"left";c.direction=dir;c.fillText(dir==="rtl"?isolate(t):t,x,y);}
function paragraph(c,t,y,width,size,b,color,x=741){const dir=/^[A-Za-z\d]/.test(t)&&!/[\u0600-\u06ff]/.test(t)?"ltr":"rtl";const ls=lines(c,t,width,size,b);for(const l of ls){text(c,l,dir==="rtl"?x:x-width,y,size,b,color,dir);y+=size+7;}return y;}
function heading(c,t,y,accent){return paragraph(c,t,y,690,19,true,accent);}
function layout(c,s,l,mode,scale){
 const [accent,pale]=colors[s]||["#176a50","#eaf6ef"];const full=mode==="full";const f=l.facts;let y=178;
 const n=Math.round((full?18:21)*scale),gap=Math.round(12*scale);
 text(c,full?"شرح أهم الأفكار":"أهم النقاط للمراجعة",741,143,24,true,accent);
 for(let i=0;i<f.length;i++){
  const a=f[i],labelSize=Math.round((full?20:23)*scale);
  const tl=lines(c,a.term,665,labelSize,true).length,dl=lines(c,a.detail,665,n).length;
  const bh=20+tl*(labelSize+7)+dl*(n+7);
  rect(c,42,y,710,bh,pale);rect(c,748,y,4,bh,accent);
  let p=paragraph(c,a.term,y+8,665,labelSize,true,accent,730);
  paragraph(c,a.detail,p,665,n,false,"#233d3b",730);
  y+=bh+gap;
 }
 if(full){
  y+=6;y=heading(c,"تدرّب على الفهم",y,accent)+4;
  const examples=[...f.filter(a=>a.prompt),...f.filter(a=>!a.prompt)].slice(0,f.length<=5?3:2);
  for(const a of examples){
   const q=a.prompt||"وضح المقصود بـ "+a.term+" من دون الرجوع للملخص.";
   y=paragraph(c,(s==="english"&&a.prompt?"":"س: ")+q,y,690,n,true,"#263d3e")+2;
   y=paragraph(c,"ج: "+(a.answer||a.detail),y,690,n,false,"#1c6a54")+7;
  }
 }
 return y;
}
async function render(s,l,mode){
 await Promise.all([document.fonts.load("18px StudyArabic"),document.fonts.load("bold 22px StudyArabic")]);
 const canvas=document.createElement("canvas");canvas.width=W*S;canvas.height=H*S;const c=canvas.getContext("2d");c.scale(S,S);
 const [accent,pale]=colors[s]||["#176a50","#eaf6ef"];
 let scale=l.facts.length<=4?1.12:1,y;do {
  rect(c,0,0,W,H,"#fff");
  y=layout(c,s,l,mode,scale);if(y>1055)scale-=.06;
 }while(y>1055&&scale>.60);
 if(y>1055)throw Error("تعذر تنسيق ملخص "+l.title);
 rect(c,0,0,W,118,accent);
 text(c,(mode==="full"?"ملخص شامل":"ملخص مختصر")+" | "+StudySubjectNames[s],752,16,20,true,"#fff");
 const titleLines=lines(c,l.title,710,27,true);titleLines.slice(0,2).forEach((t,i)=>text(c,t,752,47+i*33,27,true,"#fff"));
 rect(c,42,125,710,1,"#d8e1dc");
 rect(c,42,1071,710,1,"#d8e1dc");text(c,"المذاكر الذكي • محتوى تدريبي مستقل",752,1081,14,false,"#607269");text(c,l.topic?"مراجعة تأسيسية":"الدرس "+l.id,42,1081,14,false,"#607269","ltr");
 const blob=await new Promise(ok=>canvas.toBlob(ok,"image/jpeg",.94));
 if(!blob)throw Error("تعذر تجهيز الملف.");
 return [new Uint8Array(await blob.arrayBuffer())];
}
globalThis.StudyTextSummary={render};
})();
