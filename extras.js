(function(){
"use strict";
const $=id=>document.getElementById(id);
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const button=(text,cls,fn)=>{const b=make("button",cls,text);b.type="button";b.onclick=fn;return b;};
const subjectNames={math:"الرياضيات",physics:"الفيزياء",chemistry:"الكيمياء",biology:"الأحياء"};
const normalize=s=>String(s||"").toLowerCase().normalize("NFKC").replace(/[٠-٩]/g,c=>String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[\u064B-\u065Fـ]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const bank=Object.values(ObjectiveBank).flatMap(x=>Object.values(x).flat());
function matchQuestions(text,subject){
 const q=normalize(text);if(!q||q.length<5)return [];
 const token=s=>new Set(s.split(" ").filter(v=>v.length>=2));
 const t=token(q);
 return bank.filter(e=>!subject||subject===e.subject).map(e=>{
  const p=normalize(e.prompt),s=token(p);
  const common=[...s].filter(v=>t.has(v)).length;
  const exact=String(text).trim().replace(/\s+/g," ")===String(e.prompt).trim().replace(/\s+/g," ");
  const score=exact?1:(2*common/(s.size+t.size||1));
  return {question:e,score,exact};
 }).filter(e=>e.exact||e.score>=0.35).sort((a,b)=>b.score-a.score).slice(0,5);
}
function renderPeriodic(){
 const p=$("periodic-panel");if(p.children.length)return;
 const {element,groups,cats}=PeriodicData;
 p.append(make("h2","","الجدول الدوري التفاعلي"),make("p","note","اختر أي عنصر أو ابحث بالاسم أو الرمز أو العدد الذري. اسحب الجدول أفقيًا على الجوال."));
 const search=make("input","featureSearch");search.type="search";search.placeholder="مثل: الحديد، Fe، 26";search.setAttribute("aria-label","البحث عن عنصر");
 const detail=make("article","elementDetail");detail.setAttribute("aria-live","polite");
 const legend=make("div","periodLegend"),gridWrap=make("div","periodScroll"),grid=make("div","periodGrid");grid.dir="ltr";
 const buttons=new Map();
 let chosen=1,cat="";
 function choose(z){const e=element[z-1];chosen=z;detail.replaceChildren();
  const header=make("div","elementHero "+e.cat),sym=make("div","elementBig",e.symbol);sym.dir="ltr";header.append(sym,make("div","elementName",e.name));detail.append(header);
  const facts=make("div","elementFacts");
  for(const [name,value] of [["العدد الذري",e.z],["الكتلة الذرية التقريبية",e.mass],["الدورة",e.period],["المجموعة",e.group||"السلسلة الداخلية"],["عدد البروتونات",e.z],["الإلكترونات في الذرة المتعادلة",e.z],["التصنيف",cats[e.cat]]]){
   const f=make("div","elementFact");f.append(make("small","",name),make("strong","",String(value)));facts.append(f);
  }detail.append(facts,make("p","note","الأعداد بين قوسين مربّعين أعداد كتلية لنظائر مختارة، وليست أوزانًا ذرية قياسية."));
  for(const [k,b] of buttons){b.setAttribute("aria-pressed",String(k===z));b.classList.toggle("elementSelected",k===z);}
 }
 function filter(){const q=normalize(search.value);let n=0,first;
  for(const e of element){const hit=(!cat||e.cat===cat)&&(!q||normalize(e.name).includes(q)||e.symbol.toLowerCase().includes(q)||String(e.z)===q);const b=buttons.get(e.z);b.classList.toggle("elementDim",!hit);if(hit){n++;if(!first)first=e;}}
  status.textContent=n+" عنصر";if(first&&(q||cat))choose(first.z);
 }
 search.oninput=filter;
 for(const [key,label] of Object.entries(cats)){const b=button(label,"periodChip "+key,()=>{cat=cat===key?"":key;filter();for(const ch of legend.children)ch.setAttribute("aria-pressed",String(ch===b&&cat===key));});b.setAttribute("aria-pressed","false");legend.append(b);}
 function add(z,row,col){const e=element[z-1],b=button("","elementCell "+e.cat,()=>choose(z));b.style.gridRow=row;b.style.gridColumn=col;b.title=e.name;b.setAttribute("aria-label",e.name+" "+e.symbol+" "+z);
 b.append(make("small","",String(z)),make("strong","",e.symbol),make("span","",e.name));grid.append(b);buttons.set(z,b);}
 groups.forEach((row,r)=>row.forEach((z,c)=>{if(z)add(z,r+1,c+1);else if(c===2&&r>=5){const tag=make("div","elementStub",r===5?"57–71":"89–103");tag.style.gridRow=r+1;tag.style.gridColumn=c+1;grid.append(tag);}}));
 for(let i=0;i<15;i++){add(57+i,9,3+i);add(89+i,10,3+i);}
 const status=make("p","note","118 عنصر");gridWrap.append(grid);p.append(search,detail,legend,status,gridWrap);choose(1);
}
let sdkPromise,activePhoto=null,previewUrl=null;
function getOCR(){if(globalThis.Tesseract)return Promise.resolve(globalThis.Tesseract);if(sdkPromise)return sdkPromise;
 sdkPromise=new Promise((resolve,reject)=>{const script=make("script");script.src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";script.onload=()=>globalThis.Tesseract?resolve(globalThis.Tesseract):reject(Error("لم تعمل مكتبة قراءة الصور"));script.onerror=()=>reject(Error("تعذر تنزيل أداة قراءة الصور"));document.head.append(script);}).catch(e=>{sdkPromise=null;throw e});return sdkPromise;
}
function renderPhoto(){
 const p=$("photo-panel");if(p.children.length)return;
 p.append(make("h2","","صوّر سؤالك"),make("p","note","اقرأ السؤال من صورة ثم ابحث عن أسئلة مشابهة مع إجاباتها وشرحها. لا يولّد هذا الإصدار حلولًا لمسائل جديدة خارج البنك."));
 const pick=make("input","photoInput");pick.type="file";pick.accept="image/*";pick.setAttribute("capture","environment");pick.setAttribute("aria-label","التقاط صورة السؤال");
 const gallery=make("input","photoInput");gallery.type="file";gallery.accept="image/*";gallery.setAttribute("aria-label","اختيار صورة من الجهاز");
 const preview=make("img","photoPreview");preview.hidden=true;preview.alt="معاينة صورة السؤال";
 const status=make("p","note");status.setAttribute("role","status");
 const input=make("textarea","photoText");input.rows=5;input.placeholder="النص المستخرج يظهر هنا. صحح الأرقام والرموز أو اكتب السؤال بنفسك.";input.setAttribute("aria-label","نص السؤال");
 const subject=make("select","featureSearch");subject.setAttribute("aria-label","المادة");for(const [id,name] of [["","جميع المواد"],...Object.entries(subjectNames)]){const opt=make("option","",name);opt.value=id;subject.append(opt);}
 const result=make("div","photoMatches");
 let loading=false;
 const read=button("قراءة النص من الصورة","secondary",async()=>{
  if(!activePhoto||loading)return;let worker;loading=true;read.disabled=true;pick.disabled=true;gallery.disabled=true;status.textContent="يتم تنزيل أداة القراءة أول مرة، يرجى الانتظار...";
  try{const ocr=await getOCR();worker=await ocr.createWorker(["ara","eng"],1,{logger:m=>{if(m.status==="recognizing text")status.textContent="قراءة الصورة "+Math.round(m.progress*100)+"٪";}});
   const r=await worker.recognize(activePhoto);input.value=r.data.text.trim();status.textContent=input.value?"تم استخراج النص. راجعه قبل البحث.":"لم يظهر نص واضح. يمكنك كتابته يدويًا.";
  }catch(e){status.textContent="تعذرت قراءة الصورة. تحقق من اتصالك أو اكتب السؤال أدناه.";}
  finally{if(worker)try{await worker.terminate();}catch{} loading=false;pick.disabled=false;gallery.disabled=false;read.disabled=!activePhoto;}
 });read.disabled=true;
 function selectPhoto(file){if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;activePhoto=file||null;preview.hidden=true;input.value="";result.replaceChildren();read.disabled=!activePhoto;
  if(!activePhoto)return;if(!activePhoto.type.startsWith("image/")||activePhoto.size>15*1024*1024){activePhoto=null;read.disabled=true;status.textContent="اختر صورة لا تتجاوز 15 ميغابايت.";return;}
  previewUrl=URL.createObjectURL(activePhoto);preview.src=previewUrl;preview.hidden=false;status.textContent="الصورة جاهزة للقراءة.";
 }
 pick.onchange=()=>{gallery.value="";selectPhoto(pick.files?.[0]);};gallery.onchange=()=>{pick.value="";selectPhoto(gallery.files?.[0]);};
 function search(){result.replaceChildren();if(normalize(input.value).length<5){result.append(make("p","warningBox","اكتب نص السؤال أولًا."));return;}
 const found=matchQuestions(input.value,subject.value);
 if(!found.length){result.append(make("p","warningBox","لم أجد سؤالًا قريبًا في البنك. جرّب كلمات من الدرس، ولا تعتمد على تخمين الإجابة."));return;}
 result.append(make("h3","",found[0].exact?"مطابقة من بنك الأسئلة":"أسئلة مشابهة من البنك"));
 if(!found[0].exact)result.append(make("p","warningBox","هذه أمثلة مشابهة وليست بالضرورة إجابة سؤالك. تأكد من الأرقام والصياغة قبل الاعتماد على الحل."));
 for(const m of found){const q=m.question,card=make("article","lawCard");card.append(make("small","muted",subjectNames[q.subject]+" · الدرس "+q.lesson),make("h3","",q.prompt),make("p","correctText","إجابة هذا المثال: "+q.answer),make("p","lawDesc",q.explanation));result.append(card);}
 }
 const clear=button("حذف الصورة","secondary",()=>{if(loading)return;pick.value="";gallery.value="";selectPhoto(null);preview.removeAttribute("src");status.textContent="تم حذف الصورة من هذه الصفحة.";});
 const actions=make("div","quizActions");actions.append(read,clear);const cameraLabel=make("label","photoPicker","التقاط صورة بالكاميرا");cameraLabel.append(pick);const galleryLabel=make("label","photoPicker","اختيار صورة من الجهاز");galleryLabel.append(gallery);p.append(cameraLabel,galleryLabel,preview,actions);
 p.append(status,make("p","note","تتم قراءة الصورة داخل المتصفح؛ يحتاج تنزيل أداة القراءة اتصالًا بالإنترنت. تجنّب تصوير معلومات شخصية."),input,subject,button("البحث عن سؤال مشابه","primary",search),result);
}
globalThis.StudyExtras={renderPeriodic,renderPhoto,matchQuestions};
})();
