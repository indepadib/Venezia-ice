import {createHash,randomUUID} from "node:crypto";
import {prepareRelease} from "./catalog-release.mjs";
export const initialSnapshot=(master,books,preview)=>({version:"initial-"+createHash("sha256").update(JSON.stringify([master,books])).digest("hex"),master,books,preview,publishedAt:null});
export const draftKey=id=>"draft/"+createHash("sha256").update(id).digest("hex");
export async function readLive(store,initial){const entry=await store.getWithMetadata("live",{type:"json"});return {data:entry?.data??initial,etag:entry?.etag??null}}
export async function compareWrite(store,key,value,etag){
 const result=await store.setJSON(key,value,etag?{onlyIfMatch:etag}:{onlyIfNew:true});
 if(!result.modified)return null;
 const observed=await store.getWithMetadata(key,{type:"json"});
 if(!observed||observed.etag!==result.etag||observed.data.version!==value.version)return null;
 return observed;
}
export function makeDraft(live,payload){
 if(payload.version!==live.version)throw Error("Version obsolète : rechargez le catalogue.");
 const release=prepareRelease(live.master,live.books,payload.changes,payload.productChanges??[]);
 return {version:randomUUID(),baseVersion:live.version,changes:payload.changes,productChanges:payload.productChanges??[],count:release.count,savedAt:new Date().toISOString()};
}
export async function publishDraft(store,live,draft,actor){
 if(draft.baseVersion!==live.data.version)throw Error("Catalogue modifié depuis ce brouillon.");
 const release=prepareRelease(live.data.master,live.data.books,draft.changes,draft.productChanges);
 for(const asset of release.assets){const key="photo/"+asset.path.split("/").pop();const bytes=Buffer.from(asset.base64,"base64");await store.set(key,new Blob([bytes],{type:"image/webp"}),{onlyIfNew:true});if(!await store.getMetadata(key))throw Error("Photo non enregistrée");}
 // Save previous version before switching the single active snapshot.
 await store.setJSON("history/"+live.data.version,live.data,{onlyIfNew:true});
 if(!await store.getMetadata("history/"+live.data.version))throw Error("Historique non enregistré");
 const next={version:randomUUID(),master:release.master,books:release.next,preview:{...release.preview,...(live.data.preview.marketing?{marketing:live.data.preview.marketing}:{})},publishedAt:new Date().toISOString(),previousVersion:live.data.version,publishedDraftVersion:draft.version,actor};
 const saved=await compareWrite(store,"live",next,live.etag);
 if(!saved)throw Error("Publication concurrente : rechargez avant de réessayer.");
 return saved.data;
}
