"use strict";
(() => {
const $=id=>document.getElementById(id);
const norm=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
const fmt=new Intl.NumberFormat("fr-MA",{maximumFractionDigits:2});
let marketingRules=[],data,selected="all",activeCategory="all",currentStore=null,searchTimer=0,compact=false;
const network=document.body.dataset.network==="true";
const reduceMotion=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function goMenu(){ $("menu-start")?.scrollIntoView({block:"start",behavior:reduceMotion()?"instant":"smooth"}); }
function selectUniverse(id){if(network&&id!=="all")window.veneziaMetric?.(currentStore?.id,"section",id);clearTimeout(searchTimer);selected=id;activeCategory="all";nav();render();if(network)goMenu();}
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
const badgeLabels={"recommended":"Coup de cœur","new":"Nouveau","top":"Top vente","signature":"Signature"};
function badgeFor(p){return Object.hasOwn(badgeLabels,p.badge)?el("span","merch-badge badge-"+p.badge,badgeLabels[p.badge]):null}
function daypart(hour=Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Casablanca",hour:"numeric",hourCycle:"h23"}).format(new Date()))){return hour<11?"morning":hour<15?"lunch":hour<18?"afternoon":"evening"}
const moments={morning:{headline:["Un doux","réveil."],intro:"Cafés, brunchs et petits-déjeuners pour bien commencer.",sections:["petit-dejeuner","boissons-chaudes"]},lunch:{headline:["Une pause","savoureuse."],intro:"Prenez le temps de savourer votre pause Venezia.",sections:["menu-midi","snacking"]},afternoon:{headline:["Une envie","gourmande ?"],intro:"Un instant de douceur, à partager ou à savourer seul.",sections:["glaces","gourmandise","boissons-fraiches"]},evening:{headline:["Les beaux","moments."],intro:"Retrouvez-vous autour d’une pause gourmande.",sections:["snacking","glaces","gourmandise"]}};
function product(i){
 const card=el("article","product");
 const validImage=/^\/Menu-Maarif\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image)||data.assetsReady===true&&/^\.\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image);
 const button=el("button","product-card-link");button.type="button";button.setAttribute("aria-label",i.name+" — "+fmt.format(i.price)+" DH, voir la fiche");
 button.addEventListener("click",()=>showProduct(i));
 if(validImage){
  const img=el("img");img.loading="lazy";img.decoding="async";img.width=1200;img.height=900;img.alt="";img.src=i.image.startsWith("/")?i.image:data.imageRoot+i.image.slice(2);
  const media=el("span","product-media");media.append(img);button.append(media);
  img.addEventListener("error",()=>{media.remove();card.classList.add("no-photo")},{once:true});
 }else card.classList.add("no-photo");
 const body=el("span","content"),line=el("span","product-title-line"),title=el("span","product-name",i.name),price=el("span","price",fmt.format(i.price)+" DH");
 line.append(title,price);const badge=badgeFor(i);if(badge)body.append(badge);body.append(line,el("span","product-open","Voir la fiche ↗"));button.append(body);card.append(button);return card;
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
 marketingRules=Array.isArray(source.marketing)?source.marketing:[];const index=new Map(source.products.map(p=>[p.id,p]));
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
  validate(data);currentStore=store;window.veneziaMetric?.(store.id,"view");selected="all";activeCategory="all";$("search").value="";$("store-label").textContent=store.name;$("store-eyebrow").textContent=store.name;document.title="Venezia — "+store.name+" · Carte";nav();render();feature(store, index);renderGallery();$("wifi-button").hidden=store.id!=="maarif";syncSearch();
 }
 openStore(requested);
 picker.addEventListener("change",()=>{try{openStore(picker.value);const url=new URL(location.href);url.searchParams.set("store",picker.value);history.replaceState(null,"",url)}catch(e){$("menu").replaceChildren();$("status").textContent="La carte est temporairement indisponible.";console.error(e)}});
}
function setView(value){compact=value;document.body.classList.toggle("compact-menu",compact);const b=$("view-toggle");if(b){b.textContent=compact?"Vue photos":"Vue compacte";b.setAttribute("aria-pressed",String(compact));}try{localStorage.setItem("venezia-menu-compact",compact?"1":"0")}catch{}}
function addMenuControls(){const line=document.querySelector(".count-line"),b=el("button","view-toggle","Vue compacte");b.id="view-toggle";b.type="button";b.addEventListener("click",()=>setView(!compact));line.append(b);let pref=false;try{pref=localStorage.getItem("venezia-menu-compact")==="1"}catch{}setView(pref)}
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
 const part=daypart(),moment=moments[part],hero=$("hero-heading");const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Casablanca",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()),day=["year","month","day"].map(k=>parts.find(p=>p.type===k).value).join("-");const active=r=>r.moment===part&&(!r.start||r.start<=day)&&(!r.end||day<=r.end);const rule=marketingRules.find(r=>r.scope===store.id&&active(r))||marketingRules.find(r=>r.scope==="all"&&active(r));hero.replaceChildren(document.createTextNode(rule?.title||moment.headline[0]),document.createElement("br"),el("em","",rule?.accent||moment.headline[1]));document.querySelector(".hero-intro").textContent=rule?.intro||moment.intro;
 const all=data.categories.flatMap(c=>c.items.map(p=>({...p,sectionId:c.sectionId}))).filter(p=>p.image);const relevant=all.filter(p=>moment.sections.includes(p.sectionId));const available=relevant.length?relevant:all;
 const weight=p=>(p.badge==="top"?30:p.badge==="new"?25:p.badge==="recommended"?20:p.badge==="signature"?15:0)+(moment.sections.includes(p.sectionId)?50:0);
 const rank=p=>{let h=2166136261;for(const c of day+"|"+store.id+"|"+p.id)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};available.sort((a,b)=>weight(b)-weight(a)||rank(a)-rank(b)||a.id.localeCompare(b.id));const picks=(rule?.products||[]).map(id=>all.find(p=>p.id===id)).filter(Boolean).slice(0,5),used=new Set(picks.map(p=>p.categoryId));
 for(const p of available){if(!used.has(p.categoryId)&&picks.length<5&&!picks.some(x=>x.id===p.id)){picks.push(p);used.add(p.categoryId)}}for(const p of available){if(picks.length>=5)break;if(!picks.some(x=>x.id===p.id))picks.push(p)}
 const area=$("featured");area.replaceChildren();
 for(const p of picks){const card=el("button","feature-card");card.type="button";const img=el("img");img.src=p.image;img.alt="";img.loading="lazy";img.decoding="async";img.addEventListener("error",()=>{img.remove();card.classList.add("no-photo")},{once:true});const info=el("span","feature-info"),badge=badgeFor(p);if(badge)info.append(badge);info.append(el("span","",p.name),el("strong","",fmt.format(p.price)+" DH"));card.append(img,info);card.addEventListener("click",()=>showProduct(p,"suggestion"));area.append(card)}
 $("feature-section").hidden=!area.children.length;$("discover").hidden=!area.children.length;
}
function showProduct(i,source="product"){if(network){window.veneziaMetric?.(currentStore?.id,"product",i.id);if(source==="suggestion")window.veneziaMetric?.(currentStore?.id,"suggestion",i.id);}const d=$("product-dialog"),content=$("detail-content");if(!d||!content)return;content.replaceChildren();if(/^\/Menu-Maarif\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image)){const img=el("img","detail-photo");img.src=i.image;img.alt=i.name;img.addEventListener("error",()=>img.remove(),{once:true});content.append(img)}const body=el("div","detail-body"),title=el("h2","",i.name);title.id="detail-title";const badge=badgeFor(i);if(badge)body.append(badge);body.append(title,el("strong","detail-price",fmt.format(i.price)+" DH"));if(i.description)body.append(el("p","detail-description",i.description));if(i.tech?.composition&&i.tech.composition!==i.description)body.append(el("h3","","Composition"),el("p","",i.tech.composition));if(i.tech?.contains)body.append(el("p","", "Ingrédients mentionnés : "+i.tech.contains));body.append(el("p","allergen-note",i.tech?.allergens?"Allergènes renseignés : "+i.tech.allergens:"Allergènes non renseignés — demandez confirmation à notre équipe."));if(i.tech?.source?.includes("recette non détaillée"))body.append(el("p","allergen-note","Recette détaillée non disponible."));content.append(body);d.showModal();}
function syncSearch(){if(!network)return;const searching=searchTokens($("search").value).length>0;$("clear-search").hidden=!$("search").value;document.body.classList.toggle("is-searching",searching);$("feature-section").hidden=searching||!$("featured").children.length;const gallery=$("universe-gallery");if(gallery)gallery.hidden=searching||!$("gallery-items").children.length;}
function bindNetwork(){
 addMenuControls();
 $("brand-home")?.addEventListener("click",e=>{e.preventDefault();$("reset").click()});
 const go=id=>{$("search").value="";syncSearch();selectUniverse(id)};
 $("explore").addEventListener("click",()=>go("all"));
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
 const catalogUrl=document.body.dataset.network==="true"&&location.hostname==="venezia-ice.netlify.app"?"/.netlify/functions/catalog-public":document.body.dataset.catalog;const response=await fetch(catalogUrl,{cache:"no-cache",signal:AbortSignal.timeout?AbortSignal.timeout(15000):undefined});if(!response.ok)throw Error("HTTP "+response.status);
 const source=await response.json();
 if(document.body.dataset.network==="true"){initNetwork(source);bindNetwork();}else{data=source;validate(data);nav();render();}
 $("search").addEventListener("input",()=>{clearTimeout(searchTimer);if(network){selected="all";activeCategory="all";syncSearch();nav();searchTimer=setTimeout(render,100)}else render()});
 if(network)$("search").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();clearTimeout(searchTimer);render();$("search").blur();goMenu()}});
 }catch(e){$("status").textContent="La carte est temporairement indisponible.";if(network){const box=el("div","empty-menu");box.append(el("h3","","Impossible de charger la carte"),el("p","","Vérifiez votre connexion puis réessayez."));const retry=el("button","outline","Réessayer");retry.type="button";retry.addEventListener("click",()=>location.reload());box.append(retry);$("menu").replaceChildren(box)}console.error(e);}
}
init();
})();