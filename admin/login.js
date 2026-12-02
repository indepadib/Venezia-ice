"use strict";
const $=id=>document.getElementById(id);
$("login-form").addEventListener("submit",async e=>{
 e.preventDefault();$("submit").disabled=true;$("message").textContent="Connexion…";
 try{
  const r=await fetch("/.netlify/functions/catalog-session",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({action:"login",email:$("email").value,password:$("password").value})});
  $("password").value="";const result=await r.json();if(!r.ok)throw Error(result.error||"Connexion refusée");
  const check=await fetch("/.netlify/functions/catalog-session",{credentials:"same-origin",cache:"no-store"});const user=await check.json();if(!check.ok)throw Error(user.error||"Vérification de la session impossible.");if(!user.authenticated)throw Error("Session non établie. Réessayez la connexion.");if(!user.authorized)throw Error("Compte connecté, mais non autorisé à gérer le catalogue.");
  location.assign("catalog-draft.html?mode=server");
 }catch(e){$("message").textContent=e.message}finally{$("submit").disabled=false}
});

const authParams=new URLSearchParams(location.hash.slice(1));
if(["invite_token","recovery_token","confirmation_token"].some(k=>authParams.has(k))){
 $("activation-note").hidden=false;
 const script=document.createElement("script");script.src="https://identity.netlify.com/v1/netlify-identity-widget.js";
 script.onload=()=>{const identity=window.netlifyIdentity;if(!identity){$("message").textContent="Activation indisponible.";return}identity.on("login",()=>{$("activation-note").hidden=true;history.replaceState(null,"",location.pathname);identity.close();$("message").textContent="Compte activé. Connectez-vous avec votre adresse e-mail et le mot de passe choisi."});$("activation-open").addEventListener("click",()=>identity.open());};
 script.onerror=()=>{$("message").textContent="Impossible de charger l'activation. Réessayez depuis le lien d'invitation."};document.head.append(script);
}
