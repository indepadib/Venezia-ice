// Daily aggregated engagement only; no customer identifier, free text, device or IP storage.
export const LIMIT=3000;
export function dateKey(d=new Date()){const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Casablanca",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d);const get=t=>p.find(x=>x.type===t).value;return get("year")+"-"+get("month")+"-"+get("day")}
export function hourKey(d=new Date()){return new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Casablanca",hour:"2-digit",hourCycle:"h23"}).format(d)}
export function daysBack(n,now=new Date()){const day=dateKey(now);return Array.from({length:n},(_,i)=>new Date(Date.parse(day+"T12:00:00Z")-i*86400000).toISOString().slice(0,10)).reverse()}
export function validateBatch(input,catalog){
 if(!input||typeof input!=="object"||!/^[-a-f0-9]{36}$/.test(input.batch)||!Array.isArray(input.events)||!input.events.length||input.events.length>40)throw Error("Lot invalide");
 const stores=new Map(catalog.stores.map(s=>[s.id,s])),sections=new Set(catalog.sections.map(s=>s.id)),products=new Set(catalog.products.map(p=>p.id));
 const seen=new Set(),events=[];
 for(const row of input.events){
  if(!Array.isArray(row)||row.length!==3)throw Error("Événement invalide");
  const [store,type,id]=row,s=stores.get(store);
  if(!s||typeof id!=="string"||!(type==="view"&&id===""||type==="section"&&sections.has(id)||["product","suggestion"].includes(type)&&products.has(id)&&Object.hasOwn(s.prices,id)))throw Error("Référence invalide");
  const k=JSON.stringify(row);if(!seen.has(k)){events.push(row);seen.add(k)}
 }
 return {batch:input.batch,events};
}
const inc=(obj,key,n=1)=>{obj[key]=(obj[key]||0)+n};
export function aggregate(previous,batch,day,hour){
 const out=previous?structuredClone(previous):{day,batches:0,recent:[],stores:{}};
 if(out.recent.includes(batch.batch))return {state:"duplicate",data:out};
 if(out.batches>=LIMIT)return {state:"capped",data:out};
 out.batches++;out.recent.push(batch.batch);if(out.recent.length>256)out.recent.shift();
 for(const [id,type,ref] of batch.events){
 const s=out.stores[id]??={views:0,products:{},suggestions:{},sections:{},hours:{}};
 if(type==="view"){s.views++;inc(s.hours,hour)}else if(type==="product")inc(s.products,ref);else if(type==="suggestion"){inc(s.suggestions,ref);inc(s.products,ref)}else inc(s.sections,ref);
 }
 return {state:"accepted",data:out};
}
export function summarize(days,ids){
 const stores={},products={},suggestions={},sections={},hours={},trend=[];let batches=0,cappedDays=0;
 for(const d of days){let views=0,opens=0,suggested=0;const data=d.data;if(data){batches+=data.batches||0;if(data.batches>=LIMIT)cappedDays++}
 for(const id of ids){const s=data?.stores?.[id];if(!s)continue;const target=stores[id]??={views:0,opens:0,suggested:0};views+=s.views;target.views+=s.views;
 for(const [k,n] of Object.entries(s.products)){inc(products,k,n);opens+=n;target.opens+=n}
 for(const [k,n] of Object.entries(s.suggestions)){inc(suggestions,k,n);suggested+=n;target.suggested+=n}
 for(const [k,n] of Object.entries(s.sections))inc(sections,k,n);
 for(const [k,n] of Object.entries(s.hours))inc(hours,k,n);
 }
 trend.push({day:d.day,views,opens,suggested});
 }
 return {stores,products,suggestions,sections,hours,trend,batches,cappedDays};
}
