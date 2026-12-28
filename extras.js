(function(){
"use strict";
const $=id=>document.getElementById(id);
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const button=(text,cls,fn)=>{const b=make("button",cls,text);b.type="button";b.onclick=fn;return b;};
const normalize=s=>String(s||"").toLowerCase().normalize("NFKC").replace(/[٠-٩]/g,c=>String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[\u064B-\u065Fـ]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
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
  status.textContent=n?StudyUX.count(n,"element"):"لا توجد نتائج";reset.hidden=!!n&&!q&&!cat;if(first&&(q||cat))choose(first.z);
 }
 search.oninput=filter;
 for(const [key,label] of Object.entries(cats)){const b=button(label,"periodChip "+key,()=>{cat=cat===key?"":key;filter();for(const ch of legend.children)ch.setAttribute("aria-pressed",String(ch===b&&cat===key));});b.setAttribute("aria-pressed","false");legend.append(b);}
 function add(z,row,col){const e=element[z-1],b=button("","elementCell "+e.cat,()=>choose(z));b.style.gridRow=row;b.style.gridColumn=col;b.title=e.name;b.setAttribute("aria-label",e.name+" "+e.symbol+" "+z);
 b.append(make("small","",String(z)),make("strong","",e.symbol),make("span","",e.name));grid.append(b);buttons.set(z,b);}
 groups.forEach((row,r)=>row.forEach((z,c)=>{if(z)add(z,r+1,c+1);else if(c===2&&r>=5){const tag=make("div","elementStub",r===5?"57–71":"89–103");tag.style.gridRow=r+1;tag.style.gridColumn=c+1;grid.append(tag);}}));
 for(let i=0;i<15;i++){add(57+i,9,3+i);add(89+i,10,3+i);}
 const status=make("p","note","118 عنصرًا");const reset=button("مسح البحث والتصفية","secondary",()=>{search.value="";cat="";for(const ch of legend.children)ch.setAttribute("aria-pressed","false");filter();});reset.hidden=true;gridWrap.append(grid);p.append(search,detail,legend,status,reset,gridWrap);choose(1);
}
globalThis.StudyExtras={renderPeriodic};
})();
