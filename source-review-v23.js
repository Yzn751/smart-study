(function(){
"use strict";
const prior=StudySchoolReview, records={};
const fact=(term,detail,prompt,answer,wrong,hint)=>({term,detail,prompt,answer,wrong,hint});
const split=s=>s.split("|");
function vocab(s){
 const pairs=split(s).map(x=>x.split("="));
 return pairs.map(([en,ar],i)=>fact(en,ar,"اختر الكلمة أو العبارة الإنجليزية التي تعني: "+ar,en,[...new Set(pairs.filter((_,j)=>j!==i).map(x=>x[0]).concat(["chair","blue","seven","book","happy"]))].filter(x=>x!==en).slice(0,3),"تذكّر معنى "+ar+" باللغة الإنجليزية."));
}
function choose(term,detail,prompt,answer,wrong,hint){return fact(term,detail,prompt,answer,split(wrong),hint);}
function grammar(s){return s.map(x=>choose(...x));}
const meanings=Object.fromEntries("apple=تفاحة|bear=دب|cow=بقرة|duck=بطة|egg=بيضة|fish=سمكة|goat=ماعز|hat=قبعة|ink=حبر|jet=طائرة نفاثة|kiwi=كيوي|lion=أسد|monkey=قرد|nest=عش|octopus=أخطبوط|parrot=ببغاء|quilt=لحاف|rabbit=أرنب|sun=شمس|tiger=نمر|umbrella=مظلة|vase=مزهرية|wolf=ذئب|fox=ثعلب|yard=فناء|zebra=حمار وحشي|pear=كمثرى|van=شاحنة صغيرة|fan=مروحة|ship=سفينة|chip=رقاقة|three=ثلاثة|book=كتاب|pen=قلم|chair=كرسي|shoe=حذاء|cat=قطة|pin=دبوس|bus=حافلة|cap=قبعة رياضية|clap=صفق|lock=قفل|clock=ساعة حائط|plane=طائرة|blue=أزرق|green=أخضر|white=أبيض|bed=سرير|phone=هاتف|ring=خاتم|tree=شجرة|drink=يشرب|grass=عشب|crab=سلطعون|glass=زجاج|class=فصل|snake=ثعبان|shake=يهز|moon=قمر|bread=خبز|meat=لحم|stop=توقف|sleep=ينام|black=أسود|flag=علم|plant=نبات|cheese=جبن|prize=جائزة|frog=ضفدع|cloud=سحابة|house=منزل|smile=ابتسامة|snail=حلزون|spider=عنكبوت|swing=أرجوحة|sheep=خروف|cats=قطط|dogs=كلاب|dresses=فساتين|foot=قدم|food=طعام|bridge=جسر|present=هدية|window=نافذة|rain=مطر|day=يوم|boat=قارب|read=يقرأ".split("|").map(v=>v.split("=")));
function chars(s){
 const entries=split(s).map(x=>x.split("="));
 return entries.map(([letter,word],i)=>{
  const idx=word.toLowerCase().indexOf(letter.toLowerCase());
  const blank=word.slice(0,idx)+"___"+word.slice(idx+letter.length);
  return fact(letter,letter.toUpperCase()+" / "+letter.toLowerCase()+" — "+word,"أكمل تهجئة "+(meanings[word]||"الكلمة")+" بالإنجليزية: "+blank,letter,[...new Set(entries.map(x=>x[0]).concat(["b","m","t","s","r"]))].filter(x=>x.toLowerCase()!==letter.toLowerCase()).slice(0,3),"فكر في صوت الكلمة الدالة على "+(meanings[word]||"المعنى")+"، ثم أكمل الجزء الناقص.");
 });
}
function letters(s){return [...s].map((c,i)=>fact(c,c.toUpperCase()+" (كبير) ، "+c.toLowerCase()+" (صغير)","ما الحرف الصغير المقابل لـ "+c.toUpperCase()+"؟",c.toLowerCase(),[...(s+"abcxyz")].map(x=>x.toLowerCase()).filter((x,j,a)=>x!==c.toLowerCase()&&a.indexOf(x)===j).slice(0,3),"الحرف نفسه بحجم الكتابة الصغير."));}
function nums(a,b,step=1){const words=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"];const tens=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];const word=n=>n<=20?words[n]:n===100?"one hundred":tens[Math.floor(n/10)]+(n%10?"-"+words[n%10]:"");return vocab(Array.from({length:(b-a)/step+1},(_,i)=>word(a+i*step)+"="+(a+i*step)).join("|"));}
const table=(title,headers,rows)=>({table:{title,headers,rows}});
const q=choose;
let active,chapter,base,wb;
function start(g,t){active=g+"-"+t; records[active]=[];}
function unit(n,name,ar,g,t){chapter="Unit "+n+": "+name+" · "+ar;base=(t===1?4:2)+(n-1)*8;wb=(g===1?63:64)+(n-1)*8;}
function lesson(offset,skill,title,goal,facts,example,errors,extra={},endOffset=offset+1,customPage=null){
 const [g,t]=active.split("-").map(Number),page=customPage??(base+offset),end=customPage??(base+endOffset),isUnit=chapter.startsWith("Unit ");
 const sourceReview={status:"skills-reviewed",edition:"1448",book:"We Can! "+g+" — Part "+t,page,endPage:end,link:"https://hala-school.com/book/g"+g+"-english"+(t===2?"-part2":""),officialVerified:false,scope:"مراجعة فهرس المهارات ومحتوى صفحات نسخة الطالب المعروضة ضمن فهرس 1448؛ حقوق النشر 2025؛ لم يتم التحقق من الطبعة مباشرة من الوزارة. الأسئلة مستقلة، وليست نسخًا من التدريبات.",questionSource:"book-skill-original",workbookPage:isUnit?wb+offset:null,workbookEndPage:isUnit?wb+endOffset:null};
 const id="v23-en-"+g+"-"+t+"-"+page;
 records[active].push({base:"english",id,title:skill+" · "+title,chapter,fromPage:page,toPage:end,topic:false,text:true,short:1,full:1,file:null,facts,questionRevision:"v23",sourceReview,v13:{goal,concepts:[...new Set(facts.map(x=>x.term+": "+x.detail))],example,errors,source:sourceReview.book+"، ص "+page+"–"+end+(isUnit?"؛ أنشطة كتاب التمارين ص "+(wb+offset)+"–"+(wb+endOffset):""),...extra}});
}
function T(title,goal,facts,example,errors,extra={}){lesson(0,"Talk Time",title,goal,facts,example,errors,extra);}
function R(title,goal,facts,example,errors,extra={}){lesson(2,"Rhythms & Sounds",title,goal,facts,example,errors,extra);}
function W(title,goal,facts,example,errors,extra={}){lesson(4,"Words",title,goal,facts,example,errors,extra);}
function P(title,goal,facts,example,errors,extra={}){lesson(6,"Phonics",title,goal,facts,example,errors,extra);}
function exercise(page,title,facts,example,errors){chapter="Phonics Practice · تدريبات الأصوات والكتابة";lesson(0,"Practice",title,"أتدرب على التعرف على الحروف وتهجئة الكلمات.",facts,example,errors,{},0,page);}
const greetings=vocab("Hello=مرحبًا|Hi=أهلًا|Good-bye=وداعًا|Thank you=شكرًا|See you again=أراك مرة أخرى");
const feelings=vocab("happy=سعيد|sad=حزين|hungry=جائع|thirsty=عطشان|scared=خائف|sleepy=نعسان|angry=غاضب|bored=يشعر بالملل");
const weather=vocab("sunny=مشمس|cloudy=غائم|rainy=ممطر|snowy=مثلج|windy=كثير الرياح");
const days=vocab("Sunday=الأحد|Monday=الاثنين|Tuesday=الثلاثاء|Wednesday=الأربعاء|Thursday=الخميس|Friday=الجمعة|Saturday=السبت");
const colors=vocab("red=أحمر|orange=برتقالي|yellow=أصفر|green=أخضر|blue=أزرق|purple=بنفسجي|pink=وردي|white=أبيض|black=أسود|brown=بني");
const family=vocab("mother=أم|father=أب|Mom=ماما|Dad=بابا|Grandma=جدة|Grandpa=جد|brother=أخ|sister=أخت");
const clothes=vocab("T-shirt=قميص قصير الأكمام|skirt=تنورة|trousers=بنطال|cap=قبعة رياضية|shoes=حذاء|glasses=نظارة");
const pronouns=table("الضمائر والفعل المساعد",["الضمير","الفعل"],[["I","am"],["he / she / it","is"],["you / we / they","are"]]);
const be=grammar([
 ["I am","مع I نستخدم am.","I ___ fine.","am","is|are|be","ابدأ من الضمير I."],
 ["he / she is","مع he أو she نستخدم is.","She ___ ten.","is","am|are|be","She للمفرد."],
 ["we / they are","مع we و they نستخدم are.","They ___ happy.","are","am|is|be","They للجمع."]]);
const greet=grammar([
 ["My name is","أقدم اسمي بهذه العبارة.","What is your name?","My name is Salma.","I am fine.|Good-bye.|It is red.","السؤال عن الاسم."],
 ["How are you?","نسأل عن الحال.","How are you?","I am fine.","My name is Sara.|I am seven years old.|It is blue.","اختر جوابًا عن الحال."],
 ["Nice to meet you","عبارة عند التعارف.","Nice to meet you!","Nice to meet you, too.","It is a hat.|I am hungry.|They are red.","رد التحية عند التعارف."]]);
const like=grammar([
 ["Do you like …?","للسؤال عن التفضيل.","Do you like salad? (إجابة مثبتة)","Yes, I do.","No, I don't.|I am salad.|It is salad.","Yes للإثبات."],
 ["I don't like","تدل على عدم التفضيل.","أقول إنني لا أحب الأرز:","I don't like rice.","I like rice.|I am rice.|Do you like rice?","don't تعني النفي."],
 ["I like","للتعبير عن التفضيل.","أقول إنني أحب التفاح:","I like apples.","I don't like apples.|I am apples.|Is it an apple?","like بمعنى أحب."]]);
const aAn=grammar([
 ["a","قبل صوت ساكن في الاسم المفرد.","It is ___ book.","a","an|are|the two","صوت b ساكن."],
 ["an","قبل صوت متحرك في الاسم المفرد.","It is ___ orange.","an","a|are|two","orange يبدأ بصوت متحرك."],
 ["this / that","this للقريب وthat للبعيد المفرد.","شيء مفرد بعيد:","that","these|those|this","بعيد ومفرد."]]);
const plurals=grammar([
 ["this / these","this للمفرد القريب، these للجمع القريب.","أقلام قريبة: ___ pens.","these","this|that|it","pens جمع."],
 ["that / those","that للمفرد البعيد، those للجمع البعيد.","أحذية بعيدة: ___ shoes.","those","that|this|it","جمع وبعيد."],
 ["It is / They are","It للمفرد وThey للجمع.","What are these? ___ books.","They are","It is|I am|He is","books جمع."]]);
const place=grammar([
 ["in","داخل الشيء.","القلم داخل الصندوق: The pen is ___ the box.","in","on|under|next to","inside = داخل."],
 ["on","على سطح الشيء.","الكتاب على الطاولة: The book is ___ the table.","on","in|under|behind","على السطح."],
 ["under","أسفل الشيء.","الحقيبة تحت الكرسي: The bag is ___ the chair.","under","in|on|next to","تحت = under."],
 ["next to","بجوار الشيء.","الكرسي بجوار السرير: The chair is ___ the bed.","next to","in|on|under","بجانب."],
 ["behind","خلف الشيء.","القطة خلف الباب: The cat is ___ the door.","behind","on|in|under","خلف."]]);
const actions=grammar([
 ["am + verb-ing","I am + فعل منتهٍ بـ ing لوصف ما يحدث الآن.","I am ___ football.","playing","play|plays|played","بعد am نستخدم ing."],
 ["is + verb-ing","He / she is + فعل ing.","She is ___ TV.","watching","watch|watches|watched","الحدث يحدث الآن."],
 ["are + verb-ing","They / we are + فعل ing.","They are ___ now.","walking","walk|walks|walked","استخدم صيغة ing."]]);
const vowelPairs=(pairs)=>pairs.map(([short,long])=>fact(short+" / "+long,"قارن التهجئة وصوت الحركة في "+short+" و"+long+".","أي كلمة من هذه المجموعة تنتهي بـ e الصامتة؟",long,[short,"cat","pen"].filter(x=>x!==long).filter((x,i,a)=>a.indexOf(x)===i).concat(["dog","sun"]).slice(0,3),"ابحث عن e في نهاية الكلمة."));
const aI=vowelPairs([["cap","cape"],["pin","pine"],["tap","tape"]]);
const oU=vowelPairs([["hop","hope"],["cub","cube"],["not","note"]]);
const vowelShort=chars("a=cat|e=pen|i=pin|o=fox|u=bus");
const lettersAW=letters("abcdefghijklmnopqrstuvwxyz");
// الصف الأول، الجزء الأول
start(1,1); chapter="Introduction · تعليمات الصف"; base=2;
lesson(0,"Classroom English","تعليمات الفصل","أفهم التعليمات الصفية وأستجيب لها.",vocab("Open your book=افتح كتابك|Take a seat=اجلس|Take out your pencil=أخرج قلمك|Thank you=شكرًا|You're welcome=عفوًا"),["Open your book، ثم أفتح الكتاب."],["الخلط بين open و close."]);
unit(1,"My Friends","أصدقائي",1,1);
T("التعارف","أسأل عن الاسم وأرد.",[...greet.slice(0,1),...vocab("Hello=مرحبًا|Hi=أهلًا|My name is=اسمي")],["Hello! My name is Huda."],["عدم حذف is عند ذكر الاسم."]);
R("التحية والوداع","أميز التحية والسؤال عن الحال والوداع.",[...greetings,...greet.slice(1,2)],["How are you? — I am fine."],["Good-bye تستخدم عند الوداع."]);
W("الألوان","أسمي الألوان وأصف لون شيء.",colors,["What color is it? — It is green."],["green أخضر، وليس blue."]);
P("الحروف الكبيرة A–Z","أتعرف أشكال الحروف الكبيرة.",lettersAW.map(f=>({...f,prompt:"ما الحرف الكبير المقابل لـ "+f.answer+"؟",answer:f.answer.toUpperCase(),wrong:f.wrong.map(x=>x.toUpperCase())})),["a → A, b → B."],["لا أخلط B و D."]);
unit(2,"My Body","جسمي",1,1);
T("أوامر الحركة","أتبع أوامر بسيطة عن الجسم.",vocab("Open your eyes=افتح عينيك|Close your eyes=أغمض عينيك|Raise your hands=ارفع يديك|Clap your hands=صفق بيديك"),["Raise your hands. — أرفع يديّ."],["open يختلف عن close."]);
R("أجزاء الجسم","أتعرف كلمات أعضاء الجسم والمفرد والجمع.",vocab("head=رأس|shoulders=كتفان|knees=ركبتان|toes=أصابع القدم|eyes=عينان|ears=أذنان|mouth=فم|nose=أنف"),["One nose; two ears."],["ears للأذنين وeyes للعينين."]);
W("تعليمات الفصل","أفهم أوامر الوقوف والجلوس.",vocab("Stand up=قف|Sit down=اجلس|Make a line=اصطف|Make a circle=كوّن دائرة|Come to the front=تقدم للأمام|Go back to your seat=ارجع لمقعدك"),["Stand up, then sit down."],["up للأعلى وdown للأسفل."]);
P("الحروف الصغيرة","أربط الحروف الكبيرة بالصغيرة وأميز شكلها.",lettersAW,["A → a؛ B → b؛ y يمتد أسفل السطر."],["الحرف g له جزء تحت السطر."]);
unit(3,"My Family","عائلتي",1,1);
T("التعريف بالعائلة","أقدم شخصًا من عائلتي.",[greet[2],...vocab("This is my brother=هذا أخي|This is my sister=هذه أختي|friend=صديق")],["This is my sister, Reem."],["my للملكية وليس I."]);
R("أفراد الأسرة","أنطق أسماء أفراد الأسرة وأعد.",[...family.slice(2,6),...nums(1,5)],["Grandma and Grandpa."],["الجد والجدة ليسا brother أو sister."]);
W("مفردات العائلة","أصف علاقة أفراد الأسرة.",family,["This is my mother."],["brother أخ وsister أخت."]);
P("أصوات A–E","أربط الحروف بالأمثلة.",chars("a=apple|b=bear|c=cow|d=duck|e=egg"),["A في apple."],["اكتب الحرف في الموضع الصحيح."]);
unit(4,"How Old Are You?","كم عمرك؟",1,1);
T("السؤال عن العمر","أسأل وأجيب عن العمر.",[...nums(6,10),q("العمر","How old للسؤال عن العمر.","How old are you?","I am eight years old.","I am fine.|My name is Ali.|It is blue.","السؤال عن العمر.")],["I am seven years old."],["لا أقول I is."]);
R("الأعداد 1–10","أعد تصاعديًا.",nums(1,10),["one, two, three؛ 1، 2، 3."],["six = 6 وseven = 7."]);
W("الأشكال","أسمي الأشكال.",vocab("square=مربع|triangle=مثلث|rectangle=مستطيل|circle=دائرة|diamond=معين|star=نجمة"),["A triangle has three sides."],["triangle ليس rectangle."],table("تمييز الأشكال",["الشكل","الصفة"],[["triangle","3 أضلاع"],["square","4 أضلاع متساوية"],["circle","منحنى مغلق"]]));
P("أصوات F–J","أربط الصوت بالحرف.",chars("f=fish|g=goat|h=hat|i=ink|j=jet"),["F → fish."],["I حرف مختلف عن J."]);
unit(5,"What's This? What's That?","ما هذا؟ وما ذاك؟",1,1);
T("this / that / a / an","أسأل عن أشياء قريبة وبعيدة.",[...aAn,...vocab("pencil=قلم رصاص|notebook=دفتر|book=كتاب|apple=تفاحة")],["What's that? — It's a notebook."],["a قبل صوت ساكن، an قبل صوت متحرك."],table("القريب والبعيد",["this","that"],[["مفرد قريب","مفرد بعيد"]]));
R("العمر والضمائر","أميز am وis وare.",be,["We are nine years old."],["I am وليس I are."],pronouns);
W("لون الشيء والأشياء","أسأل عن الألوان.",[...colors,q("لون الجمع","What color are they? سؤال عن لون أشياء.","What color are they?","They are blue.","It is blue.|I am nine.|My name is blue.","they للجمع.")],["Are they green? — Yes, they are."],["it مفرد وthey جمع."]);
P("مراجعة A–J","أميز الحروف الأولى.",chars("a=apple|b=bear|c=cow|d=duck|e=egg|f=fish|g=goat|h=hat|i=ink|j=jet"),["D في duck؛ J في jet."],["لا أخلط بين b وd."]);
exercise(44,"الحروف A–Z",lettersAW,["M → m."],["تدرّب على نطق الحرف مع معلمك."]);
exercise(45,"قراءة الحروف",letters("klmnopqrstuvwxyz"),["Q → q."],["قارن الكبير والصغير."]);
for(const [p,s] of [[46,"abcde"],[47,"fghij"],[48,"klmno"],[49,"pqrst"],[50,"uvwxyz"]])exercise(p,"كتابة "+s.toUpperCase(),letters(s),["أكتب الحرف الكبير ثم الصغير."],["ألتزم باتجاه كتابة الحروف الإنجليزية."]);
// الصف الأول، الجزء الثاني
start(1,2);
unit(1,"Toys and Things","الألعاب والأشياء",1,2);
T("How many?","أسأل عن العدد وأجيب.",[...nums(1,10),q("How many","سؤال عن عدد الأشياء.","How many pencils do you have? (3)","I have three.","I have blue.|I am fine.|It is three.","أجب بـ I have والعدد.")],["I have four."],["many للعدد."]);
R("أوامر الحركة","أفهم توجيهات الحركة.",vocab("Turn around=استدر|Touch the ground=المس الأرض|Show your shoe=أر حذاءك|robot=إنسان آلي"),["Turn around, then touch the ground."],["ground تعني الأرض."]);
W("الألعاب والمفرد والجمع","أميز الألعاب والملابس وصيغة الجمع.",[...vocab("robot=روبوت|bicycle=دراجة|computer game=لعبة حاسوب|dollhouse=بيت دمية|stickers=ملصقات|puzzle=أحجية|coloring book=كتاب تلوين|puppet=دمية|toy truck=شاحنة لعبة|football=كرة قدم|cell phone=هاتف محمول"),...clothes,q("جمع الاسم","مع أكثر من واحد نستخدم الجمع.","one robot, two ___","robots","robot|a robot|roboting","أضف s.")],["One sticker, three stickers."],["one robot وليس one robots."]);
P("أصوات K–N","أقرأ الحرف الأول.",chars("k=kiwi|l=lion|m=monkey|n=nest"),["M → monkey."],["فرق بين M وN."]);
unit(2,"Food","الطعام",1,2);
T("like / don't like","أسأل عن الطعام المفضل.",like,["Do you like pizza? — Yes, I do."],["لا أستخدم am قبل like."]);
R("الطعام والعد","أتعرف مفردات الأطعمة وأعد.",[...vocab("cookie=بسكويت|chicken=دجاج|fish=سمك|sandwich=شطيرة|pizza=بيتزا"),...nums(1,10)],["I like cookies."],["cookie للمفرد؛ cookies للجمع."]);
W("الأطعمة والأسماء المعدودة","أميز المعدود وغير المعدود في أمثلة الدرس.",[...vocab("macaroni=معكرونة|salad=سلطة|soup=حساء|kabsa=كبسة|rice=أرز|onion=بصل|apple=تفاحة|orange=برتقالة|banana=موزة|apricot=مشمش|carrots=جزر|cherries=كرز|potatoes=بطاطس"),q("المعدود","sandwich اسم معدود.","Two ___","sandwiches","rice|soup|sandwich","العدد two يحتاج جمعًا معدودًا."),q("غير المعدود","rice وsoup لا يعدان كقطع مباشرة.","أي اسم غير معدود هنا؟","rice","apple|orange|sandwich","الأرز لا نعدّه بالوحدات نفسها.")],["Two apples; some rice."],["لا أقول two rices في أمثلة الدرس."],table("معدود وغير معدود",["معدود","غير معدود"],[["apples","rice"],["sandwiches","soup"]]));
P("أصوات O–R","أتدرب على التهجئة.",chars("o=octopus|p=parrot|q=quilt|r=rabbit"),["R → rabbit."],["Q يختلف عن O."]);
unit(3,"Animals","الحيوانات",1,2);
T("الحيوانات الأليفة والعدد","أسأل هل لديك حيوان أليف.",[...vocab("pet=حيوان أليف|turtle=سلحفاة|fish=سمكة|cat=قطة|rabbit=أرنب"),...nums(11,20),q("Do you have?","للسؤال عن الملكية.","Do you have a cat? (إجابة بالنفي)","No, I don't.","Yes, I do.|I am a cat.|It is a cat.","don't للنفي.")],["I have a rabbit."],["لا أخلط بين have و am."]);
R("أسماء الحيوانات","أميز أسماء الحيوانات.",vocab("parrot=ببغاء|horse=حصان|lion=أسد|zebra=حمار وحشي|bear=دب|cat=قطة"),["A parrot is a bird."],["horse حصان وليس house."]);
W("حيوانات المزرعة والعد","أسمي الحيوانات وأعد 20–30.",[...vocab("cow=بقرة|duck=بطة|chicken=دجاجة|sheep=خروف|mouse=فأر"),...nums(20,30)],["Twenty-one = 21."],["sheep مفرد وجمع بالشكل نفسه."]);
P("أصوات S–V","أتعرف الحروف والتلفظ بها.",chars("s=sun|t=tiger|u=umbrella|v=vase"),["T → tiger."],["لا أخلط بين V وU."]);
unit(4,"Days and Weather","الأيام والطقس",1,2);
T("اليوم المفضل","أجيب عن اليوم المفضل.",[...days,q("اليوم المفضل","I like + اليوم.","What day do you like?","I like Friday.","It is rainy.|I am five.|I have a cat.","السؤال عن اليوم.")],["I like Monday."],["أيام الأسبوع تبدأ بحرف كبير."]);
R("أيام الأسبوع","أرتب أيام الأسبوع.",[...days,q("الترتيب","بعد Monday يأتي Tuesday.","Which day comes after Monday?","Tuesday","Sunday|Friday|Saturday","رتب أيام الأسبوع.")],["Sunday, Monday, Tuesday."],["Tuesday غير Thursday."]);
W("الطقس","أصف الجو.",weather,["It is windy today."],["rainy تعني ممطرًا."]);
P("الحروف W–Z والعشرات","أراجع الأصوات والعد بالعشرات.",[...chars("w=wolf|x=fox|y=yard|z=zebra"),...nums(10,100,10)],["X في آخر fox؛ 40 = forty."],["لا أكتب fourty."]);
unit(5,"Feelings and Things","المشاعر والأشياء",1,2);
T("السؤال عن المشاعر","أصف الشعور وأجيب.",[...feelings,q("Are you …?","Yes, I am جواب مثبت.","Are you thirsty? (إجابة مثبتة)","Yes, I am.","No, I'm not.|Yes, I do.|It is thirsty.","استخدم am مع I.")],["I am thirsty."],["hungry للجوع وthirsty للعطش."]);
R("الضمائر والمشاعر","أصف مشاعر أشخاص مختلفين.",[...feelings,...be],["He is sad. They are happy."],["She is وليس She are."],pronouns);
W("these / those ومواضع الأشياء","أصف الملابس القريبة والبعيدة وموقع الشيء.",[...clothes,...plurals,...place.slice(0,2),...vocab("desk=مكتب|room=غرفة|sock=جورب|ring=خاتم|laptop=حاسوب محمول")],["These shoes are blue. My pen is in the box."],["these للجمع القريب، those للجمع البعيد."],table("الإشارة",["المسافة","مفرد","جمع"],[["قريب","this","these"],["بعيد","that","those"]]));
P("تمييز الأصوات والحركات","أراجع b/p وv/f وsh/ch وth والحركات.",[...chars("b=bear|p=pear|v=van|f=fan|sh=ship|ch=chip|th=three"),...aI,...oU],["pin / pine: يختلف صوت الحركة."],["لا تُنطق e الأخيرة في أمثلة الحركة الطويلة."]);
for(const [p,s] of [[42,"abcde"],[43,"fghij"],[44,"klmno"],[45,"pqrst"],[46,"uvwxyz"],[47,"abcdefghijklmnopqrstuvwxyz"]])exercise(p,"تدريب كتابة "+s,letters(s),["A → a."],["تدرب على شكل الحرف."]);
exercise(48,"b / p",chars("b=bear|p=pear|b=book|p=pen"),["b وp حرفان مختلفان."],["انتبه إلى بداية الكلمة."]);
exercise(49,"ch / sh",chars("ch=chip|sh=ship|ch=chair|sh=shoe"),["ch في chip."],["تختلف ch عن sh."]);
exercise(50,"a_e / i_e",aI,["cap / cape."],["e الأخيرة صامتة في المثال."]);
exercise(51,"v / f",chars("v=van|f=fan|v=vase|f=fish"),["van / fan."],["ميّز الحرف الأول."]);
exercise(52,"o_e / u_e",oU,["cub / cube."],["لاحظ حرف e."]);
// الصف الثاني، الجزء الأول
start(2,1);chapter="Introduction · لغة الصف";base=2;
lesson(0,"Classroom English","التواصل داخل الفصل","أتعرف أوامر النشاط والتعاون.",vocab("Good morning=صباح الخير|Make pairs=كوّن أزواجًا|Watch me=انظر إلي|Please listen=استمع من فضلك|Stop=توقف|Good job=أحسنت|One more time=مرة أخرى"),["Make pairs. — أعمل مع زميل."],["Stop يختلف عن start."]);
unit(1,"Feelings","المشاعر",2,1);
T("التعارف والسؤال عن الحال","أستخدم التحية والتعارف.",greet,["Nice to meet you! — Nice to meet you, too."],["How are you? عن الحال لا الاسم."]);
R("الأوامر والحركة","أميز أفعال حركة الجسم.",vocab("Clap your hands=صفق بيديك|Stamp your foot=اضرب بقدمك الأرض|Nod your head=أومئ برأسك|Snap your fingers=فرقع أصابعك|Thump your chest=اضرب صدرك بخفة"),["Nod your head."],["head للرأس وhand لليد."]);
W("الحالات الجسدية والمشاعر","أصف حالي.",[...feelings,...vocab("hot=شاعر بالحر|cold=شاعر بالبرد"),...be.slice(0,1)],["I am cold."],["أستخدم I am مع الصفة."]);
P("c / cl و l / cl و a_e / i_e","أميز الصوت الأول والحركات.",[...chars("c=cap|cl=clap|l=lock|cl=clock"),...aI],["cap / clap؛ pin / pine."],["لا تسقط l من cl."]);
unit(2,"Things We Wear","الملابس",2,1);
T("Whose? / mine","أسأل عن ملكية الملابس.",[...vocab("mine=ملكي|hat=قبعة|Thank you=شكرًا"),q("Whose","Whose للسؤال عن المالك.","Whose cap is this? (إنها ملكي)","It's mine.","I am fine.|It is blue.|They are mine.","mine تعني ملكي.")],["Whose hat is this? — It's mine."],["Whose للملكية وليس Who للشخص."]);
R("wearing والألوان","أصف ما أرتديه.",[...colors,q("wearing","I am wearing + الملابس.","I am ___ a cap.","wearing","wear|wears|wore","وصف ما أرتديه الآن.")],["I am wearing blue today."],["wearing وليس wear بعد am."]);
W("الملابس","أستخدم أسماء الملابس في جملة.",[...clothes,...vocab("jacket=سترة|jeans=جينز|sunglasses=نظارة شمسية|sweater=كنزة|blouse=بلوزة|hat=قبعة")],["I am wearing jeans."],["jeans وshoes بصيغة الجمع."]);
P("p / b ومجموعات الحروف","أميز الحروف p وb وpl وbl وgr وwh.",chars("p=pen|b=bed|pl=plane|bl=blue|gr=green|wh=white"),["plane يبدأ بـ pl."],["لا أخلط بين pl وbl."]);
unit(3,"Things We Do","الأشياء التي نفعلها",2,1);
T("مكالمة وسؤال عن النشاط","أسأل عما يحدث الآن.",[...actions,...vocab("Can I speak to=هل يمكنني التحدث إلى|Speaking=معك المتحدث")],["What are you doing? — I am watching TV."],["لا أقول I am watch."]);
R("الأنشطة اليومية","أستخدم صيغة ing.",[...actions,...vocab("doing karate=ممارسة الكاراتيه|playing football=لعب كرة القدم|doing homework=حل الواجب")],["She is doing her homework."],["بعد is يأتي فعل ing."]);
W("أفعال مستمرة","أميز الأفعال في سياقها.",vocab("watching TV=مشاهدة التلفاز|eating snacks=تناول وجبات خفيفة|doing homework=حل الواجب|playing football=لعب كرة القدم|playing computer games=لعب ألعاب الحاسوب"),["I am eating snacks."],["playing للعب وeating للأكل."]);
P("t / d و ph و ing و tr / dr","أميز الأصوات والنهايات.",chars("t=tiger|d=duck|ph=phone|ing=ring|tr=tree|dr=drink"),["phone يبدأ بـ ph؛ ring ينتهي بـ ing."],["ph صوت مختلف عن p."]);
unit(4,"Beautiful Nature","الطبيعة الجميلة",2,1);
T("وصف الطبيعة","أصف الأشياء باستخدام صفات مناسبة.",vocab("snake=ثعبان|plastic bag=كيس بلاستيكي|long=طويل|short=قصير|beautiful=جميل|ugly=قبيح"),["Look! It is a long snake."],["long يصف الطول."]);
R("مفردات الطبيعة","أسمي عناصر الطبيعة.",vocab("mountains=جبال|hills=تلال|flowers=زهور|daffodils=نرجس|campfire=نار المخيم|stars=نجوم"),["I love the mountains."],["hill تل وليس mountain."]);
W("الأضداد","أقارن بين صفات مختلفة.",vocab("long=طويل|short=قصير|big=كبير|small=صغير|quiet=هادئ|noisy=صاخب|weak=ضعيف|strong=قوي"),["The bag is small."],["quiet عكس noisy."],table("الأضداد",["الصفة","عكسها"],[["long","short"],["big","small"],["quiet","noisy"],["weak","strong"]]));
P("c / g و gr / cr و gl / cl و sn / sh والجمع","أميز الحروف والمجموعات والنهاية.",[...chars("c=cat|g=goat|gr=grass|cr=crab|gl=glass|cl=class|sn=snake|sh=shake"),...vocab("cats=قطط|flowers=زهور|dresses=فساتين")],["snake يبدأ بـ sn."],["لا أخلط بين sn وsh."]);
unit(5,"Friends, Actions, Things","الأصدقاء والأعمال والأشياء",2,1);
T("التحية والأصدقاء","أحيّي وأقدم صديقًا وأصف سبب عدم الحضور.",[...vocab("Good morning=صباح الخير|Good afternoon=مساء الخير بعد الظهر|Good evening=مساء الخير|Goodnight=تصبح على خير|friend=صديق|helping=يساعد"),...actions],["He is helping his brother."],["Goodnight عند الوداع ليلًا."]);
R("النشاط والنفي","أستخدم are وis مع ing والنفي.",[...actions,q("are not","النفي مع they يكون are not.","They ___ cycling. (نفي)","are not","is not|am not|do not","They للجمع.")],["We are walking. They are not cycling."],["عدم نسيان not عند النفي."]);
W("وصف الطعام والملكية","أميز مذاق الأطعمة وأسأل عن مالك شيء.",[...vocab("sweet=حلو|sour=حامض|hot=ساخن|cold=بارد|salty=مالح|tasty=لذيذ"),q("Whose","للسؤال عن الملكية.","Whose hat is that?","It is Sara's.","It is sweet.|I am fine.|They are hot.","اختر جوابًا يحدد المالك.")],["The juice is sour."],["sweet للحلو وsalty للمالح."]);
P("نهايات الجمع وhas / doesn't have","أميز الجمع والملكية.",[...vocab("sandwiches=شطائر|apples=تفاح|orange juice=عصير برتقال"),q("has","مع she نستخدم has.","She ___ a sandwich.","has","have|is|are","She مفرد."),q("doesn't have","للنفي مع she.","She ___ apples. (نفي)","doesn't have","don't have|doesn't has|isn't have","بعد doesn't استخدم have.")],["She has juice but doesn't have apples."],["لا أقول doesn't has."]);
exercise(44,"مراجعة الحروف",lettersAW,["A → a."],["انتبه لشكل الحرف."]);
exercise(45,"الحروف S–Z",letters("stuvwxyz"),["S → s."],["فرق بين s وz."]);
for(const [p,s] of [[46,"abcde"],[47,"fghij"],[48,"klmno"],[49,"pqrstuvwxyz"]])exercise(p,"تدريب كتابة الحروف "+s,letters(s),["أكتب الحرفين الكبير والصغير."],["تأكد من اتجاه الكتابة."]);
exercise(50,"الحركات القصيرة",vowelShort,["a في cat."],["قارن الحركات الخمس."]);
exercise(51,"الحركات الطويلة a_e و i_e",aI,["tap / tape."],["e الأخيرة لا تُنطق في هذه الأمثلة."]);
// الصف الثاني، الجزء الثاني
start(2,2);
unit(1,"Wild Animals","الحيوانات البرية",2,2);
T("تحديد الحيوان ومكانه","أصف حيوانًا وأسأل عن موقعه.",[...vocab("monkey=قرد|elephant=فيل|lion=أسد|snake=ثعبان|here=هنا|over there=هناك"),q("a / an","an قبل صوت متحرك.","It is ___ elephant.","an","a|is|are","elephant يبدأ بصوت متحرك.")],["Where's the lion? — It's over there."],["an elephant وليس a elephant."]);
R("الحيوانات وأجزاء أجسامها","أميز أجزاء أجسام الحيوانات.",vocab("toes=أصابع القدم|tail=ذيل|nose=أنف|monkey=قرد|elephant=فيل|tiger=نمر|snake=ثعبان|bear=دب"),["A monkey has a tail."],["tail ليس toes."]);
W("وصف الحيوانات","أصف خصائص الحيوانات.",[...vocab("trunk=خرطوم|stripes=خطوط|teeth=أسنان|arms=ذراعان|mouth=فم|zebra=حمار وحشي|crocodile=تمساح|chimpanzee=شمبانزي|hippo=فرس النهر"),q("شكله","zebras لها خطوط سوداء وبيضاء.","Which animal has black and white stripes?","zebra","elephant|hippo|crocodile","stripes = خطوط."),q("have","مع الجمع نستخدم have.","Elephants ___ trunks.","have","has|is|am","Elephants جمع.")],["Zebras have stripes."],["الجمع have لا has."],table("صفات الحيوانات في الدرس",["الحيوان","صفة مميزة"],[["elephant","trunk"],["zebra","stripes"],["crocodile","big teeth"]]));
P("o_e / u_e و oo و ea والجمع","أميز تهجئة الحركات.",[...oU,...chars("oo=book|oo=moon|ea=bread|ea=meat"),...vocab("snakes=ثعابين|elephants=فيلة|faces=وجوه")],["book وmoon فيهما oo بصوتين مختلفين."],["الحرفان oo لا ينطقان دائمًا بالطريقة نفسها."]);
unit(2,"From Here to There","من هنا إلى هناك",2,2);
T("الطريق ووسائل الذهاب","أسأل وأعطي اتجاهًا.",vocab("Walk straight=امشِ مستقيمًا|Turn left=انعطف يسارًا|train station=محطة قطار|school bus=حافلة مدرسية|I walk=أمشي|Excuse me=عذرًا"),["Where's the train station? — Walk straight."],["left يعني يسارًا."]);
R("إشارة المرور","أربط لون الإشارة بالتوجيه.",vocab("red=أحمر|yellow=أصفر|green=أخضر|stop=توقف|wait=انتظر|go=انطلق"),["Red → stop."],["yellow → wait في النشاط."],table("ألوان الإشارة",["اللون","التصرف"],[["red","stop"],["yellow","wait"],["green","go"]]));
W("المركبات والأماكن","أسمي وسائل النقل والأماكن.",[...vocab("truck=شاحنة|bus=حافلة|train=قطار|motorbike=دراجة نارية|car=سيارة|bicycle=دراجة|taxi=سيارة أجرة|police car=سيارة شرطة|ambulance=سيارة إسعاف|taxi stand=موقف سيارات الأجرة|hospital=مستشفى|school=مدرسة|train station=محطة قطار|airport=مطار|space station=محطة فضاء|moon=قمر"),...aAn.slice(0,2)],["An ambulance. A taxi."],["an قبل صوت متحرك."]);
P("مجموعات الحروف و sh / ch","أميز المجموعات الكتابية.",chars("st=stop|sl=sleep|bl=black|cl=clock|fl=flag|gl=glass|pl=plant|sh=ship|ch=cheese"),["flag يبدأ بـ fl."],["لا أخلط بين sh وch."]);
unit(3,"My House","منزلي",2,2);
T("الترحيب بالضيف","أستخدم عبارات الترحيب وأسمي غرف المنزل.",vocab("Welcome=أهلًا وسهلًا|Come in=تفضل بالدخول|living room=غرفة المعيشة|Thanks=شكرًا|Yes, please=نعم، من فضلك"),["Welcome! This is our living room."],["room معناه غرفة."]);
R("غرف المنزل","أحدد مكان الشخص.",vocab("bathroom=حمام|kitchen=مطبخ|dining room=غرفة الطعام|yard=فناء|bedroom=غرفة النوم"),["Where is Ali? — In the kitchen."],["kitchen ليس bedroom."]);
W("حروف الجر ومفردات الأثاث","أحدد مكان شيء بالنسبة لشيء.",[...place,...vocab("chair=كرسي|cupboard=خزانة|bed=سرير|fridge=ثلاجة|table=طاولة")],["The bag is under the chair."],["on على، under تحت."],table("موضع الشيء",["الحرف","المعنى"],[["in","داخل"],["on","على"],["under","تحت"],["next to","بجوار"],["behind","خلف"]]));
P("pr / fr و ou وحركات o / u","أميز التهجئة.",chars("pr=prize|fr=frog|ou=cloud|ou=house|o=fox|u=sun"),["house وmouse فيهما ou."],["o وu لا يتطابقان في الصوت."]);
unit(4,"My Things","أشيائي",2,2);
T("طلب شيء والعد","أطلب شيئًا بأدب وأعد الأشياء.",[...nums(10,100,10),q("Can I have?","أطلب شيئًا بأدب.","Can I have some candy? (موافقة)","Sure. Here you go.","No, I am.|I'm hungry.|It is blue.","اختر عبارة الموافقة.")],["Can I have a pencil? — Sure."],["How many للسؤال عن العدد."]);
R("أدوات المكتب","أسمي الأدوات.",vocab("pens=أقلام حبر|pencils=أقلام رصاص|paper=ورق|glue=غراء|scissors=مقص|erasers=مماحٍ|candy=حلوى"),["Two pencils and an eraser."],["pen وpencil مختلفان."]);
W("أشيائي والمفرد والجمع","أستخدم مفردات الأشياء مع this وthese.",[...vocab("computer game=لعبة حاسوب|comic book=كتاب مصور|music player=مشغل موسيقى|cell phone=هاتف محمول|wallet=محفظة|watch=ساعة يد|watches=ساعات يد"),...plurals],["What are these? — They are watches."],["watch → watches."],table("مفرد وجمع",["المفرد","الجمع"],[["wallet","wallets"],["watch","watches"],["comic book","comic books"]]));
P("sm / sn / sp / sw والحركات","أميز الحروف المجموعة والحركات القصيرة.",[...chars("sm=smile|sn=snail|sp=spider|sw=swing"),...vowelShort],["snail يبدأ بـ sn."],["لا أخلط بين sm وsn."]);
unit(5,"My Day, Animals, Places","يومي وحيوانات وأماكن",2,2);
T("روتين اليوم والوقت","أصف الروتين وأسأل عن الوقت.",[...days,...vocab("get up=أستيقظ|eat lunch=أتناول الغداء|do homework=أحل الواجب|watch TV=أشاهد التلفاز|evening=مساء"),q("وقت النشاط","What time للسؤال عن الوقت.","What time do you get up?","At seven o'clock.","On Friday.|I am fine.|It is rainy.","أجب بوقت محدد.")],["I get up at seven o'clock."],["at للوقت وon لليوم."]);
R("القدرات والطقس","أصف قدرات الحيوانات والطقس.",[...weather,q("can","can + الفعل الأساسي.","Ostriches can ___.","run","runs|running|ran","بعد can استخدم الفعل الأساسي."),q("can't","can't للنفي.","Ostriches ___ fly.","can't","can|are|have","النعامة لا تطير.")],["An ostrich can run but can't fly."],["لا أضيف s للفعل بعد can."]);
W("المهن والأوصاف","أسأل عن مهنة وأصف مظهر الشخص.",[...vocab("architect=مهندس معماري|astronaut=رائد فضاء|businessman=رجل أعمال|computer technician=فني حاسوب|cook=طباخ|doctor=طبيب|farmer=مزارع|firefighter=رجل إطفاء|pilot=طيار|teacher=معلم|tall=طويل|short=قصير"),q("Does he work?","Does للسؤال عن عمل المفرد.","Does he work at a school? (نعم)","Yes, he does.","Yes, he do.|Yes, he is.|No, he doesn't.","السؤال يبدأ بـ Does."),q("has","يستخدم has لوصف ما يمتلكه الشخص.","She ___ brown eyes.","has","have|is|are","She مفرد.")],["He is a teacher. She has long hair."],["He is a doctor، وليس He has a doctor."]);
P("ee / ea والجمع الشاذ والأماكن","أراجع أصوات الكلمات والجمع والموقع.",[...chars("ee=sheep|ea=meat|ea=bread|ee=sleep"),...vocab("men=رجال|women=نساء|children=أطفال|feet=أقدام|mice=فئران|opposite=مقابل|between=بين|near=قرب|next to=بجوار"),q("جمع child","جمع child غير منتظم.","one child, two ___","children","childs|childes|child","تذكر صيغة الجمع الخاصة.")],["one mouse → two mice."],["children وليس childs."],table("جمع غير منتظم",["مفرد","جمع"],[["man","men"],["woman","women"],["child","children"],["foot","feet"],["mouse","mice"]]));
for(const [p,title,s] of [[42,"نهاية s","s=cats|s=dogs|es=dresses"],[43,"bl / pl","bl=blue|pl=plane|bl=black|pl=plant"],[44,"oo","oo=book|oo=moon|oo=foot|oo=food"],[45,"gr / gl / cr / cl","gr=grass|gl=glass|cr=crab|cl=clock"],[46,"fl / fr / dr / tr","fl=flag|fr=frog|dr=drink|tr=tree"],[47,"br / pr","br=bread|pr=prize|br=bridge|pr=present"],[48,"wh / w / h / ph","wh=white|w=window|h=hat|ph=phone"],[49,"sm / sn / st / sl","sm=smile|sn=snail|st=stop|sl=sleep"],[50,"مراجعة مجموعات الأحرف","bl=black|br=bread|fl=flag|fr=frog|cl=class|cr=crab|dr=drink"]])exercise(p,title,chars(s),["أكتب الحروف الناقصة ثم أقرأ الكلمة."],["لاحظ الحروف المكونة للمجموعة."]);
exercise(51,"الحركات الطويلة",[
q("long o","صوت o الطويل في go وshow.","أي كلمة لها صوت o الطويل؟","snow","glue|pie|me","قارنها بصوت go."),
q("long u","صوت u الطويل في blue وglue.","أي كلمة لها صوت u الطويل؟","blue","show|pie|me","قارنها بصوت glue."),
q("long i","صوت i الطويل في pie وline.","أي كلمة لها صوت i الطويل؟","line","show|blue|me","قارنها بصوت pie."),
q("long e","صوت e الطويل في me وpiece.","أي كلمة لها صوت e الطويل؟","me","snow|blue|line","قارنها بصوت piece."),
q("long a","صوت a الطويل في shake وapron.","أي كلمة لها صوت a الطويل؟","shake","snow|blue|line","قارنها بصوت apron.")],["قارن أصوات go، blue، pie، me، shake."],["الصوت الطويل قد يكتب بأكثر من طريقة."]);
function get(p,b){
 const old=prior.get(p,b);
 if(p.stage!=="primary"||b!=="english"||!records[p.grade+"-"+p.term])return old;
 return [...records[p.grade+"-"+p.term],...old.map(l=>({...l,historicalDraft:true,chapter:"مراجعة سابقة محفوظة · "+l.chapter}))];
}
globalThis.StudySchoolReview={get};globalThis.StudySourceReviewV23={records};
})();
