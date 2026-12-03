import test from "node:test";
import assert from "node:assert/strict";
import {prepareRelease} from "../server/catalog-release.mjs";
import {readFileSync} from "node:fs";
const load=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const master=load("data/catalogs/master.json"),books=load("data/catalogs/store-pricebooks.json");
const id="petit-dejeuner-brunch-brunch-bien-etre";
const store="maarif",row=books.stores.find(s=>s.id===store).listings[id];
const change=(patch={})=>({store,id,price:row.price+1,visible:row.visible,...patch});
test("price changes only affect selected store and never mutate input",()=>{
 const before=JSON.stringify(books),r=prepareRelease(master,books,[change()]);
 assert.equal(r.next.stores.find(s=>s.id===store).listings[id].price,row.price+1);
 for(const s of books.stores.filter(s=>s.id!==store))assert.deepEqual(r.next.stores.find(n=>n.id===s.id),s);
 assert.equal(JSON.stringify(books),before);assert.equal(r.preview.stores.find(s=>s.id===store).prices[id],row.price+1);
});
test("hidden products are retained in master but not local public prices",()=>{
 const r=prepareRelease(master,books,[change({price:row.price,visible:false})]);
 assert.equal(r.next.stores.find(s=>s.id===store).listings[id].visible,false);
 assert.equal(Object.hasOwn(r.preview.stores.find(s=>s.id===store).prices,id),false);
 assert.ok(r.preview.products.some(p=>p.id===id));assert.equal(r.preview.products.length,261);
});
test("personnel never enters customer projection",()=>{
 const r=prepareRelease(master,books,[change()]);
 assert.ok(!r.preview.sections.some(s=>s.id==="personnel"));
 assert.ok(!r.preview.products.some(p=>p.id.startsWith("personnel-")));
 for(const s of r.preview.stores)assert.ok(!Object.keys(s.prices).some(id=>id.startsWith("personnel-")));
});
test("reject negative, missing, non-numeric and overprecise prices",()=>{
 for(const price of [-1,null,"30",1.001,Infinity])assert.throws(()=>prepareRelease(master,books,[change({price,visible:true})]));
});
test("reject unknown store/product, duplicates and no-op",()=>{
 for(const c of [change({store:"invalid"}),change({id:"invalid"}),change({price:row.price})])assert.throws(()=>prepareRelease(master,books,[c]));
 assert.throws(()=>prepareRelease(master,books,[change(),change()]));
});
test("reject activation of hidden personnel product",()=>{
 const internal=master.products.find(p=>p.id.startsWith("personnel-"));
 assert.equal(books.stores.find(s=>s.id===store).listings[internal.id].visible,false);
 assert.throws(()=>prepareRelease(master,books,[change({id:internal.id,price:10,visible:true})]));
});

test("content-only edit updates master and public projection without changing tariffs",()=>{const before=JSON.stringify(master);const result=prepareRelease(master,books,[],[{id,description:"Description révisée"}]);assert.equal(result.master.products.find(p=>p.id===id).description,"Description révisée");assert.equal(result.preview.products.find(p=>p.id===id).description,"Description révisée");assert.deepEqual(result.next,books);assert.equal(JSON.stringify(master),before);assert.equal(result.count,1)});
test("reject internal products, unknown fields, invalid strings and duplicates",()=>{const internal=master.products.find(p=>p.id.startsWith("personnel-"));for(const edit of [{id:internal.id,name:"Interne"},{id,image:"https://example.com/x.webp"},{id,name:""},{id,description:7},{id:"unknown",name:"x"}])assert.throws(()=>prepareRelease(master,books,[],[edit]));assert.throws(()=>prepareRelease(master,books,[],[{id,name:"Test"},{id,description:"Test"}]))});
test("technical edits require documented source and preserve unrelated fields",()=>{const p=master.products.find(p=>!p.tech?.source&&!p.id.startsWith("personnel-"));assert.ok(p);assert.throws(()=>prepareRelease(master,books,[],[{id:p.id,composition:"Composition"}]));const result=prepareRelease(master,books,[],[{id:p.id,composition:"Composition",source:"Fiche cuisine"}]);assert.equal(result.preview.products.find(x=>x.id===p.id).tech.composition,"Composition");assert.equal(result.master.products.find(x=>x.id===p.id).barcode,p.barcode)});

test("merchandising flags are explicit and private sales evidence stays private",()=>{const r=prepareRelease(master,books,[],[{id,badge:"new"}]);assert.equal(r.preview.products.find(p=>p.id===id).badge,"new");assert.throws(()=>prepareRelease(master,books,[],[{id,badge:"top"}]));assert.throws(()=>prepareRelease(master,books,[],[{id,badge:"invented"}]));const t=prepareRelease(master,books,[],[{id,badge:"top",badgeSource:"Validated sales period"}]);assert.equal(t.preview.products.find(p=>p.id===id).badge,"top");assert.equal(t.preview.products.find(p=>p.id===id).badgeSource,undefined);assert.deepEqual(t.next,books);});
