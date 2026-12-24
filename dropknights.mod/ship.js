// The mothership is drawn by the game itself, not from models a mod can swap. So its plain
// materials are traded for white enamel, stone and oak where the ship is shown, on the ship only,
// and great red crosses are laid on the hull. They lift off with the roof when you look inside.
import { material } from './remaster.js';
import { hdMod } from './hd.js';

// Which paint each of the game's own materials becomes, outside the hull and inside it.
const OUTSIDE = {
  metal: ['white', 0.88, 0.86, 0.82], metalDark: ['keep', 0.95, 0.92, 0.86], metalRust: ['red', 0.85, 0.8, 0.8],
  olive: ['red', 0.95, 0.9, 0.9], trim: ['red', 0.95, 0.9, 0.9], radiator: ['steel', 0.8, 0.8, 0.8],
  scaffold: ['oak', 0.9, 0.9, 0.9], white: ['white', 1, 1, 0.97], cable: ['black', 1, 1, 1], prefab: ['white', 1, 1, 1]
};
const INSIDE = {
  metal: ['wall', 0.8, 0.78, 0.74], metalDark: ['flag', 0.62, 0.6, 0.57], metalRust: ['oak', 0.8, 0.8, 0.8],
  olive: ['oak', 0.85, 0.85, 0.85], trim: ['red', 0.9, 0.9, 0.9], radiator: ['iron', 0.9, 0.9, 0.9],
  scaffold: ['oak', 0.9, 0.9, 0.9], white: ['linen', 0.95, 0.95, 0.92], cable: ['black', 1, 1, 1],
  prefab: ['crate', 0.9, 0.9, 0.9], canvas: ['linen', 0.9, 0.9, 0.9], pad: ['flag', 0.8, 0.8, 0.8], hazard: [null, 0.72, 0.2, 0.55]
};

const pictures = {};
function picture(name, like) {
  if (pictures[name]) return pictures[name];
  // Never 128 wide: Under the Light HD takes every 128 wide picture for a road, and after a landing it cuts away
  // whatever is not on its map of roads. That made the ship's floors and hull see-through.
  const size = 256, canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d'), image = pen.createImageData(size, size), px = material(name);
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i += 4) {
    const q = ((y >> 1) * 512 + (x >> 1) * 2) * 3;
    for (let c = 0; c < 3; c++) image.data[i + c] = (px[q + c] + px[q + 3 + c]) / 2;
    image.data[i + 3] = 255;
  }
  pen.putImageData(image, 0, 0);
  const map = like.clone();
  map.source = new like.source.constructor(canvas);
  map.needsUpdate = true;
  return pictures[name] = map;
}

function crosses(view) {
  const roofs = view.deck?.roofs, sample = Object.values(roofs || {})[0]?.children?.[0];
  if (!sample?.geometry?.attributes?.position || view.ship.getObjectByName('dropknights:crosses')) return;
  const Geometry = sample.geometry.constructor, Attribute = sample.geometry.attributes.position.constructor, points = [];
  const top = 9.6;
  const wide = (r, t) => r * (0.13 + 0.32 * Math.pow(t, 1.9));
  for (const [x, z, r] of [[-14, 0, 30]]) for (let arm = 0; arm < 4; arm++) for (let i = 0; i < 10; i++) {
    const a = i / 10, b = (i + 1) / 10, c = [1, 0, -1, 0][arm], s = [0, 1, 0, -1][arm];
    const p = (t, side) => { const u = t * r, w = side * wide(r, t); return [x + u * c - w * s, top, z + u * s + w * c]; };
    const [A, B, C, D] = [p(a, -1), p(b, -1), p(b, 1), p(a, 1)];
    points.push(...A, ...C, ...B, ...A, ...D, ...C);
  }
  const geometry = new Geometry();
  geometry.setAttribute('position', new Attribute(new Float32Array(points), 3));
  geometry.computeVertexNormals();
  const paint = sample.material.clone();
  paint.map = null;
  paint.vertexColors = false;
  paint.color.setRGB(0.5, 0.02, 0.035);
  paint.userData.dropknights = true;
  const mesh = new sample.constructor(geometry, paint);
  mesh.name = 'dropknights:crosses';
  view.ship.add(mesh);
}

// Both sides fly the same strike craft in a space fight. The enemy's have a warm engine glow, so
// those get the game's own look back and only yours are white.
const SHARED = /^prop:(scFighter|scBomber|dropGunshipVtol)$/;
function enemyCraft(models, root) {
  root.traverse(mesh => {
    if (!mesh.isMesh || !SHARED.test(mesh.name) || mesh.userData.dropknights) return;
    const glow = [...(mesh.parent?.children || []), ...mesh.children].find(m => m !== mesh && m.material?.color && m.material.transparent);
    if (!glow) return;
    mesh.userData.dropknights = true;
    if (glow.material.color.getHex() !== 0xff8a5a) return;
    const old = models.build(models.plain(SHARED.exec(mesh.name)[1]));
    mesh.geometry = old.geometry;
    mesh.material = old.material;
  });
}

