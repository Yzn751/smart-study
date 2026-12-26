(function(){
"use strict";
const enc=new TextEncoder();
function jpegSize(a){
 if(a[0]!==255||a[1]!==216)throw Error("ملف صفحة غير صالح");
 const sof=new Set([192,193,194,195,197,198,199,201,202,203,205,206,207]);
 for(let i=2;i<a.length;){
  while(i<a.length&&a[i]!==255)i++;while(i<a.length&&a[i]===255)i++;
  let m=a[i++];if(m===217||m===218)break;if(m===1||(m>=208&&m<=215))continue;
  let n=a[i]*256+a[i+1];if(n<2||i+n>a.length)break;
  if(sof.has(m))return {height:a[i+3]*256+a[i+4],width:a[i+5]*256+a[i+6],components:a[i+7]};
  i+=n;
 }
 throw Error("تعذر قراءة أبعاد الصفحة");
}
function base64(s){const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
function makePdf(images){
 if(!images.length)throw Error("لا توجد صفحات");
 let parts=[],offsets=[0],length=0;
 function append(s){let a=typeof s==="string"?enc.encode(s):s;parts.push(a);length+=a.byteLength;}
 function obj(id,content,stream){offsets[id]=length;append(id+" 0 obj\n"+content);if(stream){append("\nstream\n");append(stream);append("\nendstream");}append("\nendobj\n");}
 append(new Uint8Array([37,80,68,70,45,49,46,52,10,37,226,227,207,211,10]));
 obj(1,"<< /Type /Catalog /Pages 2 0 R >>");
 obj(2,"<< /Type /Pages /Count "+images.length+" /Kids ["+images.map((_,i)=>(3+i*3)+" 0 R").join(" ")+"] >>");
 images.forEach((image,i)=>{
  let {width,height,components}=jpegSize(image);if(components!==3)throw Error("صيغة لون غير مدعومة");
  let page=3+i*3,im=page+1,contents=page+2;
  let stream=enc.encode("q\n595.276 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n");
  obj(page,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.89] /Resources << /XObject << /Im0 "+im+" 0 R >> >> /Contents "+contents+" 0 R >>");
  obj(im,"<< /Type /XObject /Subtype /Image /Width "+width+" /Height "+height+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+image.length+" >>",image);
  obj(contents,"<< /Length "+stream.length+" >>",stream);
 });
 const xref=length;append("xref\n0 "+offsets.length+"\n0000000000 65535 f \n");
 for(let i=1;i<offsets.length;i++)append(String(offsets[i]).padStart(10,"0")+" 00000 n \n");
 append("trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n");
 return new Blob(parts,{type:"application/pdf"});
}
globalThis.StudyPDF={makePdf,base64,jpegSize};
})();
