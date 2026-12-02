"use strict";
const $=id=>document.getElementById(id);
$("login-form").addEventListener("submit",async e=>{
 e.preventDefault();$("submit").disabled=true;$("message").textContent="Connexion…";
 try{
  const r=await fetch("/.netlify/functions/catalog-session",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({action:"login",email:$("email").value,password:$("password").value})});
  $("password").value="";const result=await r.json();if(!r.ok)throw Error(result.error||"Connexion refusée");
  const check=await fetch("/.netlify/functions/catalog-session",{credentials:"same-origin",cache:"no-store"});const user=await check.json();if(!check.ok||!user.authorized)throw Error("Compte non autorisé à gérer le catalogue.");
  location.assign("catalog-draft.html?mode=server");
 }catch(e){$("message").textContent=e.message}finally{$("submit").disabled=false}
});
