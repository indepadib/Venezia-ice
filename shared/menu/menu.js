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
   if(ids.has(i.id)||!i.name||!i.description||!Number.isFinite(i.price)||i.price<0)throw Error("Produit invalide");
   ids.add(i.id);
  }
 }
 if(d.verification&&ids.size!==d.verification.count)throw Error("Nombre de produits incohérent");
}
function nav(){
 const all=[{id:"all",name:"Toute la carte"},...data.sections];
 $("univers").replaceChildren(...all.map(s=>{
 const b=el("button","",s.name);b.type="button";b.setAttribute("aria-pressed",String(selected===s.id));
 b.addEventListener("click",()=>{selected=s.id;nav();render();});return b;
 }));
}
function product(i){
 const card=el("article","product");
 // Do not request missing assets while the approved photographs await transfer.
 if(data.assetsReady===true&&/^\.\/Images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/.test(i.image)){
  const img=el("img");img.loading="lazy";img.decoding="async";img.alt=i.name;img.src=data.imageRoot+i.image.slice(2);
  img.addEventListener("error",()=>img.remove(),{once:true});card.append(img);
 }
 const body=el("div","content");body.append(el("h4","",i.name),el("p","",i.description),el("span","price",fmt.format(i.price)+" DH"));card.append(body);return card;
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
async function init(){try{
 const response=await fetch(document.body.dataset.catalog,{cache:"no-cache"});if(!response.ok)throw Error("HTTP "+response.status);
 data=await response.json();validate(data);nav();render();
 $("search").addEventListener("input",render);
 }catch(e){$("status").textContent="La carte est temporairement indisponible.";console.error(e);}
}
init();
})();