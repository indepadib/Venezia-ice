// Print artwork uses the exact SVG logo from the public menu and the Maison V6 visual language.
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
function embed(svg,x,y,w,h){if(!svg.startsWith("<svg ")||!svg.endsWith("</svg>"))throw Error("SVG asset invalid");return svg.replace(/^<svg\s[^>]*>/,opening=>{const cleaned=opening.replace(/\s(?:width|height|x|y)="[^"]*"/g,"");return cleaned.slice(0,-1)+' x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'">';})}
function nameLines(name){const words=name.split(" ");if(name.length<=25)return [name];let lines=[""];for(const word of words){const i=lines.length-1;if(lines[i]&&(lines[i]+" "+word).length>25)lines.push(word);else lines[i]+=(lines[i]?" ":"")+word}return lines}
export function makePoster(store,officialLogo,qrSvg){
 const feedback=store.id==="avis";const name=nameLines(feedback?"Merci de votre visite":store.name),storeText=name.map((line,i)=>'<tspan x="210" dy="'+(i?16:0)+'">'+esc(line)+'</tspan>').join("");
 // A6 portrait, 4 SVG units per mm. All geometry is vector; QR remains square and unmodified.
 const logo=embed(officialLogo.trim(),100,17,220,81.573);
 const qr=embed(qrSvg.trim(),120,319,180,180);
 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="105mm" height="148mm" viewBox="0 0 420 592" role="img" aria-labelledby="poster-title">
<title id="poster-title">Venezia — ${feedback?"Votre avis":"Carte digitale"} — ${esc(store.name)}</title>
<defs><pattern id="poster-paper" width="72" height="72" patternUnits="userSpaceOnUse"><g fill="none" stroke="#682145" stroke-opacity=".065" stroke-width=".6"><path d="M0 36Q18 0 36 36T72 36M0 0Q18 36 36 0T72 0M0 72Q18 36 36 72T72 72M36 0Q0 18 36 36T36 72M0 0Q36 18 0 36T0 72M72 0Q36 18 72 36T72 72"/></g></pattern><linearGradient id="poster-wine" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#43132e"/><stop offset=".53" stop-color="#682145"/><stop offset="1" stop-color="#773653"/></linearGradient><clipPath id="poster-hero"><path d="M49 112H371Q400 112 400 141V500Q400 529 371 529H49Q20 529 20 500V141Q20 112 49 112Z"/></clipPath></defs>
<path fill="#f4e5d6" d="M0 0H420V592H0Z"/><path fill="url(#poster-paper)" d="M0 0H420V592H0Z"/>
${logo}
<g clip-path="url(#poster-hero)"><path fill="url(#poster-wine)" d="M20 112H400V529H20Z"/>
<g fill="none" stroke="#e9bdcc" stroke-width="1" opacity=".15" transform="translate(188 77) scale(.78)">
<path d="M75 343V180a155 155 0 0 1 310 0v163M91 343V180a139 139 0 0 1 278 0v163M113 343V180a117 117 0 0 1 234 0v163M137 343V180a93 93 0 0 1 186 0v163M160 343V180a70 70 0 0 1 140 0v163"/>
<circle cx="230" cy="180" r="46"/><path d="M230 134c0 28 18 46 46 46-28 0-46 18-46 46 0-28-18-46-46-46 28 0 46-18 46-46Z" fill="#e9bdcc" fill-opacity=".19"/></g>
</g>
<text x="48" y="148" font-family="Arial, sans-serif" font-size="11" font-weight="600" letter-spacing="2.6" fill="#f5d5dc">${feedback?"VOTRE EXPÉRIENCE":"À TABLE"}</text><path d="${feedback?"M205 144H278":"M142 144H259"}" stroke="#e9bdcc" stroke-width=".8" opacity=".8"/>
<text x="46" y="198" font-family="Georgia, serif" font-size="42" fill="#fff5eb" letter-spacing="-1.7">${feedback?"Votre avis":"Le plaisir"}</text>
<text x="46" y="240" font-family="Georgia, serif" font-style="italic" font-size="42" fill="#e9bdcc" letter-spacing="-1.7">${feedback?"compte.":"commence ici."}</text>
<path d="M44 280H89M331 280H376" stroke="#e9bdcc" stroke-width=".8" opacity=".85"/>
<rect x="99" y="262" width="222" height="36" rx="18" fill="#f4e5d6"/>
<text x="210" y="285" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="600" letter-spacing="2" fill="#002919">${feedback?"PARTAGEZ VOTRE AVIS":"SCANNEZ LA CARTE"}</text>
<rect x="115" y="314" width="190" height="190" rx="19" fill="#f4e5d6" stroke="#e9bdcc" stroke-width="1.2"/>
${qr}
<!-- Original vector engraving details, inspired by the approved reference. Keep outside the QR quiet zone. -->
<g fill="none" stroke="#e9bdcc" stroke-width=".95" stroke-linecap="round" stroke-linejoin="round">
 <g transform="translate(31 374) scale(.83)">
  <path d="M2 104C9 101 15 101 23 104M3 106C21 112 54 112 74 105M8 104C19 101 29 99 32 92L32 72M66 104C55 101 45 99 42 92L42 72M32 72Q37 76 42 72M32 91Q37 94 42 91"/>
  <path d="M4 48Q37 58 70 48M4 48C7 66 20 74 37 74S67 66 70 48M4 48Q1 44 8 42M70 48Q74 44 67 42M9 54Q37 64 65 54M12 59Q37 71 62 59"/>
  <path d="M13 48C5 37 11 23 23 21C30 13 40 18 43 26C53 17 64 23 65 34Q71 42 65 48M15 35C12 28 18 23 23 23M24 27C27 20 36 22 40 29M44 29C49 24 57 25 61 30M19 45C21 38 30 36 35 39M44 42Q51 34 61 41"/>
  <path d="M46 21L60 0L66 3L53 25M57 5L62 9M54 11L59 15M50 17L55 21"/>
  <path d="M29 20Q15 17 17 2Q29 6 29 20M29 20Q30 8 41 7Q41 17 29 20M18 4L27 17M39 9L31 18"/>
  <g opacity=".65" stroke-width=".55"><path d="M13 54Q19 66 30 70M18 56Q23 66 33 71M24 58L35 71M30 59L36 72M43 60L40 72M49 59L43 70M56 58Q50 67 46 69M61 55Q54 66 50 68M37 76V90M26 103L34 98M47 98L56 103M13 32L16 30M20 36L23 34M27 29L30 27M35 32L38 34M47 31L49 29M54 31L57 33M58 44L61 45M29 44L31 42"/></g>
 </g>
 <g transform="translate(326 457) rotate(-17 30 20)">
  <path d="M1 18C1 6 14 0 30 0S59 6 59 18C59 23 46 27 30 27S1 23 1 18Z" fill="#e9bdcc" fill-opacity=".09"/>
  <path d="M1 18Q30 29 59 18L59 24Q56 32 30 34Q3 32 1 24ZM3 26Q30 37 57 26M3 28Q3 42 30 44Q57 42 57 28M6 34Q30 45 54 34"/>
  <path d="M5 19l4 3 4-1 4 4 4-1 4 3 5-2 4 3 5-3 5 1 4-4 4 1 4-4" stroke-width=".8"/>
  <g opacity=".65" stroke-width=".55"><path d="M6 13Q11 4 24 4M9 15Q15 7 26 6M14 17Q19 10 31 9M21 18Q27 13 36 11M29 19Q34 15 43 14M38 19L48 17M47 19L53 17M10 36L15 39M20 39L25 41M36 40L42 39M47 37L52 34"/></g>
 </g>
 <path d="M23 485C51 473 74 488 104 504M316 516C349 499 375 488 399 489" opacity=".5"/>
</g>
<path d="M44 542H376" stroke="#682145" stroke-opacity=".22" stroke-width=".8"/>
<text x="210" y="${name.length>1?559:568}" text-anchor="middle" fill="#002919" font-family="Georgia, serif" font-weight="600" font-size="${name.length>1?13:17}">${storeText}</text>
</svg>`;
}
export function printPage(store,poster){return '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Venezia — '+esc(store.name)+' — Affiche A6</title><style>*{box-sizing:border-box}body{margin:0;background:#f7ece2;font-family:Arial,sans-serif;color:#682145}.tools{padding:16px;text-align:center}button,a{font:inherit;display:inline-block;padding:12px 18px;border:1px solid #682145;border-radius:20px;background:#682145;color:#fff5eb;text-decoration:none;margin:4px;cursor:pointer}.sheet{width:min(105mm,calc(100vw - 24px));margin:0 auto 20px}.sheet>svg{width:100%;height:auto;display:block}@page{size:A6 portrait;margin:0}@media print{body{background:white;margin:0!important;padding:0!important}.tools{display:none!important}.sheet{width:105mm;height:148mm;margin:0;break-inside:avoid}.sheet>svg{width:105mm;height:148mm;print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style><body><div class="tools"><button onclick="window.print()">Imprimer / Enregistrer en PDF</button><a href="/menus/qr/'+esc(store.id)+'-affiche.svg" download>Affiche SVG</a><p>Format A6 · 105 × 148 mm · impression à 100 %</p></div><main class="sheet">'+poster+'</main></body></html>'}
