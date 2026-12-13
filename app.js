{
const $ = id => document.getElementById(id);

// Bücher: Live-Titel mit Amazon-Link. Neue Bücher hier eintragen.
const live = [
  {img:'zoo', title:'Mein erstes Ausmalbuch ab 2 Jahre: Süße Zootiere', text:'30 Zootiere wie Löwe, Elefant, Giraffe und Panda, einseitig bedruckt.', price:'6,99 €', asin:'B0HVL1Q5F1', age:'ab 2 Jahren'},
  {img:'weihnachten', title:'Mein erstes Weihnachts-Ausmalbuch ab 2 Jahre', text:'30 Motive wie Weihnachtsbaum, Schneemann und Rentier, einseitig bedruckt.', price:'6,99 €', asin:'B0HVNTG36T', age:'ab 2 Jahren'}
];
const soon = [
  {img:'tierwelt', title:'Das große Tier-Ausmalbuch', age:'ab 6 Jahren'},
  {img:'bauernhof', title:'Süße Bauernhoftiere', age:'ab 2 Jahren'},
  {img:'fahrzeuge', title:'Fahrzeuge', age:'ab 2 Jahren'},
  {img:'dinosaurier', title:'Dinosaurier', age:'ab 2 Jahren'},
  {img:'ostern', title:'Oster-Ausmalbuch', age:'ab 2 Jahren'}
];

$('shelf').innerHTML = live.map(b => `
  <article class="book">
    <img src="img/cover-${b.img}.webp" alt="Cover: ${b.title}" loading="lazy" width="640" height="823">
    <div>
      <span class="tag">${b.age}</span>
      <h3>${b.title}</h3>
      <p>${b.text}</p>
      <div class="row"><span class="price">${b.price}</span><a class="btn" href="https://www.amazon.de/dp/${b.asin}" rel="noopener">Bei Amazon ansehen</a></div>
    </div>
  </article>`).join('');

$('rail').innerHTML = soon.map(b => `
  <figure><img src="img/cover-${b.img}.webp" alt="Cover: ${b.title}" loading="lazy" width="640" height="847"><figcaption>${b.title}<small>${b.age}</small></figcaption></figure>`).join('');
const rail = $('rail');
const step = d => rail.scrollBy({left: d * rail.clientWidth * 0.8, behavior: 'smooth'});
$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });

// Malspiel
const motifs = [['loewe','Löwe'],['panda','Panda'],['kuh','Kuh'],['pferd','Pony'],['triceratops','Dino'],['feuerwehr','Feuerwehr'],['bagger','Bagger'],['rentier','Rentier']];
const colors = ['#ff3d7f','#ff8c42','#ffd23f','#7ed957','#4cc9f0','#3a6ff7','#b892ff','#a0522d','#ffc8a2','#9e9e9e','#ffffff'];
$('sheets').innerHTML = motifs.slice(0,8).map(([f,n]) => `<img src="img/motiv-${f}.png" alt="Malvorlage ${n}" loading="lazy">`).join('');
$('motifs').innerHTML = motifs.map(([f,n],i) => `<button type="button" data-f="${f}" aria-pressed="${i===0}" title="${n}"><img src="img/motiv-${f}.png" alt="${n}"></button>`).join('');
$('colors').innerHTML = colors.map((c,i) => `<button type="button" data-c="${c}" style="background:${c}" aria-pressed="${i===0}" aria-label="Farbe ${c}"></button>`).join('');

const cv = $('cv'), ctx = cv.getContext('2d', {willReadFrequently: true});
const W = cv.width, H = cv.height;
let color = colors[0], lines = null, history = [];

function load(f) {
  const img = new Image();
  img.onload = () => {
    ctx.fillStyle = '#fff'; ctx.fillRect(0,0,W,H);
    ctx.drawImage(img,0,0,W,H);
    const d = ctx.getImageData(0,0,W,H), p = d.data;
    lines = new Uint8Array(W*H);
    for (let i = 0; i < W*H; i++) {
      const v = (p[i*4]+p[i*4+1]+p[i*4+2])/3;
      if (v < 170) { lines[i] = 1; p[i*4]=p[i*4+1]=p[i*4+2]=43; } else { p[i*4]=p[i*4+1]=p[i*4+2]=255; }
    }
    ctx.putImageData(d,0,0);
    history = [];
  };
  img.src = `img/motiv-${f}.png`;
}

function fill(x, y) {
  if (!lines) return;
  const start = y*W + x;
  if (lines[start]) return;
  const d = ctx.getImageData(0,0,W,H), p = d.data;
  const r = parseInt(color.slice(1,3),16), g = parseInt(color.slice(3,5),16), b = parseInt(color.slice(5,7),16);
  const s = start*4;
  if (p[s]===r && p[s+1]===g && p[s+2]===b) return;
  history.push(ctx.getImageData(0,0,W,H)); if (history.length > 20) history.shift();
  const seen = new Uint8Array(W*H), stack = [start];
  const region = [];
  seen[start] = 1;
  while (stack.length) {
    const i = stack.pop(); region.push(i);
    const cx = i % W, cy = (i / W) | 0;
    const nb = [cx>0?i-1:-1, cx<W-1?i+1:-1, cy>0?i-W:-1, cy<H-1?i+W:-1];
    for (const n of nb) if (n >= 0 && !seen[n] && !lines[n]) { seen[n] = 1; stack.push(n); }
  }
  for (const i of region) { p[i*4]=r; p[i*4+1]=g; p[i*4+2]=b; }
  // Kantenpixel neben der Fläche mitfärben, damit keine weißen Säume bleiben
  for (const i of region) {
    for (const n of [i-1,i+1,i-W,i+W]) if (n>=0 && n<W*H && lines[n] && !seen[n]) {
      const k=n*4; if (p[k]>60) { p[k]=r; p[k+1]=g; p[k+2]=b; }
    }
  }
  ctx.putImageData(d,0,0);
}

cv.addEventListener('pointerdown', e => {
  const rc = cv.getBoundingClientRect();
  fill(Math.floor((e.clientX-rc.left)*W/rc.width), Math.floor((e.clientY-rc.top)*H/rc.height));
});
$('motifs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  for (const x of $('motifs').children) x.setAttribute('aria-pressed', x===b);
  load(b.dataset.f);
});
$('colors').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  for (const x of $('colors').children) x.setAttribute('aria-pressed', x===b);
  color = b.dataset.c;
});
$('undo').onclick = () => { const s = history.pop(); if (s) ctx.putImageData(s,0,0); };
$('clear').onclick = () => load($('motifs').querySelector('[aria-pressed=true]').dataset.f);
$('save').onclick = () => {
  try {
    const a = document.createElement('a');
    a.href = cv.toDataURL('image/png'); a.download = 'mein-malpfoetchen-bild.png'; a.click();
  } catch (err) { /* in manchen Vorschauen gesperrt */ }
};
load(motifs[0][0]);
}
