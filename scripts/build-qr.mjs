import QRCode from "qrcode";
import {mkdirSync,writeFileSync,statSync,readFileSync} from "node:fs";
import {join} from "node:path";
import {makeMenuRoutes,redirectRules} from "./menu-routes.mjs";
import {makePoster,printPage} from "./poster-art.mjs";
import books from "../data/catalogs/store-pricebooks.json" with {type:"json"};
export async function buildQR(root="dist"){
 const entries=makeMenuRoutes(books.stores);
 for(const e of entries)statSync(join(root,e.legacy.slice(1),"index.html"));
 const dir=join(root,"menus","qr");mkdirSync(dir,{recursive:true});
 const logo=readFileSync(join(root,"Menu-Maarif/brand/venezia-logo.svg"),"utf8");
 for(const e of entries){
  const options={errorCorrectionLevel:"M",margin:4,width:768,color:{dark:"#002919",light:"#f4e5d6"}};
  await QRCode.toFile(join(root,e.png.slice(1)),e.url,options);
  const svg=await QRCode.toString(e.url,{...options,type:"svg"});
  writeFileSync(join(root,e.svg.slice(1)),svg);
  e.poster="/menus/qr/"+e.id+"-affiche.svg";e.print="/menus/qr/"+e.id+"-affiche.html";
  const poster=makePoster(e,logo,svg);writeFileSync(join(root,e.poster.slice(1)),poster);writeFileSync(join(root,e.print.slice(1)),printPage(e,poster));
 }
 const feedback={id:"avis",name:"Avis client · Tous les établissements",url:"https://venezia-ice.netlify.app/avis/",png:"/menus/qr/avis.png",svg:"/menus/qr/avis.svg",poster:"/menus/qr/avis-affiche.svg",print:"/menus/qr/avis-affiche.html"};
 const options={errorCorrectionLevel:"M",margin:4,width:768,color:{dark:"#002919",light:"#f4e5d6"}};
 await QRCode.toFile(join(root,feedback.png.slice(1)),feedback.url,options);
 const feedbackQr=await QRCode.toString(feedback.url,{...options,type:"svg"});writeFileSync(join(root,feedback.svg.slice(1)),feedbackQr);
 const feedbackPoster=makePoster(feedback,logo,feedbackQr);writeFileSync(join(root,feedback.poster.slice(1)),feedbackPoster);writeFileSync(join(root,feedback.print.slice(1)),printPage(feedback,feedbackPoster));
 statSync(join(root,"avis/index.html"));
 writeFileSync(join(dir,"index.json"),JSON.stringify({schemaVersion:1,stores:entries,feedback})+"\n");
 writeFileSync(join(root,"_redirects"),redirectRules(entries));
 console.log("QR generated:",entries.length,"; exact reversible routes:",entries.length*3);
}
