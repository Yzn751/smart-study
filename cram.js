(function(){
"use strict";
const W=794,H=1123,w=354,cols=[412,28],top=142,bottom=1067;
const names={math:"الرياضيات",physics:"الفيزياء",chemistry:"الكيمياء",biology:"الأحياء"};
const font=(n,b=false)=>`${b?'bold ':''}${n}px StudyArabic, Arial, sans-serif`;
function rtl(c,s,x,y,size=17,b=false,color="#243b35"){c.font=font(size,b);c.direction="rtl";c.textAlign="right";c.textBaseline="top";c.fillStyle=color;c.fillText(s,x,y);}
function wrap(c,s,max,size,b=false){c.font=font(size,b);let lines=[],line="";for(const word of s.split(/\s+/)){if(line&&c.measureText(line+" "+word).width>max){lines.push(line);line=word;}else line+=(line?" ":"")+word;}if(line)lines.push(line);return lines;}
function box(c,x,y,width,height,color){c.fillStyle=color;c.fillRect(x,y,width,height);}
function mathTokens(s){return s.split(/(\[\[[^\]]+\]\])/g).filter(Boolean).map(t=>t.startsWith("[[")?{f:t.slice(2,-2).split("::")}:{t});}
function mathWidth(c,ts,n){c.font=font(n);return ts.reduce((sum,t)=>sum+(t.f?Math.max(...t.f.map(p=>c.measureText(p).width))+10:c.measureText(t.t).width),0);}
function mathRow(c,s){let tokens=mathTokens(s),n=18;while(n>12&&mathWidth(c,tokens,n)>w-28)n--;return {tokens,n,width:mathWidth(c,tokens,n),height:tokens.some(t=>t.f)?44:28};}
function drawMath(c,r,x,y){c.direction="ltr";c.textAlign="left";c.textBaseline="middle";c.font=font(r.n);c.fillStyle="#145b49";let at=x+(w-r.width)/2;for(const t of r.tokens){if(t.f){let [a,b]=t.f,ww=Math.max(c.measureText(a).width,c.measureText(b).width)+10;c.textAlign="center";c.fillText(a,at+ww/2,y+11);c.fillText(b,at+ww/2,y+32);box(c,at+2,y+21,ww-4,1.2,"#145b49");at+=ww;c.textAlign="left";}else{c.fillText(t.t,at,y+r.height/2);at+=c.measureText(t.t).width;}}}
function prepare(c,subject,l){let points=CramData[subject]?.[l.id];if(!points)throw Error("مراجعة الدرس غير متاحة: "+l.id);
 const title=wrap(c,l.title,w-30,19,true),rows=points.flatMap(p=>p.kind==="math"?p.text.split(/\s+;\s+/).map(s=>({math:mathRow(c,s)})):[{lines:wrap(c,p.text,w-42,17)}]);
 let height=22+title.length*25+rows.reduce((sum,r)=>sum+(r.math?r.math.height+5:r.lines.length*23+7),0)+9;
 return {l,title,rows,height};
}
function drawCard(c,r,x,y){box(c,x,y,w,r.height,"#f5f9f7");box(c,x+w-4,y,4,r.height,"#19856a");let p=y+10;r.title.forEach(t=>{rtl(c,t,x+w-14,p,19,true,"#135b48");p+=25;});p+=6;for(const row of r.rows){if(row.math){box(c,x+9,p,w-18,row.math.height,"#e1f1e9");drawMath(c,row.math,x,p);p+=row.math.height+5;}else{box(c,x+w-17,p+8,4,4,"#c78b27");row.lines.forEach(t=>{rtl(c,t,x+w-25,p,17);p+=23;});p+=7;}}}
function header(c,subject,i,n){box(c,0,0,W,H,"#fff");box(c,0,0,W,112,"#124f40");box(c,0,112,W,5,"#e5aa48");rtl(c,"زنقة كلب",W-29,13,35,true,"#fff");rtl(c,"مراجعة ليلة الاختبار  •  "+names[subject],W-30,65,20,false,"#e2f7ef");rtl(c,"أهم النقاط من الدروس المحددة — للمراجعة السريعة، لا تغني عن الكتاب",W-29,122,14,false,"#576d64");box(c,28,1081,W-56,1,"#d6e2df");rtl(c,"المذاكر الذكي  ·  المطور: يزن الشلوي",W-28,1090,14,false,"#52655d");c.font=font(14);c.direction="ltr";c.textAlign="left";c.textBaseline="top";c.fillStyle="#52655d";c.fillText(`${i+1} / ${n}`,28,1090);}
function browserAdapter(){return {create:()=>document.createElement("canvas"),jpeg:async canvas=>{const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.93));if(!blob)throw Error("تعذر إنشاء صفحة PDF");return new Uint8Array(await blob.arrayBuffer());}};}
async function render(subject,lessons,adapter){if(!lessons.length)throw Error("حدد درسًا أولاً");if(!adapter&&document.fonts){await Promise.all([document.fonts.load("17px StudyArabic"),document.fonts.load("bold 19px StudyArabic")]);}
 adapter=adapter||browserAdapter();let probe=adapter.create(),c=probe.getContext("2d"),pages=[[]],ci=0,y=top;
 for(const l of lessons){const r=prepare(c,subject,l);if(r.height>bottom-top)throw Error("محتوى طويل في الدرس "+l.id);if(y+r.height>bottom){ci++;y=top;if(ci===2){pages.push([]);ci=0;}}pages.at(-1).push({r,x:cols[ci],y});y+=r.height+9;}
 let out=[];for(let i=0;i<pages.length;i++){let canvas=adapter.create();canvas.width=W*2;canvas.height=H*2;let ctx=canvas.getContext("2d");ctx.scale(2,2);header(ctx,subject,i,pages.length);for(const {r,x,y} of pages[i])drawCard(ctx,r,x,y);out.push(await adapter.jpeg(canvas));}return out;
}
globalThis.StudyCram={render};
})();
