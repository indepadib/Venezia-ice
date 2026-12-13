import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {join} from "node:path";

export const locales=["en","es","ar"];
export const fields=["name","description","composition","contains","allergens"];
export function productSource(product,field){
 const value=field==="name"||field==="description"?product[field]:product.tech?.[field];
 return typeof value==="string"?value.trim():"";
}
export function compileTranslations(products,input,lang){
 const output={};
 const ids=new Set(products.map(p=>p.id));
 if(Object.keys(input).length!==ids.size||Object.keys(input).some(id=>!ids.has(id)))throw Error(lang+": les identifiants ne concordent pas");
 for(const p of products){
  output[p.id]={};
  for(const field of fields){
   const source=productSource(p,field),value=input[p.id]?.[field]?.trim();
   if(!source){if(value)throw Error(lang+" : donnée inventée "+p.id+" / "+field);continue}
   if(!value)throw Error(lang+" : texte absent "+p.id+" / "+field);
   output[p.id][field]=[source,value];
  }
 }
 return output;
}
if(process.argv[1]?.endsWith("/compile-product-locales.mjs")){
 const [sourceDir,targetDir]=process.argv.slice(2);
 const j=JSON.parse(readFileSync("data/previews/network-menu.json","utf8"));
 mkdirSync(targetDir,{recursive:true});
 for(const lang of locales){
  const input=JSON.parse(readFileSync(join(sourceDir,"vene-full-"+lang+".json"),"utf8"));
  const translations=compileTranslations(j.products,input,lang);
  writeFileSync(join(targetDir,"menu-products-"+lang+".json"),JSON.stringify(translations)+"\n");
  console.log(lang,Object.fromEntries(fields.map(field=>[field,Object.values(translations).filter(attrs=>Object.hasOwn(attrs,field)).length])));
 }
}
