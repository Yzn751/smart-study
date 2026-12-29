(function(){
"use strict";
const $=id=>document.getElementById(id), panel=()=>$("group-panel");
const cfg=globalThis.StudyGroupConfig||{};
function publicKey(k){if(/^sb_publishable_[A-Za-z0-9_-]+$/.test(k||""))return true;try{return JSON.parse(atob(k.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).role==="anon";}catch{return false;}}
const configured=()=>/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(cfg.url||"")&&publicKey(cfg.key);
const key="smart-study-group-v7", attemptKey=key+"-attempt";
let poll=null,tick=null,generation=0,mode="home",active=null,busy=false;
function el(tag,cl,text){const x=document.createElement(tag);if(cl)x.className=cl;if(text!==undefined)x.textContent=text;return x;}
function add(p,tag,cl,text){const x=el(tag,cl,text);p.append(x);return x;}
function button(p,text,cl,fn){const b=add(p,"button",cl||"secondary",text);b.type="button";b.onclick=fn;return b;}
function field(p,label,type,placeholder){const l=add(p,"label","groupField",label),i=add(l,"input");i.type=type;i.placeholder=placeholder||"";return i;}
function select(p,label,opts){const l=add(p,"label","groupField",label),s=add(l,"select");for(const [v,t] of opts){const a=add(s,"option",null,t);a.value=v;}s.value=opts[0][0];return s;}
function read(k,fallback){try{return JSON.parse(localStorage.getItem(k)||"null")??fallback;}catch{return fallback;}}
function write(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function normalizeCode(s){return String(s).replace(/[٠-٩]/g,x=>String(x.charCodeAt(0)-1632)).replace(/[۰-۹]/g,x=>String(x.charCodeAt(0)-1776)).replace(/\s/g,"");}
function message(err){const m=String(err?.message||err);const errors={NOT_OPEN:"الاختبار غير موجود أو مغلق. تأكد من الرمز.",ALIAS_USED:"هذا الاسم مستعمل في الاختبار. استخدم الرمز الشخصي الذي اتفقت عليه مع المعلم.",ROOM_FULL:"وصل الاختبار للحد الأقصى (100 مشارك).",NOT_FOUND:"انتهت صلاحية الاختبار أو رمز الإدارة غير صحيح.",TIME_OVER:"انتهى وقت الاختبار أو أغلقه المنشئ؛ لم تُحفظ هذه الإجابات.",CAPACITY:"وصلت الخدمة إلى حد الاختبارات النشطة. حاول لاحقًا.",INVALID_ALIAS:"اكتب اسمًا مختصرًا أو رمزًا من 1 إلى 40 حرفًا.",INVALID_QUESTIONS:"توجد أسئلة غير صالحة. جرّب تحديدًا آخر.",INVALID_ROOM:"تأكد من عنوان الاختبار ومدته.",INVALID_ANSWERS:"تعذر إرسال الإجابات. حاول مرة أخرى."};for(const x in errors)if(m.includes(x))return errors[x];return "تعذر الاتصال بخدمة الاختبارات. تأكد من الإنترنت وإعداد قاعدة البيانات ثم أعد المحاولة.";}
async function rpc(name,payload){if(!configured())throw Error("NOT_CONFIGURED");const headers={"Content-Type":"application/json",apikey:cfg.key};if(cfg.key.startsWith("eyJ"))headers.Authorization="Bearer "+cfg.key;
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),20000);try{const res=await fetch(cfg.url.replace(/\/$/,"")+"/rest/v1/rpc/ss_group_"+name,{method:"POST",headers,body:JSON.stringify(payload),signal:ctrl.signal});const data=await res.json();if(!res.ok)throw Error(data.message||"API_ERROR");return data;}finally{clearTimeout(timeout);}}
function clearTimers(){if(poll!==null)clearInterval(poll);if(tick!==null)clearInterval(tick);poll=tick=null;}
function base(title,subtitle){clearTimers();generation++;busy=false;const p=panel();p.replaceChildren();add(p,"h2","",title);if(subtitle)add(p,"p","note",subtitle);return p;}
function status(p){const e=add(p,"p","groupStatus");e.setAttribute("role","status");return e;}
function back(p){const dest=["create","recover","host"].includes(mode)?teacherView:studentView;button(p,"رجوع","textButton",dest);}
function inviteCode(){try{return normalizeCode(new URL(location.href).searchParams.get("group")||"").match(/^\d{6}$/)?.[0]||"";}catch{return "";}}
function invite(code){const u=new URL(location.href);u.search="";u.searchParams.set("group",code);u.hash="group";return u.href;}
function copyText(value,where){if(navigator.clipboard?.writeText){navigator.clipboard.writeText(value).then(()=>where.textContent="تم النسخ.").catch(()=>where.textContent=value);}else where.textContent=value;}
function go(){StudyNav.go("group");}
function roleCard(p,role,title,desc,action,fn){
 const card=el("button","roleCard role-"+role);card.type="button";
 const img=el("img","roleIcon");img.src="./role-"+role+".png";img.alt="";img.width=88;img.height=88;
 const body=el("span","roleCopy");body.append(el("strong","",title),el("small","",desc),el("span","roleAction",action+" ←"));
 card.append(img,body);card.onclick=fn;p.append(card);
}
function enabled(p){if(configured())return true;add(p,"p","warningBox","ميزة الاختبار الجماعي تحتاج تفعيل قاعدة البيانات مرة واحدة من مسؤول التطبيق. بقية أدوات المذاكرة تعمل كالمعتاد.");return false;}
function home(){mode="home";const p=base("اختبار جماعي","كيف تبي تستخدم الاختبار؟");if(!enabled(p))return;
 const grid=add(p,"div","groupRoleGrid");
 roleCard(grid,"teacher","أنا معلم","أنشئ اختبارًا وشارك رمزه وتابع النتائج.","إنشاء وإدارة الاختبارات",teacherView);
 roleCard(grid,"student","أنا طالب","ادخل برمز الاختبار الذي استلمته من المعلم.","الانضمام إلى اختبار",studentView);
}
function studentView(){mode="student-entry";const p=base("دخول الطالب","أدخل رمز الاختبار المكوّن من 6 أرقام.");if(!enabled(p))return;
 add(p,"p","privacyNote","اسمك المختصر ونتيجتك يظهران لمن أنشأ الاختبار، وقد يطلع عليهما مسؤولو الخدمة عند الحاجة. ينتهي الوصول بعد 24 ساعة من إنشاء الاختبار، وتُحذف البيانات عند التنظيف الدوري. لا تكتب اسمك الكامل.");
 const c=add(p,"div","studentEntry");const code=field(c,"رمز الاختبار","text","000000");code.inputMode="numeric";code.autocomplete="off";code.maxLength=8;code.dir="ltr";code.className="entryCode";code.value=inviteCode();const alias=field(c,"اسم مختصر أو رمز الطالب","text","مثال: طالب 12");alias.maxLength=40;alias.autocomplete="off";add(c,"p","note","استخدم اسمًا مختصرًا أو رمزًا يعرفه المعلم. لا تكتب اسمك الكامل أو بيانات شخصية.");const st=status(c);
 const join=button(c,"دخول الاختبار","primary",async()=>{const v=normalizeCode(code.value);if(!/^\d{6}$/.test(v)||!alias.value.trim()){st.textContent="أدخل الرمز من 6 أرقام والاسم المختصر.";return;}const g=generation;join.disabled=true;st.textContent="جاري الدخول…";try{const r=await rpc("join",{p_code:v,p_alias:alias.value.trim()});const data={code:v,token:r.token,answers:Array(r.questions.length).fill(null),order:shuffle(r.questions.map((_,i)=>i)),options:r.questions.map(q=>shuffle(q.options.map((_,i)=>i))),index:0};write(attemptKey,data);if(g===generation&&StudyNav.current()==="group")start(r,data);}catch(e){if(g===generation)st.textContent=message(e);}finally{join.disabled=false;}});
 const a=read(attemptKey,null);if(a?.token)button(c,"استكمال اختباري الأخير","secondary",async()=>{const g=generation;st.textContent="جاري الاستكمال…";try{const r=await rpc("resume",{p_token:a.token});if(g!==generation||StudyNav.current()!=="group")return;if("score" in r)result(r);else start(r,a);}catch(e){if(g===generation)st.textContent=message(e);}});
 button(p,"تغيير نوع الدخول","textButton",home);
}
function teacherView(){mode="teacher";const p=base("لوحة المعلم","أنشئ اختبارًا جديدًا أو تابع نتائج اختبار سابق.");if(!enabled(p))return;
 const h=add(p,"div","teacherActions");button(h,"إنشاء اختبار جماعي","primary",createView);button(h,"فتح لوحة نتائج سابقة","secondary",recoverView);
 const rooms=read(key,[]);if(rooms.length){add(p,"h3","spaced","اختبارات أنشأتها على هذا الجهاز");for(const r of rooms.slice(0,8)){const row=add(p,"div","groupSaved");add(row,"strong","",r.title+" · "+r.code);button(row,"النتائج","secondary",()=>host(r));}}
 button(p,"تغيير نوع الدخول","textButton",home);
}
function createView(){if(!StudyBookSource.verifiedRelease){const p=base("الاختبار الجماعي قيد المطابقة","لا يمكن نشر أسئلة المسودات قبل مراجعتها مقابل كتاب الوزارة، طبعة 1448هـ.");button(p,"رجوع","secondary",teacherView);return;}mode="create";const p=base("إنشاء اختبار جماعي","الأسئلة موضوعية فقط؛ التصحيح يتم في قاعدة البيانات.");
 const title=field(p,"اسم الاختبار (اختياري)","text","اختبار الفصل الأول");title.maxLength=100;
 add(p,"h3","formSectionTitle","اختر المادة");
 const subjectGrid=add(p,"div","subjects groupSubjects");let subject=Object.keys(StudySubjectNames)[0];const cards=[];
 for(const [id,name] of Object.entries(StudySubjectNames)){
  const card=el("button","subjectIdle");card.type="button";card.setAttribute("aria-pressed","false");
  const icon=StudyUX.subjectIcon(id,name);
  const info=el("span","subjectInfo");info.append(el("strong","",name),el("small","",StudyCatalog[id].length+" "+(StudyCatalog[id][0]?.topic?"موضوع · مراجعة تأسيسية":"درس")));
  const mark=el("span","subjectMark");mark.setAttribute("aria-hidden","true");card.append(icon,info,mark);cards.push({id,card});subjectGrid.append(card);
  card.onclick=()=>{if(subject===id)return;subject=id;update();};
 }
 add(p,"h3","formSectionTitle","إعدادات الاختبار");const controls=add(p,"div","groupSettings");
 const type=select(controls,"نوع الأسئلة",[["mixed","اختيارات وصح وخطأ"],["mc","اختيار من متعدد"],["tf","صح أو خطأ"]]);
 const count=select(controls,"عدد الأسئلة",[5,10,15,20,30,40,50,60].map(n=>[String(n),StudyUX.count(n,"question")]));count.value="10";
 const duration=select(controls,"الوقت لكل طالب",[1,5,10,15,20,30,45,60,90].map(n=>[String(n),n+" دقيقة"]));duration.value="15";
 const header=add(p,"div","groupLessonHead");add(header,"h3","","حدد الدروس");const selectedCount=add(header,"span","count");
 const bar=add(p,"div","groupActions"),list=add(p,"div","groupLessons");let checks=[];
 function updateCount(){const ls=checks.filter(x=>x.box.checked).map(x=>x.l);const n=StudyExam.available(subject,ls,type.value,true);selectedCount.textContent=StudyUX.count(ls.length,"lesson")+" · المتاح: "+StudyUX.count(n,"question");for(const o of count.options)o.disabled=Number(o.value)>n;if(count.selectedOptions[0]?.disabled){const o=[...count.options].filter(x=>!x.disabled).pop();if(o)count.value=o.value;}}
 function update(){
  for(const x of cards){x.card.className=x.id===subject?"subjectActive":"subjectIdle";x.card.setAttribute("aria-pressed",String(x.id===subject));}
  list.replaceChildren();checks=[];const chapters=new Map();
  for(const l of StudyCatalog[subject]||[]){if(!chapters.has(l.chapter))chapters.set(l.chapter,[]);chapters.get(l.chapter).push(l);}
  for(const [name,ls] of chapters){const details=add(list,"details","groupChapter");details.open=chapters.size===1;const summary=add(details,"summary","groupChapterTitle",name);add(summary,"small","",ls.length+" درس");
   for(const l of ls){const row=add(details,"label","groupLesson");const box=add(row,"input");box.type="checkbox";box.checked=true;box.onchange=updateCount;checks.push({box,l});add(row,"span","",l.id+" — "+l.title);}}
  updateCount();
 }
 button(bar,"تحديد الكل","secondary",()=>{checks.forEach(x=>x.box.checked=true);updateCount();});button(bar,"إلغاء التحديد","secondary",()=>{checks.forEach(x=>x.box.checked=false);updateCount();});type.onchange=updateCount;update();const st=status(p);
 add(p,"p","note","الرابط والرمز صالحان حتى 24 ساعة. 100 مشارك كحد أقصى. احتفظ برمز الإدارة لنفسك. استخدمها للمراجعة، لا للاختبارات الرسمية المحمية.");
 const b=button(p,"إنشاء وإصدار الرمز","primary",async()=>{const ls=checks.filter(x=>x.box.checked).map(x=>x.l);if(!ls.length){st.textContent="اختر درسًا واحدًا على الأقل.";return;}
 const qs=StudyExam.select(subject,ls,Number(count.value),type.value,true).filter(q=>q.options?.length>=2&&q.options.length<=4&&q.options.includes(q.answer));if(!qs.length){st.textContent="لا تتوفر أسئلة مناسبة لهذا التحديد.";return;}
 if(qs.length<Number(count.value)&&!confirm("المتاح "+qs.length+" سؤال فقط. هل تريد إنشاء الاختبار؟"))return;
 const t=title.value.trim()||"اختبار "+StudySubjectNames[subject];const payload=qs.map(q=>({prompt:String(q.prompt),options:q.options.map(String),correct:q.options.indexOf(q.answer)}));const g=generation;b.disabled=true;st.textContent="جاري إنشاء الاختبار…";try{const r=await rpc("create",{p_title:t,p_questions:payload,p_duration:Number(duration.value)});const item={code:r.code,owner:r.owner,title:t};write(key,[item,...read(key,[])].slice(0,20));if(g===generation&&StudyNav.current()==="group")host(item);}catch(e){if(g===generation)st.textContent=message(e);}finally{b.disabled=false;}});back(p);
}
function recoverView(){mode="recover";const p=base("فتح لوحة النتائج","أدخل رمز الاختبار ورمز الإدارة الخاص. لا تشارك رمز الإدارة مع الطلاب.");const code=field(p,"رمز الاختبار","text","000000");code.inputMode="numeric";const owner=field(p,"رمز الإدارة","password","رمز الإدارة الطويل");const st=status(p);button(p,"فتح النتائج","primary",async()=>{const c=normalizeCode(code.value),o=owner.value.trim();if(!/^\d{6}$/.test(c)||!/^[a-f0-9-]{36}$/i.test(o)){st.textContent="تحقق من الرمزين.";return;}const g=generation;try{const d=await rpc("results",{p_code:c,p_owner:o});if(g!==generation||StudyNav.current()!=="group")return;const item={code:c,owner:o,title:d.title};write(key,[item,...read(key,[]).filter(x=>x.code!==c)].slice(0,20));host(item);}catch(e){if(g===generation)st.textContent=message(e);}});back(p);}
function csv(rows){const cell=v=>{let s=String(v??"");if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};return "\ufeff"+rows.map(r=>r.map(cell).join(",")).join("\r\n");}
function download(data){const url=URL.createObjectURL(new Blob([csv([["الطالب","الدرجة","من","الحالة"],...data.students.map(s=>[s.alias,s.score??"",data.total,s.state==="done"?"مكتمل":s.state==="ended"?"انتهى الوقت":"يختبر"] )])],{type:"text/csv;charset=utf-8"}));const a=el("a");a.href=url;a.download="smart-study-"+data.code+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function host(item){mode="host";const p=base("لوحة نتائج الاختبار",item.title);const g=generation;
 const code=add(p,"div","groupCode");add(code,"span","","رمز دخول الطلاب");add(code,"strong","",item.code);const st=status(p);const actions=add(p,"div","groupActions");button(actions,"نسخ رابط دعوة الطلاب","primary",()=>copyText(invite(item.code),st));button(actions,"نسخ رمز الاختبار","secondary",()=>copyText(item.code,st));
 const secret=add(p,"details","groupSecret");add(secret,"summary","","رمز الإدارة الخاص (احتفظ به لاستعادة النتائج)");add(secret,"p","note","لا ترسله للطلاب. من يحصل عليه يمكنه الوصول للنتائج وإغلاق الاختبار.");const privateCode=add(secret,"code","",item.owner);privateCode.dir="ltr";button(secret,"نسخ رمز الإدارة","secondary",()=>copyText(item.owner,st));
 const dataPanel=add(p,"div","groupResults");let last=null,loading=false;
 async function refresh(){if(loading||g!==generation||StudyNav.current()!=="group")return;loading=true;try{const d=await rpc("results",{p_code:item.code,p_owner:item.owner});if(g!==generation||StudyNav.current()!=="group")return;last=d;display(d);}catch(e){if(g===generation)st.textContent=message(e);}finally{loading=false;}}
 function display(d){const wasOpen=dataPanel.querySelector("details")?.open||false;dataPanel.replaceChildren();const done=d.students.filter(s=>s.state==="done");const stats=add(dataPanel,"div","groupStats");for(const [val,label] of [[d.students.length,"انضموا"],[done.length,"سلّموا"],[done.length?Math.round(done.reduce((n,s)=>n+s.score,0)/done.length/d.total*100)+"%":"—","متوسط الدرجات"]]){const box=add(stats,"div");add(box,"strong","",String(val));add(box,"small","",label);}
 add(dataPanel,"p","note",d.closed?"تم إغلاق الاختبار.":"الاختبار مفتوح · يتم تحديث النتائج تلقائيًا كل 5 ثوانٍ.");
 const table=add(dataPanel,"table","groupTable"),head=add(table,"thead"),hr=add(head,"tr");for(const h of ["الطالب","الدرجة","الحالة"])add(hr,"th","",h);const body=add(table,"tbody");for(const s of d.students){const row=add(body,"tr");add(row,"td","",s.alias);add(row,"td","",s.score===null?"—":s.score+" / "+d.total);add(row,"td","",s.state==="done"?"مكتمل":s.state==="ended"?"لم يسلّم":"يختبر الآن");}if(!d.students.length)add(dataPanel,"p","note","ما انضم أحد حتى الآن. شارك الرمز.");
 if(done.length){const det=add(dataPanel,"details","groupSecret");det.open=wasOpen;add(det,"summary","","أكثر الأسئلة التي أخطأ فيها الطلاب");for(const q of [...d.misses].sort((a,b)=>b.wrong-a.wrong).slice(0,10))StudyUX.content(add(det,"p",""),q.number+". "+q.prompt+" — "+q.wrong+" خطأ");}
 closeBtn.disabled=d.closed;exportBtn.disabled=!done.length;
 }
 const foot=add(p,"div","groupActions");const exportBtn=button(foot,"تحميل CSV (يفتح في Excel)","secondary",()=>last&&download(last));exportBtn.disabled=true;
 const closeBtn=button(foot,"إغلاق الاختبار","secondary",async()=>{if(!confirm("سيتم منع الدخول والتسليم بعد الإغلاق. هل أنت متأكد؟"))return;try{await rpc("close",{p_code:item.code,p_owner:item.owner,p_delete:false});await refresh();}catch(e){st.textContent=message(e);}});
 button(foot,"حذف الاختبار ونتائجه","dangerButton",async()=>{if(!confirm("حذف نهائي لجميع بيانات هذا الاختبار؟"))return;try{await rpc("close",{p_code:item.code,p_owner:item.owner,p_delete:true});write(key,read(key,[]).filter(x=>x.code!==item.code));if(g===generation)teacherView();}catch(e){st.textContent=message(e);}});
 button(foot,"تحديث الآن","secondary",refresh);back(p);refresh();poll=setInterval(refresh,5000);
}
function start(r,data){mode="student";active={r,data,deadline:Date.now()+Math.max(0,new Date(r.deadline)-new Date(r.server_now))};if(r.closed){const p=base("الاختبار مغلق");add(p,"p","note","أغلق المنشئ الاختبار قبل تسليم إجابتك.");back(p);return;}renderStudent();}
function renderStudent(){const {r,data,deadline}=active;const p=base(r.title,"اختر الإجابة المناسبة لكل سؤال ثم سلّم الاختبار. الأسئلة من إعداد منشئ الاختبار أو بنك سابق غير مراجع مقابل طبعة الكتاب.");const g=generation;
 const bar=add(p,"div","groupQuizTop");const clock=add(bar,"strong","groupClock");add(bar,"span","",data.answers.filter(v=>v!==null).length+" / "+r.questions.length+" مجاب");
 const qi=data.order[data.index],q=r.questions[qi];add(p,"h3","groupQuestion","السؤال "+(data.index+1)+" من "+r.questions.length);const prompt=add(p,"p","questionText");StudyUX.content(prompt,q.prompt);prompt.dir="auto";const opts=add(p,"div","groupOptions");for(const i of data.options[qi]){const b=button(opts,q.options[i],data.answers[qi]===i?"groupChoice selected":"groupChoice",()=>{data.answers[qi]=i;write(attemptKey,data);renderStudent();});b.replaceChildren();StudyUX.content(b,q.options[i]);b.dir="auto";b.setAttribute("aria-pressed",String(data.answers[qi]===i));}
 const row=add(p,"div","groupActions");const prev=button(row,"السابق","secondary",()=>{data.index--;write(attemptKey,data);renderStudent();});prev.disabled=data.index===0;const next=button(row,"التالي","primary",()=>{data.index++;write(attemptKey,data);renderStudent();});next.disabled=data.index===data.order.length-1;const st=status(p);
 const submit=button(p,"تسليم الاختبار","primary",()=>{const missing=data.answers.filter(x=>x===null).length;if(confirm(missing?"باقي "+missing+" سؤال بدون إجابة. هل تريد التسليم؟":"هل تريد تسليم إجاباتك؟"))send();});
 let sending=false;
 async function send(){if(sending||g!==generation)return;sending=true;submit.disabled=true;for(const b of opts.querySelectorAll("button"))b.disabled=true;prev.disabled=next.disabled=true;st.textContent="جاري تسليم الإجابات…";try{const res=await rpc("submit",{p_token:data.token,p_answers:data.answers});if(g===generation&&StudyNav.current()==="group"){write(attemptKey,null);result(res);}}catch(e){if(g===generation){st.textContent=message(e);submit.disabled=false;}}finally{sending=false;}}
 function update(){const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));clock.textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0");if(left===0){clearInterval(tick);tick=null;send();}}
 tick=setInterval(update,1000);update();
}
function result(res){mode="result";const p=base("تم تسليم الاختبار",res.title);const score=add(p,"div","scoreCard");add(score,"strong","scoreNumber",Math.round(res.score/res.total*100)+"%");add(score,"p","",res.score+" من "+res.total+" إجابة صحيحة");add(p,"p","note","تم تسجيل درجتك لدى منشئ الاختبار.");back(p);}
function enter(){if(inviteCode())studentView();else home();}
function leave(){generation++;clearTimers();busy=false;}
globalThis.StudyGroup={enter,leave,inviteCode,go};
})();
