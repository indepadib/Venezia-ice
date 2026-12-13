// Stable QR destinations; only exact menu entry points are redirected, never assets.
export const origin="https://venezia-ice.ma";
export function makeMenuRoutes(stores){
 if(!Array.isArray(stores)||!stores.length)throw Error("Liste des établissements vide");
 const ids=new Set(),paths=new Set(),entries=[];
 for(const s of stores){
  if(typeof s.id!=="string"||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.id)||ids.has(s.id))throw Error("Identifiant établissement invalide ou dupliqué");
  if(typeof s.name!=="string"||!s.name.trim()||typeof s.menuPath!=="string"||!/^\/(?:Menu-|Aero-)[A-Za-z0-9-]+\/$/.test(s.menuPath))throw Error("Chemin historique invalide");
  const lower=s.menuPath.toLowerCase();if(paths.has(lower))throw Error("Chemin historique dupliqué");
  ids.add(s.id);paths.add(lower);
  entries.push({id:s.id,name:s.name,legacy:s.menuPath,shortPath:"/m/"+s.id,url:origin+"/m/"+s.id,menuPath:"/menus/?store="+s.id,png:"/menus/qr/"+s.id+".png",svg:"/menus/qr/"+s.id+".svg"});
 }
 return entries;
}
export function redirectRules(entries){
 return [...entries.flatMap(e=>[...new Set([e.shortPath,e.legacy,e.legacy+"index.html",e.legacy.toLowerCase(),e.legacy.toLowerCase()+"index.html"])].map(from=>from+" "+e.menuPath+" 302!")),
  "/points-de-vente.html /#salons 302!"].join("\n")+"\n";
}
