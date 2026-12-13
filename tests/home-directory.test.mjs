import test from "node:test";
import assert from "node:assert/strict";
import {makeMenuRoutes,redirectRules} from "../scripts/menu-routes.mjs";
import {storeDirectory} from "../scripts/home-directory.mjs";
import books from "../data/catalogs/store-pricebooks.json" with {type:"json"};
test("each home salon opens its exact menu, with airport zones distinct",()=>{
 const routes=makeMenuRoutes(books.stores);
 const html=storeDirectory(routes);
 for(const r of routes)assert.equal(html.split('href="'+r.menuPath+'#menu-start"').length,2);
 assert.match(html,/Mohammed V · Sous douane/);
 assert.match(html,/Mohammed V · Hors douane/);
 assert.throws(()=>storeDirectory(routes.slice(1)));
 const rules=redirectRules(routes);
 assert.match(rules,/^\/menu-maarif\/index.html \/menus\/\?store=maarif 302!$/m);
 assert.doesNotMatch(rules,/logo-venezia-ice|\*/);
});
