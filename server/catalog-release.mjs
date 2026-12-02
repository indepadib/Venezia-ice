// Pure validation and projection; also used by automated tests.
export function prepareRelease(master, baseline, changes) {
 if(master.schemaVersion!==1||baseline.schemaVersion!==1||master.currency!=="MAD"||baseline.currency!=="MAD")throw Error("Schéma invalide");
 if(!Array.isArray(changes)||!changes.length||changes.length>10000)throw Error("Liste de modifications invalide");
 const products=new Map(master.products.map(p=>[p.id,p])),categories=new Map(master.categories.map(c=>[c.id,c])),sections=new Map(master.sections.map(s=>[s.id,s]));
 if(products.size!==master.products.length||categories.size!==master.categories.length||sections.size!==master.sections.length)throw Error("Identifiants dupliqués");
 const internal=new Set(master.products.filter(p=>categories.get(p.categoryId)?.sectionId==="personnel").map(p=>p.id));
 const next=structuredClone(baseline),stores=new Map(next.stores.map(s=>[s.id,s])),seen=new Set();
 if(stores.size!==next.stores.length)throw Error("Établissements dupliqués");
 const validPrice=p=>p===null||typeof p==="number"&&Number.isFinite(p)&&p>=0&&Math.abs(p*100-Math.round(p*100))<1e-7;
 for(const s of stores.values()){if(Object.keys(s.listings).length!==products.size)throw Error("Couverture invalide");for(const [id,l] of Object.entries(s.listings))if(!products.has(id)||!validPrice(l.price)||typeof l.visible!=="boolean"||l.visible&&l.price===null)throw Error("Association invalide")}
 for(const change of changes){
  if(!change||typeof change!=="object")throw Error("Modification invalide");
  const {store,id,price,visible}=change,key=JSON.stringify([store,id]),s=stores.get(store);
  if(!s||!products.has(id)||!Object.hasOwn(s.listings,id)||seen.has(key))throw Error("Référence inconnue ou dupliquée");
  if(!validPrice(price)||typeof visible!=="boolean"||visible&&price===null)throw Error("Prix ou visibilité invalide");
  if(internal.has(id)&&visible&&!s.listings[id].visible)throw Error("Article interne non publiable");
  if(price===s.listings[id].price&&visible===s.listings[id].visible)throw Error("Modification sans effet");
  seen.add(key);s.listings[id]={price,visible};
 }
 for(const c of categories.values())if(!sections.has(c.sectionId))throw Error("Catégorie orpheline");
 for(const p of products.values())if(!categories.has(p.categoryId)||typeof p.name!=="string"||!p.name||typeof p.description!=="string")throw Error("Produit invalide");
 const publicProducts=master.products.filter(p=>!internal.has(p.id)),publicIds=new Set(publicProducts.map(p=>p.id));
 const preview={schemaVersion:1,currency:"MAD",sections:master.sections.filter(s=>s.id!=="personnel"),categories:master.categories.filter(c=>c.sectionId!=="personnel"),products:publicProducts.map(({id,categoryId,name,description,tech,contentStatus,image,imageStatus})=>({id,categoryId,name,description,...(tech&&contentStatus!=="legacy-needs-review"?{tech:{composition:tech.composition||"",contains:tech.contains||"",allergens:tech.allergens||"",source:tech.source||""}}:{}),...(imageStatus==="approved-source"&&typeof image==="string"&&image.startsWith("/Menu-Maarif/Images/")?{image}:{})})),stores:next.stores.map(s=>({id:s.id,name:s.name,menuPath:s.menuPath,prices:Object.fromEntries(Object.entries(s.listings).filter(([id,l])=>l.visible&&publicIds.has(id)).map(([id,l])=>[id,l.price]))}))};
 return {next,preview,count:seen.size};
}
