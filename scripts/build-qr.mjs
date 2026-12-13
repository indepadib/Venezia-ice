import QRCode from "qrcode";
import {mkdirSync,writeFileSync,statSync,readFileSync} from "node:fs";
import {join} from "node:path";
import {makeMenuRoutes,redirectRules,origin} from "./menu-routes.mjs";
import {makeEasel,easelPage,makeMaarifFeedbackFace,maarifFeedbackPath,maarifA4} from "./maarif-easel.mjs";
import {makePoster,printPage} from "./poster-art.mjs";
import books from "../data/catalogs/store-pricebooks.json" with {type:"json"};
export async function buildQR(root="dist"){
 const entries=makeMenuRoutes(books.stores);
 for(const e of entries)statSync(join(root,e.legacy.slice(1),"index.html"));
 const dir=join(root,"menus","qr");mkdirSync(dir,{recursive:true});
 const logo=readFileSync(join(root,"Menu-Maarif/brand/venezia-logo.svg"),"utf8");
 let maarifPoster;
 for(const e of entries){
  const options={errorCorrectionLevel:"M",margin:4,width:768,color:{dark:"#002919",light:"#f4e5d6"}};
  await QRCode.toFile(join(root,e.png.slice(1)),e.url,options);
  const svg=await QRCode.toString(e.url,{...options,type:"svg"});
  writeFileSync(join(root,e.svg.slice(1)),svg);
  e.poster="/menus/qr/"+e.id+"-affiche.svg";e.print="/menus/qr/"+e.id+"-affiche.html";
  const poster=makePoster(e,logo,svg);if(e.id==="maarif")maarifPoster=poster;writeFileSync(join(root,e.poster.slice(1)),poster);writeFileSync(join(root,e.print.slice(1)),printPage(e,poster));
 }
 const feedback={id:"avis",name:"Avis client · Tous les établissements",url:origin+"/avis/",png:"/menus/qr/avis.png",svg:"/menus/qr/avis.svg",poster:"/menus/qr/avis-affiche.svg",print:"/menus/qr/avis-affiche.html"};
 const options={errorCorrectionLevel:"M",margin:4,width:768,color:{dark:"#002919",light:"#f4e5d6"}};
 await QRCode.toFile(join(root,feedback.png.slice(1)),feedback.url,options);
 const feedbackQr=await QRCode.toString(feedback.url,{...options,type:"svg"});writeFileSync(join(root,feedback.svg.slice(1)),feedbackQr);
 const feedbackPoster=makePoster(feedback,logo,feedbackQr);writeFileSync(join(root,feedback.poster.slice(1)),feedbackPoster);writeFileSync(join(root,feedback.print.slice(1)),printPage(feedback,feedbackPoster));
 const maarif=entries.find(e=>e.id==="maarif");
 if(!maarif||!maarifPoster)throw Error("Affiche originale Maârif absente");
 const snackPhotos=["crepe-pistachio-e634cd","milkshake-pistachio-888b40"].map(name=>
  "data:image/webp;base64,"+readFileSync(join(root,"Menu-Maarif","Images","visuels-20261201",name+".webp")).toString("base64"));
 statSync(join(root,maarifA4.slice(1)));
 maarif.pdfA4=maarifA4;
 maarif.poster="/menus/qr/maarif-affiche.svg";
 const verso="/menus/qr/maarif-affiche-verso.svg";
 writeFileSync(join(root,maarif.poster.slice(1)),makeEasel(maarifPoster,snackPhotos));
 const maarifFeedbackQr=await QRCode.toString(origin+maarifFeedbackPath,{...options,type:"svg"});
 writeFileSync(join(root,verso.slice(1)),makeMaarifFeedbackFace(logo,maarifFeedbackQr));
 writeFileSync(join(root,maarif.print.slice(1)),easelPage(maarif.poster,verso));
 statSync(join(root,"avis/index.html"));
 writeFileSync(join(dir,"index.json"),JSON.stringify({schemaVersion:1,stores:entries,feedback})+"\n");
 writeFileSync(join(root,"_redirects"),redirectRules(entries));
 console.log("QR generated:",entries.length);
 return entries;
}
