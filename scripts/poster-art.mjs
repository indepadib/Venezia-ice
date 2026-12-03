// Print artwork uses the exact SVG logo from the public menu and the Maison V6 visual language.
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
function embed(svg,x,y,w,h){if(!svg.startsWith("<svg ")||!svg.endsWith("</svg>"))throw Error("SVG asset invalid");return svg.replace(/^<svg\s[^>]*>/,opening=>{const cleaned=opening.replace(/\s(?:width|height|x|y)="[^"]*"/g,"");return cleaned.slice(0,-1)+' x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'">';})}
function nameLines(name){const words=name.split(" ");if(name.length<=25)return [name];let lines=[""];for(const word of words){const i=lines.length-1;if(lines[i]&&(lines[i]+" "+word).length>25)lines.push(word);else lines[i]+=(lines[i]?" ":"")+word}return lines}
export function makePoster(store,officialLogo,qrSvg){
 const name=nameLines(store.name),storeText=name.map((line,i)=>'<tspan x="210" dy="'+(i?16:0)+'">'+esc(line)+'</tspan>').join("");
 // A6 portrait, 4 SVG units per mm. All geometry is vector; QR remains square and unmodified.
 const logo=embed(officialLogo.trim(),100,17,220,81.573);
 const qr=embed(qrSvg.trim(),109,306,202,202);
 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="105mm" height="148mm" viewBox="0 0 420 592" role="img" aria-labelledby="poster-title">
<title id="poster-title">Venezia — Carte digitale — ${esc(store.name)}</title>
<defs><pattern id="poster-paper" width="72" height="72" patternUnits="userSpaceOnUse"><g fill="none" stroke="#682145" stroke-opacity=".065" stroke-width=".6"><path d="M0 36Q18 0 36 36T72 36M0 0Q18 36 36 0T72 0M0 72Q18 36 36 72T72 72M36 0Q0 18 36 36T36 72M0 0Q36 18 0 36T0 72M72 0Q36 18 72 36T72 72"/></g></pattern><linearGradient id="poster-wine" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#43132e"/><stop offset=".53" stop-color="#682145"/><stop offset="1" stop-color="#773653"/></linearGradient><clipPath id="poster-hero"><path d="M20 111H363Q400 111 400 148V524H57Q20 524 20 487Z"/></clipPath></defs>
<path fill="#f4e5d6" d="M0 0H420V592H0Z"/><path fill="url(#poster-paper)" d="M0 0H420V592H0Z"/>
${logo}
<g clip-path="url(#poster-hero)"><path fill="url(#poster-wine)" d="M20 111H400V524H20Z"/>
<g fill="none" stroke="#e9bdcc" stroke-width="1" opacity=".15" transform="translate(188 77) scale(.78)">
<path d="M75 343V180a155 155 0 0 1 310 0v163M91 343V180a139 139 0 0 1 278 0v163M113 343V180a117 117 0 0 1 234 0v163M137 343V180a93 93 0 0 1 186 0v163M160 343V180a70 70 0 0 1 140 0v163"/>
<circle cx="230" cy="180" r="46"/><path d="M230 134c0 28 18 46 46 46-28 0-46 18-46 46 0-28-18-46-46-46 28 0 46-18 46-46Z" fill="#e9bdcc" fill-opacity=".19"/></g>
</g>
<text x="43" y="148" font-family="Arial, sans-serif" font-size="11" font-weight="600" letter-spacing="2.6" fill="#f5d5dc">À TABLE</text>
<text x="41" y="200" font-family="Georgia, serif" font-size="42" fill="#fff5eb" letter-spacing="-1.7">Le plaisir</text>
<text x="41" y="247" font-family="Georgia, serif" font-style="italic" font-size="42" fill="#e9bdcc" letter-spacing="-1.7">commence ici.</text>
<text x="210" y="284" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="600" letter-spacing="1.4" fill="#fff5eb">SCANNEZ LA CARTE</text>
<rect x="101" y="298" width="218" height="218" rx="16" fill="#ffffff"/>
${qr}
<path d="M44 542H376" stroke="#682145" stroke-opacity=".22" stroke-width=".8"/>
<text x="210" y="${name.length>1?559:568}" text-anchor="middle" fill="#002919" font-family="Arial, sans-serif" font-weight="600" font-size="${name.length>1?13:15}">${storeText}</text>
</svg>`;
}
export function printPage(store,poster){return '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Venezia — '+esc(store.name)+' — Affiche A6</title><style>*{box-sizing:border-box}body{margin:0;background:#f7ece2;font-family:Arial,sans-serif;color:#682145}.tools{padding:16px;text-align:center}button,a{font:inherit;display:inline-block;padding:12px 18px;border:1px solid #682145;border-radius:20px;background:#682145;color:#fff5eb;text-decoration:none;margin:4px;cursor:pointer}.sheet{width:min(105mm,calc(100vw - 24px));margin:0 auto 20px}.sheet>svg{width:100%;height:auto;display:block}@page{size:A6 portrait;margin:0}@media print{body{background:white;margin:0!important;padding:0!important}.tools{display:none!important}.sheet{width:105mm;height:148mm;margin:0;break-inside:avoid}.sheet>svg{width:105mm;height:148mm;print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style><body><div class="tools"><button onclick="window.print()">Imprimer / Enregistrer en PDF</button><a href="/menus/qr/'+esc(store.id)+'-affiche.svg" download>Affiche SVG</a><p>Format A6 · 105 × 148 mm · impression à 100 %</p></div><main class="sheet">'+poster+'</main></body></html>'}
