import {createHash} from "node:crypto";
export function preparePhoto(data){
 if(typeof data!=="string"||data.length>600030||!/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(data))throw Error("Photo WebP invalide ou trop volumineuse");
 const encoded=data.slice(23),bytes=Buffer.from(encoded,"base64");
 if(bytes.length<26||bytes.length>450000||bytes.toString("base64")!==encoded||bytes.toString("ascii",0,4)!=="RIFF"||bytes.toString("ascii",8,12)!=="WEBP"||bytes.readUInt32LE(4)!==bytes.length-8)throw Error("Format de photo invalide");
 let offset=12,images=0;
 while(offset+8<=bytes.length){const type=bytes.toString("ascii",offset,offset+4),len=bytes.readUInt32LE(offset+4);if(offset+8+len+(len%2)>bytes.length)throw Error("Photo tronquée");if(type==="ANIM"||type==="ANMF")throw Error("Photo animée non autorisée");if((type==="VP8 "||type==="VP8L")&&len>4)images++;offset+=8+len+(len%2)}
 if(offset!==bytes.length||images!==1)throw Error("Photo non conforme");
 const hash=createHash("sha256").update(bytes).digest("hex");
 const path="Menu-Maarif/Images/uploads/"+hash+".webp";
 return {path,base64:encoded};
}
