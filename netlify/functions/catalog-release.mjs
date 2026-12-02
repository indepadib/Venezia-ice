import {getUser,verifyRequestOrigin} from "@netlify/identity";
import {getStore} from "@netlify/blobs";
import {isCatalogAdmin} from "../../server/catalog-auth.mjs";
import {initialSnapshot,draftKey,readLive,compareWrite,makeDraft,publishDraft} from "../../server/catalog-storage.mjs";
import master from "../../data/catalogs/master.json" with {type:"json"};
import books from "../../data/catalogs/store-pricebooks.json" with {type:"json"};
import preview from "../../data/previews/network-menu.json" with {type:"json"};
const initial=initialSnapshot(master,books,preview);
const reply=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
export default async function handler(req){
 if(!["GET","POST"].includes(req.method))return reply({error:"Méthode non autorisée"},405);
 try{
 const user=await getUser();if(!user)return reply({error:"Connexion requise"},401);
 if(!isCatalogAdmin(user,Netlify.env.get("VENEZIA_ADMIN_EMAILS")))return reply({error:"Droits insuffisants"},403);
 const production=new URL(req.url).hostname==="venezia-ice.netlify.app";
 if(!production){if(req.method==="GET")return reply({master,books,version:null,publicationReady:false});return reply({error:"Publication réservée au domaine de production"},403)}
 const store=getStore({name:"venezia-catalog-v1",consistency:"strong"}),key=draftKey(user.id);
 const live=await readLive(store,initial),draft=await store.getWithMetadata(key,{type:"json"});
 if(req.method==="GET")return reply({master:live.data.master,books:live.data.books,version:live.data.version,publishedAt:live.data.publishedAt,publicationReady:true,draftVersion:draft?.etag??null,draft:draft?.data?.count&&draft.data.version!==live.data.publishedDraftVersion?draft.data:null,draftStale:!!draft?.data?.count&&draft.data.version!==live.data.publishedDraftVersion&&draft.data.baseVersion!==live.data.version});
 try{verifyRequestOrigin(req)}catch{return reply({error:"Origine refusée"},403)}
 if(req.headers.get("origin")!==new URL(req.url).origin)return reply({error:"Origine refusée"},403);
 if(!req.headers.get("content-type")?.startsWith("application/json"))return reply({error:"JSON requis"},415);
 const raw=await req.text();if(raw.length>1000000)return reply({error:"Requête trop volumineuse"},413);
 let payload;try{payload=JSON.parse(raw)}catch{return reply({error:"JSON invalide"},400)}
 if(!payload||payload.version!==live.data.version||(payload.draftVersion??null)!==(draft?.etag??null))return reply({error:"Catalogue ou brouillon modifié. Rechargez avant de continuer."},409);
 if(payload.action==="discard"){
 const value={version:crypto.randomUUID(),baseVersion:live.data.version,changes:[],productChanges:[],count:0,savedAt:new Date().toISOString()};
 const saved=await compareWrite(store,key,value,draft?.etag??null);if(!saved)return reply({error:"Brouillon modifié simultanément. Rechargez."},409);
 return reply({state:"discarded",draftVersion:saved.etag});
 }
 if(payload.action==="save"){
 let value;try{value=makeDraft(live.data,payload)}catch(e){return reply({error:e.message},422)}
 const saved=await compareWrite(store,key,value,draft?.etag??null);if(!saved)return reply({error:"Brouillon modifié simultanément. Rechargez."},409);
 return reply({state:"draft",draftVersion:saved.etag,savedAt:value.savedAt},201);
 }
 if(payload.action==="publish"){
 if(!draft?.data?.count||draft.data.version===live.data.publishedDraftVersion||draft.data.baseVersion!==live.data.version)return reply({error:"Enregistrez un brouillon à jour avant publication."},409);
 const published=await publishDraft(store,live,draft.data,user.id);
 return reply({state:"published",version:published.version,publishedAt:published.publishedAt});
 }
 return reply({error:"Action inconnue"},400);
 }catch(e){console.error("Venezia catalog storage:",e.name);return reply({error:"Service de sauvegarde indisponible ou modification concurrente. Aucune confirmation de publication : rechargez le catalogue."},503)}
}
