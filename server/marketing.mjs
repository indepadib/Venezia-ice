// Marketing rules are public editorial content; no prices, HTML or arbitrary URLs.
export const MOMENTS=["morning","lunch","afternoon","evening"];
const dateOk=s=>s===""||typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+"T12:00:00Z"))&&new Date(s+"T12:00:00Z").toISOString().slice(0,10)===s;
export function validateMarketing(rules,catalog){
 if(!Array.isArray(rules)||rules.length>52)throw Error("Nombre de campagnes invalide");
 const stores=new Map(catalog.stores.map(s=>[s.id,s])),products=new Map(catalog.products.map(p=>[p.id,p])),seen=new Set();
 return rules.map(rule=>{
  if(!rule||typeof rule!=="object"||Array.isArray(rule)||Object.keys(rule).some(k=>!["scope","moment","title","accent","intro","start","end","products"].includes(k)))throw Error("Campagne invalide");
  const {scope,moment,title,accent,intro,start,end,products:ids}=rule,key=scope+"|"+moment;
  if(scope!=="all"&&!stores.has(scope)||!MOMENTS.includes(moment)||seen.has(key))throw Error("Périmètre ou moment invalide / dupliqué");
  for(const [value,max] of [[title,45],[accent,45],[intro,180]])if(typeof value!=="string"||value!==value.trim()||value.length>max||/[<>\u0000-\u001f]/.test(value))throw Error("Texte invalide");
  if(!title&&!accent&&!intro&&!ids?.length)throw Error("Campagne vide");
  if(!dateOk(start)||!dateOk(end)||start&&end&&start>end)throw Error("Période invalide");
  if(!Array.isArray(ids)||ids.length>5||new Set(ids).size!==ids.length||ids.some(id=>!products.get(id)?.image||!(scope==="all"?[...stores.values()].some(s=>Object.hasOwn(s.prices,id)):Object.hasOwn(stores.get(scope).prices,id))))throw Error("Sélection : choisissez des produits visibles et photographiés");
  seen.add(key);return {scope,moment,title,accent,intro,start,end,products:[...ids]};
 }).sort((a,b)=>a.scope.localeCompare(b.scope)||MOMENTS.indexOf(a.moment)-MOMENTS.indexOf(b.moment));
}
export function activeRule(rules,scope,moment,day){
 const active=r=>r.moment===moment&&(!r.start||r.start<=day)&&(!r.end||day<=r.end);
 return rules.find(r=>r.scope===scope&&active(r))||rules.find(r=>r.scope==="all"&&active(r))||null;
}
export function marketingSnapshot(live,rules,version,actor,now){
 return {...live,version,publishedAt:now,previousVersion:live.version,publishedDraftVersion:null,actor,preview:{...live.preview,marketing:rules}};
}
