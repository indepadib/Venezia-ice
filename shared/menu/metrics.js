"use strict";
(()=>{
 if(location.hostname!=="venezia-ice.netlify.app")return;
 const events=new Map(),sent=new Set();let batches=0,timer=null;
 function flush(){
  if(!events.size||batches>=3)return;
  const batch=crypto.randomUUID?.();if(!batch)return;
  const rows=[...events.values()].slice(0,40);for(const row of rows){const k=JSON.stringify(row);events.delete(k);sent.add(k)}
  batches++;const body=JSON.stringify({batch,events:rows}),blob=new Blob([body],{type:"application/json"});
  if(!navigator.sendBeacon?.("/.netlify/functions/menu-metrics",blob))fetch("/.netlify/functions/menu-metrics",{method:"POST",headers:{"Content-Type":"application/json"},body,keepalive:true}).catch(()=>{});
 }
 window.veneziaMetric=(store,type,id="")=>{if(!store||batches>=3)return;const row=[store,type,id],key=JSON.stringify(row);if(sent.has(key)||events.has(key)||events.size>=40)return;events.set(key,row);if(!timer)timer=setTimeout(()=>{timer=null;flush()},batches===0?15000:60000)};
 window.addEventListener("pagehide",()=>{clearTimeout(timer);timer=null;flush()});
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){clearTimeout(timer);timer=null;flush()}});
})();
