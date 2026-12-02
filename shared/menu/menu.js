"use strict";
(() => {
const $=id=>document.getElementById(id);
const norm=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
const fmt=new Intl.NumberFormat("fr-MA",{maximumFractionDigits:2});
let data,selected="all";
function validate(d){
 if(d.currency!=="MAD"||!Array.isArray(d.sections)||!Array.isArray(d.categories))throw Error("Format catalogue invalide");
 const ids=new Set(),sections=new Set(d.sections.map(s=>s.id));
 for(const c of d.categories){
  if(!sections.has(c.sectionId)||!Array.isArray(c.items))throw Error("Catégorie invalide");
  for(const i of c.items){
   if(ids.has(i.id)||!i.name||typeof i.description!=="string"||!Number.isFinite(i.price)||i.price<0)throw Error("Produit invalide");
   ids.add(i.id);
  }
 }
 if(d.verification&&ids.size!==d.verification.count)throw Error("Nombre de produits incohérent");
}
function nav(){
 const all=[{id:"all",name:"Toute la carte"},...data.sections.filter(s=>data.categories.some(c=>c.sectionId===s.id&&c.items.length))];
 $("univers").replaceChildren(...all.map(s=>{
 const b=el("button","",s.name);b.type="button";b.setAttribute("aria-pressed",String(selected===s.id));
 b.addEventListener("click",()=>{selected=s.id;nav();render();if(document.body.dataset.network==="true")$("menu-start")?.scrollIntoView({block:"start"});});return b;
 }));
}
function product(i){
 const card=el("article","product");
 // Do not request missing assets while the approved photographs await transfer.
 if(/^\/Menu-Maarif\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image)||data.assetsReady===true&&/^\.\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image)){
  const img=el("img");img.loading="lazy";img.decoding="async";img.alt=i.name;img.src=i.image.startsWith("/")?i.image:data.imageRoot+i.image.slice(2);
  img.addEventListener("error",()=>{img.remove();card.classList.add("no-photo")},{once:true});card.append(img);
 }
 if(!card.querySelector("img"))card.classList.add("no-photo");const body=el("div","content");body.append(el("h4","",i.name));if(i.description)body.append(el("p","",i.description));body.append(el("span","price",fmt.format(i.price)+" DH"));if(i.tech){const details=el("details","product-details");details.append(el("summary","","Composition et informations"));if(i.tech.composition)details.append(el("p","",i.tech.composition));if(i.tech.contains)details.append(el("p","","Ingrédients mentionnés : "+i.tech.contains));details.append(el("p","",i.tech.allergens?"Allergènes renseignés : "+i.tech.allergens:"Allergènes non renseignés — demandez confirmation à notre équipe."));if(i.tech.source?.includes("recette non détaillée"))details.append(el("p","","Recette détaillée non disponible."));body.append(details)}card.append(body);return card;
}
function render(){
 const q=norm($("search").value).trim();let count=0;const frag=document.createDocumentFragment();
 for(const s of data.sections){
  if(selected!=="all"&&selected!==s.id)continue;
  const section=el("section","universe");section.append(el("h2","",s.name),el("p","subtitle",s.subtitle));
  let sectionCount=0;
  for(const c of data.categories.filter(c=>c.sectionId===s.id)){
   const items=c.items.filter(i=>!q||norm([i.name,i.description,c.name,s.name].join(" ")).includes(q));
   if(!items.length)continue;
   const category=el("div","category"),grid=el("div","products");grid.append(...items.map(product));category.append(el("h3","",c.name),grid);section.append(category);sectionCount+=items.length;
  }
  if(sectionCount){frag.append(section);count+=sectionCount;}
 }
 $("menu").replaceChildren(frag);$("status").textContent=count?count+" produit"+(count>1?"s":""):"Aucun produit ne correspond à votre recherche.";
}
function initNetwork(source){
 if(source.schemaVersion!==1||!Array.isArray(source.products)||!Array.isArray(source.stores)||!Array.isArray(source.categories)||!Array.isArray(source.sections))throw Error("Catalogue réseau invalide");
 const index=new Map(source.products.map(p=>[p.id,p]));
 if(index.size!==source.products.length||new Set(source.stores.map(s=>s.id)).size!==source.stores.length)throw Error("Identifiants dupliqués");
 const picker=$("store-picker");
 for(const s of source.stores){const o=el("option","",s.name);o.value=s.id;picker.append(o)}
 const requested=new URLSearchParams(location.search).get("store")||"maarif";
 if(!source.stores.some(s=>s.id===requested))throw Error("Établissement inconnu");
 picker.value=requested;
 function openStore(id){
  const store=source.stores.find(s=>s.id===id);if(!store)throw Error("Établissement inconnu");
  const items=new Map();for(const [pid,price] of Object.entries(store.prices)){
   const p=index.get(pid);if(!p||!Number.isFinite(price)||price<0)throw Error("Tarif invalide");
   if(!items.has(p.categoryId))items.set(p.categoryId,[]);
   items.get(p.categoryId).push({...p,price});
  }
  data={currency:source.currency,sections:source.sections,categories:source.categories.map(c=>({...c,items:items.get(c.id)||[]})),verification:{count:Object.keys(store.prices).length}};
  validate(data);selected="all";$("search").value="";$("store-label").textContent=store.name;$("store-eyebrow").textContent=store.name;document.title="Venezia — "+store.name+" · Carte";nav();render();feature(store, index);$("wifi-button").hidden=store.id!=="maarif";
 }
 openStore(requested);
 picker.addEventListener("change",()=>{try{openStore(picker.value);const url=new URL(location.href);url.searchParams.set("store",picker.value);history.replaceState(null,"",url)}catch(e){$("menu").replaceChildren();$("status").textContent="La carte est temporairement indisponible.";console.error(e)}});
}
function feature(store,index){
 const ids=["petit-dejeuner-brunch-brunch-bien-etre","glaces-cremes-glacees-boule-de-glace-pistache","gourmandise-desserts-fondant-gourmet","boissons-chaudes-specialites-spanish-latte","boissons-fraiches-jus-frais-jus-orange-presse"];
 const area=$("featured");area.replaceChildren();
 for(const id of ids){if(!Object.hasOwn(store.prices,id))continue;const p=index.get(id);if(!p?.image)continue;const card=el("button","feature-card");card.type="button";const img=el("img");img.src=p.image;img.alt="";img.loading="lazy";img.decoding="async";img.addEventListener("error",()=>img.remove(),{once:true});const info=el("span","feature-info");info.append(el("span","",p.name),el("strong","",fmt.format(store.prices[id])+" DH"));card.append(img,info);card.addEventListener("click",()=>{selected="all";$("search").value=p.name;nav();render();$("menu-start").scrollIntoView({block:"start"})});area.append(card)}
 $("feature-section").hidden=!area.children.length;
}
function bindNetwork(){
 const go=id=>{selected=id;$("search").value="";nav();render();$("menu-start").scrollIntoView({block:"start"})};
 $("explore").addEventListener("click",()=>go("all"));$("glaces").addEventListener("click",()=>go("glaces"));
 $("reset").addEventListener("click",()=>{selected="all";$("search").value="";nav();render();window.scrollTo({top:0,behavior:"smooth"})});
 $("discover").addEventListener("click",()=>$("feature-section").scrollIntoView({block:"start"}));
 $("wifi-button").addEventListener("click",()=>$("wifi").showModal());$("wifi-close").addEventListener("click",()=>$("wifi").close());
}
async function init(){try{
 const response=await fetch(document.body.dataset.catalog,{cache:"no-cache"});if(!response.ok)throw Error("HTTP "+response.status);
 const source=await response.json();
 if(document.body.dataset.network==="true"){initNetwork(source);bindNetwork();}else{data=source;validate(data);nav();render();}
 $("search").addEventListener("input",render);
 }catch(e){$("status").textContent="La carte est temporairement indisponible.";console.error(e);}
}
init();
})();