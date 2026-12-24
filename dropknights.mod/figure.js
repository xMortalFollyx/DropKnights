// The small figure in the Loadout and Recruit windows. The game draws a plain soldier there, then the armour, kit and gun
// you picked. This puts a knight where the soldier was and leaves the kit and the gun as the game drew them.
import { variantOf, VARIANTS } from './leader.js';

const W = 64, H = 100;
const STEEL = '#aab2ba', LIGHT = '#c9d0d6', SHADE = '#7b848d', MAIL = '#6b747d', MAIL2 = '#59616a', DARK = '#0d0f11';
const WHITE = '#f6f5f1', WHITE2 = '#d5d0c2', RED = '#a3171f', BRASS = '#b08a45', LEATHER = '#4a3222', BOOT = '#3a3d41';

// The colours the game paints the soldier and his armour with. Everything else on the picture is gear.
const BODY = new Set(('4d5848 3c4638 1d2226 2c3338 2e3830 151b20 5a5040 424c40 3a4248 6d8c94 9fc0c6 2b322c 5c6468 d1a65a ' +
  '5d6a4e 4b5640 3d4840 2e372f 4d5a50 4a5358 5e686e 7c858a 9aa3a8 6c7478 e8e0d0 a0453c 2a2f2a').split(' ').map(h => parseInt(h, 16)));
// These also turn up on a gun, a medkit or a dressing, which all sit lower down.
const HIGH_ONLY = new Set([0x4b5640, 0x2e372f, 0x6d8c94, 0xe8e0d0, 0xa0453c]);

// The end of the figure's key: armour, kit, plates, ammo, frags, smokes, flashbangs, dressings, sidearm, class, person.
export function readKey(key) {
  const p = String(key || '').split(':');
  if (p.length < 13) return null;
  const [armour, , plate] = p.slice(-11), [role, name] = p.slice(-2);
  return { armour: Math.max(0, Math.min(3, armour | 0)), plate: Number(plate.replace('q', '')) || 0, role, name };
}

function helmet(r, leader) {
  if (leader === 'pilgrim') {
    r(STEEL, 25, 8, 14, 13); r('#d8a888', 28, 10, 9, 5); r(DARK, 29, 11, 2, 2); r(DARK, 34, 11, 2, 2);
    r('#b9ab94', 28, 14, 9, 9); r('#5a3a24', 25, 2, 14, 5); r(RED, 25, 5, 14, 2); r('#4a2e1c', 19, 7, 26, 2); r(BRASS, 31, 3, 3, 2);
    return;
  }
  const black = leader === 'warden', face = black ? '#3d434a' : leader === 'marshal' ? WHITE : STEEL, side = black ? '#2b3036' : leader === 'marshal' ? WHITE2 : SHADE;
  r(face, 26, 2, 12, 2); r(face, 24, 4, 16, 17); r(side, 37, 4, 3, 17); r(black ? '#555d66' : LIGHT, 25, 4, 2, 6);
  const trim = black ? face : BRASS;
  r(trim, 24, 9, 16, 4); r(DARK, 26, 10, 5, 2); r(DARK, 33, 10, 5, 2); r(trim, 31, 5, 2, 16);
  for (const x of [26, 28, 34, 36]) for (const y of [15, 17]) r(DARK, x, y, 1, 1);
  if (leader === 'marshal') { for (const x of [24, 28, 34, 38]) r(BRASS, x, 1, 2, 4); r(BRASS, 24, 4, 16, 2); r(RED, 30, 0, 4, 3); }
  if (leader === 'lionheart') { r('#b9802f', 22, 2, 20, 7); r('#8a5a20', 21, 5, 3, 18); r('#8a5a20', 40, 5, 3, 18); r('#d8a44a', 26, 1, 12, 4); r(DARK, 28, 4, 1, 1); r(DARK, 35, 4, 1, 1); r(DARK, 31, 6, 2, 1); }
  if (leader === 'warden') { r(WHITE, 24, 5, 16, 1); for (const s of [0, 1]) for (let i = 0; i < 4; i++) r(i % 2 ? WHITE2 : WHITE, s ? 40 + i : 23 - i, i, 1, 8 - i); r(RED, 23, 7, 2, 2); r(RED, 39, 7, 2, 2); }
  if (leader === 'shieldbearer') { r(STEEL, 27, 0, 10, 3); r(LIGHT, 28, 0, 4, 1); r(BRASS, 24, 4, 16, 1); }
}

