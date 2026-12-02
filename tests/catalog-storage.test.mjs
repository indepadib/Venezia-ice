import test from "node:test";
import assert from "node:assert/strict";
import {initialSnapshot,compareWrite,makeDraft,publishDraft,readLive} from "../server/catalog-storage.mjs";
import {readFileSync} from "node:fs";
const load=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const initial=initialSnapshot(load("data/catalogs/master.json"),load("data/catalogs/store-pricebooks.json"),load("data/previews/network-menu.json"));
class MemoryStore{
 entries=new Map();counter=0;
 async getWithMetadata(k){return this.entries.get(k)||null}
 async getMetadata(k){return this.entries.get(k)||null}
 async setJSON(k,value,o={}){const old=this.entries.get(k);if(o.onlyIfNew&&old||o.onlyIfMatch&&old?.etag!==o.onlyIfMatch)return {modified:false};const etag=String(++this.counter);this.entries.set(k,{data:structuredClone(value),etag});return {modified:true,etag}}
}
const id=initial.master.products[0].id,price=initial.books.stores[0].listings[id].price;
const draft=()=>makeDraft(initial,{version:initial.version,changes:[{store:"maarif",id,price:price+1,visible:true}]});
test("draft persists with conditional overwrite",async()=>{const s=new MemoryStore(),d=draft();const saved=await compareWrite(s,"draft/test",d,null);assert.ok(saved);assert.equal(await compareWrite(s,"draft/test",draft(),null),null);assert.equal((await s.getWithMetadata("draft/test")).data.version,d.version)});
test("publishing creates version, preserves previous snapshot and changes only target store",async()=>{const s=new MemoryStore();const before=await readLive(s,initial);const live=await publishDraft(s,before,draft(),"test");assert.equal(live.preview.stores[0].prices[id],price+1);assert.equal((await s.getWithMetadata("history/"+initial.version)).data.version,initial.version);assert.equal((await readLive(s,initial)).data.version,live.version);assert.deepEqual(live.books.stores.slice(1),initial.books.stores.slice(1));await assert.rejects(()=>publishDraft(s,before,draft(),"test"))});
test("obsolete source versions rejected",()=>{assert.throws(()=>makeDraft(initial,{version:"stale",changes:[]}))});
