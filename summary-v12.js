(function(){
"use strict";
const note=StudyBookSource.notice;
const sourceMeta=(s,l)=>({subject:StudySubjectNames[s],profile:StudyProfile.label,unit:l.chapter,lesson:l.title,verified:false,source:note});
const text=t=>({text:t}), sec=(title,kind,rows)=>({title,kind,rows:rows.map(x=>typeof x==="string"?text(x):x)});
const diagrams={
 mapping:{title:"مخطط سهمي للدالة",caption:"لكل مدخل سهم واحد فقط؛ يمكن أن يشترك مدخلان في المخرج نفسه.",alt:"المدخلان 1 و4 يرتبطان بالمخرج 3، والمدخل 5 يرتبط بالمخرج 9.",height:200,
 labels:[["المجال",405,22],["المدى",115,22]],nodes:[["1",405,60,75],["4",405,110,75],["5",405,160,75],["3",115,85,75],["9",115,160,75]],
 arrows:[[365,60,155,85],[365,110,155,85],[365,160,155,160]]},
 energy:{title:"انتقال الإلكترون بين مستويات الطاقة",caption:"السهم الصاعد امتصاص للطاقة، والسهم الهابط انبعاث فوتون.",alt:"ثلاثة مستويات للطاقة. انتقال من المستوى الأول إلى الثالث صعودًا امتصاص، والانتقال العكسي انبعاث.",height:215,
 labels:[["المستوى الثالث",424,38],["المستوى الثاني",424,108],["المستوى الأول",424,178],["امتصاص",123,92],["انبعاث",310,92]],
 lines:[[62,49,350,49],[62,119,350,119],[62,189,350,189]],arrows:[[180,181,180,57],[250,57,250,181]]},
 grammar:{title:"تركيب العطف",caption:"المعطوف يتبع المعطوف عليه في الإعراب؛ حرف العطف يربط بينهما.",alt:"من اليمين إلى اليسار: خالدٌ معطوف عليه، الواو حرف عطف، سعدٌ معطوف مرفوع.",height:145,
 labels:[["معطوف عليه",420,26],["حرف عطف",260,26],["معطوف",100,26],["مرفوع",420,119],["مرفوع",100,119]],
 nodes:[["خالدٌ",420,75,115],["و",260,75,70],["سعدٌ",100,75,115]],arrows:[[360,75,297,75],[223,75,160,75]]}
};
const models={
 "math:1-2":{
 goal:"أحدد المجال والمدى، وأميز الدالة وأحسب قيمتها.",
 concepts:["العلاقة مجموعة من الأزواج المرتبة؛ المجال مجموعة الإحداثيات الأولى، والمدى مجموعة الإحداثيات الثانية دون تكرار.","الدالة تربط كل مدخل بمخرج واحد فقط. يمكن لمدخلين مختلفين الاشتراك في المخرج نفسه.","اختبار الخط الرأسي يحدد كون العلاقة دالة؛ اختبار الخط الأفقي يميز الدالة المتباينة.","لإيجاد قيمة الدالة نعوض عن المتغير ثم نبسط. العلاقة المنفصلة نقاط منفردة، والمتصلة نقاط على امتداد الرسم."],
 diagram:diagrams.mapping,table:{title:"العلاقة والدالة",headers:["وجه المقارنة","العلاقة","الدالة"],rows:[["المدخلات والمخرجات","أزواج مرتبة","أزواج مرتبة"],["لكل مدخل","قد يقترن بأكثر من مخرج","مخرج واحد فقط"],["الخط الرأسي","قد يقطعها أكثر من مرة","لا يقطعها أكثر من مرة"]]},
 steps:["المثال: أوجد قيمة الدالة عند المدخل 4.",{math:"f(x) = 2x − 5"},"1. نعوّض عن المتغير بالعدد 4.",{math:"f(4) = 2 × 4 − 5"},"2. نضرب.",{math:"2 × 4 = 8"},"3. نطرح 5.",{math:"f(4) = 8 − 5 = 3"}],errors:["الخلط بين المجال والمدى: المجال هو الإحداثيات الأولى.","رفض الدالة بسبب تكرار المخرج؛ الممنوع هو تكرار المدخل مع مخرج مختلف."],qs:["math-1-2-2","math-1-2-3","math-1-2-4"],hints:{ "math-1-2-1":"عوّض عن x بالعدد 4 ثم نفّذ الضرب قبل الطرح.","math-1-2-2":"اقرأ الإحداثي الأول من كل زوج مرتب، واحذف التكرار.","math-1-2-3":"قارن شرط المدخل الواحد بشرط تكرار المخرج.","math-1-2-4":"لاحظ الزوجين اللذين يبدأان بالمدخل نفسه."}
 },
 "chemistry:1-2":{
 goal:"أميز نموذج بور والنموذج الكمي، وأفسر انتقال الإلكترون وسعة الأفلاك.",
 concepts:["في نموذج بور للإلكترون مستويات طاقة محددة، وفسّر نموذج بور طيف الهيدروجين.","يمتص الإلكترون طاقة للانتقال إلى مستوى أعلى، وينبعث فوتون عند الانتقال إلى مستوى أدنى.","للإلكترون خواص موجية وجسيمية. لا يمكن تحديد موقعه وزخمه معًا بدقة تامة.","الفلك منطقة احتمالية حول النواة، وليس مسارًا دائريًا ثابتًا. يسع الفلك إلكترونين على الأكثر بلفين متعاكسين.","المستوى الفرعي p فيه ثلاثة أفلاك، وd فيه خمسة أفلاك."],
 diagram:diagrams.energy,table:{title:"نموذج بور والنموذج الكمي",headers:["وجه المقارنة","نموذج بور","النموذج الكمي"],rows:[["وصف الإلكترون","مستويات طاقة محددة","خواص موجية وجسيمية"],["الموقع","مسارات محددة في النموذج","منطقة احتمالية حول النواة"],["الطاقة","انتقال بين المستويات","مستويات رئيسة وفرعية"]]},
 steps:["المثال: ما أقصى عدد للإلكترونات في المستوى الفرعي p؟","1. عدد أفلاك المستوى الفرعي p ثلاثة.","2. يسع كل فلك إلكترونين على الأكثر.","3. نحسب السعة الكلية:",{math:"3 × 2 = 6"},"السعة: ستة إلكترونات."],errors:["الخلط بين الفلك الواحد والمستوى الفرعي p؛ الفلك الواحد يسع إلكترونين.","اعتبار الفلك في النموذج الكمي مسارًا ثابتًا.","عكس اتجاه الامتصاص والانبعاث."],qs:["chemistry-1-2-1","chemistry-1-2-2","chemistry-1-2-3","chemistry-1-2-4"],hints:{"chemistry-1-2-1":"فرّق بين سعة الفلك الواحد وسعة المستوى الفرعي كاملًا.","chemistry-1-2-2":"تذكر عدد الأفلاك في المستوى الفرعي p، وليس عدد الإلكترونات.","chemistry-1-2-3":"حدّد هل ينتقل الإلكترون إلى طاقة أعلى أم أدنى.","chemistry-1-2-4":"قارن مفهوم الفلك الاحتمالي بالمسار الثابت."}
 },
 "arabic:1-1":{
 goal:"أميز دلالات حروف العطف وأعرب المعطوف تبعًا للمعطوف عليه.",
 concepts:["الواو للجمع ولا تقتضي ترتيبًا، والفاء للترتيب والتعقيب، وثم للترتيب مع التراخي.","أو تفيد التخيير أو الاحتمال بحسب السياق.","المعطوف يتبع المعطوف عليه في الإعراب رفعًا ونصبًا وجرًا."],
 diagram:diagrams.grammar,table:{title:"دلالات حروف العطف",headers:["وجه المقارنة","الواو","الفاء","ثم"],rows:[["الدلالة","الجمع","الترتيب والتعقيب","الترتيب والتراخي"],["الترتيب","غير لازم","لازم","لازم"],["الزمن بين الحدثين","غير محدد","دون تراخٍ ظاهر","مع التراخي"]]},
 steps:["المثال: مررتُ بخالدٍ وسعدٍ.","1. خالدٍ اسم مجرور وهو المعطوف عليه.","2. الواو حرف عطف.","3. سعدٍ معطوف مجرور يتبع خالدًا في الإعراب."],errors:["اعتبار الواو دليلاً على ترتيب الأحداث؛ لا تقتضي ترتيبًا.","الخلط بين الفاء وثم؛ الفاء تفيد التعقيب، وثم تفيد التراخي.","إعراب المعطوف دون الرجوع إلى المعطوف عليه."],qs:["@أي حرف يناسب الترتيب والتعقيب؟","@ما الحالة الإعرابية لكلمة سعد في مررت بخالدٍ وسعدٍ؟"],hints:{}
 }
};

// Convert structured g1s1 diagram data {type,nodes:[labels],edges} into the
// coordinate format readerDiagram/drawDiagram render (520-wide SVG/canvas).
function g1Diagram(d){
 if(!d||!Array.isArray(d.nodes)||d.nodes.length<2)return null;
 const nodes=d.nodes.map(String), edges=(d.edges||[]).filter(e=>nodes.includes(e[0])&&nodes.includes(e[1]));
 // Wrap long Arabic labels onto up to 3 lines instead of truncating them;
 // node height grows with line count so text never clips on mobile width.
 const wrapLabel=(t,w)=>{
  const maxChars=Math.max(10,Math.floor((w-18)/9.5)),words=String(t).split(/\s+/),lines=[];let line="";
  for(const word of words){const next=line?line+" "+word:word;
   if(line&&next.length>maxChars){lines.push(line);line=word}else line=next;}
  if(line)lines.push(line);
  return lines.slice(0,3).join("\n");};
 const pos=new Map();let height=200;
 const arrows=[],rawLabels=[];
 const hasLabels=edges.some(e=>e[2]);
 const maxLabelLines=hasLabels?Math.min(3,Math.max(...edges.map(e=>Math.ceil(String(e[2]||"").length/17)))):0;
 // Edge labels: wrap to short lines at a fixed readable size, anchor at the
 // middle of the visible arrow segment (between the two boxes, not between
 // centres), then resolve collisions below so labels never sit on each
 // other or on node boxes (the hierarchy root->3-kids case overlapped).
 const EDGE_FS=14;
 const wrapEdge=t=>{
  const words=String(t).split(/\s+/),lines=[];let line="";
  for(const word of words){const next=line?line+" "+word:word;
   if(line&&next.length>17){lines.push(line);line=word}else line=next;}
  if(line)lines.push(line);
  if(lines.length>3){lines.length=3;lines[2]=lines[2].slice(0,16)+"…";}
  return lines.join("\n");};
 const link=(a,b,label)=>{const A=pos.get(a),B=pos.get(b);if(!A||!B)return;
  const dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
  const ext=(P,sign)=>{const tx=Math.abs(ux)>0.01?(P[2]/2)/Math.abs(ux):1e9,
   ty=Math.abs(uy)>0.01?((P[3]||38)/2)/Math.abs(uy):1e9;return Math.min(tx,ty);};
  const tA=Math.min(ext(A)+4,len*0.45),tB=Math.max(len-ext(B)-6,len*0.55);
  arrows.push([A[0]+ux*tA,A[1]+uy*tA,B[0]-ux*(len-tB),B[1]-uy*(len-tB)]);
  if(label){let mx=A[0]+ux*(tA+tB)/2,my=A[1]+uy*(tA+tB)/2;
   if(d.type==="cycle"){const ox=mx-260,oy=my-180,ol=Math.hypot(ox,oy)||1;mx+=ox/ol*16;my+=oy/ol*16;}
   rawLabels.push({text:wrapEdge(label),x:mx,y:my});}};
 const nodeH=(n,w)=>Math.max(38,wrapLabel(n,w).split("\n").length*21+16);
 if(d.type==="hierarchy"){
  const kids=nodes.slice(1),perRow=Math.min(3,Math.max(1,kids.length)),rows=Math.ceil(kids.length/perRow);
  const rootW=Math.min(440,Math.max(170,nodes[0].length*11+48));
  pos.set(nodes[0],[260,46,rootW,nodeH(nodes[0],rootW)]);
  // Wider bands between rows when arrows carry labels, so staggered
  // labels have somewhere to go.
  let y=46+nodeH(nodes[0],rootW)/2+(hasLabels?98:52);
  for(let row=0;row<rows;row++){
   const inRow=kids.slice(row*perRow,(row+1)*perRow),w=Math.min(164,484/inRow.length-12);
   const rowH=Math.max(...inRow.map(n=>nodeH(n,w)));
   inRow.forEach((n,col)=>pos.set(n,[260+(col-(inRow.length-1)/2)*(484/inRow.length),y+rowH/2,w,nodeH(n,w)]));
   y+=rowH+(hasLabels?82:44);}
  height=y-(hasLabels?58:20);
 }else if(d.type==="cycle"){
  height=hasLabels?372:320;const cx=260,cy=height/2,rx=168,ry=hasLabels?122:108;
  nodes.forEach((n,i)=>{const a=-Math.PI/2+i*2*Math.PI/nodes.length;
   const w=Math.min(196,Math.max(116,n.length*10+40));
   pos.set(n,[cx+rx*Math.cos(a),cy+ry*Math.sin(a),w,nodeH(n,w)]);});
 }else{ // flow / comparison: vertical chain, wide boxes, variable heights
  let y=18;
  for(const n of nodes){const w=Math.min(452,Math.max(190,n.length*10.5+52)),h=nodeH(n,w);
   pos.set(n,[260,y+h/2,w,h]);y+=h+(hasLabels?(maxLabelLines>=3?78:64):34);}
  height=y-(hasLabels?(maxLabelLines>=3?58:44):14);
 }
 const drawn=edges.length?edges:nodes.slice(1).map((n,i)=>[nodes[i],n,""]);
 drawn.forEach(e=>link(e[0],e[1],e[2]));
 // Collision resolution: place hardest (widest) labels first; try offsets
 // in order of increasing displacement and keep the first spot that clears
 // placed labels and node boxes and stays inside the 520-wide canvas.
 const nodeBoxes=nodes.map(n=>{const q=pos.get(n);
  return {x1:q[0]-q[2]/2,x2:q[0]+q[2]/2,y1:q[1]-(q[3]||38)/2,y2:q[1]+(q[3]||38)/2};});
 const overlaps=(a,b,pad)=>a.x1-pad<b.x2&&b.x1-pad<a.x2&&a.y1-pad<b.y2&&b.y1-pad<a.y2;
 const offsets=[];
 for(const dy of [0,-17,17,-34,34,-51,51,-68,68,-85,85,-102,102,-119,119])
  for(const dx of [0,-38,38,-76,76,-114,114,-152,152,-190,190])
   offsets.push([dx,dy]);
 offsets.sort((p,q)=>(Math.abs(p[1])+Math.abs(p[0])*0.55)-(Math.abs(q[1])+Math.abs(q[0])*0.55));
 const placed=[],labels=[];
 for(const raw of rawLabels.slice().sort((a,b)=>b.text.length-a.text.length)){
  const lines=raw.text.split("\n");
  const w=Math.max(...lines.map(s=>s.length))*8.4+8,h=lines.length*(EDGE_FS+5)+4;
  let best=null,bestCost=1e18;
  for(const [dx,dy] of offsets){
   const cx=Math.min(514-w/2,Math.max(6+w/2,raw.x+dx)),cy=raw.y+dy;
   const box={x1:cx-w/2,x2:cx+w/2,y1:cy-h/2,y2:cy+h/2};
   if(box.y1<3)continue;
   let cost=Math.abs(dy)+Math.abs(dx)*0.55;
   const area=b=>Math.max(0,Math.min(box.x2,b.x2)-Math.max(box.x1,b.x1))*Math.max(0,Math.min(box.y2,b.y2)-Math.max(box.y1,b.y1));
   for(const p of placed)if(overlaps(box,p,3))cost+=4000+area(p);
   for(const nb of nodeBoxes)if(overlaps(box,nb,2))cost+=4000+area(nb);
   if(cost<bestCost){bestCost=cost;best={cx,cy,box};}
   if(cost<4000)break;
  }
  placed.push(best.box);
  labels.push([raw.text,Math.round(best.cx),Math.round(best.cy),EDGE_FS]);
  height=Math.max(height,Math.ceil(best.box.y2+6));
 }
 return {title:d.title||"رسم توضيحي",caption:d.caption||"",alt:d.alt||d.title||"رسم توضيحي",height,
  fontSize:nodes.some(n=>n.length>30)?14:nodes.some(n=>n.length>22)?15:17,
  nodes:nodes.map(n=>{const q=pos.get(n);return [wrapLabel(n,q[2]),q[0],q[1],q[2],q[3]];}),
  arrows,labels};
}
function g1Table(t){
 if(!t||!Array.isArray(t.headers)||!Array.isArray(t.rows))return null;
 const rows=t.rows.filter(r=>Array.isArray(r)&&r.length).map(r=>r.map(v=>String(v??"")));
 if(!rows.length)return null;
 return {title:t.title||"جدول مقارنة",headers:t.headers.map(String),rows};
}
function model(s,l){const p=StudyProfile.profile;return p.stage==="secondary"&&p.grade===2&&p.term===1&&p.track==="general"?models[s+":"+l.id]:null}
function questions(s,l,m){const qs=ObjectiveBank[s]?.[l.id]||[];return m.qs.map(key=>key[0]==="@"?qs.find(q=>q.prompt===key.slice(1)):qs.find(q=>q.id===key)).filter(Boolean).map(q=>({prompt:q.prompt,answer:q.answer,explanation:q.explanation}));}
function sections(s,l,mode,old){
 // Integration 2026-12-29: grade-1/semester-1 textbook content (l.g1s1)
 if(l.g1s1){
  const g=l.g1s1,r=l.sourceReview||{};
  const src=sec("المصدر","source",[(r.book||"الكتاب المدرسي")+" · طبعة "+(r.edition||"")+" · صفحات الكتاب "+g.fromPage+"–"+g.toPage,"محتوى مبني على الكتاب المدرسي بصياغة ملخصة، ولا يغني عن الكتاب.",StudySubjectNames[s]+" · "+StudyProfile.label+" · "+l.chapter+" · "+l.title]);
  const bullets=a=>(a||[]).map(t=>({text:t,bullet:true}));
  const terms=g.terms&&g.terms.length?sec("مصطلحات الدرس","concept",g.terms.map(t=>({text:t.term+": "+t.definition,bullet:true}))):null;
  const laws=g.laws&&g.laws.length?sec("قوانين الدرس بالرموز","law",g.laws.flatMap(x=>{
   const rows=[{text:x.name+(x.verbal?" (قاعدة لفظية)":""),bullet:true}];
   const sym=x.symbolic||x.formula;
   if(sym)rows.push({math:sym});
   for(const sy of x.symbols||[])rows.push({text:"الرمز "+sy.symbol+": "+sy.meaning+(sy.unit?" ("+sy.unit+")":""),bullet:true});
   if(x.meaning)rows.push({text:x.meaning});
   return rows;})):null;
  const diagrams=(g.diagrams||[]).map(g1Diagram).filter(Boolean);
  const diagramSecs=diagrams.map(d=>sec("رسم توضيحي: "+d.title,"diagram",[{diagram:d}]));
  const mistakes=g.commonMistakes&&g.commonMistakes.length?sec("أخطاء شائعة","mistake",bullets(g.commonMistakes)):null;
  const review=g.questions&&g.questions.length?sec("تأكد من فهمك · اضغط لكشف الإجابة","review",g.questions.slice(0,mode==="full"?4:2).map(q=>({review:{prompt:q.q,answer:q.choices[q.answerIndex],explanation:q.explanation}}))):null;
  const talil=g.talil&&g.talil.length?sec("أسئلة تعليل محلولة · اضغط لكشف الإجابة","review",g.talil.map(q=>({review:{prompt:q.q,answer:q.answer,explanation:""}}))):null;
  if(mode==="cram")return [sec(l.title+" · الزنقة","key",bullets(g.cram)),...(g.talil?[]:(laws?[laws]:[])),src].filter(Boolean);
  if(mode==="short"){const t=(g.summaryComprehensive||[]).map(x=>g1Table(x.table)).find(Boolean);
   return [sec(l.title+" · ملخص مختصر","key",bullets(g.summaryBrief)),...(diagramSecs.slice(0,1)),...(t?[sec("جدول مقارنة: "+t.title,"table",[{table:t}])]:[]),...(g.talil?[]:[...(terms?[terms]:[]),...(laws?[laws]:[])]),...(talil?[talil]:[]),...(g.talil?[]:(review?[review]:[])),src].filter(Boolean);}
  const body=(g.summaryComprehensive||[]).flatMap(x=>{const t=g1Table(x.table);
   return [sec(x.heading||l.title,"concept",[x.body]),...(t?[sec("جدول مقارنة: "+t.title,"table",[{table:t}])]:[])];});
  const objectives=g.objectives&&g.objectives.length?sec("أهداف الدرس","goal",bullets(g.objectives)):null;
  return [...(objectives?[objectives]:[]),...body,...diagramSecs,...(terms?[terms]:[]),...(laws?[laws]:[]),...(mistakes?[mistakes]:[]),...(talil?[talil]:[]),...(review?[review]:[]),src].filter(Boolean);
 }
 const fresh=l.v13;
 if(fresh){
  const r=l.sourceReview;
  const source=sec("المصدر وحالة المراجعة","source",r?.status==="skills-reviewed"?[r.book+" · الصفحات المطبوعة "+r.page+"–"+r.endPage+(r.workbookPage?" · كراسة التمارين "+r.workbookPage+"–"+r.workbookEndPage:""), l.questionRevision==="v23"?r.scope+" لا يتضمن الملخص تسجيلات الاستماع.":"تمت مراجعة مهارة الدرس مقابل نسخة معروضة من الكتاب؛ لم يتم التحقق من النسخة مباشرة من الوزارة. الأمثلة والتدريبات بصياغة مستقلة.",StudySubjectNames[s]+" · "+StudyProfile.label+" · "+l.chapter+" · "+l.title]:r?.status==="index-draft"?[r.book+" · الفهرس المعروض بعنوان 1448، الصفحات غير مؤكدة",r.scope,"الشرح والتدريبات قيد المراجعة، لا تستخدم بوصفها مطابقة للكتاب.",StudySubjectNames[s]+" · "+StudyProfile.label+" · "+l.chapter+" · "+l.title]:r?.status==="toc-draft"?[r.book+" · الصفحات المطبوعة "+r.page+"–"+r.endPage,(r.scope||"فهرس نسخة معروضة من الكتاب")+"؛ الشرح والتدريبات أمثلة مستقلة قيد المراجعة، وليست مطابقة معتمدة.",StudySubjectNames[s]+" · "+StudyProfile.label+" · "+l.chapter+" · "+l.title]:[
   note,
   "هذه مسودة مراجعة محلية، وليست محتوى مطابقًا للكتاب أو معتمدًا للنشر.",
   StudySubjectNames[s]+" · "+StudyProfile.label+" · "+l.chapter+" · "+l.title]);
  const concepts=fresh.concepts.map(text=>({text,bullet:true}));
  const questions=(ObjectiveBank[s]?.[l.id]||[]).filter(x=>x.type==="mc"), distinct=questions.filter((x,i)=>questions.findIndex(y=>y.prompt===x.prompt)===i);
  const review=sec("تأكد من فهمك · اضغط لكشف الإجابة","review",distinct.slice(0,mode==="full"?4:2).map(q=>({review:{prompt:q.prompt,answer:q.answer,explanation:q.explanation}})));
  if(mode==="cram")return [sec(l.title+" · أهم النقاط","key",[fresh.goal,...concepts.slice(0,2)]),...(distinct.length?[sec("مثال سريع","example",[distinct[0].prompt,"الإجابة: "+distinct[0].answer])]:[]),source];
  const ss=[sec("هدف الدرس","goal",[fresh.goal]),sec("المفاهيم الأساسية","concept",mode==="short"?concepts.slice(0,Math.max(2,Math.ceil(concepts.length*.65))):concepts)];
  if(fresh.diagram)ss.push(sec(fresh.diagram.title,"diagram",[{diagram:fresh.diagram}]));
  if(fresh.table)ss.push(sec(fresh.table.title,"table",[{table:fresh.table}]));
  if(fresh.example)ss.push(sec("مثال وتطبيق","example",fresh.example));
  else if(distinct.length)ss.push(sec("مثال محلول","example",[distinct[0].prompt,"الإجابة: "+distinct[0].answer,distinct[0].explanation]));
  if(fresh.errors?.length)ss.push(sec("انتبه لهذه الأخطاء","tip",fresh.errors.map(text=>({text,bullet:true}))));
  if(distinct.length)ss.push(review);
  return [...ss,source];
 }

 const m=model(s,l),meta=sourceMeta(s,l);
 if(!m){
  const src=sec("المصدر وحالة المراجعة","source",[note,meta.subject+" · "+meta.profile+" · "+meta.unit+" · "+meta.lesson]);
  const qs=(ObjectiveBank[s]?.[l.id]||[]).filter(q=>q.type==="mc"&&q.prompt&&q.explanation&&q.answer!=null);
  const uniq=qs.filter((x,i)=>qs.findIndex(y=>y.prompt===x.prompt)===i);
  // Foundational lessons must not borrow unrelated supplements by array position.
  if(l.topic&&l.facts?.length){
   const f=l.facts.filter((x,i,a)=>a.findIndex(y=>y.term===x.term&&y.detail===x.detail)===i);
   const selected=mode==="full"?f:mode==="short"?f.slice(0,Math.max(2,Math.ceil(f.length*.65))):f.slice(0,2);
   const main=[sec(mode==="cram"?l.title+" · مراجعة سريعة":"المفاهيم الأساسية","concept",selected.map(x=>({text:x.term+": "+x.detail,bullet:true})))];
   if(mode==="cram")return [...main,src];
   const visual=globalThis.StudyFoundationVisualV13?.get(s,l);if(visual?.diagram)main.push(sec(visual.diagram.title,"diagram",[{diagram:visual.diagram}]));if(visual?.table)main.push(sec(visual.table.title,"table",[{table:visual.table}]));
   if(uniq.length)main.push(sec("مثال محلول","example",[uniq[0].prompt,"الإجابة: "+uniq[0].answer,uniq[0].explanation]),sec("اختبر نفسك","review",uniq.slice(1,mode==="short"?3:5).map(q=>({review:{prompt:q.prompt,answer:q.answer,explanation:q.explanation}}))));
   return [sec("موضوع المراجعة","goal",[l.title]),...main,src];
  }
  const main=old.filter(x=>!(x.kind==="example"&&x.title==="تدريب مع الإجابة"));
  if(mode!=="cram"){const visual=globalThis.StudyFoundationVisualV13?.get(s,l);if(visual?.diagram&&!main.some(x=>x.kind==="diagram"))main.splice(1,0,sec(visual.diagram.title,"diagram",[{diagram:visual.diagram}]));if(visual?.table&&!main.some(x=>x.kind==="table"))main.splice(1,0,sec(visual.table.title,"table",[{table:visual.table}]));}
  if(mode!=="cram"&&uniq.length)main.push(sec("اختبر نفسك","review",uniq.slice(0,mode==="short"?2:4).map(q=>({review:{prompt:q.prompt,answer:q.answer,explanation:q.explanation}}))));
  return [...main,src];
 }
 const source=sec("المصدر وحالة المراجعة","source",[note,meta.subject+" · "+meta.profile+" · "+meta.unit+" · "+meta.lesson]);
 if(mode==="cram")return [sec(l.title+" · الهدف","key",[m.goal,...m.concepts.slice(0,2)]),source];
 const qs=questions(s,l,m);
 const primary=[sec("هدف الدرس","goal",[m.goal]),sec("المفاهيم الأساسية","concept",(mode==="short"?m.concepts.slice(0,3):m.concepts).map(x=>({text:x,bullet:true}))),sec(m.diagram.title,"diagram",[{diagram:m.diagram}]),sec(m.table.title,"table",[{table:m.table}]),sec("مثال محلول خطوة بخطوة","example",m.steps),sec("أخطاء شائعة","tip",(mode==="short"?m.errors.slice(0,2):m.errors).map(x=>({text:x,bullet:true})))];
 // A model lesson is an addition to, not a replacement for, the detailed V10 content.
 const seen=new Set(primary.flatMap(x=>x.rows.map(r=>JSON.stringify(r))));
 const extra=mode==="full"?old.filter(x=>["concept","example","tip","diagram","table","key","formula"].includes(x.kind)).map(x=>({...x,rows:x.rows.filter(r=>{const k=JSON.stringify(r);if(seen.has(k))return false;seen.add(k);return true})})).filter(x=>x.rows.length):[];
 return [...primary,...extra,...(qs.length?[sec("مراجعة سريعة","review",(mode==="short"?qs.slice(0,2):qs).map(q=>({review:q})))]:[]),source];
}
function hint(q){
 if(q.sourceV13&&q.hint)return q.hint;
 const m=models[q.subject+":"+q.lesson];if(m?.hints[q.id])return m.hints[q.id];
 if(q.subject==="math"&&q.lesson==="1-2"&&/f\(x\)/.test(q.prompt))return "استخرج قيمة المدخل المطلوبة ثم عوّض عنها في قاعدة الدالة ونفّذ العمليات بالترتيب.";
 if(q.subject==="chemistry"&&q.lesson==="1-2"&&/أقصى عدد.*إلكترون.*أفلاك/.test(q.prompt))return "اضرب عدد الأفلاك المذكور في السؤال في سعة الفلك الواحد.";
 if(q.subject==="arabic"&&q.lesson==="1-1"){if(/الترتيب والتعقيب/.test(q.prompt))return "ابحث عن الحرف الذي يدل على وقوع الحدث الثاني مباشرة بعد الأول.";if(/سعد|مجرور|الحالة الإعرابية/.test(q.prompt))return "حدّد علامة إعراب الاسم الواقع قبل حرف العطف ثم طبقها على المعطوف.";}
 if(q.id?.includes("-v11-")&&q.hint)return q.hint;
 return "";
}
globalThis.StudySummaryV12={sections,sourceMeta,note,hint,models};
})();