export function crusaderShip(api, models) {
  const turn = globalThis.__dropKnightsShip = {}, swaps = new Map();
  // The game's materials by object. It makes new ones when a campaign loads or the ship's style changes, so look
  // them up every time. Room styles also carry their own copies, which are known by name.
  const known = view => {
    const names = new Map();
    for (const set of [view.M, view.MS, view.MI, view.X]) for (const key in set || {})
      if ((OUTSIDE[key] || INSIDE[key]) && set[key]?.isMaterial) names.set(set[key], key);
    return names;
  };
  const swap = (from, key, inside) => {
    const id = key + ':' + inside, plan = inside === 'roof' && key === 'metalDark' ? ['white', 0.72, 0.7, 0.66] : (inside === true ? INSIDE : OUTSIDE)[key];
    if (!plan) return from;
    let set = swaps.get(from);
    if (!set) swaps.set(from, set = {});
    if (set[id]) return set[id];
    const to = from.clone(), [name, r, g, b] = plan;
    to.onBeforeCompile = from.onBeforeCompile;
    to.customProgramCacheKey = from.customProgramCacheKey;
    if (name && from.map) { to.map = picture(name, from.map); to.color.setRGB(r, g, b); }
    else if (name) { const px = material(name); to.color.setRGB(px[0] / 255 * r, px[1] / 255 * g, px[2] / 255 * b); }
    else to.color.setRGB(r, g, b);
    to.userData.dropknights = true;
    return set[id] = to;
  };

  // A material the lists do not hold can still be one of the game's: styled copies carry the name, plain ones the colour.
  const HEX = { 0x626d72: 'metal', 0x303a42: 'metalDark', 0xa16b4d: 'metalRust', 0x626b50: 'olive' };
  const guess = m => {
    if (!m?.isMaterial || m.userData.dropknights) return null;
    const named = /^ship:(\w+):/.exec(m.name || '')?.[1];
    if (named && (OUTSIDE[named] || INSIDE[named])) return named;
    return m.isMeshLambertMaterial && m.map && m.color ? HEX[m.color.getHex()] || null : null;
  };

  let told = false;
  function paint(view) {
    const list = known(view), outer = new Set([view.ship, view.hullRoot, view.slotRoot, view.hull?.tail]), roofs = new Set(Object.values(view.deck?.roofs || {}));
    const walk = (object, inside) => {
      for (const child of object.children) {
        const within = roofs.has(child) ? 'roof' : inside === 'roof' ? inside : outer.has(child) || child.name === 'bowGun' || /^merge:(hull|ext)/.test(child.name) ? false : child.isMesh ? inside : object === view.ship ? true : inside;
        // One odd object must not stop the rest of the ship from being painted.
        if (child.isMesh && child.material) try {
          const trade = m => { const key = list.get(m) || guess(m); return key ? swap(m, key, within) : m; };
          const now = child.material, then = Array.isArray(now) ? now.map(trade) : trade(now);
          if (Array.isArray(now) ? then.some((m, i) => m !== now[i]) : then !== now) child.material = then;
        } catch (error) { if (!told) { told = true; api.warn('ship: ' + error); } }
        if (child.children.length) walk(child, within);
      }
    };
    walk(view.ship, false);
    crosses(view);
  }

  let next = 0, foes = 0;
  const step = now => {
    if (globalThis.__dropKnightsShip !== turn) return;
    requestAnimationFrame(step);
    const director = globalThis.__director, view = director?.views?.ship;
    if (!view?.ship || director.active !== view) return;
    const badge = view.ship.getObjectByName('dropknights:crosses');
    if (badge) {
      badge.visible = Object.values(view.deck?.roofs || {}).every(roof => roof.visible);
      // Under the Light HD's stronger light turns the usual red into coral.
      if (hdMod()) badge.material.color.setRGB(0.26, 0.007, 0.012);
    }
    if (models && now >= foes) { foes = now + 200; try { let top = view.ship; while (top.parent) top = top.parent; enemyCraft(models, top); } catch { foes = now + 10000; } }
    if (now < next) return;
    next = now + 700;
    try { paint(view); } catch (error) { next = now + 5000; if (!told) { told = true; api.warn('ship: ' + error); } }
  };
  requestAnimationFrame(step);
}
