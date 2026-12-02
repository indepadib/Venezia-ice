import {getStore} from "@netlify/blobs";
export default async function handler(req){
 if(req.method!=="GET")return new Response(null,{status:405});
 const file=new URL(req.url).searchParams.get("file");
 if(!file||!/^[a-f0-9]{64}\.webp$/.test(file))return new Response(null,{status:404});
 try{const bytes=await getStore({name:"venezia-catalog-v1",consistency:"strong"}).get("photo/"+file,{type:"arrayBuffer"});
 if(!bytes)return new Response(null,{status:404});
 return new Response(bytes,{headers:{"Content-Type":"image/webp","Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff"}})
 }catch{return new Response(null,{status:503})}
}
