import {getUser,verifyRequestOrigin} from "@netlify/identity";
import {randomUUID} from "node:crypto";
import {prepareRelease} from "../../server/catalog-release.mjs";
import bundledMaster from "../../data/catalogs/master.json" with {type:"json"};
import bundledBooks from "../../data/catalogs/store-pricebooks.json" with {type:"json"};
import {isCatalogAdmin} from "../../server/catalog-auth.mjs";
const REPO="indepadib/Venezia-ice";
const reply=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
async function github(token,path,method="GET",body){
 const r=await fetch("https://api.github.com/repos/"+REPO+path,{method,headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...(body?{"Content-Type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error("GitHub operation failed: "+r.status);
 return r.json();
}
async function readJson(token,path,sha){const f=await github(token,"/contents/"+path+"?ref="+encodeURIComponent(sha));if(f.encoding!=="base64")throw Error("Unexpected encoding");return JSON.parse(Buffer.from(f.content,"base64").toString("utf8"))}
export default async function handler(req){
 if(!["GET","POST"].includes(req.method))return reply({error:"Méthode non autorisée"},405);
 try{
  if(req.method==="POST"){try{verifyRequestOrigin(req)}catch{return reply({error:"Origine refusée"},403)}}
  const user=await getUser();
  if(!user)return reply({error:"Connexion requise"},401);
  if(!isCatalogAdmin(user,Netlify.env.get("VENEZIA_ADMIN_EMAILS")))return reply({error:"Droits insuffisants"},403);
  const token=Netlify.env.get("VENEZIA_RELEASE_GITHUB_TOKEN"),base=Netlify.env.get("VENEZIA_RELEASE_BASE_BRANCH");
  if(!token||!base||base==="main"||base==="master"||!base.startsWith("venezia/")){
   if(req.method==="GET")return reply({version:null,master:bundledMaster,books:bundledBooks,publicationReady:false});
   return reply({error:"Publication non configurée. Exportez le brouillon."},503);
  }
  const ref=await github(token,"/git/ref/heads/"+encodeURIComponent(base)),sha=ref.object.sha;
  const [master,books]=await Promise.all([readJson(token,"data/catalogs/master.json",sha),readJson(token,"data/catalogs/store-pricebooks.json",sha)]);
  if(req.method==="GET")return reply({version:sha,master,books});
  if(!req.headers.get("content-type")?.startsWith("application/json"))return reply({error:"JSON requis"},415);
  const raw=await req.text();if(raw.length>1000000)return reply({error:"Requête trop volumineuse"},413);
  let payload;try{payload=JSON.parse(raw)}catch{return reply({error:"JSON invalide"},400)}
  if(!payload||payload.version!==sha)return reply({error:"Version obsolète : recharger avant de modifier"},409);
  let release;try{release=prepareRelease(master,books,payload.changes,payload.productChanges??[])}catch(e){return reply({error:e.message},422)}
  const parent=await github(token,"/git/commits/"+sha);
  const imageEntries=[];for(const asset of release.assets){const blob=await github(token,"/git/blobs","POST",{content:asset.base64,encoding:"base64"});imageEntries.push({path:asset.path,mode:"100644",type:"blob",sha:blob.sha})}
  const tree=await github(token,"/git/trees","POST",{base_tree:parent.tree.sha,tree:[...imageEntries,{path:"data/catalogs/master.json",mode:"100644",type:"blob",content:JSON.stringify(release.master,null,2)+"\n"},{path:"data/catalogs/store-pricebooks.json",mode:"100644",type:"blob",content:JSON.stringify(release.next,null,2)+"\n"},{path:"data/previews/network-menu.json",mode:"100644",type:"blob",content:JSON.stringify(release.preview)+"\n"}]});
  const commit=await github(token,"/git/commits","POST",{message:"catalog: "+release.count+" changement(s) en brouillon — Venezia admin "+user.id,tree:tree.sha,parents:[sha]});
  const head="venezia/release/"+randomUUID();
  // Branch and preview are saved together; never write directly to production.
  await github(token,"/git/refs","POST",{ref:"refs/heads/"+head,sha:commit.sha});
  try{
   const pr=await github(token,"/pulls","POST",{title:"Venezia — "+release.count+" modification(s) du catalogue",head,base,body:"Brouillon créé par l'administration. Contrôler les écarts avant fusion. Aucune publication automatique.",draft:true});
   return reply({state:"draft",url:pr.html_url,number:pr.number,version:commit.sha},201);
  }catch{return reply({state:"branch-saved",branch:head,version:commit.sha,message:"Brouillon sauvegardé sur GitHub, pull request à ouvrir manuellement."},202)}
 }catch(e){console.error("Venezia release error",e.name);return reply({error:"Service temporairement indisponible"},503)}
}
