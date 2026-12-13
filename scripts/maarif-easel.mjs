// 100 × 200 mm, matching the original QR poster. Top 25% is new; the original design is at 75% scale.
export function makeEasel(poster,photos){
 const old=poster.trim().replace(/^<svg[^>]*>/,'<svg x="52.5" y="210" width="315" height="630" viewBox="0 0 420 840">');
 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="100mm" height="200mm" viewBox="0 0 420 840">
 <defs><pattern id="outer" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M0 18Q9 0 18 18T36 18M0 0Q9 18 18 0T36 0M0 36Q9 18 18 36T36 36" fill="none" stroke="#682145" stroke-opacity=".075" stroke-width=".6"/></pattern><clipPath id="ph1"><rect x="64" y="48" width="140" height="117" rx="11"/></clipPath><clipPath id="ph2"><rect x="216" y="48" width="140" height="117" rx="11"/></clipPath></defs>
 <rect width="420" height="840" fill="#f4e5d6"/><rect width="420" height="840" fill="url(#outer)"/>
 ${old}
 <rect x="53" y="14" width="314" height="191" rx="16" fill="#f3d9dd" stroke="#682145" stroke-opacity=".28" stroke-width=".7"/>
 <path d="M66 34H117M303 34H354" stroke="#682145" stroke-opacity=".55" stroke-width=".7"/>
 <text x="210" y="38" fill="#682145" text-anchor="middle" font-size="11.5" font-weight="bold" letter-spacing="2.1" font-family="Arial, sans-serif">PAUSE PISTACHE</text>
 <image x="64" y="48" width="140" height="117" clip-path="url(#ph1)" xlink:href="${photos[0]}" preserveAspectRatio="xMidYMid slice"/>
 <image x="216" y="48" width="140" height="117" clip-path="url(#ph2)" xlink:href="${photos[1]}" preserveAspectRatio="xMidYMid slice"/>
 <g fill="#43132e" font-family="Georgia, serif" font-size="10.8" font-weight="bold" text-anchor="middle"><text x="134" y="178">Crêpe Pistachio</text><text x="286" y="178">Milkshake Pistache Milano</text></g>
 <text x="210" y="194" text-anchor="middle" fill="#682145" font-family="Arial, sans-serif" font-size="9.3"><tspan font-weight="bold">Nouveaux parfums glacés</tspan> · Cornes de gazelle · Amlou</text>
 </svg>`;
}

export const maarifA4="/assets/impression/venezia-maarif-a4-100x200.pdf";
export function easelPage(front,back){
 return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Venezia · Chevalet Maârif recto-verso · 100 × 200 mm</title>
 <style>
 :root{font-family:system-ui,sans-serif;color:#43132e;background:#f4e5d6}body{margin:0}main{max-width:900px;margin:auto;padding:1rem}.info{margin:0 0 1.5rem}h1{margin:0 0 .5em}.button{display:inline-block;text-decoration:none;border:0;border-radius:100px;background:#682145;color:white;padding:.75rem 1rem;font:inherit;cursor:pointer}.controls{display:flex;align-items:center;flex-wrap:wrap;gap:.65rem}.button.secondary{background:transparent;color:#682145;border:1px solid #682145}.pages{display:flex;flex-wrap:wrap;gap:1.5rem;justify-content:center}figure{margin:0;flex:0 1 350px}figcaption{margin:0 0 .4rem;font-weight:650}.face{display:block;width:100%;height:auto;border:1px solid #dfc5ca}
 @page{size:100mm 200mm;margin:0}
 @media print{:root,body,main,.pages{margin:0;padding:0;display:block;width:100mm;height:auto;max-width:none;background:white}.info,figcaption{display:none}.pages figure{margin:0;width:100mm;height:200mm;break-inside:avoid}.pages figure+figure{break-before:page}.face{width:100mm;height:200mm;border:0;margin:0;print-color-adjust:exact}}
 </style></head><body><main>
 <header class="info"><h1>Chevalet Maârif</h1><p>100 × 200 mm par face. Imprimez à 100 % (taille réelle), sans ajustement. Pour une seule face, sélectionnez la page 1.</p><div class="controls"><a class="button" href="${maarifA4}" download>Télécharger le PDF A4 avec repères</a><button class="button secondary" type="button" onclick="window.print()">Imprimer au format 10 × 20 cm</button></div></header>
 <section class="pages" aria-label="Aperçu des deux faces">
 <figure id="recto"><figcaption>Recto · La carte Maârif</figcaption><img class="face" src="${front}" alt="Nouveau chevalet Maârif : pause pistache, nouveaux parfums Cornes de gazelle et Amlou, QR de la carte" width="420" height="840"></figure>
 <figure id="verso"><figcaption>Verso · Votre avis</figcaption><img class="face" src="${back}" alt="On vous écoute : QR pour donner un avis sur Venezia Ice Maârif" width="420" height="840"></figure>
 </section></main></body></html>`;
}

