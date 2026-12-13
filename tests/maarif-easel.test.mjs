import test from "node:test";
import assert from "node:assert/strict";
import {makeEasel,easelPage,makeMaarifFeedbackFace,maarifFeedbackPath} from "../scripts/maarif-easel.mjs";
test("Maârif keeps the 100 × 200 mm format and QR art on the lower 75%",()=>{
 const s=makeEasel('<svg width="100mm"><path id="qr-pattern"/></svg>',["image-test-1","image-test-2"]);
 assert.match(s,/width="100mm" height="200mm"/);
 assert.match(s,/<svg x="52.5" y="210" width="315" height="630"/);
 assert.match(s,/id="qr-pattern"/);
 for(const label of ["Crêpe Pistachio","Milkshake Pistache Milano","Cornes de gazelle","Amlou"])assert.ok(s.includes(label));
 const page=easelPage("/recto","/verso");
 assert.match(page,/Télécharger le PDF A4 avec repères/);
 assert.match(page,/@page\{size:100mm 200mm;margin:0\}/);assert.match(page,/break-before:page/);
 assert.match(page,/src="\/recto"/);assert.match(page,/src="\/verso"/);
});

test("the Maârif review face has a distinct design without snack photos",()=>{
 const base='<svg viewBox="0 0 100 100"><path id="vector"/></svg>';
 const verso=makeMaarifFeedbackFace(base,base);
 assert.match(verso,/width="100mm" height="200mm"/);
 assert.match(verso,/On vous écoute/);
 assert.match(verso,/SCANNEZ POUR NOUS ÉCRIRE/);
 assert.doesNotMatch(verso,/Pistachio|Amlou|<image/);
 assert.equal(maarifFeedbackPath,"/avis/?store=maarif");
});
