"use strict";
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
let stores=[];
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function link(text,href,download){const a=el("a",text,"qr-action");a.href=href;if(download)a.download=download;else{a.target="_blank";a.rel="noopener noreferrer"}return a}
async function copy(value){try{await navigator.clipboard.writeText(value);$("qr-status").textContent="Adresse copiée."}catch{$("qr-status").textContent=value}}
function render(){const list=stores.filter(s=>norm(s.name+" "+s.id).includes(norm($("qr-search").value.trim())));const root=$("qr-grid");root.replaceChildren();$("qr-count").textContent=list.length+" / "+stores.length+" établissements";$("qr-print").disabled=!list.length;for(const s of list){
 const card=el("article",undefined,"qr-card");const paper=el("div",undefined,"qr-paper");
 const logo=el("img",undefined,"qr-logo");logo.src="/Menu-Maarif/brand/venezia-logo.svg";logo.alt="Venezia";logo.width=180;logo.height=70;
 const kicker=el("p","CAFÉ · GLACIER · RESTAURANT","qr-kicker");const title=el("h2","La carte");const name=el("p",s.name,"qr-store-name");
 const img=el("img",undefined,"qr-code");img.src=s.png;img.alt="QR code de la carte "+s.name;img.width=768;img.height=768;
 img.addEventListener("error",()=>{$("qr-status").textContent="Un QR n'a pas pu être chargé. Ne pas imprimer avant vérification.";$("qr-print").disabled=true});
 paper.append(logo,kicker,title,name,img,el("p","Scannez pour découvrir notre carte","qr-caption"),el("p",s.url.replace("https://",""),"qr-address"));
 const actions=el("div",undefined,"qr-actions qr-noprint"),copyBtn=el("button","Copier le lien");copyBtn.type="button";copyBtn.addEventListener("click",()=>copy(s.url));
 actions.append(link("Ouvrir la carte",s.url),copyBtn,link("PNG",s.png,"venezia-"+s.id+".png"),link("SVG",s.svg,"venezia-"+s.id+".svg"));card.append(paper,actions);root.append(card)
}}
(async()=>{try{const res=await fetch("/.netlify/functions/catalog-session",{credentials:"same-origin",cache:"no-store"});const session=await res.json();if(!res.ok||!session.authorized){location.replace("/admin/login.html");return}const response=await fetch("/menus/qr/index.json",{cache:"no-cache"});if(!response.ok)throw Error("QR indisponibles");const data=await response.json();if(data.schemaVersion!==1||!Array.isArray(data.stores))throw Error("Référentiel QR invalide");stores=data.stores;$("qr-tools").hidden=false;$("qr-status").textContent="QR de production. Les 12 adresses historiques sont conservées. Vérifiez l'assortiment avant utilisation commerciale.";$("qr-search").addEventListener("input",render);$("qr-print").addEventListener("click",async()=>{const images=[...$("qr-grid").querySelectorAll("img")];try{await Promise.all(images.map(i=>i.decode()));window.print()}catch{$("qr-status").textContent="Impossible d'imprimer : image non chargée."}});render()}catch(e){$("qr-status").textContent=e.message||"Service indisponible"}})();
