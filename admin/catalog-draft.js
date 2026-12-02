"use strict";
(() => {
const $=id=>document.getElementById(id);
const node=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
const normalize=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
let master,books,dirty=false;
function current(){return books.stores.find(s=>s.id===$("store").value)}
function status(){const s=current(),rows=Object.values(s.listings);$("summary").textContent=rows.filter(r=>r.visible).length+" / "+master.products.length+" articles visibles · "+rows.filter(r=>r.price===null).length+" tarifs manquants";$("dirty").textContent=dirty?"Brouillon modifié — non publié":"Aucune modification"}
function change(){dirty=true;status()}
function render(){
 const s=current(),q=normalize($("query").value).trim(),mode=$("filter").value,category=$("category").value;
 const frag=document.createDocumentFragment();
 for(const p of master.products){const listing=s.listings[p.id];if(!listing)continue;
 if(q&&!normalize([p.name,p.id,p.barcode].join(" ")).includes(q))continue;
 if(category&&p.categoryId!==category)continue;
 if(mode==="visible"&&!listing.visible||mode==="hidden"&&listing.visible||mode==="missing"&&listing.price!==null)continue;
 const tr=node("tr"),name=node("td",p.name),code=node("small",p.id);name.append(node("br"),code);
 const priceCell=node("td"),price=node("input");price.type="number";price.min="0";price.step="0.01";price.value=listing.price??"";price.setAttribute("aria-label","Prix "+p.name);
 price.addEventListener("change",()=>{const n=price.value===""?null:Number(price.value);if(n!==null&&(!Number.isFinite(n)||n<0)){price.value=listing.price??"";return}listing.price=n;if(n===null)listing.visible=false;change();render()});
 priceCell.append(price);
 const visCell=node("td"),vis=node("input");vis.type="checkbox";vis.checked=listing.visible;vis.disabled=listing.price===null;vis.setAttribute("aria-label","Afficher "+p.name);
 vis.addEventListener("change",()=>{listing.visible=vis.checked;change();if(mode!=="all")render()});visCell.append(vis);
 tr.append(name,priceCell,visCell);frag.append(tr);
 }
 $("rows").replaceChildren(frag);status();
}
function exportDraft(){const payload={...books,stores:books.stores.map(s=>({...s,listings:s.listings}))};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)+"\n"],{type:"application/json"}));const a=node("a");a.href=url;a.download="store-pricebooks.draft.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function load(){
 try{const responses=await Promise.all([fetch("../data/catalogs/master.json"),fetch("../data/catalogs/store-pricebooks.json")]);if(responses.some(r=>!r.ok))throw Error("Chargement impossible");
 [master,books]=await Promise.all(responses.map(r=>r.json()));
 for(const s of books.stores){const o=node("option",s.name);o.value=s.id;$("store").append(o)}
 for(const c of master.categories){const o=node("option",c.name);o.value=c.id;$("category").append(o)}
 for(const id of ["store","filter","category"])$(id).addEventListener("change",render);
 $("query").addEventListener("input",render);$("export").addEventListener("click",exportDraft);$("export").disabled=false;render();
 window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue=""}});
 }catch(e){$("summary").textContent="Catalogue indisponible";console.error(e)}
}
load();
})();