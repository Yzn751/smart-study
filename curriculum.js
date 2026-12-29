(function(){
"use strict";
const names={math:"الرياضيات",physics:"الفيزياء",chemistry:"الكيمياء",biology:"الأحياء",arabic:"الكفايات اللغوية",english:"اللغة الإنجليزية",history:"التاريخ",quran:"القرآن الكريم وتفسيره",quranonly:"القرآن الكريم",social:"الدراسات الاجتماعية",pe:"التربية الصحية والبدنية",hadith:"الحديث",finance:"المعرفة المالية",career:"التربية المهنية",ecology:"علم البيئة",digital:"التقنية الرقمية",thinking:"التفكير الناقد",earth:"علوم الأرض والفضاء",tawhid:"التوحيد",tawhid2:"التوحيد 2",fiqh:"الفقه",fiqh2:"الفقه 2",literature:"الدراسات الأدبية",psych:"الدراسات النفسية والاجتماعية",citizenship:"المواطنة الرقمية",geo:"الجغرافيا",life:"المهارات الحياتية",arts:"الفنون",fitness:"اللياقة والثقافة الصحية",research:"البحث ومصادر المعلومات",design:"التصميم الرقمي",administration:"المهارات الإدارية",sustainability:"التنمية المستدامة",writing:"الكتابة الوظيفية والإبداعية",fashion:"فن تصميم الأزياء",firstaid:"الإسعافات الأولية",cyber:"الأمن السيبراني",tourism:"السياحة والضيافة",ai:"الذكاء الاصطناعي",data:"علم البيانات",iot:"إنترنت الأشياء",engineering:"الهندسة",software:"هندسة البرمجيات",engdesign:"التصميم الهندسي",project:"مشروع التخرج",health:"مبادئ العلوم الصحية",care:"الرعاية الصحية",anatomy:"أنظمة جسم الإنسان",stats:"الإحصاء",tafsir:"التفسير",linguistics:"الدراسات اللغوية",rhetoric:"الدراسات البلاغية والنقدية",decision:"صناعة القرار في الأعمال",business:"مقدمة في الأعمال",economics:"مبادئ الاقتصاد",finadmin:"الإدارة المالية",management:"مبادئ الإدارة",events:"إدارة الفعاليات",marketing:"تخطيط الحملات التسويقية",office:"السكرتارية والإدارة المكتبية",law:"مبادئ القانون",lawapply:"تطبيقات في القانون",readings:"القراءات 1",readings2:"القراءات 2",quransci:"علوم القرآن",usul:"أصول الفقه",hadithsci:"مصطلح الحديث",inheritance:"الفرائض"};
Object.assign(names,{schoolarabic:"لغتي",science:"العلوم",islamic:"القرآن الكريم والدراسات الإسلامية",schooldigital:"المهارات الرقمية",schoolarts:"التربية الفنية",schoolpe:"التربية البدنية والدفاع عن النفس",family:"المهارات الحياتية والأسرية",tajwid:"تلاوة القرآن الكريم وتجويده"});
const stages={primary:"الابتدائية",middle:"المتوسطة",secondary:"الثانوية"};
const gradeWords=["أول","ثاني","ثالث","رابع","خامس","سادس"];
const stageGrades={primary:6,middle:3,secondary:3};
const stage=p=>p.stage||"secondary";
function gradeName(st,g){return gradeWords[g-1]+" "+({primary:"ابتدائي",middle:"متوسط",secondary:"ثانوي"}[st]);}
const tracks={general:"المسار العام",computer:"علوم الحاسب والهندسة",health:"الصحة والحياة",business:"إدارة الأعمال",sharia:"المسار الشرعي"};
const split=s=>s.split(" ");
const common=split("math chemistry quran social pe english physics hadith finance career biology ecology arabic digital thinking");
const science2="math english chemistry biology physics tawhid arabic fitness";
const science3="math english chemistry physics earth fiqh literature life pe research";
const plans={general:[science2+" digital history arts",science3+" psych digital citizenship geo"],computer:[science2+" data iot engineering",science3+" ai cyber software engdesign project"],health:[science2+" digital health",science3+" care anatomy stats project"],business:["english tawhid tafsir arabic linguistics decision business economics finadmin digital history arts fitness","english fiqh literature psych rhetoric management events marketing office law lawapply citizenship stats geo life pe research project"],sharia:["quranonly english tawhid tawhid2 hadith readings readings2 quransci tafsir arabic linguistics digital history arts fitness","quranonly english tafsir fiqh fiqh2 usul hadithsci inheritance literature psych rhetoric law lawapply citizenship geo life pe research project"]};
const electives=split("design administration sustainability writing fashion firstaid cyber tourism ai");
// The Ministry guide (5th edition, pp. 19–34) lists annual courses.
 // Term catalogues are independent indexes; include only courses evidenced for the chosen term.
 // Courses without a confirmed term are not added automatically.
const terms={
  common:[
    "arabic quran math chemistry biology english thinking digital pe",
    "english math arabic hadith physics career finance ecology social digital pe"
  ],
  general:[
    ["math physics arabic english chemistry biology history","tawhid math chemistry english biology digital arts arabic fitness"],
    ["math physics chemistry english research earth digital pe","fiqh math english physics psych literature earth life citizenship geo"]
  ],
  computer:[
    ["english math chemistry arabic biology physics engineering","tawhid iot math english chemistry biology data fitness"],
    ["engdesign ai research cyber math chemistry english earth literature physics pe","ai software fiqh math english earth physics life project"]
  ],
  health:[
    ["health english math arabic chemistry biology digital","health math english physics chemistry fitness biology tawhid"],
    ["care anatomy research math chemistry literature earth english physics stats pe","care anatomy fiqh math english physics life earth project"]
  ],
  business:[
    ["finadmin tawhid arabic english business digital decision","decision business tafsir finadmin linguistics economics history english fitness"],
    ["stats events marketing research english management fiqh literature law geo pe","office marketing events english law life rhetoric lawapply psych citizenship project"]
  ],
  sharia:[
    ["tawhid hadith english readings arabic digital fitness","tawhid2 tafsir readings2 quransci history linguistics english arts"],
    ["tafsir fiqh hadithsci law research literature english life citizenship geo pe","inheritance usul fiqh2 rhetoric law english psych lawapply project"]
  ]
};
function annual(p){return annualRaw(p).filter(id=>!["pe","schoolpe","fitness"].includes(id));}
function annualRaw(p){
 const st=stage(p);
 if(st!=="secondary"){
  const basic=split("schoolarabic math science english islamic schoolarts schoolpe family");
  if(st==="middle"||p.grade>=4)basic.push("social","schooldigital");
  // Separate textbook within the Islamic studies curriculum, grades 5 and 6.
  if(st==="primary"&&p.grade>=5)basic.push("tajwid");
  if(st==="middle"&&p.grade===3)basic.push("thinking");
  return basic;
 }
 return p.grade===1?[...common]:split(plans[p.track][p.grade-2]);
}
function list(p){
 if(![1,2].includes(p.term))return [];
 if(stage(p)!=="secondary")return annual(p);
 const term=p.grade===1?terms.common[p.term-1]:terms[p.track]?.[p.grade-2]?.[p.term-1];
 if(!term)return [];
 const permitted=new Set(annual(p));
 return split(term).filter(id=>permitted.has(id));
}
// Elective courses offered to general-track schools, never enabled by default.
// Only catalogue-indexed options; actual school assignment must be explicitly confirmed.
function optional(p){
 if(stage(p)!=="secondary"||p.grade!==3||p.track!=="general")return [];
 return p.term===1?split("design administration sustainability writing"):p.term===2?["administration"]:[];
}
function scope(p){return list(p);}
const gradeNames={1:"أول ثانوي",2:"ثاني ثانوي",3:"ثالث ثانوي"};
function label(p){return gradeName(stage(p),p.grade)+" · الفصل "+(p.term===1?"الأول":"الثاني")+(stage(p)!=="secondary"?"":p.grade===1?" · السنة الأولى المشتركة":" · المسار العام فقط");}
const core=split("math physics chemistry biology arabic english history");
const icon=id=>{const k=id.replace(/^[gpm][1-6]-/,"");const base=core.includes(k)?k:/^(earth|ecology|anatomy|health|care|pe|fitness|firstaid|science|schoolpe)$/.test(k)?"biology":/^(data|iot|engineering|software|engdesign|ai|cyber|digital|design|schooldigital)$/.test(k)?"math":/^(geo|social|islamic|tajwid|quran|quranonly|tawhid|hadith|fiqh|tafsir|law|inheritance|usul|quransci|readings)/.test(k)?"history":"arabic";return "./subject-"+base+".png";};
globalThis.StudyCurriculum={names,tracks,list,scope,annual,optional,gradeNames,label,core,icon,electives,stages,stageGrades,stage,gradeName};
})();
