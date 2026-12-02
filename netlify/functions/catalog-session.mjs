import {getUser,login,logout,verifyRequestOrigin} from "@netlify/identity";
import {isCatalogAdmin} from "../../server/catalog-auth.mjs";
const reply=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
export default async function handler(req){
 try{
  if(req.method==="GET"){
   const user=await getUser();
   return reply({authenticated:!!user,authorized:isCatalogAdmin(user,Netlify.env.get("VENEZIA_ADMIN_EMAILS")),email:user?.email??null});
  }
  if(req.method!=="POST")return reply({error:"Méthode non autorisée"},405);
  try{verifyRequestOrigin(req)}catch{return reply({error:"Origine refusée"},403)}
  if(!req.headers.get("content-type")?.startsWith("application/json"))return reply({error:"JSON requis"},415);
  const raw=await req.text();if(raw.length>8192)return reply({error:"Requête trop volumineuse"},413);
  let body;try{body=JSON.parse(raw)}catch{return reply({error:"JSON invalide"},400)}
  if(body?.action==="logout"){await logout();return reply({authenticated:false})}
  if(body?.action!=="login"||typeof body.email!=="string"||typeof body.password!=="string"||!body.email.trim()||!body.password||body.email.length>254||body.password.length>1024)return reply({error:"Identifiants invalides"},400);
  try{await login(body.email.trim(),body.password)}catch{return reply({error:"Connexion refusée"},401)}
  return reply({authenticated:true});
 }catch{return reply({error:"Service de connexion indisponible"},503)}
}
