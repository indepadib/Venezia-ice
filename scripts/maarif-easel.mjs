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

export function easelPage(front,back){
 return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Venezia · Chevalet Maârif recto-verso · 100 × 200 mm</title>
 <style>
 :root{font-family:system-ui,sans-serif;color:#43132e;background:#f4e5d6}body{margin:0}main{max-width:900px;margin:auto;padding:1rem}.info{margin:0 0 1.5rem}h1{margin:0 0 .5em}.button{border:0;border-radius:100px;background:#682145;color:white;padding:.75rem 1rem;font:inherit;cursor:pointer}.pages{display:flex;flex-wrap:wrap;gap:1.5rem;justify-content:center}figure{margin:0;flex:0 1 350px}figcaption{margin:0 0 .4rem;font-weight:650}.face{display:block;width:100%;height:auto;border:1px solid #dfc5ca}
 @page{size:100mm 200mm;margin:0}
 @media print{:root,body,main,.pages{margin:0;padding:0;display:block;width:100mm;height:auto;max-width:none;background:white}.info,figcaption{display:none}.pages figure{margin:0;width:100mm;height:200mm;break-inside:avoid}.pages figure+figure{break-before:page}.face{width:100mm;height:200mm;border:0;margin:0;print-color-adjust:exact}}
 </style></head><body><main>
 <header class="info"><h1>Chevalet Maârif</h1><p>100 × 200 mm par face. Imprimez à 100 % (taille réelle), sans ajustement. Pour une seule face, sélectionnez la page 1.</p><button class="button" type="button" onclick="window.print()">Imprimer / enregistrer en PDF</button></header>
 <section class="pages" aria-label="Aperçu des deux faces">
 <figure id="recto"><figcaption>Recto · La carte Maârif</figcaption><img class="face" src="${front}" alt="Nouveau chevalet Maârif : pause pistache, nouveaux parfums Cornes de gazelle et Amlou, QR de la carte" width="420" height="840"></figure>
 <figure id="verso"><figcaption>Verso · Votre avis</figcaption><img class="face" src="${back}" alt="Verso du chevalet : pause pistache et QR pour laisser un avis" width="420" height="840"></figure>
 </section></main></body></html>`;
}
