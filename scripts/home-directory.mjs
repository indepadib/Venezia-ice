const groups=[
 ["casablanca","Casablanca",["maarif","tahiti","morocco-mall"]],
 ["aeroports","Aéroports",["m5-sd","m5-hd","rabat-sd"]],
 ["agadir","Agadir et Taghazout",["agadir-bay","agadir-marina","taghazout"]],
 ["marrakech","Marrakech",["marrakech"]],
 ["tanger","Tanger",["tanger"]],
 ["saidia","Saïdia",["saidia"]],
];
const labels={
 "m5-sd":["Mohammed V","Sous douane"],
 "m5-hd":["Mohammed V","Hors douane"],
 "rabat-sd":["Rabat-Salé","Sous douane"],
 marrakech:["Menara Mall",""],
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function storeDirectory(routes){
 const all=new Map(routes.map(route=>[route.id,route]));
 const placed=groups.flatMap(([, , ids])=>ids);
 if(all.size!==placed.length||new Set(placed).size!==placed.length||placed.some(id=>!all.has(id)))throw Error("Annuaire incomplet : renseigner la ville du salon");
 const cityNav=groups.map(([id,name])=>`<li><a href="#${id}" data-i18n="city.${id}">${esc(name)}</a></li>`).join("");
 const cities=groups.map(([id,name,ids])=>`<article class="city" id="${id}"><h3 data-i18n="city.${id}">${esc(name)}</h3><ul>`+ids.map(store=>{
  const route=all.get(store),[title,detail]=labels[store]??[route.name,""];
  return `<li><a href="${route.menuPath}#menu-start" data-store-link="${store}" aria-label="Voir la carte : ${esc([title,detail].filter(Boolean).join(" · "))}"><span><span data-i18n="${store.startsWith("m5-")?"label.m5":store==="rabat-sd"?"label.rabat":"store."+store}">${esc(title)}</span>${detail?`<small data-i18n="${store==="m5-hd"?"zone.landside":"zone.airside"}">${esc(detail)}</small>`:""}</span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 12l8-8M7 4h5v5"/></svg></a></li>`;
 }).join("")+"</ul></article>").join("");
 return `<nav aria-label="Choisir une ville" data-i18n-label="home.cities"><ul class="cities">${cityNav}</ul></nav><div class="directory">${cities}</div>`;
}
