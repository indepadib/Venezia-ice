import {getStore} from "@netlify/blobs";
import {getUser,verifyRequestOrigin} from "@netlify/identity";
import {isCatalogAdmin} from "../../server/catalog-auth.mjs";
import {initialSnapshot,readLive,compareWrite,draftKey} from "../../server/catalog-storage.mjs";
import {validateMarketing,marketingSnapshot} from "../../server/marketing.mjs";
import master from "../../data/catalogs/master.json" with {type:"json"};
import books from "../../data/catalogs/store-pricebooks.json" with {type:"json"};
import preview from "../../data/previews/network-menu.json" with {type:"json"};
const initial=initialSnapshot(master,books,preview),origin="https://venezia-ice.netlify.app";
const json=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
export default async function handler(req){
 if(new URL(req.url).origin!==origin)return json({error:"Production uniquement"},403);
 if(!["GET","POST"].includes(req.method))return json({error:"Méthode non autorisée"},405);
 try{
 const user=await getUser();if(!user)return json({error:"Connexion requise"},401);
 if(!isCatalogAdmin(user,Netlify.env.get("VENEZIA_ADMIN_EMAILS")))return json({error:"Droits insuffisants"},403);
 const store=getStore({name:"venezia-catalog-v1",consistency:"strong"}),key="marketing/"+draftKey(user.id);
 const live=await readLive(store,initial),draft=await store.getWithMetadata(key,{type:"json"}),published=live.data.preview.marketing??[];
 if(req.method==="GET")return json({version:live.data.version,draftVersion:draft?.etag??null,draft:draft?.data?.rules??null,draftStale:!!draft?.data&&draft.data.baseVersion!==live.data.version,published,catalog:live.data.preview});
 try{verifyRequestOrigin(req)}catch{return json({error:"Origine refusée"},403)}
 if(req.headers.get("origin")!==origin||!req.headers.get("content-type")?.startsWith("application/json"))return json({error:"Origine ou format refusé"},403);
 const raw=await req.text();if(raw.length>80000)return json({error:"Requête trop volumineuse"},413);
 let payload;try{payload=JSON.parse(raw)}catch{return json({error:"JSON invalide"},400)}
 if(!payload||payload.version!==live.data.version||(payload.draftVersion??null)!==(draft?.etag??null))return json({error:"Version modifiée : rechargez."},409);
 if(payload.action==="save"){
 let rules;try{rules=validateMarketing(payload.rules,live.data.preview)}catch(e){return json({error:e.message},422)}
 const value={version:crypto.randomUUID(),baseVersion:live.data.version,rules};
 const saved=await compareWrite(store,key,value,draft?.etag??null);if(!saved)return json({error:"Brouillon concurrent : rechargez."},409);
 return json({state:"saved",draftVersion:saved.etag,rules});
 }
 if(payload.action==="publish"){
 if(!draft||draft.data.baseVersion!==live.data.version)return json({error:"Enregistrez un brouillon à jour avant publication."},409);
 let rules;try{rules=validateMarketing(draft.data.rules,live.data.preview)}catch(e){return json({error:e.message},422)}
 if(JSON.stringify(rules)===JSON.stringify(published))return json({error:"Aucun changement à publier."},422);
 // Preserve all original product and pricing data in the same atomic live snapshot.
 await store.setJSON("history/"+live.data.version,live.data,{onlyIfNew:true});
 if(!await store.getMetadata("history/"+live.data.version))throw Error("Historique indisponible");
 const next=marketingSnapshot(live.data,rules,crypto.randomUUID(),user.id,new Date().toISOString());
 const saved=await compareWrite(store,"live",next,live.etag);if(!saved)return json({error:"Publication concurrente : rechargez."},409);
 // A draft that matches the published rules is treated as clean on reload.
 return json({state:"published",version:next.version});
 }
 return json({error:"Action inconnue"},400);
 }catch(e){console.error("Venezia marketing:",e.name);return json({error:"Service marketing indisponible. Rechargez pour vérifier l’état."},503)}
}
