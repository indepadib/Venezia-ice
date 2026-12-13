"use strict";
(()=>{
const t=(k,fr)=>window.VeneziaI18n?.t(k,fr)??fr;
const mapping={maarif:"Casablanca - Maarif",tahiti:"Casablanca - Tahiti","m5-sd":"Casablanca - Aéroport Mohammed V sous douane","m5-hd":"Casablanca - Aéroport Mohammed V hors douane","agadir-bay":"Agadir - Agadir Bay","agadir-marina":"Agadir - Marina",taghazout:"Agadir - Taghazout",marrakech:"Marrakech - Menara Mall","rabat-sd":"Rabat - Aéroport Rabat-Salé",tanger:"Tanger - Marina Tanger",saidia:"Saïdia - Marina Saïdia"};
const dialog=document.getElementById("feedback-dialog"),key="venezia-feedback-prompt-v1";let offered=false,completed=false,visibleMs=0,last=Date.now(),timer=null,lastInteraction=Date.now(),prefilledStore=null,storeEdited=false;
function mark(){offered=true;try{sessionStorage.setItem(key,"1")}catch{}if(timer)clearInterval(timer)}
function prefill(form,id){const select=form.elements.point_de_vente;if(mapping[id]&&Array.from(select.options).some(o=>o.value===mapping[id]))select.value=mapping[id];else if(id==="morocco-mall")select.value="";}
for(const form of document.querySelectorAll(".venezia-feedback-form")){
 form.elements.point_de_vente.addEventListener("change",()=>{storeEdited=true});
 const rating=form.querySelector(".vf-rating");const status=form.querySelector(".vf-status"),submit=form.querySelector(".vf-send");
 function paint(){const n=Number(form.elements.note.value||0);rating.querySelectorAll("label").forEach((l,i)=>l.classList.toggle("vf-chosen",i<n))}
 rating.addEventListener("change",paint);
 if(!dialog)prefill(form,new URLSearchParams(location.search).get("store"));
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(submit.disabled)return;submit.disabled=true;submit.textContent=t("feedback.sending","Envoi…");status.textContent="";
  try{const params=new URLSearchParams(new FormData(form));const res=await fetch("/",{method:"POST",signal:AbortSignal.timeout?AbortSignal.timeout(15000):undefined,headers:{"Content-Type":"application/x-www-form-urlencoded"},body:params.toString()});if(!res.ok)throw Error("Envoi indisponible");
   completed=true;mark();form.replaceChildren();const thanks=document.createElement("div");thanks.className="vf-thanks";const title=document.createElement("h3");title.textContent=t("feedback.thanks","Merci pour votre avis !");const p=document.createElement("p");p.textContent=t("feedback.received","Votre retour a été transmis. À très bientôt chez Venezia.");thanks.append(title,p);if(dialog){const b=document.createElement("button");b.type="button";b.className="vf-send";b.textContent=t("feedback.backToMenu","Revenir à la carte");b.addEventListener("click",()=>dialog.close());thanks.append(b)}else{const a=document.createElement("a");a.href=window.VeneziaI18n?.url("/")??"/";a.textContent=t("feedback.backHome","Retour à Venezia");thanks.append(a)}form.append(thanks);
  }catch{status.textContent=t("feedback.failed","Votre avis n'a pas pu être envoyé. Réessayez dans un instant.");submit.disabled=false;submit.textContent=t("feedback.send","Envoyer mon avis")}
 });
}
if(!dialog)return;
const picker=document.getElementById("store-picker");
function open(){if(dialog.open)return;if(!completed&&(!storeEdited||prefilledStore!==picker?.value)){prefill(dialog.querySelector("form"),picker?.value);prefilledStore=picker?.value;storeEdited=false;}mark();dialog.showModal()}
for(const a of document.querySelectorAll("[data-feedback-open]"))a.addEventListener("click",e=>{if(typeof dialog.showModal!=="function")return;e.preventDefault();open()});
for(const b of dialog.querySelectorAll("[data-feedback-close]"))b.addEventListener("click",()=>dialog.close());
dialog.addEventListener("close",mark);
try{offered=sessionStorage.getItem(key)==="1"}catch{}
for(const event of ["pointerdown","keydown","scroll","touchstart"])document.addEventListener(event,()=>{lastInteraction=Date.now()},{passive:true,capture:true});
if(!offered&&typeof dialog.showModal==="function"){
 timer=setInterval(()=>{const now=Date.now(),elapsed=Math.min(now-last,1000);last=now;if(document.visibilityState==="visible")visibleMs+=elapsed;if(visibleMs<90000||offered||!picker?.value||document.querySelector("dialog[open]")||now-lastInteraction<6000||document.activeElement?.matches("input,textarea,select,[contenteditable=true]")||document.body.classList.contains("is-searching"))return;open()},1000);
}
})();