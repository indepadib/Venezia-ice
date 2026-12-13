import test from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {readFileSync} from "node:fs";
import {compileTranslations,fields,locales,productSource} from "../scripts/compile-product-locales.mjs";
const root=new URL("../",import.meta.url);
const read=path=>readFileSync(new URL(path,root),"utf8");
const byLocale=locale=>JSON.parse(read("data/previews/menu-products-"+locale+".json"));
const products=JSON.parse(read("data/previews/network-menu.json")).products;
const ctx={};runInNewContext(read("shared/menu/product-copy.js"),ctx);
const {localizedProductField}=ctx.VeneziaProductCopy;

test("every published product has an exact, complete, source-bound translation in all three languages",()=>{
 for(const locale of locales){
  const dictionary=byLocale(locale);
  assert.equal(Object.keys(dictionary).length,products.length);
  for(const p of products)for(const field of fields){
   const source=productSource(p,field);
   if(!source)assert.equal(dictionary[p.id][field],undefined);
   else{
    assert.equal(dictionary[p.id][field][0],source);
    assert.ok(dictionary[p.id][field][1].trim());
    assert.equal(localizedProductField(p,field,dictionary,locale).lang,locale);
   }
  }
 }
});
test("prices and novel ingredient data never come from translations",()=>{
 const data=byLocale("en"),p=products.find(p=>p.tech?.composition);
 const updated={...p,price:8,tech:{...p.tech,composition:"Nouvelle recette : demander confirmation.",allergens:"Soja"}};
 assert.equal(localizedProductField(updated,"name",data,"en").lang,"en");
 for(const field of ["composition","allergens"]){
  assert.equal(localizedProductField(updated,field,data,"en").value,updated.tech[field]);
  assert.equal(localizedProductField(updated,field,data,"en").lang,"fr");
 }
 assert.equal(localizedProductField(updated,"price",data,"en").value,"");
});
test("compilation rejects invented ingredients and missing fields",()=>{
 const p={id:"demo",name:"Nom",description:"",tech:{composition:"",allergens:""}};
 assert.throws(()=>compileTranslations([p],{demo:{name:"Food",allergens:"nuts"}},"en"),/inventée/);
 assert.throws(()=>compileTranslations([p],{demo:{}},"en"),/absent/);
});
