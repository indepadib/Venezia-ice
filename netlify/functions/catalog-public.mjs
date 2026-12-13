import {getStore} from "@netlify/blobs";
import preview from "../../data/previews/network-menu.json" with {type:"json"};
const productionHosts=new Set(["venezia-ice.ma","www.venezia-ice.ma","venezia-ice.netlify.app"]);
export default async function handler(req){
 if(req.method!=="GET")return new Response(null,{status:405});
 try{
 const live=productionHosts.has(new URL(req.url).hostname)?await getStore({name:"venezia-catalog-v1",consistency:"strong"}).get("live",{type:"json"}):null;
 return Response.json(live?.preview??preview,{headers:{"Cache-Control":"public, max-age=0, must-revalidate","Netlify-CDN-Cache-Control":"public, s-maxage=15","X-Content-Type-Options":"nosniff"}});
 }catch{return Response.json({error:"Carte temporairement indisponible"},{status:503,headers:{"Cache-Control":"no-store"}})}
}
