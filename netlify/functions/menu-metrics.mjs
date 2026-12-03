import {getStore} from "@netlify/blobs";
import {getUser} from "@netlify/identity";
import {isCatalogAdmin} from "../../server/catalog-auth.mjs";
import {validateBatch,aggregate,dateKey,hourKey,daysBack,summarize} from "../../server/menu-analytics.mjs";
import catalog from "../../data/previews/network-menu.json" with {type:"json"};
const origin="https://venezia-ice.netlify.app";
const json=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
export default async function handler(req){
 const url=new URL(req.url);
 if(url.origin!==origin)return json({error:"Production uniquement"},403);
 if(!["GET","POST"].includes(req.method))return json({error:"Méthode non autorisée"},405);
 try{
 const store=getStore({name:"venezia-menu-metrics-v1",consistency:"strong"});
 if(req.method==="GET"){
  const user=await getUser();if(!user)return json({error:"Connexion requise"},401);
  if(!isCatalogAdmin(user,Netlify.env.get("VENEZIA_ADMIN_EMAILS")))return json({error:"Droits insuffisants"},403);
  const period=Number(url.searchParams.get("days")||7),id=url.searchParams.get("store")||"all";
  if(![7,30].includes(period)||id!=="all"&&!catalog.stores.some(s=>s.id===id))return json({error:"Filtre invalide"},400);
  const ids=id==="all"?catalog.stores.map(s=>s.id):[id],keys=daysBack(period);
  const entries=[];for(let i=0;i<keys.length;i+=7){const subset=keys.slice(i,i+7);entries.push(...await Promise.all(subset.map(async day=>({day,data:await store.get("day/"+day,{type:"json"})}))))}
  return json({period,store:id,asOf:new Date().toISOString(),...summarize(entries,ids),directory:{stores:catalog.stores.map(({id,name})=>({id,name})),products:catalog.products.map(({id,name})=>({id,name})),sections:catalog.sections}});
 }
 if(req.headers.get("origin")!==origin||!req.headers.get("content-type")?.startsWith("application/json"))return json({error:"Origine ou format refusé"},403);
 if(Number(req.headers.get("content-length")||0)>12000)return json({error:"Lot trop grand"},413);
 const raw=await req.text();if(raw.length>12000)return json({error:"Lot trop grand"},413);
 let batch;try{batch=validateBatch(JSON.parse(raw),catalog)}catch{return json({error:"Lot invalide"},422)}
 const day=dateKey(),hour=hourKey(),key="day/"+day;
 for(let attempt=0;attempt<3;attempt++){
  const old=await store.getWithMetadata(key,{type:"json"}),result=aggregate(old?.data,batch,day,hour);
  if(result.state==="duplicate")return json({state:"duplicate"});
  if(result.state==="capped")return json({state:"capped"},429);
  const write=await store.setJSON(key,result.data,old?.etag?{onlyIfMatch:old.etag}:{onlyIfNew:true});if(write.modified)return json({state:"accepted"},201);
 }
 return json({error:"Concurrence, mesure non enregistrée"},503);
 }catch(e){console.error("Venezia metrics:",e.name);return json({error:"Statistiques indisponibles"},503)}
}