// The knight himself, without gun or kit.
function knight({ armour, plate, role, name }) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const pen = c.getContext('2d', { willReadFrequently: true }), r = (color, x, y, w, h) => { pen.fillStyle = color; pen.fillRect(x, y, w, h); };
  const leader = role === 'leader' ? name ? VARIANTS[variantOf({ face: name })] : VARIANTS[0] : '';
  const mail = (x, y, w, h) => { r(MAIL, x, y, w, h); for (let j = 0; j < h; j++) for (let i = j % 2; i < w; i += 2) r(MAIL2, x + i, y + j, 1, 1); };
  // legs, knees and boots
  mail(22, 52, 9, 37); mail(33, 52, 9, 37);
  for (const x of [22, 33]) {
    r(SHADE, x, 76, 9, 12); r(STEEL, x + 1, 76, 3, 12);
    r(STEEL, x, 71, 9, 5); r(LIGHT, x + 2, 72, 4, 2);
    if (plate >= 3 || armour === 3) { r(SHADE, x, 64, 9, 7); r(STEEL, x + 1, 64, 3, 7); }
  }
  r(BOOT, 21, 88, 10, 7); r(BOOT, 33, 88, 10, 7); r('#24272a', 21, 93, 10, 2); r('#24272a', 33, 93, 10, 2);
  // arms
  mail(13, 24, 7, 24); mail(44, 24, 7, 24);
  if (plate >= 2) for (const x of [13, 44]) { r(SHADE, x, 34, 7, 9); r(STEEL, x + 1, 34, 3, 9); }
  // surcoat, longer in front of the legs, with a split
  r(WHITE, 20, 22, 24, 30); r(WHITE2, 41, 22, 3, 30); r(WHITE, 21, 52, 22, 16); r(WHITE2, 40, 52, 3, 16); r(WHITE2, 26, 55, 1, 13); r(WHITE2, 36, 55, 1, 13);
  r(MAIL2, 31, 60, 2, 8); r(RED, 21, 66, 10, 2); r(RED, 33, 66, 10, 2);
  if (plate >= 1 || armour === 2) { r(SHADE, 22, 24, 20, 20); r(STEEL, 23, 25, 18, 18); r(LIGHT, 23, 25, 18, 1); }
  if (armour === 3) { r(SHADE, 19, 22, 26, 28); r(STEEL, 21, 23, 20, 22); r(LIGHT, 22, 23, 6, 2); for (const y of [45, 48]) { r(STEEL, 20, y, 24, 2); } }
  // the cross
  for (let i = 0; i < 8; i++) { const w = 1 + Math.round(3 * Math.pow(i / 7, 1.7)); r(RED, 32 - w, 33 - i, w * 2, 1); r(RED, 32 - w, 34 + i, w * 2, 1); r(RED, 31 - i, 34 - w, 1, w * 2); r(RED, 32 + i, 34 - w, 1, w * 2); }
  // shoulders grow with the armour
  if (armour >= 1) for (const [x, s] of [[12, 1], [43, 0]]) { const h = [0, 4, 7, 9][armour]; r(SHADE, x, 22, 9, h); r(STEEL, x + 1, 22, 7, h - 1); r(LIGHT, x + 2 + s, 23, 3, 1); if (armour === 3) r(BRASS, x, 22 + h - 1, 9, 1); }
  r(LEATHER, 20, 49, 24, 3); r(BRASS, 30, 49, 4, 3);
  // the sword on his hip, for show
  r(BRASS, 43, 52, 5, 1); r(LEATHER, 45, 49, 1, 3); r('#2c2420', 44, 53, 3, 24); r(BRASS, 44, 77, 3, 1);
  mail(26, 20, 12, 3);
  helmet(r, leader);
  return pen.getImageData(0, 0, W, H).data;
}

const rgb = hex => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const HAND = rgb(STEEL), CUFF = rgb(MAIL2);

export function dressFigure(canvas) {
  const who = readKey(canvas.dataset.loDoll);
  if (!who || canvas.width !== W || canvas.height !== H) return false;
  const pen = canvas.getContext('2d'), image = pen.getImageData(0, 0, W, H), d = image.data;
  const color = (x, y) => { const i = (y * W + x) * 4; return d[i + 3] === 255 ? d[i] << 16 | d[i + 1] << 8 | d[i + 2] : -1; };
  // The game's own boot is black here. If it is not, this picture is done already or drawn in a way we do not know.
  if (color(22, 90) !== 0x1d2226) return false;
  const man = knight(who);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, c = color(x, y), head = y < 23 && x > 22 && x < 41;
    const gear = c >= 0 && !head && !(BODY.has(c) && !(y >= 40 && HIGH_ONLY.has(c)));
    if (gear) continue;
    if (man[i + 3]) for (let k = 0; k < 4; k++) d[i + k] = man[i + k];
    else if (c >= 0) d[i + 3] = 0;
  }
  // Hands and cuffs are drawn over the gun, always in the same place.
  const block = (rgb, x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const i = (y * W + x) * 4; d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255; } };
  block(HAND, 19, 46, 4, 4); block(HAND, 36, 46, 4, 4); block(CUFF, 15, 44, 5, 3); block(CUFF, 40, 44, 6, 3);
  pen.putImageData(image, 0, 0);
  return true;
}

export function buildFigure(api) {
  globalThis.__dropKnightsFigure?.disconnect();
  let told = false;
  const all = () => {
    try { for (const c of document.querySelectorAll('canvas[data-lo-doll][data-drawn]')) dressFigure(c); }
    catch (error) { if (!told) { told = true; api.warn('figure: ' + error); } }
  };
  // The game marks a figure when it has drawn it. This runs right after, before the screen is shown.
  const watch = globalThis.__dropKnightsFigure = new MutationObserver(all);
  watch.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-drawn', 'data-lo-doll'] });
  all();
}
