(function(){
"use strict";
const cfg=globalThis.StudyGroupConfig||{};
const pref="ss-analytics-disabled";
function optOut(){try{return localStorage.getItem(pref)==="1"}catch{return false}}
function privateMode(){return navigator.globalPrivacyControl===true||navigator.doNotTrack==="1"||window.doNotTrack==="1"}
function keyOK(k){if(/^sb_publishable_[a-zA-Z0-9_-]+$/.test(k||""))return true;try{return JSON.parse(atob(k.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).role==="anon"}catch{return false}}
function date(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Riyadh",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}
let busy=false;
async function count(){
 if(busy||optOut()||privateMode()||document.visibilityState!=="visible"||location.protocol!=="https:"||!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(cfg.url||"")||!keyOK(cfg.key))return;
 const marker="ss-analytics-open-"+date();
 try{if(sessionStorage.getItem(marker))return;sessionStorage.setItem(marker,"pending")}catch{return}
 busy=true;
 try{
 const headers={apikey:cfg.key,"Content-Type":"application/json"};
 if(!cfg.key.startsWith("sb_publishable_"))headers.Authorization="Bearer "+cfg.key;
 const r=await fetch(cfg.url.replace(/\/$/,"")+"/rest/v1/rpc/ss_analytics_open_v1",{method:"POST",headers,body:"{}",credentials:"omit",referrerPolicy:"no-referrer",keepalive:true});
 if(!r.ok)throw Error("analytics unavailable");
 sessionStorage.setItem(marker,"done");
 }catch{try{sessionStorage.removeItem(marker)}catch{}}
 finally{busy=false}
}
function init(){
 const info=document.createElement("aside");
 info.id="ss-analytics-notice";info.dir="rtl";
 info.style.cssText="max-width:900px;margin:18px auto;padding:12px 18px;color:inherit;font-size:13px;line-height:1.8;text-align:center";
 const msg=document.createElement("span");
 msg.textContent="إحصاءات الاستخدام: نسجل عدد مرات فتح التطبيق إجمالًا حسب اليوم، دون أسماء أو معرّفات تتبع شخصية.";
 const button=document.createElement("button");button.type="button";button.style.cssText="background:transparent;border:0;text-decoration:underline;color:inherit;cursor:pointer;padding:7px;font:inherit";
 function label(){button.textContent=optOut()?"السماح باحتساب الزيارات المقبلة":"إيقاف احتساب زياراتي المقبلة"}
 label();button.addEventListener("click",()=>{try{localStorage.setItem(pref,optOut()?"0":"1");label();if(!optOut())count()}catch{button.textContent="تعذر حفظ التفضيل على هذا الجهاز"}});
 info.append(msg,button);
 (document.querySelector("footer")||document.body).append(info);
 count();document.addEventListener("visibilitychange",count);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
