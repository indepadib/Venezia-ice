"use strict";
(function(global){
function localizedProductField(product,field,translations,locale){
 const raw=field==="name"||field==="description"?product[field]:product.tech?.[field];
 const original=typeof raw==="string"?raw.trim():"";
 const row=translations?.[product.id];
 const pair=row&&Object.hasOwn(row,field)?row[field]:null;
 if(original&&locale!=="fr"&&Array.isArray(pair)&&pair[0]===original&&typeof pair[1]==="string"&&pair[1].trim()){
  return {value:pair[1],lang:locale};
 }
 return {value:original,lang:"fr"};
}
global.VeneziaProductCopy={localizedProductField};
})(globalThis);
