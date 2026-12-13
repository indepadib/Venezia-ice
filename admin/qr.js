"use strict";
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
let stores=[],feedback=null;
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function link(text,href,download){const a=el("a",text,"qr-action");a.href=href;if(download)a.download=download;else{a.target="_blank";a.rel="noopener noreferrer"}return a}
async function copy(value){try{await navigator.clipboard.writeText(value);$("qr-status").textContent="Adresse copiée."}catch{$("qr-status").textContent=value}}
function render(){const q=norm($("qr-search").value.trim());const list=[...(feedback&&norm(feedback.name+" "+feedback.id).includes(q)?[feedback]:[]),...stores.filter(s=>norm(s.name+" "+s.id).includes(q))];const root=$("qr-grid");root.replaceChildren();$("qr-count").textContent=list.filter(s=>s.id!=="avis").length+" / "+stores.length+" établissements"+(list.some(s=>s.id==="avis")?" + avis général":"");$("qr-print").disabled=!list.length;for(const s of list){
 const card=el("article",undefined,"qr-card");const paper=el("div",undefined,"qr-paper poster-paper");
 const img=el("img",undefined,"qr-poster");img.src=s.poster+'?v=8.5';img.alt="Affiche Venezia — "+s.name;img.width=420;img.height=840;
 img.addEventListener("error",()=>{$("qr-status").textContent="Affiche non chargée. Ne pas imprimer avant vérification.";$("qr-print").disabled=true});
 paper.append(img);
 const actions=el("div",undefined,"qr-actions qr-noprint"),copyBtn=el("button","Copier le lien");copyBtn.type="button";copyBtn.addEventListener("click",()=>copy(s.url));
 if(s.pdfA4)actions.append(link("PDF A4 avec repères",s.pdfA4,"venezia-maarif-a4-100x200.pdf"));
 actions.append(link(s.id==="maarif"?"Chevalet recto-verso":"Imprimer / PDF",s.print),link("Affiche SVG",s.poster,"venezia-"+s.id+"-100x200.svg"),link(s.id==="avis"?"Ouvrir le formulaire":"Ouvrir la carte",s.url),copyBtn,link("QR PNG",s.png,"venezia-"+s.id+".png"),link("QR SVG",s.svg,"venezia-"+s.id+".svg"));card.append(paper,actions);root.append(card)
}}
(async()=>{try{const res=await fetch("/.netlify/functions/catalog-session",{credentials:"same-origin",cache:"no-store"});const session=await res.json();if(!res.ok||!session.authorized){location.replace("/admin/login.html");return}const response=await fetch("/menus/qr/index.json",{cache:"no-cache"});if(!response.ok)throw Error("QR indisponibles");const data=await response.json();if(data.schemaVersion!==1||!Array.isArray(data.stores))throw Error("Référentiel QR invalide");stores=data.stores;feedback=data.feedback??null;$("qr-tools").hidden=false;$("qr-status").textContent="QR de production. Les 12 adresses historiques sont conservées. Vérifiez l'assortiment avant utilisation commerciale.";$("qr-search").addEventListener("input",render);$("qr-print").addEventListener("click",async()=>{const images=[...$("qr-grid").querySelectorAll("img")];try{await Promise.all(images.map(i=>i.decode()));window.print()}catch{$("qr-status").textContent="Impossible d'imprimer : image non chargée."}});render()}catch(e){$("qr-status").textContent=e.message||"Service indisponible"}})();
