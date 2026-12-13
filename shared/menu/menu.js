"use strict";
(() => {
const $=id=>document.getElementById(id);
const norm=s=>String(s??"").normalize("NFD").replace(/\p{M}+/gu,"").toLowerCase();
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
const i18n=window.VeneziaI18n;
const tr=(key,original,args)=>i18n?.t(key,original,args)??original;
const fmt=new Intl.NumberFormat(i18n?.lang??"fr-MA",{maximumFractionDigits:2});
let productTranslations={};
const fieldFor=(p,key)=>VeneziaProductCopy.localizedProductField(p,key,productTranslations,i18n?.lang??"fr");
const titleFor=(i)=>fieldFor(i,"name").value;
const descriptionFor=(i)=>fieldFor(i,"description").value;
const storeFor=(s)=>tr("store."+s.id,s.name);
const sectionFor=(s)=>i18n?.section(s.id,s.name)??s.name;
const categoryFor=(c)=>i18n?.category(c.id,c.name)??c.name;
const resultCount=(n)=>tr(n===1?"menu.one":"menu.count",n+" produit"+(n===1?"":"s"),{count:fmt.format(n)});
let marketingRules=[],data,selected="all",activeCategory="all",currentStore=null,searchTimer=0,compact=false;
const network=document.body.dataset.network==="true";
const reduceMotion=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function goMenu(){ $("menu-start")?.scrollIntoView({block:"start",behavior:reduceMotion()?"instant":"smooth"}); }
function selectUniverse(id){if(network&&id!=="all")window.veneziaMetric?.(currentStore?.id,"section",id);clearTimeout(searchTimer);selected=id;activeCategory="all";nav();render();if(network)goMenu();}
function searchTokens(value){return norm(value).trim().split(/[^\p{L}\p{N}]+/u).filter(Boolean);}
function matches(item,category,section,tokens){const hay=norm([item.name,item.description,titleFor(item),descriptionFor(item),fieldFor(item,"composition").value,fieldFor(item,"contains").value,category.name,categoryFor(category),section.name,sectionFor(section)].join(" "));return tokens.every(t=>hay.includes(t));}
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
 const all=[{id:"all",name:tr("menu.all","Toute la carte")},...data.sections.filter(s=>data.categories.some(c=>c.sectionId===s.id&&c.items.length))];
 const univers=$("univers"),scroll=univers.scrollLeft,focused=univers.contains(document.activeElement);
 univers.replaceChildren(...all.map(s=>{
 const b=el("button","",sectionFor(s));b.type="button";b.setAttribute("aria-pressed",String(selected===s.id));
 b.addEventListener("click",()=>selectUniverse(s.id));return b;
 }));
 univers.scrollLeft=scroll;const active=univers.querySelector('[aria-pressed="true"]');if(active){if(focused)active.focus({preventScroll:true});const a=active.getBoundingClientRect(),n=univers.getBoundingClientRect();if(a.left<n.left||a.right>n.right)active.scrollIntoView({block:"nearest",inline:"center"});}
 if(network){const area=$("subcategories");if(area){const cats=data.categories.filter(c=>c.sectionId===selected&&c.items.length);area.hidden=selected==="all"||cats.length<2;area.replaceChildren();if(!area.hidden){for(const c of [{id:"all",name:tr("menu.everything","Tout")},...cats]){const b=el("button","",categoryFor(c));b.type="button";b.setAttribute("aria-pressed",String(activeCategory===c.id));b.addEventListener("click",()=>{activeCategory=c.id;nav();render();goMenu()});area.append(b)}}}}
}
const badgeLabels={"recommended":"Coup de cœur","new":"Nouveau","top":"Top vente","signature":"Signature"};
function badgeFor(p){return Object.hasOwn(badgeLabels,p.badge)?el("span","merch-badge badge-"+p.badge,tr("badge."+p.badge,badgeLabels[p.badge])):null}
function daypart(hour=Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Casablanca",hour:"numeric",hourCycle:"h23"}).format(new Date()))){return hour<11?"morning":hour<15?"lunch":hour<18?"afternoon":"evening"}
const moments={morning:{headline:["Un doux","réveil."],intro:"Cafés, brunchs et petits-déjeuners pour bien commencer.",sections:["petit-dejeuner","boissons-chaudes"]},lunch:{headline:["Une pause","savoureuse."],intro:"Prenez le temps de savourer votre pause Venezia.",sections:["menu-midi","snacking"]},afternoon:{headline:["Une envie","gourmande ?"],intro:"Un instant de douceur, à partager ou à savourer seul.",sections:["glaces","gourmandise","boissons-fraiches"]},evening:{headline:["Les beaux","moments."],intro:"Retrouvez-vous autour d’une pause gourmande.",sections:["snacking","glaces","gourmandise"]}};
function product(i){
 const card=el("article","product");
 const validImage=/^\/Menu-Maarif\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image)||data.assetsReady===true&&/^\.\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image);
 const button=el("button","product-card-link");button.type="button";button.setAttribute("aria-label",titleFor(i)+" — "+fmt.format(i.price)+" DH, "+tr("menu.detail","voir la fiche"));
 button.addEventListener("click",()=>showProduct(i));
 if(validImage){
  const img=el("img");img.loading="lazy";img.decoding="async";img.width=1200;img.height=900;img.alt="";img.src=i.image.startsWith("/")?i.image:data.imageRoot+i.image.slice(2);
  const media=el("span","product-media");media.append(img);button.append(media);
  img.addEventListener("error",()=>{media.remove();card.classList.add("no-photo")},{once:true});
 }else card.classList.add("no-photo");
 const body=el("span","content"),line=el("span","product-title-line"),title=el("span","product-name",titleFor(i)),price=el("span","price",fmt.format(i.price)+" DH");
 title.dir="auto";title.lang=fieldFor(i,"name").lang;line.append(title,price);const badge=badgeFor(i);if(badge)body.append(badge);body.append(line,el("span","product-open",tr("menu.detail","Voir la fiche")));button.append(body);card.append(button);return card;
}
function render(){
 const tokens=searchTokens($("search").value);let count=0;const frag=document.createDocumentFragment();
 for(const s of data.sections){
  if(selected!=="all"&&selected!==s.id)continue;
  const section=el("section","universe");const heading=el("h2","",sectionFor(s));if(network){const header=el("div","universe-header");header.append(heading,el("p","subtitle",tr("subtitle."+s.id,s.subtitle)));section.append(header)}else section.append(heading,el("p","subtitle",tr("subtitle."+s.id,s.subtitle)));
  let sectionCount=0;
  for(const c of data.categories.filter(c=>c.sectionId===s.id)){
   if(activeCategory!=="all"&&c.id!==activeCategory)continue;
   const items=c.items.filter(i=>matches(i,c,s,tokens));
   if(!items.length)continue;
   const category=el("div","category"),grid=el("div","products");grid.append(...items.map(product));const heading=el("h3","",categoryFor(c));if(network)heading.append(el("span","category-count",String(items.length)));category.append(heading,grid);section.append(category);sectionCount+=items.length;
  }
  if(sectionCount){frag.append(section);count+=sectionCount;}
 }
 if(!count&&network){const empty=el("div","empty-menu");empty.append(el("h3","",tr("menu.empty","Aucun résultat")),el("p","",tr("menu.emptyHelp","Essayez un autre mot-clé ou retrouvez toute la carte.")));const b=el("button","outline",tr("menu.allAction","Voir toute la carte"));b.type="button";b.addEventListener("click",()=>{$("search").value="";selectUniverse("all");syncSearch()});empty.append(b);frag.append(empty)}
 $("menu").replaceChildren(frag);$("status").textContent=count?resultCount(count):tr("menu.empty","Aucun résultat");
}
function initNetwork(source){
 if(source.schemaVersion!==1||!Array.isArray(source.products)||!Array.isArray(source.stores)||!Array.isArray(source.categories)||!Array.isArray(source.sections))throw Error("Catalogue réseau invalide");
 marketingRules=Array.isArray(source.marketing)?source.marketing:[];const index=new Map(source.products.map(p=>[p.id,p]));
 if(index.size!==source.products.length||new Set(source.stores.map(s=>s.id)).size!==source.stores.length)throw Error("Identifiants dupliqués");
 const picker=$("store-picker");
 for(const s of source.stores){const o=el("option","",storeFor(s));o.value=s.id;picker.append(o)}
 const candidate=new URLSearchParams(location.search).get("store");
 const requested=source.stores.some(s=>s.id===candidate)?candidate:null;
 if(!requested){location.replace(i18n?.url("/#salons")??"/#salons");return false;}
 picker.value=requested;
 function openStore(id){
  const store=source.stores.find(s=>s.id===id);if(!store)throw Error("Établissement inconnu");
  const items=new Map();for(const [pid,price] of Object.entries(store.prices)){
   const p=index.get(pid);if(!p||!Number.isFinite(price)||price<0)throw Error("Tarif invalide");
   if(!items.has(p.categoryId))items.set(p.categoryId,[]);
   items.get(p.categoryId).push({...p,price});
  }
  data={currency:source.currency,sections:source.sections,categories:source.categories.map(c=>({...c,items:items.get(c.id)||[]})),verification:{count:Object.keys(store.prices).length}};
  validate(data);currentStore=store;window.veneziaMetric?.(store.id,"view");selected="all";activeCategory="all";$("search").value="";$("store-label").textContent=storeFor(store);$("store-eyebrow").textContent=storeFor(store);document.title="Venezia — "+storeFor(store)+" · "+tr("menu.title","Carte");nav();render();feature(store, index);renderGallery();$("wifi-button").hidden=store.id!=="maarif";syncSearch();
 }
 openStore(requested);
 picker.addEventListener("change",()=>{try{openStore(picker.value);const url=new URL(location.href);url.searchParams.set("store",picker.value);history.replaceState(null,"",url)}catch(e){$("menu").replaceChildren();$("status").textContent=tr("menu.unavailable","La carte est temporairement indisponible.");console.error(e)}});
 return true;
}
function setView(value){compact=value;document.body.classList.toggle("compact-menu",compact);const b=$("view-toggle");if(b){b.textContent=compact?tr("menu.photoView","Vue photos"):tr("menu.compact","Vue compacte");b.setAttribute("aria-pressed",String(compact));}try{localStorage.setItem("venezia-menu-compact",compact?"1":"0")}catch{}}
function addMenuControls(){const line=document.querySelector(".count-line"),b=el("button","view-toggle",tr("menu.compact","Vue compacte"));b.id="view-toggle";b.type="button";b.addEventListener("click",()=>setView(!compact));line.append(b);let pref=false;try{pref=localStorage.getItem("venezia-menu-compact")==="1"}catch{}setView(pref)}
function renderGallery(){
 const gallery=$("universe-gallery"),area=$("gallery-items");if(!gallery||!area)return;
 area.replaceChildren();for(const section of data.sections){
  const entries=data.categories.filter(c=>c.sectionId===section.id).flatMap(c=>c.items);
  if(!entries.length)continue;
  const tile=el("button","gallery-tile");tile.type="button";
  const visual=el("span","gallery-visual"),p=entries.find(i=>/^\/Menu-Maarif\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image));
  if(p){const img=el("img");img.src=p.image;img.alt="";img.loading="lazy";img.decoding="async";img.width=480;img.height=360;img.addEventListener("error",()=>img.remove(),{once:true});visual.append(img)}
  const copy=el("span","gallery-copy");copy.append(el("strong","",sectionFor(section)),el("small","",resultCount(entries.length)));tile.append(visual,copy,el("span","gallery-arrow","↗"));tile.addEventListener("click",()=>{$("search").value="";syncSearch();selectUniverse(section.id)});area.append(tile)
 }
 gallery.hidden=!area.children.length;
}
function feature(store,index){
 const part=daypart(),moment=moments[part],hero=$("hero-heading");const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Casablanca",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()),day=["year","month","day"].map(k=>parts.find(p=>p.type===k).value).join("-");const active=r=>r.moment===part&&(!r.start||r.start<=day)&&(!r.end||day<=r.end);const rule=marketingRules.find(r=>r.scope===store.id&&active(r))||marketingRules.find(r=>r.scope==="all"&&active(r));hero.replaceChildren(document.createTextNode((i18n?.lang==="fr"&&rule?.title)||tr("moment."+part+".0",moment.headline[0])),document.createElement("br"),el("em","",(i18n?.lang==="fr"&&rule?.accent)||tr("moment."+part+".1",moment.headline[1])));document.querySelector(".hero-intro").textContent=(i18n?.lang==="fr"&&rule?.intro)||tr("moment."+part+".intro",moment.intro);
 const all=data.categories.flatMap(c=>c.items.map(p=>({...p,sectionId:c.sectionId}))).filter(p=>p.image);const relevant=all.filter(p=>moment.sections.includes(p.sectionId));const available=relevant.length?relevant:all;
 const weight=p=>(p.badge==="top"?30:p.badge==="new"?25:p.badge==="recommended"?20:p.badge==="signature"?15:0)+(moment.sections.includes(p.sectionId)?50:0);
 const rank=p=>{let h=2166136261;for(const c of day+"|"+store.id+"|"+p.id)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};available.sort((a,b)=>weight(b)-weight(a)||rank(a)-rank(b)||a.id.localeCompare(b.id));const picks=(rule?.products||[]).map(id=>all.find(p=>p.id===id)).filter(Boolean).slice(0,5),used=new Set(picks.map(p=>p.categoryId));
 for(const p of available){if(!used.has(p.categoryId)&&picks.length<5&&!picks.some(x=>x.id===p.id)){picks.push(p);used.add(p.categoryId)}}for(const p of available){if(picks.length>=5)break;if(!picks.some(x=>x.id===p.id))picks.push(p)}
 const area=$("featured");area.replaceChildren();
 for(const p of picks){const card=el("button","feature-card");card.type="button";const img=el("img");img.src=p.image;img.alt="";img.loading="lazy";img.decoding="async";img.addEventListener("error",()=>{img.remove();card.classList.add("no-photo")},{once:true});const info=el("span","feature-info"),badge=badgeFor(p);if(badge)info.append(badge);info.append(el("span","",titleFor(p)),el("strong","",fmt.format(p.price)+" DH"));card.append(img,info);card.addEventListener("click",()=>showProduct(p,"suggestion"));area.append(card)}
 $("feature-section").hidden=!area.children.length;$("discover").hidden=!area.children.length;
}
function showProduct(item,source="product"){
 if(network){
  window.veneziaMetric?.(currentStore?.id,"product",item.id);
  if(source==="suggestion")window.veneziaMetric?.(currentStore?.id,"suggestion",item.id);
 }
 const dialog=$("product-dialog"),content=$("detail-content");
 if(!dialog||!content)return;
 content.replaceChildren();
 if(/^\/Menu-Maarif\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(item.image)){
  const image=el("img","detail-photo");image.src=item.image;image.alt=titleFor(item);
  image.addEventListener("error",()=>image.remove(),{once:true});content.append(image);
 }
 const body=el("div","detail-body");
 const fieldNode=(tag,field,cls="")=>{
  const {value,lang}=fieldFor(item,field);if(!value)return null;
  const node=el(tag,cls,value);node.lang=lang;node.dir="auto";return node;
 };
 const title=fieldNode("h2","name");title.id="detail-title";
 const badge=badgeFor(item);if(badge)body.append(badge);
 body.append(title,el("strong","detail-price",fmt.format(item.price)+" DH"));
 const description=fieldNode("p","description","detail-description");
 if(description)body.append(description);
 const composition=fieldNode("p","composition");
 const ingredients=fieldNode("p","contains");
 const allergens=fieldNode("p","allergens");
 const cardGroup=(label,copy,kind="")=>{
  const section=el("section","recipe-block "+kind);
  section.append(el("h3","",label),copy);
  body.append(section);
 };
 if(composition&&composition.textContent!==description?.textContent){
  cardGroup(tr("menu.composition","Composition"),composition);
 }
 if(ingredients){
  cardGroup(tr("menu.ingredients","Ingrédients mentionnés :"),ingredients);
 }
 if((!description&&!composition&&!ingredients)||item.tech?.source?.includes("recette non détaillée")){
  body.append(el("p","recipe-empty",tr("menu.recipeUnknown","Recette détaillée non disponible.")));
 }
 cardGroup(tr("menu.allergenHeading","Allergènes"),allergens||el("p","",tr("menu.allergensUnknown","Allergènes non renseignés — demandez confirmation à notre équipe.")),"recipe-allergens");
 content.append(body);dialog.scrollTop=0;dialog.showModal();
}
function syncSearch(){if(!network)return;const searching=searchTokens($("search").value).length>0;$("clear-search").hidden=!$("search").value;document.body.classList.toggle("is-searching",searching);$("feature-section").hidden=searching||!$("featured").children.length;const gallery=$("universe-gallery");if(gallery)gallery.hidden=searching||!$("gallery-items").children.length;}
function bindNetwork(){
 addMenuControls();
 const go=id=>{$("search").value="";syncSearch();selectUniverse(id)};
 $("explore").addEventListener("click",()=>go("all"));
 $("reset").addEventListener("click",()=>{clearTimeout(searchTimer);selected="all";activeCategory="all";$("search").value="";syncSearch();nav();render();window.scrollTo({top:0,behavior:reduceMotion()?"instant":"smooth"})});
 $("clear-search").addEventListener("click",()=>{$("search").value="";activeCategory="all";selected="all";syncSearch();nav();render();$("search").focus()});
 $("detail-close").addEventListener("click",()=>$("product-dialog").close());
 $("product-dialog").addEventListener("click",e=>{if(e.target!==$("product-dialog"))return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()});
 $("back-top").addEventListener("click",()=>window.scrollTo({top:0,behavior:reduceMotion()?"instant":"smooth"}));
 window.addEventListener("scroll",()=>{$("back-top").hidden=window.scrollY<700},{passive:true});
 const masthead=document.querySelector(".masthead");
 const updateHeaderHeight=()=>document.documentElement.style.setProperty("--header-height",masthead.offsetHeight+"px");
 updateHeaderHeight();
 if(typeof ResizeObserver!=="undefined")new ResizeObserver(updateHeaderHeight).observe(masthead);
 $("discover").addEventListener("click",()=>$("feature-section").scrollIntoView({block:"start"}));
 $("wifi-button").addEventListener("click",()=>$("wifi").showModal());$("wifi-close").addEventListener("click",()=>$("wifi").close());
}
async function init(){try{
 const production=["venezia-ice.ma","www.venezia-ice.ma","venezia-ice.netlify.app"].includes(location.hostname);
 const catalogUrl=network&&production?"/.netlify/functions/catalog-public":document.body.dataset.catalog;
 const localized=network&&["en","es","ar"].includes(i18n?.lang);
 const localeRequest=localized?fetch("/data/previews/menu-products-"+i18n.lang+".json",{signal:AbortSignal.timeout?AbortSignal.timeout(3500):undefined}).then(r=>r.ok?r.json():null).catch(()=>null):Promise.resolve(null);
 const response=await fetch(catalogUrl,{cache:"no-cache",signal:AbortSignal.timeout?AbortSignal.timeout(15000):undefined});if(!response.ok)throw Error("HTTP "+response.status);
 const source=await response.json();
 productTranslations=(await localeRequest)??{};
 if(network){if(!initNetwork(source))return;bindNetwork();if(location.hash==="#menu-start")requestAnimationFrame(()=>$("menu-start")?.scrollIntoView({block:"start",behavior:"instant"}));}else{data=source;validate(data);nav();render();}
 $("search").addEventListener("input",()=>{clearTimeout(searchTimer);if(network){selected="all";activeCategory="all";syncSearch();nav();searchTimer=setTimeout(render,100)}else render()});
 if(network)$("search").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();clearTimeout(searchTimer);render();$("search").blur();goMenu()}});
 }catch(e){$("status").textContent=tr("menu.unavailable","La carte est temporairement indisponible.");if(network){const box=el("div","empty-menu");box.append(el("h3","",tr("menu.loadError","Impossible de charger la carte")),el("p","",tr("menu.loadHelp","Vérifiez votre connexion puis réessayez.")));const retry=el("button","outline",tr("menu.retry","Réessayer"));retry.type="button";retry.addEventListener("click",()=>location.reload());const salons=el("a","outline",tr("menu.chooseStore","Choisir un autre salon"));salons.href=i18n?.url("/#salons")??"/#salons";box.append(retry,salons);$("menu").replaceChildren(box)}console.error(e);}
}
init();
})();