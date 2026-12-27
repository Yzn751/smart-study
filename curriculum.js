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
const first1=split("arabic math quran biology digital thinking english pe chemistry");
const first2=split("physics social hadith finance career ecology math english arabic digital pe");
function list(p){
 const st=stage(p);
 if(st!=="secondary"){
  const basic=split("schoolarabic math science english islamic schoolarts schoolpe family");
  if(st==="middle"||p.grade>=4)basic.push("social","schooldigital");
  if(st==="primary"&&p.grade>=5)basic.push("tajwid");
  if(st==="middle"&&p.grade===3)basic.push("thinking");
  return basic;
 }
 return p.grade===1?common:split(plans[p.track][p.grade-2]);
}
function scope(p){if(stage(p)!=="secondary")return list(p);return p.grade===1?(p.term===1?first1:first2):list(p);}
const gradeNames={1:"أول ثانوي",2:"ثاني ثانوي",3:"ثالث ثانوي"};
function label(p){return gradeName(stage(p),p.grade)+" · الفصل "+(p.term===1?"الأول":"الثاني")+(stage(p)!=="secondary"||p.grade===1?"":" · "+tracks[p.track]);}
const core=split("math physics chemistry biology arabic english history");
const icon=id=>{const k=id.replace(/^[gpm][1-6]-/,"");const base=core.includes(k)?k:/^(earth|ecology|anatomy|health|care|pe|fitness|firstaid|science|schoolpe)$/.test(k)?"biology":/^(data|iot|engineering|software|engdesign|ai|cyber|digital|design|schooldigital)$/.test(k)?"math":/^(geo|social|islamic|tajwid|quran|quranonly|tawhid|hadith|fiqh|tafsir|law|inheritance|usul|quransci|readings)/.test(k)?"history":"arabic";return "./subject-"+base+".png";};
globalThis.StudyCurriculum={names,tracks,list,scope,gradeNames,label,core,icon,electives,stages,stageGrades,stage,gradeName};
})();
