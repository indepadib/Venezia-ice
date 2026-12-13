import {storeDirectory} from "./home-directory.mjs";
import {buildQR} from "./build-qr.mjs";
import {execFileSync} from "node:child_process";
import {mkdirSync,copyFileSync,readFileSync,writeFileSync,rmSync,statSync} from "node:fs";
import {dirname,extname,join} from "node:path";
const files=execFileSync("git",["ls-files","-z"],{encoding:"utf8",maxBuffer:20*1024*1024}).split("\0").filter(Boolean);
const allowed=new Set([".html",".css",".js",".mjs",".svg",".png",".jpg",".jpeg",".webp",".gif",".ico",".avif",".woff",".woff2",".ttf",".mp4",".webm",".pdf"]);
const deny=/^(?:\.git(?:hub)?|node_modules|dist|docs|scripts|server|tests|netlify|data)(?:\/|$)/i;
rmSync("dist",{recursive:true,force:true});
for(const file of files){
 if(!["data/previews/network-menu.json"].includes(file)&&!/^data\/previews\/menu-products-(en|es|ar)\.json$/.test(file)&&(deny.test(file)||!allowed.has(extname(file).toLowerCase())))continue;
 if(file.split("/").some(p=>p.startsWith(".")))continue;
 if(!statSync(file).isFile())continue;
 const out=join("dist",file);mkdirSync(dirname(out),{recursive:true});copyFileSync(file,out);
}
for(const required of ["index.html","menus/preview.html","admin/login.html","admin/catalog-draft.html","data/previews/network-menu.json"])statSync(join("dist",required));
copyFileSync(join("dist","menus","preview.html"),join("dist","menus","index.html"));
const routes=await buildQR("dist");
const home=readFileSync("dist/index.html","utf8");
const outlet="<!-- VENEZIA_STORE_DIRECTORY -->";
if(!home.includes(outlet))throw Error("Emplacement de l’annuaire manquant");
writeFileSync("dist/index.html",home.replace(outlet,storeDirectory(routes)));
console.log("Public site staged; internal source catalogs excluded from static deployment.");