export const maarifFeedbackPath="/avis/?store=maarif";
export function makeMaarifFeedbackFace(logo,qr){
 const inset=(asset,x,y,width,height)=>asset.trim().replace(/^<svg\s[^>]*>/,opening=>{
  const viewBox=opening.match(/viewBox="[^"]+"/)?.[0];
  if(!viewBox)throw Error("Illustration vectorielle sans viewBox");
  return `<svg x="${x}" y="${y}" width="${width}" height="${height}" ${viewBox}>`;
 });
 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="100mm" height="200mm" viewBox="0 0 420 840" role="img" aria-labelledby="t">
<title id="t">On vous écoute · Venezia Ice Maârif</title>
<defs>
<pattern id="grain" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="2.6" r=".43" fill="#682145" opacity=".12"/><circle cx="5.3" cy="6.4" r=".3" fill="#682145" opacity=".10"/></pattern>
<linearGradient id="coupe" x1="0" x2="1"><stop stop-color="#f5d6df"/><stop offset=".46" stop-color="#fdf0e6"/><stop offset="1" stop-color="#e0adc3"/></linearGradient>
</defs>
<rect width="420" height="840" fill="#f8eadf"/><rect width="420" height="840" fill="url(#grain)"/>
<path d="M24 78V27H76m268 0h52v51M24 762v51h52m268 0h52v-51" fill="none" stroke="#682145" stroke-width="1.3"/>
${inset(logo,137,42,146,54.1)}
<text x="210" y="123" text-anchor="middle" font-size="11" font-family="Arial,sans-serif" letter-spacing="2.7" font-weight="bold" fill="#682145">VOTRE AVIS · MAÂRIF</text>
<text x="210" y="186" text-anchor="middle" font-size="51" font-family="Georgia,serif" font-weight="normal" fill="#43132e" letter-spacing="-2">On vous <tspan font-style="italic">écoute.</tspan></text>
<text x="210" y="216" text-anchor="middle" font-family="Arial,sans-serif" font-size="12.5" fill="#682145">Ce que vous avez aimé, ce qu’on peut améliorer.</text>
<!-- Illustration café / glacier, dessin vectoriel original -->
<path d="M46 395V349a164 96 0 0 1 328 0v46z" fill="#edcbd8"/>
<path d="M46 395V349a164 96 0 0 1 328 0v46z" fill="url(#grain)"/>
<path d="M46 396H374M54 402H368" fill="none" stroke="#682145" stroke-opacity=".35" stroke-width="1"/>
<g fill="none" stroke="#682145" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
<!-- Cuillère -->
<path d="M90 384q-13-18-14-40c-1-10 4-17 8-15 5 2 5 7 4 14q-2 19 8 40" fill="#e4b2c5"/>
<!-- Sommet et boules -->
<path d="M166 278q0-16 11-21q12-8 22 1 11 7 10 22" fill="#f6d2da"/>
<path d="M114 337q-10-13 1-26-2-14 11-22 13-12 26-6 10-7 20 1 13 3 16 16 12 8 9 22l-3 15z" fill="#e6b2c7"/>
<path d="M159 335q-4-15 6-24-1-11 9-19 10-11 22-6 13-6 24 2 12 4 14 15 12 8 10 23l-1 9z" fill="#fae9d8"/>
<path d="M218 337q-6-10 0-19 2-10 11-13 9-8 18-4 9-5 17 2 12 4 13 14 6 10-2 20z" fill="#c17a98"/>
<path d="M125 303q7-9 16-7m12-6q10 0 14 8m-47 12q6-4 15-1m28-9q6-4 10 0m39-5q8-1 12 5m-45 8q6-7 13-6m43 7q9-6 17 0m-26 9q7-3 11 0m-47-44q4-5 10-6m-16 12q3-2 6 0m55 40q7-4 14 0" stroke-opacity=".46"/>
<!-- Coupe sur pied -->
<path d="M105 332q78 18 176 0-4 32-51 42-19 5-27 5v12q8 9 34 12-45 10-84 0 24-4 32-12v-12q-58-6-75-31z" fill="url(#coupe)"/>
<path d="M111 343q75 22 164 0m-149 10q61 18 137 0m-117 12q56 11 98-1m-58 16q9 5 17 0m-32 23q27 4 48 0" stroke-opacity=".61"/>
<path d="M126 346q10 13 29 20m-8-17q8 11 23 19m-3-14q6 11 18 16m47-15q-6 8-18 15m41-20q-13 13-27 17" stroke-opacity=".46"/>
<!-- Soucoupe et espresso -->
<ellipse cx="316" cy="393" rx="46" ry="9" fill="#f4d8e0"/>
<path d="M283 364q5 24 26 28h17q17-6 21-28" fill="#f9eadf"/>
<path d="M345 367q10-8 18-2 5 9-6 15l-12 4m7-13q4-3 7-1-1 4-6 5" fill="#f8e0e6"/>
<ellipse cx="315" cy="363" rx="33" ry="9" fill="#dea6c0"/>
<ellipse cx="315" cy="363" rx="26" ry="5.6" fill="#81425b"/>
<path d="M295 363q12-5 26-3 13 2 13 3m-39 15q22 7 36 1m-47 15q18 5 48 1M311 349q-8-10 2-20 5-5 1-11m12 27q8-8 1-15" stroke-opacity=".66"/>
</g>
<path d="M91 290q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8zm217-31q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8z" fill="#682145" fill-opacity=".58"/>
<text x="210" y="440" text-anchor="middle" font-family="Arial,sans-serif" fill="#682145" font-size="12" font-weight="bold" letter-spacing="2">SCANNEZ POUR NOUS ÉCRIRE</text>
<rect x="92" y="461" width="236" height="236" rx="20" fill="#f4e5d6" stroke="#682145" stroke-width="1.1"/>
${inset(qr,105,474,210,210)}
<text x="210" y="748" text-anchor="middle" font-family="Georgia,serif" font-size="23" font-style="italic" fill="#43132e">Merci de votre visite.</text>
<text x="210" y="777" text-anchor="middle" font-family="Arial,sans-serif" font-size="11.5" fill="#682145">Votre avis peut rester anonyme.</text>
</svg>`;
}
