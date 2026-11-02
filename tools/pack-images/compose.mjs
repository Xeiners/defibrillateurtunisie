// Compose une image par pack : l'armoire AIVIA IN, l'appareil devant elle,
// nos quatre panneaux, le kit de secours et la mention « Formation offerte ».
// Fond blanc, 1600 x 800 : le format de la case des packs (≈ 2:1).
import fs from 'node:fs'
const DL = '../dl/'
const ITEMS = {
  cabinet: { src: DL + 'aivia-in-droite.png', w: 1200, box: [196, 142, 914, 1038] },
  signs: { src: 'signs.png', w: 1880, box: [32, 48, 1838, 876] },
  // Le kit réellement fourni ; détouré (fond transparent) depuis la photo du client.
  kit: { src: DL + 'kit-fourni.png', w: 609, box: [20, 0, 596, 572] },
  essentiel: { src: DL + 'mindray1.png', w: 1000, box: [142, 86, 856, 958] },
  premium: { src: DL + 'g5-front.jpg', w: 1392, box: [284, 206, 1128, 1300], key: true },
  confort: { src: DL + 'zoll-off-front.jpg', w: 2848, box: [416, 320, 2488, 2780], key: true },
}
const widthAt = (item, height) => (item.box[2] - item.box[0]) * height / (item.box[3] - item.box[1])
// Place un élément recadré sur sa boîte utile : (left, top) et hauteur voulue.
function crop(item, left, top, height) {
  const [x0, y0] = item.box
  const s = height / (item.box[3] - y0)
  return `<div style="position:absolute;left:${left}px;top:${top}px;width:${widthAt(item, height)}px;height:${height}px;overflow:hidden">
    <img src="${item.src}" style="position:absolute;left:${-x0 * s}px;top:${-y0 * s}px;width:${item.w * s}px;${item.key ? 'filter:url(#key);' : ''}"></div>`
}
const shadow = (left, top, width) =>
  `<div style="position:absolute;left:${left}px;top:${top}px;width:${width}px;height:56px;border-radius:50%;background:radial-gradient(closest-side,rgb(7 18 36/.2),transparent)"></div>`

const BADGE = `<div style="position:absolute;right:44px;top:40px;display:flex;align-items:center;gap:18px;font-family:Jakarta,sans-serif">
  <svg viewBox="0 0 24 24" width="72" height="72"><path fill="#069a55" d="M9.5 2h5v7.5H22v5h-7.5V22h-5v-7.5H2v-5h7.5Z"/></svg>
  <span style="font-size:60px;font-weight:800;letter-spacing:.02em;color:#071224;white-space:nowrap">FORMATION <span style="color:#069a55">OFFERTE</span></span>
</div>`

for (const pack of ['essentiel', 'confort', 'premium']) {
  // L'appareil, centré sur x = 245, posé sur le sol (bas à 762), devant le
  // flanc de l'armoire : sa face, tournée vers la droite, reste visible.
  const device = ITEMS[pack]
  const deviceLeft = Math.round(245 - widthAt(device, 500) / 2)
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Jakarta'; src: url('file:///C:/Users/xeine/Desktop/Just/REACT/CardioLife/defibrillateurtunisie/node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2') format('woff2'); font-weight: 200 800; }
html,body{margin:0;width:1600px;height:800px;background:#fff;overflow:hidden}</style></head><body>
<svg width="0" height="0" style="position:absolute"><filter id="key" color-interpolation-filters="sRGB">
  <!-- Le blanc du fond devient transparent, l'objet reste opaque. -->
  <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -12 -12 -12 0 36"/></filter></svg>
${shadow(20, 738, 450)}
${shadow(1110, 748, 320)}
${crop(ITEMS.cabinet, 330, 50, 710)}
${crop(device, deviceLeft, 262, 500)}
${crop(ITEMS.signs, 962, 172, 280)}
${crop(ITEMS.kit, 1112, 466, 310)}
${BADGE}
</body></html>`
  fs.writeFileSync(`${pack}.html`, html)
}
