(function(){
"use strict";
const bank=globalThis.ObjectiveBank||{}, M=a=>"[[M:"+a.map(r=>r.join(",")).join(";")+"]]", D=a=>M(a).replace("M:","D:");
const det=a=>a[0][0]*a[1][1]-a[0][1]*a[1][0];
const add=(a,b)=>a.map((r,i)=>r.map((v,j)=>v+b[i][j]));
const mul=(a,b)=>a.map(r=>b[0].map((_,j)=>r.reduce((s,v,k)=>s+v*b[k][j],0)));
const change=a=>a.map((r,i)=>r.map((v,j)=>v+(i===0&&j===0?1:0)));
function entry(l,i,p,ans,wrong,ex,h){const choices=[...new Set([ans,...wrong])];if(choices.length!==4)return;bank.math[l].push({id:"math-"+l+"-v11-"+i,lesson:l,subject:"math",type:"mc",prompt:p,options:choices,answer:ans,explanation:ex,hint:h});}
if(bank.math?.["2-1"]&&bank.math?.["2-5"]){
 for(const l of ["2-2","2-3","2-4","2-5"]){for(const q of bank.math[l]){const convert=s=>String(s).replace(/\[([-−\d, ]+)\]/g,(_,x)=>M([x.split(",").map(v=>v.trim())])).replace(/عمود \(([-−\d]+),([-−\d]+)\)/g,(_,a,b)=>"العمود "+M([[a],[b]])).replace(/مصفوفة صفاها \(([-−\d]+),([-−\d]+)\) و\(([-−\d]+),([-−\d]+)\)/g,(_,a,b,c,d)=>D([[a,b],[c,d]]));q.prompt=convert(q.prompt);q.options=q.options.map(convert);q.answer=convert(q.answer);q.explanation=convert(q.explanation);}}
 for(let i=1;i<=10;i++){
 const a=[[i,2],[-1,i+1]],b=[[2,-i],[3,1]],sum=add(a,b),prod=mul(a,b),d=det(a);
 entry("2-1",i,"في المصفوفة "+M(a)+"، ما قيمة العنصر في الصف الثاني والعمود الأول؟","-1",[String(i),String(i+1),"0"],"العنصر a₂₁ يوجد في الصف الثاني والعمود الأول، وقيمته −1.","حدد الصف الثاني أولًا، ثم تحرك إلى العمود الأول.");
 entry("2-2",i,"أوجد ناتج الجمع "+M(a)+" + "+M(b),M(sum),[M(change(sum)),M(a),M(b)],"نجمع العناصر المتناظرة في المصفوفتين. الناتج "+M(sum),"اجمع كل عنصر مع العنصر الموجود في الموضع نفسه.");
 entry("2-3",i,"أوجد حاصل الضرب "+M(a)+" × "+M(b),M(prod),[M(change(prod)),M(mul(b,a)),M(add(a,b))],"نضرب عناصر كل صف في عناصر العمود المناظر ونجمع النواتج. الناتج "+M(prod),"العنصر الأول: اضرب الصف الأول من المصفوفة الأولى في العمود الأول من الثانية.");
 entry("2-4",i,"أوجد قيمة المحدد "+D(a),String(d),[String(-d),String(d+1),String(d-2)],"قيمة المحدد = حاصل ضرب القطر الرئيس ناقص حاصل ضرب القطر الآخر = "+d+".","احسب ad − bc، وانتبه إلى الإشارة السالبة.");
 const u=[[1,i],[1,i+1]],inv=[[i+1,-i],[-1,1]];
 entry("2-5",i,"أوجد النظير الضربي للمصفوفة "+M(u),M(inv),[M(u),M(change(inv)),M([[i+1,i],[1,1]])],"المحدد يساوي 1. نبدل عنصري القطر الرئيس ونغير إشارة العنصرين الآخرين؛ الناتج "+M(inv),"احسب المحدد أولًا. بدّل عنصري القطر الرئيس، وغيّر إشارة العنصرين الآخرين.");
 }
}
function hint(q){const p=String(q.prompt||"");if(/محدد|كرامر/.test(p))return "استخدم محدد المصفوفة المربعة، وانتبه إلى ترتيب الطرح.";if(/نظير ضربي.*مصفوف|معكوس.*مصفوف/.test(p))return "ابدأ بتحديد ما إذا كان المحدد غير صفري، ثم طبق قاعدة المعكوس.";if(/مصفوف/.test(p))return "تحقق من عدد الصفوف والأعمدة ورتبة المصفوفة قبل إجراء العملية.";if(/زخم/.test(p))return "حدّد الكتلة والسرعة واتجاه الحركة قبل تطبيق علاقة الزخم.";if(/القدرة/.test(p))return "اربط القدرة بمقدار الشغل والزمن اللازم لإنجازه.";if(/المردود|المادة المحددة/.test(p))return "وازن المعادلة، ثم قارن النسب المولية وفق معاملات التفاعل.";if(/تكافؤ|لويس/.test(p))return "ابدأ بعد إلكترونات التكافؤ قبل تحديد الروابط.";return "";}
const issues=[];let total=0;for(const [s,ls] of Object.entries(bank)){for(const [l,qs] of Object.entries(ls)){if(!Array.isArray(qs))continue;const seen=new Set();for(const q of qs){total++;if(!q.id||seen.has(q.id)||!q.prompt||!q.explanation||!Array.isArray(q.options)||!q.options.includes(q.answer)||new Set(q.options).size!==q.options.length)issues.push({s,l,id:q.id});seen.add(q.id);}}}
globalThis.StudyQuestionQuality={hint,report:{total,issues}};
})();
