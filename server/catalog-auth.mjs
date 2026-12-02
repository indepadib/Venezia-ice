// Server-only authorization: verified Identity session plus explicit role or configured email.
export function isCatalogAdmin(user, configuredEmails=""){
 if(!user||typeof user.id!=="string"||!user.id.trim())return false;
 if(Array.isArray(user.roles)&&user.roles.includes("venezia-admin"))return true;
 if(typeof user.email!=="string"||!user.email.trim()||typeof configuredEmails!=="string")return false;
 const allowed=configuredEmails.split(/[;,\n]/).map(s=>s.trim().toLowerCase()).filter(s=>s.includes("@"));
 return allowed.includes(user.email.trim().toLowerCase());
}
