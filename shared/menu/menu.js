"use strict";
(() => {
const $=id=>document.getElementById(id);
const norm=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
const fmt=new Intl.NumberFormat("fr-MA",{maximumFractionDigits:2});
let data,selected="all",activeCategory="all",currentStore=null,searchTimer=0,compact=false;
const network=document.body.dataset.network==="true";
let selection=new Map(),storeProducts=new Map();
const reduceMotion=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function goMenu(){ $("menu-start")?.scrollIntoView({block:"start",behavior:reduceMotion()?"instant":"smooth"}); }
function selectUniverse(id){clearTimeout(searchTimer);selected=id;activeCategory="all";nav();render();if(network)goMenu();}
function searchTokens(value){return norm(value).trim().split(/[^a-z0-9]+/).filter(Boolean);}
function matches(item,category,section,tokens){const hay=norm([item.name,item.description,category.name,section.name].join(" "));return tokens.every(t=>hay.includes(t));}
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
 const univers=$("univers"),scroll=univers.scrollLeft,focused=univers.contains(document.activeElement);
 univers.replaceChildren(...all.map(s=>{
 const b=el("button","",s.name);b.type="button";b.setAttribute("aria-pressed",String(selected===s.id));
 b.addEventListener("click",()=>selectUniverse(s.id));return b;
 }));
 univers.scrollLeft=scroll;const active=univers.querySelector('[aria-pressed="true"]');if(active){if(focused)active.focus({preventScroll:true});const a=active.getBoundingClientRect(),n=univers.getBoundingClientRect();if(a.left<n.left||a.right>n.right)univers.scrollLeft+=a.left-n.left-(n.width-a.width)/2;}
 if(network){const area=$("subcategories");if(area){const cats=data.categories.filter(c=>c.sectionId===selected&&c.items.length);area.hidden=selected==="all"||cats.length<2;area.replaceChildren();if(!area.hidden){for(const c of [{id:"all",name:"Tout"},...cats]){const b=el("button","",c.name);b.type="button";b.setAttribute("aria-pressed",String(activeCategory===c.id));b.addEventListener("click",()=>{activeCategory=c.id;nav();render();goMenu()});area.append(b)}}}}
}
function product(i){
 const card=el("article","product");
 // Do not request missing assets while the approved photographs await transfer.
 if(/^\/Menu-Maarif\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image)||data.assetsReady===true&&/^\.\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image)){
  const img=el("img");img.loading="lazy";img.decoding="async";img.width=1200;img.height=900;img.alt=i.name;img.src=i.image.startsWith("/")?i.image:data.imageRoot+i.image.slice(2);
  img.addEventListener("error",()=>{if(network){img.closest(".product-media")?.remove()}else img.remove();card.classList.add("no-photo")},{once:true});if(network){const media=el("button","product-media");media.type="button";media.setAttribute("aria-label","Voir "+i.name);media.append(img);media.addEventListener("click",()=>showProduct(i));card.append(media)}else card.append(img);
 }
 if(!card.querySelector("img"))card.classList.add("no-photo");const body=el("div","content");const title=el("h4","",i.name),price=el("span","price",fmt.format(i.price)+" DH");if(network){const line=el("div","product-title-line");line.append(title,price);body.append(line)}else body.append(title);if(i.description)body.append(el("p","",i.description));if(!network)body.append(price);if(network){const b=el("button","view-product","Détails");b.type="button";b.addEventListener("click",()=>showProduct(i));const actions=el("div","product-actions");actions.append(b,selectButton(i));body.append(actions)}else if(i.tech){const details=el("details","product-details");details.append(el("summary","","Composition et informations"));if(i.tech.composition)details.append(el("p","",i.tech.composition));if(i.tech.contains)details.append(el("p","","Ingrédients mentionnés : "+i.tech.contains));details.append(el("p","",i.tech.allergens?"Allergènes renseignés : "+i.tech.allergens:"Allergènes non renseignés — demandez confirmation à notre équipe."));if(i.tech.source?.includes("recette non détaillée"))details.append(el("p","","Recette détaillée non disponible."));body.append(details)}card.append(body);return card;
}
function render(){
 const tokens=searchTokens($("search").value);let count=0;const frag=document.createDocumentFragment();
 for(const s of data.sections){
  if(selected!=="all"&&selected!==s.id)continue;
  const section=el("section","universe");const heading=el("h2","",s.name);if(network){const header=el("div","universe-header");header.append(heading,el("p","subtitle",s.subtitle));section.append(header)}else section.append(heading,el("p","subtitle",s.subtitle));
  let sectionCount=0;
  for(const c of data.categories.filter(c=>c.sectionId===s.id)){
   if(activeCategory!=="all"&&c.id!==activeCategory)continue;
   const items=c.items.filter(i=>matches(i,c,s,tokens));
   if(!items.length)continue;
   const category=el("div","category"),grid=el("div","products");grid.append(...items.map(product));const heading=el("h3","",c.name);if(network)heading.append(el("span","category-count",String(items.length)));category.append(heading,grid);section.append(category);sectionCount+=items.length;
  }
  if(sectionCount){frag.append(section);count+=sectionCount;}
 }
 if(!count&&network){const empty=el("div","empty-menu");empty.append(el("h3","","Aucun résultat"),el("p","","Essayez un autre mot-clé ou retrouvez toute la carte."));const b=el("button","outline","Voir toute la carte");b.type="button";b.addEventListener("click",()=>{$("search").value="";selectUniverse("all");syncSearch()});empty.append(b);frag.append(empty)}
 $("menu").replaceChildren(frag);$("status").textContent=count?count+" produit"+(count>1?"s":""):"Aucun résultat";
}
function initNetwork(source){
 if(source.schemaVersion!==1||!Array.isArray(source.products)||!Array.isArray(source.stores)||!Array.isArray(source.categories)||!Array.isArray(source.sections))throw Error("Catalogue réseau invalide");
 const index=new Map(source.products.map(p=>[p.id,p]));
 if(index.size!==source.products.length||new Set(source.stores.map(s=>s.id)).size!==source.stores.length)throw Error("Identifiants dupliqués");
 const picker=$("store-picker");
 for(const s of source.stores){const o=el("option","",s.name);o.value=s.id;picker.append(o)}
 const candidate=new URLSearchParams(location.search).get("store");
 const requested=source.stores.some(s=>s.id===candidate)?candidate:source.stores.find(s=>s.id==="maarif")?.id||source.stores[0]?.id;
 picker.value=requested;
 function openStore(id){
  const store=source.stores.find(s=>s.id===id);if(!store)throw Error("Établissement inconnu");
  const items=new Map();for(const [pid,price] of Object.entries(store.prices)){
   const p=index.get(pid);if(!p||!Number.isFinite(price)||price<0)throw Error("Tarif invalide");
   if(!items.has(p.categoryId))items.set(p.categoryId,[]);
   items.get(p.categoryId).push({...p,price});
  }
  data={currency:source.currency,sections:source.sections,categories:source.categories.map(c=>({...c,items:items.get(c.id)||[]})),verification:{count:Object.keys(store.prices).length}};
  validate(data);currentStore=store;storeProducts=new Map(data.categories.flatMap(c=>c.items).map(p=>[p.id,p]));restoreSelection();selected="all";activeCategory="all";$("search").value="";$("store-label").textContent=store.name;$("store-eyebrow").textContent=store.name;document.title="Venezia — "+store.name+" · Carte";nav();render();feature(store, index);renderGallery();updateHero(store,index);$("wifi-button").hidden=store.id!=="maarif";syncSearch();
 }
 openStore(requested);
 picker.addEventListener("change",()=>{try{openStore(picker.value);const url=new URL(location.href);url.searchParams.set("store",picker.value);history.replaceState(null,"",url)}catch(e){$("menu").replaceChildren();$("status").textContent="La carte est temporairement indisponible.";console.error(e)}});
}
function setView(value){compact=value;document.body.classList.toggle("compact-menu",compact);const b=$("view-toggle");if(b){b.textContent=compact?"Vue photos":"Vue compacte";b.setAttribute("aria-pressed",String(compact));}try{localStorage.setItem("venezia-menu-compact",compact?"1":"0")}catch{}}
function addMenuControls(){const line=document.querySelector(".count-line"),b=el("button","view-toggle","Vue compacte");b.id="view-toggle";b.type="button";b.addEventListener("click",()=>setView(!compact));line.append(b);let pref=false;try{pref=localStorage.getItem("venezia-menu-compact")==="1"}catch{}setView(pref)}
function updateHero(store,index){const photo=document.querySelector(".hero-photo"),img=photo?.querySelector("img"),label=photo?.querySelector("span");if(!photo||!img||!label)return;const preferred="glaces-coupes-signature-coupe-florence",available=Object.keys(store.prices);const p=[preferred,...available].filter(id=>Object.hasOwn(store.prices,id)).map(id=>index.get(id)).find(p=>p?.image&&/^\/Menu-Maarif\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(p.image));photo.hidden=!p;document.querySelector(".experience-hero").classList.toggle("hero-text-only",!p);if(p){img.src=p.image;img.alt=p.name;label.textContent=p.name;}$("glaces").hidden=!data.categories.some(c=>c.sectionId==="glaces"&&c.items.length)}
function renderGallery(){
 const gallery=$("universe-gallery"),area=$("gallery-items");if(!gallery||!area)return;
 area.replaceChildren();for(const section of data.sections){
  const entries=data.categories.filter(c=>c.sectionId===section.id).flatMap(c=>c.items);
  if(!entries.length)continue;
  const tile=el("button","gallery-tile");tile.type="button";
  const visual=el("span","gallery-visual"),p=entries.find(i=>/^\/Menu-Maarif\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image));
  if(p){const img=el("img");img.src=p.image;img.alt="";img.loading="lazy";img.decoding="async";img.width=480;img.height=360;img.addEventListener("error",()=>img.remove(),{once:true});visual.append(img)}
  const copy=el("span","gallery-copy");copy.append(el("strong","",section.name),el("small","",entries.length+" produits"));tile.append(visual,copy,el("span","gallery-arrow","↗"));tile.addEventListener("click",()=>{$("search").value="";syncSearch();selectUniverse(section.id)});area.append(tile)
 }
 gallery.hidden=!area.children.length;
}
function feature(store,index){
 const ids=["petit-dejeuner-brunch-brunch-bien-etre","glaces-cremes-glacees-boule-de-glace-pistache","gourmandise-desserts-fondant-gourmet","boissons-chaudes-specialites-spanish-latte","boissons-fraiches-jus-frais-jus-orange-presse"];
 const area=$("featured");area.replaceChildren();
 for(const id of ids){if(!Object.hasOwn(store.prices,id))continue;const p=index.get(id);if(!p?.image)continue;const card=el("button","feature-card");card.type="button";const img=el("img");img.src=p.image;img.alt="";img.loading="lazy";img.decoding="async";img.addEventListener("error",()=>{img.remove();card.classList.add("no-photo")},{once:true});const info=el("span","feature-info");info.append(el("span","",p.name),el("strong","",fmt.format(store.prices[id])+" DH"));card.append(img,info);card.addEventListener("click",()=>showProduct({...p,price:store.prices[id]}));area.append(card)}
 $("feature-section").hidden=!area.children.length;$("discover").hidden=!area.children.length;
}
function showProduct(i){const d=$("product-dialog"),content=$("detail-content");if(!d||!content)return;content.replaceChildren();if(/^\/Menu-Maarif\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image)){const img=el("img","detail-photo");img.src=i.image;img.alt=i.name;img.addEventListener("error",()=>img.remove(),{once:true});content.append(img)}const body=el("div","detail-body"),title=el("h2","",i.name);title.id="detail-title";body.append(title,el("strong","detail-price",fmt.format(i.price)+" DH"));if(i.description)body.append(el("p","",i.description));if(i.tech?.composition&&i.tech.composition!==i.description)body.append(el("h3","","Composition"),el("p","",i.tech.composition));if(i.tech?.contains)body.append(el("p","", "Ingrédients mentionnés : "+i.tech.contains));body.append(el("p","allergen-note",i.tech?.allergens?"Allergènes renseignés : "+i.tech.allergens:"Allergènes non renseignés — demandez confirmation à notre équipe."));if(i.tech?.source?.includes("recette non détaillée"))body.append(el("p","allergen-note","Recette détaillée non disponible."));const action=el("div","detail-selection");action.append(selectButton(i,true));body.append(action);content.append(body);d.showModal();}
function selectionKey(){return "venezia-selection-v1:"+currentStore.id}
function restoreSelection(){
 selection=new Map();
 try{const raw=JSON.parse(localStorage.getItem(selectionKey())||"[]");if(Array.isArray(raw))for(const entry of raw){if(!Array.isArray(entry)||entry.length!==2)continue;const [id,q]=entry;if(storeProducts.has(id)&&Number.isInteger(q)&&q>0&&q<=99)selection.set(id,q)}}catch{}
 syncSelection();
}
function selectionTotal(){let count=0,cents=0;for(const [id,q] of selection){const p=storeProducts.get(id);if(p){count+=q;cents+=Math.round(p.price*100)*q}}return {count,total:cents/100}}
function changeSelection(id,delta){if(!storeProducts.has(id))return;const next=Math.max(0,Math.min(99,(selection.get(id)||0)+delta));if(next)selection.set(id,next);else selection.delete(id);try{localStorage.setItem(selectionKey(),JSON.stringify([...selection]))}catch{}syncSelection();if($("selection-dialog")?.open)renderSelection()}
function paintSelect(b){const q=selection.get(b.dataset.selectionId)||0,p=storeProducts.get(b.dataset.selectionId);b.textContent=b.dataset.full==="true"?(q?"Ajouter un autre · "+q+" sélectionné(s)":"Ajouter à ma sélection"):(q?"+ "+q:"+");b.setAttribute("aria-label","Ajouter "+(p?.name||"ce produit")+" à ma sélection"+(q?", "+q+" déjà sélectionné(s)":""));b.classList.toggle("selected-item",q>0);b.disabled=q>=99}
function selectButton(i,full=false){const b=el("button","select-item");b.type="button";b.dataset.selectionId=i.id;b.dataset.full=String(full);paintSelect(b);b.addEventListener("click",()=>changeSelection(i.id,1));return b}
function syncSelection(){const {count,total}=selectionTotal();for(const b of document.querySelectorAll("[data-selection-id]"))paintSelect(b);const bar=$("selection-bar");if(bar){bar.hidden=!count;$("selection-summary").textContent=count+" article"+(count===1?"":"s");$("selection-total").textContent=fmt.format(total)+" DH";document.body.classList.toggle("has-selection",count>0)}}
function renderSelection(){
 const list=$("selection-list"),summary=$("selection-dialog-total"),focus=document.activeElement?.dataset?.qtyKey;
 list.replaceChildren();$("selection-store").textContent=currentStore.name;
 for(const [id,q] of selection){const p=storeProducts.get(id);if(!p)continue;const row=el("div","selection-row"),info=el("div","selection-info");info.append(el("strong","",p.name),el("small","",fmt.format(p.price)+" DH / unité"));
 const qty=el("div","quantity-control");for(const [delta,label] of [[-1,"−"],[1,"+"]]){const b=el("button","qty-button",label);b.type="button";b.dataset.qtyKey=id+":"+delta;b.setAttribute("aria-label",(delta<0?"Retirer une unité de ":"Ajouter une unité de ")+p.name);b.disabled=delta>0&&q>=99;b.addEventListener("click",()=>changeSelection(id,delta));if(delta<0)qty.append(b,el("span","",String(q)));else qty.append(b)}
 row.append(info,qty,el("strong","selection-line-price",fmt.format(Math.round(p.price*100)*q/100)+" DH"));list.append(row)
 }
 if(!selection.size)list.append(el("p","selection-empty","Votre sélection est vide. Retrouvez vos envies dans la carte."));
 summary.textContent=fmt.format(selectionTotal().total)+" DH";$("selection-clear").disabled=!selection.size;
 if(focus){const b=[...list.querySelectorAll("[data-qty-key]")].find(b=>b.dataset.qtyKey===focus&&!b.disabled);(b||$("selection-close")).focus({preventScroll:true})}
}
function initSelectionUI(){
 const bar=el("button","selection-bar");bar.type="button";bar.id="selection-bar";bar.hidden=true;
 const text=el("span","selection-bar-copy"),heading=el("strong","","Ma sélection"),sub=el("small","","");sub.id="selection-summary";text.append(heading,sub);const total=el("strong","selection-bar-total");total.id="selection-total";bar.append(text,total,el("span","selection-arrow","›"));document.body.append(bar);
 const d=el("dialog","selection-dialog");d.id="selection-dialog";d.setAttribute("aria-labelledby","selection-title");
 const header=el("div","selection-heading"),title=el("h2","","Ma sélection");title.id="selection-title";const store=el("p","selection-store");store.id="selection-store";const close=el("button","selection-close","×");close.id="selection-close";close.type="button";close.setAttribute("aria-label","Fermer ma sélection");header.append(title,store,close);
 const list=el("div","selection-list");list.id="selection-list";const foot=el("div","selection-footer"),line=el("div","selection-total-line"),sum=el("strong","","0 DH");sum.id="selection-dialog-total";line.append(el("span","","Total indicatif"),sum);
 const note=el("p","selection-note","À présenter à votre serveur. Aucun paiement ni commande n'est transmis. Les disponibilités restent à confirmer sur place.");
 const actions=el("div","selection-footer-actions"),clear=el("button","selection-clear","Vider"),back=el("button","selection-back","Retour à la carte");clear.id="selection-clear";clear.type=back.type="button";actions.append(clear,back);foot.append(line,note,actions);d.append(header,list,foot);document.body.append(d);
 bar.addEventListener("click",()=>{renderSelection();d.showModal()});close.addEventListener("click",()=>d.close());back.addEventListener("click",()=>d.close());clear.addEventListener("click",()=>{if(!selection.size)return;selection.clear();try{localStorage.removeItem(selectionKey())}catch{}syncSelection();renderSelection();close.focus()});
 syncSelection();
}
function syncSearch(){if(!network)return;const searching=searchTokens($("search").value).length>0;$("clear-search").hidden=!$("search").value;document.body.classList.toggle("is-searching",searching);$("feature-section").hidden=searching||!$("featured").children.length;const gallery=$("universe-gallery");if(gallery)gallery.hidden=searching||!$("gallery-items").children.length;}
function bindNetwork(){
 addMenuControls();initSelectionUI();
 $("brand-home")?.addEventListener("click",e=>{e.preventDefault();$("reset").click()});
 const go=id=>{$("search").value="";syncSearch();selectUniverse(id)};
 $("explore").addEventListener("click",()=>go("all"));$("glaces").addEventListener("click",()=>go("glaces"));
 $("reset").addEventListener("click",()=>{clearTimeout(searchTimer);selected="all";activeCategory="all";$("search").value="";syncSearch();nav();render();window.scrollTo({top:0,behavior:reduceMotion()?"instant":"smooth"})});
 $("clear-search").addEventListener("click",()=>{$("search").value="";activeCategory="all";selected="all";syncSearch();nav();render();$("search").focus()});
 $("detail-close").addEventListener("click",()=>$("product-dialog").close());
 $("product-dialog").addEventListener("click",e=>{if(e.target!==$("product-dialog"))return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()});
 $("back-top").addEventListener("click",()=>window.scrollTo({top:0,behavior:reduceMotion()?"instant":"smooth"}));
 window.addEventListener("scroll",()=>{$("back-top").hidden=window.scrollY<700},{passive:true});
 if(typeof ResizeObserver!=="undefined"){new ResizeObserver(()=>document.documentElement.style.setProperty("--header-height",document.querySelector(".masthead").offsetHeight+"px")).observe(document.querySelector(".masthead"));}
 $("discover").addEventListener("click",()=>$("feature-section").scrollIntoView({block:"start"}));
 $("wifi-button").addEventListener("click",()=>$("wifi").showModal());$("wifi-close").addEventListener("click",()=>$("wifi").close());
}
async function init(){try{
 const response=await fetch(document.body.dataset.catalog,{cache:"no-cache"});if(!response.ok)throw Error("HTTP "+response.status);
 const source=await response.json();
 if(document.body.dataset.network==="true"){initNetwork(source);bindNetwork();}else{data=source;validate(data);nav();render();}
 $("search").addEventListener("input",()=>{clearTimeout(searchTimer);if(network){selected="all";activeCategory="all";syncSearch();nav();searchTimer=setTimeout(render,100)}else render()});
 if(network)$("search").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();clearTimeout(searchTimer);render();$("search").blur();goMenu()}});
 }catch(e){$("status").textContent="La carte est temporairement indisponible.";if(network){const box=el("div","empty-menu");box.append(el("h3","","Impossible de charger la carte"),el("p","","Vérifiez votre connexion puis réessayez."));const retry=el("button","outline","Réessayer");retry.type="button";retry.addEventListener("click",()=>location.reload());box.append(retry);$("menu").replaceChildren(box)}console.error(e);}
}
init();
})();