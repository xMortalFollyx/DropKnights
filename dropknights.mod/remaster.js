// The remaster. Every model the player's own side uses is built from the game's own recipe, so
// size, doors, seats and collision never move. Then its paint is redone in stone, oak, iron,
// linen and white enamel, and crosses, banners and battlements go on where dress.json says.
const N = 256, HALF = Math.PI / 2;

// ---------------------------------------------------------------- small helpers
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rgb = hex => [hex >> 16 & 255, hex >> 8 & 255, hex & 255];

// ---------------------------------------------------------------- materials
// Each one is a 256 x 256 picture, painted once and shared by every model.
const RED = rgb(0xa3171f), CREAM = rgb(0xe6dcc6);

function sheet(seed, color) {
  const px = new Float32Array(N * N * 3), r = random(seed), noise = [];
  for (const size of [8, 24, 64]) {
    const n = Math.ceil(N / size) + 2, v = Array.from({ length: n * n }, () => r() - 0.5);
    noise.push((x, y) => {
      const gx = x / size, gy = y / size, i = gx | 0, j = gy | 0, a = gx - i, b = gy - j;
      const p = v[j * n + i], q = v[j * n + i + 1], s = v[(j + 1) * n + i], t = v[(j + 1) * n + i + 1];
      return (p + (q - p) * a) * (1 - b) + (s + (t - s) * a) * b;
    });
  }
  const grain = (x, y) => noise[0](x, y) * 0.35 + noise[1](x, y) * 0.35 + noise[2](x, y) * 0.3;
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 3) {
    const c = color(x, y, grain, r);
    px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
  }
  return px;
}
const lit = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

// Cut blocks in staggered rows, with mortar and a light top edge on each block.
function ashlar(seed, base, mortar, rowH, blockW, spread = 0.16) {
  const r = random(seed + 9), tone = Array.from({ length: 400 }, () => 1 + (r() - 0.5) * 2 * spread);
  const warm = Array.from({ length: 400 }, () => (r() - 0.5) * 0.07);
  return sheet(seed, (x, y, g) => {
    const row = y / rowH | 0, fy = y % rowH, bx = x + (row % 2) * blockW / 2 + (row * 37 % 11), col = bx / blockW | 0, fx = bx % blockW;
    if (fy < 2.5 || fx < 2.5) return lit(mortar, 1 + g(x, y) * 0.3);
    const id = (row * 13 + col * 7) % 400, edge = fy < 5 ? 1.09 : fy > rowH - 3 ? 0.88 : fx > blockW - 3 ? 0.92 : 1;
    const k = tone[id] * edge * (1 + g(x, y) * 0.34);
    return [base[0] * k * (1 + warm[id]), base[1] * k, base[2] * k * (1 - warm[id])];
  });
}
function planks(seed, base, across, iron = 0) {
  const r = random(seed + 9), wide = N / across, tone = Array.from({ length: across }, () => 0.86 + r() * 0.28);
  const off = Array.from({ length: across }, () => r() * 100);
  return sheet(seed, (x, y, g) => {
    if (iron && (Math.abs(x - 34) < iron || Math.abs(x - 222) < iron)) {
      const nail = Math.hypot(x % 188 - 34, y % 32 - 16) < 3.5;
      return lit(rgb(0x3c3f43), (nail ? 1.8 : 1) * (1 + g(x, y) * 0.5));
    }
    const p = y / wide | 0, fy = y % wide;
    if (fy < 2) return lit(base, 0.38);
    const line = Math.sin((y + off[p]) * 1.9 + g(x * 0.18, y) * 16) * 0.055;
    return lit(base, tone[p] * (1 + line + g(x * 0.35, y) * 0.3) * (fy < 4 ? 1.08 : 1));
  });
}
function shingles(seed, base, rows, cols) {
  const r = random(seed + 9), h = N / rows, w = N / cols, tone = Array.from({ length: 900 }, () => 0.78 + r() * 0.44);
  return sheet(seed, (x, y, g) => {
    const row = y / h | 0, bx = x + (row % 2) * w / 2, col = bx / w | 0, fx = bx % w, fy = y % h;
    const cut = h * 0.24 * Math.pow(Math.abs(fx / w - 0.5) * 2, 2.4);
    if (fy > h - cut - 1.5 || fx < 1.4) return lit(base, 0.36);
    return lit(base, tone[(row * 31 + col * 7) % 900] * (0.8 + 0.32 * fy / h) * (1 + g(x, y) * 0.3));
  });
}
const plain = (seed, base, k) => sheet(seed, (x, y, g) => lit(base, 1 + g(x, y) * k));
// Whitewashed plaster with the oak frame showing through.
const daub = seed => sheet(seed, (x, y, g) => {
  const beam = x < 13 || x > 243 || y < 13 || y > 243 || Math.abs(x - 128) < 7 || Math.abs(y - 128) < 6 ||
    (y > 128 && (Math.abs(x - (y - 128)) < 7 || Math.abs(255 - x - (y - 128)) < 7));
  return beam ? lit(rgb(0x5b4029), 1 + g(x * 0.5, y) * 0.5) : lit(rgb(0xe0d4b8), 1 + g(x, y) * 0.24);
});
const stripes = seed => sheet(seed, (x, y, g) => lit((x / 32 | 0) % 2 ? RED : CREAM, 1 + g(x, y) * 0.22));
// Steel plate with riveted seams, painted white.
const enamel = seed => sheet(seed, (x, y, g) => {
  const seam = x % 128 < 1.6 || y % 128 < 1.6, rivet = Math.hypot(x % 32 - 16, (y + 9) % 128 - 4) < 1.8;
  return lit(rgb(0xe4ddcc), (seam ? 0.62 : rivet ? 0.76 : 1) * (1 + g(x, y) * 0.17));
});

const MAKERS = {
  wall: () => ashlar(11, rgb(0xcbbd9d), rgb(0x8d8069), 32, 64),
  keep: () => ashlar(12, rgb(0xa39b8b), rgb(0x605a50), 42.7, 85.3),
  flag: () => ashlar(13, rgb(0x9f9482), rgb(0x6a6154), 64, 64, 0.12),
  roof: () => shingles(14, rgb(0x8c3b2b), 9, 9),
  slate: () => shingles(15, rgb(0x5b616b), 10, 9),
  oak: () => planks(16, rgb(0x8a6440), 6),
  dark: () => planks(17, rgb(0x5d422b), 5),
  crate: () => planks(18, rgb(0x94703f), 6, 7),
  iron: () => plain(19, rgb(0x62666c), 0.34),
  black: () => plain(20, rgb(0x33353a), 0.4),
  steel: () => plain(21, rgb(0x9aa1a8), 0.24),
  brass: () => plain(22, rgb(0xb08a45), 0.24),
  linen: () => plain(23, rgb(0xcdbf9f), 0.22),
  red: () => plain(24, RED, 0.2),
  white: () => enamel(25),
  daub: () => daub(26),
  stripe: () => stripes(27),
  thatch: () => sheet(28, (x, y, g) => lit(rgb(0xb0934f), (y % 42 < 3 ? 0.55 : 0.86) * (1 + Math.sin(x * 2.1 + g(x, y * 0.2) * 14) * 0.13 + g(x, y * 0.3) * 0.5)))
};
const made = {};
export const material = name => made[name] ||= MAKERS[name]();

// ---------------------------------------------------------------- which paint goes where
const WAR = /^(drop(?!shipWreck)|sc[A-Z]|veh|craft|drone|arch|fob\w*(Turret|Gun|Sam|Mortar|Amr|Radar|DroneBay)|def_at|megaCannon|ship(RingSegment|Sponson|LandingGear|MissileSilo|OrbArtillery|PdLaser|ShieldGen|TractorBay|DockArm|HullPatch))/;
const CART = /^(colonyCiv|siteCivCar|vehPoliceCruiser|decoAmbulance|decoForklift|shipCargoCart|shipTow)/;
const INSIDE = /^(room|deck|ship)/;

// Things that must stay as they are: lights, glass, plants, food, earth, tyres, faces.
const KEEP = /(lamp|bulb|beacon|glow|flame|fire|spark|ember|neon|laser|nav[RG]?$|led|^lit|light|glass|screen|lens|visor|holo|^eye|^cyan|^amber|^win$|leaf|leaves|flower|^greens|herb|shrub|food|meat|fruit|veg|crop|grain|hay|straw|soil|dirt|mud|sand|ore|coal|water|plant|hedge|bush|grass|bark|foliage|tyre|tire|rubber|tread|track|wheel|hair|bottle|plasma|algae|ash|litter|trash|rust|scorch|burnt|char|crop|seed|moss|fan|^sky|lawn|tree|crown|topiary|bloom|^pv|solar|panelCell|cell)/i;

const RULES = [
  [/(haz|chevron|warn)/i, 'HAZ'],
  [/(sign|board|poster|label|menu|notice|decal|placard|text|logo)/i, 'SIGN'],
  [/^win(?!g|ch)|window|^ribbon(?!s)|lobby|barred/i, 'WIN'],
  [/(flag|banner|pennant|ribbon|bunting)/i, 'red'],
  [/(canopy|(?<!l)awn|umbrella|parasol)/i, 'stripe'],
  [/(tarp|canvas|cloth|curtain|sheet|linen|blanket|tent|sail|fabric|sack|bag|net|mattress|hammock|towel|cushion|wrap|sock|pillow)/i, 'linen'],
  [/(thatch|straw)/i, 'thatch'],
  [/(brass|bronze|copper|gold|bell)/i, 'brass'],
  [/(chrome|blade|silver|knife|alu)/i, 'steel'],
  [/(crate|box|ammo|chest|locker|kit|case|pallet|container|bin)/i, 'crate'],
  [/(wood|timber|plank|log|board|shelf|slat|door|table|bench|seat|stool|chair|rack|furniture|counter|barrel(?!s)|drum|cask|tub|trough|tray|lid|desk|bed|bunk|ladder|pole|post|leg|frame|beam|joist|truss|girder|gantry|scaffold|fence|rail|stair|step|deck(?!le))/i, 'OAK'],
  [/(roof|awning|shutter|slate|eave|gable)/i, 'ROOF'],
  [/(conc|stone|brick|block|coping|kerb|curb|foundation|plinth|wall|parapet|tower|chimney|pillar|column|arch|base|block|render|plaster|stucco|clad|facade|panelW)/i, 'WALL'],
  [/(floor|pad|pave|slab|tile|apron|ground|path|court|tarmac|asphalt)/i, 'flag'],
  [/(gun|barrel|muzzle|dark|black|dk|vent|louvre|grate|mesh|cage|slit|socket|bay|hole|inner|void|intake|exhaust|engine|cable|hose|belt|strap|chain|wire|rope|bolt|tooth|hook|piston|hinge)/i, 'black'],
  [/(steel|iron|metal|pipe|galv|tin|tube|rim|flange|valve|strut|skid|bar$|rod|mast|antenna|dish|scrap|rebar|spring|gear|tool|rotor|blades|prop$|nozzle|mount|ring|pivot|bracket|leg)/i, 'iron'],
  [/^red|red$|stripe|band|accent|trim/i, 'TRIM'],
  [/(hull|body|armou?r|plate|panel|skin|cab|face|wing|shell|cowl|fairing|nose|tail|fin|hood|turret|olive|paint|mil|cap|cover|housing|tank|cyl|top|side|front|back|end|door)/i, 'BODY']
];

export function choose(id, tile) {
  if (/^(col(ony|B)(?!Civ)|fe)/.test(id) && /^(glass|glaz|curtainwall)/i.test(tile)) return 'WIN';
  if (KEEP.test(tile) && !/(planter|plantbox|lightpole)/i.test(tile)) return null;
  const war = WAR.test(id), cart = CART.test(id), inside = INSIDE.test(id);
  if (/greenhouse|FarmTunnel/i.test(id) && /(poly|film|plastic|cover|shell|skin|pane)/i.test(tile)) return null;
  if (war && /(canopy|cockpit|whl|hub|fuse)/i.test(tile)) return /fuse/i.test(tile) ? 'white' : /canopy|cockpit/i.test(tile) ? null : 'dark';
  if (/(Ramps?|RampFE|Doors)$/.test(id) && /^(tread|deck|plate|door|grip|olive|hull|panel)/i.test(tile)) return 'iron';
  if (/^(veh|craft)/.test(id) && tile === 'face') return 'dark';
  if (id === 'vehBuggy' && tile === 'tub') return 'white';
  if (/FuelBladder|FuelDepot/.test(id) && /(rubber|bladder|berm)/i.test(tile)) return 'linen';
  if (/Pad$/.test(id) && /^(deck|plate|mat|pad|face|panel|cent|corner|edge|plain|l[A-Z]$|stage)/i.test(tile)) return 'flag';
  if (id === 'fobHesco' && /mesh|cage|wire/i.test(tile)) return 'keep';
  if (id === 'fobFence' || /^col/.test(id) && /mesh/i.test(tile)) return 'oak';
  let kind = 'BODY';
  for (const [test, name] of RULES) if (test.test(tile)) { kind = name; break; }
  if (kind === 'HAZ' || kind === 'SIGN' || kind === 'WIN') return kind;
  if (war) {
    if (kind === 'ROOF' || kind === 'WALL' || kind === 'BODY') return 'white';
    if (kind === 'OAK') return /(door|rail|leg|frame|post|pole|deck|girder|truss|rack|beam|gantry|ladder|step)/i.test(tile) ? (/(door|deck)/i.test(tile) ? 'white' : 'iron') : 'oak';
    if (kind === 'TRIM') return 'red';
    if (kind === 'flag') return 'iron';
    if (kind === 'linen' && /^(def_at|fob)/.test(id)) return 'linen';
    return kind;
  }
  if (cart) return { ROOF: 'linen', WALL: 'oak', BODY: 'oak', OAK: 'dark', TRIM: 'red', flag: 'dark' }[kind] || kind;
  if (inside) return { ROOF: 'wall', WALL: 'wall', BODY: /^room/.test(id) ? 'wall' : 'oak', OAK: 'oak', TRIM: 'red' }[kind] || kind;
  if (/Tent(?!ement)|Quonset|Tarp|LeanTo/.test(id) && (kind === 'ROOF' || kind === 'BODY')) return kind === 'ROOF' ? 'linen' : 'oak';
  if (/^(fobWall|fobBarrier|fobHesco|fobGate|def_|enemyBunker|fobMortarPit|fobGunNest)/.test(id) && (kind === 'BODY' || kind === 'WALL')) return 'keep';
  if (/^fe[A-Z]/.test(id)) {
    // The great buildings of a founded faction: stone all through, with paved courts.
    if (/(Plinth|Footing|Ground|Forum|Forecourt|Court|Mound|Podium)$/.test(id) && (kind === 'TRIM' || kind === 'red' || kind === 'BODY')) return 'flag';
    if (kind === 'BODY') return 'wall';
    if (kind === 'black') return 'keep';
    if (kind === 'ROOF') return 'slate';
  }
  if (kind === 'ROOF') return hash(id) % 3 ? 'roof' : 'slate';
  if (kind === 'WALL') return /wall|clad|plaster|render|facade/i.test(tile) && hash(id + 'w') % 5 < 2 && /^col/.test(id) ? 'daub' : 'wall';
  if (kind === 'BODY') return 'oak';
  if (kind === 'OAK') return /(door|post|pole|frame|beam|leg|ladder|rail|girder|truss)/i.test(tile) ? 'dark' : 'oak';
  if (kind === 'TRIM') return 'red';
  return kind;
}

// ---------------------------------------------------------------- repainting one tile
// The game paints the tile first. Its light and dark (seams, doors, vents, words, dirt) are kept
// and laid over the new material, so nothing drawn on it is lost.
function repaint(k, id, tile, name) {
  const kind = choose(id, name);
  if (!kind) return;
  k._prop?.flush();
  const image = k._ctx.getImageData(k.x0, k.y0, N, N), d = image.data;
  let sr = 0, sg = 0, sb = 0, n = 0;
  for (let i = 0; i < d.length; i += 28) { if (d[i + 3] < 128) continue; sr += d[i]; sg += d[i + 1]; sb += d[i + 2]; n++; }
  n ||= 1;
  sr /= n; sg /= n; sb /= n;
  const mean = Math.max(14, 0.3 * sr + 0.59 * sg + 0.11 * sb);
  if (kind === 'WIN') {
    // Leaded lights: a lattice over the pane that was there.
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) {
      const lead = (x + y) % 32 < 3 || (x - y + N) % 32 < 3;
      if (lead) { d[i] = d[i] * 0.25 + 22; d[i + 1] = d[i + 1] * 0.25 + 20; d[i + 2] = d[i + 2] * 0.25 + 20; }
    }
    k._ctx.putImageData(image, k.x0, k.y0);
    return;
  }
  const flat = kind === 'HAZ' || kind === 'SIGN', base = material(flat ? (kind === 'SIGN' ? 'linen' : 'dark') : kind);
  // On houses those colours are lit windows and glass, so they stay.
  const town = /^(col(?!onyCiv|J)|room)/.test(id) && kind !== 'red';
  const wasTinted = Math.max(sr, sg, sb) - Math.min(sr, sg, sb);
  for (let p = 0, i = 0; p < N * N; p++, i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], bare = d[i + 3] < 128, l = bare ? mean : 0.3 * r + 0.59 * g + 0.11 * b, q = p * 3;
    d[i + 3] = 255;
    let br = base[q], bg = base[q + 1], bb = base[q + 2], m;
    if (kind === 'HAZ') {
      if (l > mean) { br = 150; bg = 27; bb = 32; }
      m = 1;
    } else if (kind === 'SIGN') {
      m = mean > 95 ? 0.35 + 0.65 * l / mean : 1.12 - 0.62 * Math.min(1.4, Math.max(0, l - mean) / 90);
    } else {
      m = 0.42 + 0.58 * l / mean;
      {
        const hi = Math.max(r, g, b), lo = Math.min(r, g, b), sat = hi - lo;
        // Bright coloured marks on a dull tile are squadron badges and hazard paint: make them red.
        if (sat > 55 && hi > 105 && town && sat > wasTinted + 20 && (b > r + 12 || l > 120)) continue;
        if (sat > 55 && hi > 105 && sat > wasTinted + 34 && (b > r || g > r || hi > 150)) { br = RED[0]; bg = RED[1]; bb = RED[2]; m = Math.min(1.15, 0.6 + l / 300); }
      }
    }
    m = m < 0.3 ? 0.3 : m > 1.32 ? 1.32 : m;
    d[i] = br * m; d[i + 1] = bg * m; d[i + 2] = bb * m;
  }
  k._ctx.putImageData(image, k.x0, k.y0);
}

// ---------------------------------------------------------------- crosses, banners, battlements
const KIT = 'dkKit';
function kitTile(k) {
  const half = N / 2, fill = (x, y, name) => {
    const image = k._ctx.createImageData(half, half), src = material(name);
    for (let j = 0, i = 0; j < half; j++) for (let c = 0; c < half; c++, i += 4) {
      const q = (j * N + c) * 3;
      image.data[i] = src[q]; image.data[i + 1] = src[q + 1]; image.data[i + 2] = src[q + 2]; image.data[i + 3] = 255;
    }
    k._ctx.putImageData(image, k.x0 + x, k.y0 + y);
  };
  k.fill(0x808080); k._prop?.flush();
  fill(0, 0, 'linen'); fill(half, 0, 'wall'); fill(0, half, 'red'); fill(half, half, 'dark');
  // The banner: a red cross on white with a red hem.
  const c = '#a3171f', r = (x, y, w, h) => { k._ctx.fillStyle = c; k._ctx.fillRect(k.x0 + x, k.y0 + y, w, h); };
  const old = k._ctx.fillStyle;
  r(0, 0, half, 5); r(0, half - 9, half, 5); r(0, 0, 4, half); r(half - 4, 0, 4, half);
  for (let i = 0; i < 44; i++) {
    const w = 7 + 13 * Math.pow(i / 44, 1.9);
    r(64 - w, 56 - i, w * 2, 1); r(64 - w, 56 + i, w * 2, 1); r(64 + i, 56 - w, 1, w * 2); r(64 - i, 56 - w, 1, w * 2);
  }
  k._ctx.fillStyle = old;
}
const QUARTER = { banner: [0, 0], stone: [1, 0], red: [0, 1], oak: [1, 1] };

function piece(P, part, quarter) {
  const t = P.tiles.get(KIT), A = 1024, uv = part.attributes.uv, [qx, qy] = QUARTER[quarter];
  const u0 = t.x0 / A, v0 = 1 - (t.y0 + N) / A, s = N / A;
  for (let i = 0; i < uv.count; i++) {
    const u = Math.min(0.98, Math.max(0.02, (uv.getX(i) - u0) / s)), v = Math.min(0.98, Math.max(0.02, (uv.getY(i) - v0) / s));
    uv.setXY(i, u0 + s * (u + qx) / 2, v0 + s * (v + 1 - qy) / 2);
  }
  return part;
}
const box = (P, quarter, w, h, d, x, y, z, o = {}) => piece(P, P.box(KIT, w, h, d, x, y, z, { uvWhole: true, center: true, ...o }), quarter);

// side: 0 +x, 1 -x, 2 +z, 3 -z, 4 up. Local a runs along the face, b runs up it.
function facing(side) {
  if (side === 4) return (x, y, z, a, b, out) => [x + a, y + out, z + b];
  if (side < 2) return (x, y, z, a, b, out) => [x + (side ? -out : out), y + b, z + (side ? a : -a)];
  return (x, y, z, a, b, out) => [x + (side === 2 ? a : -a), y + b, z + (side === 2 ? out : -out)];
}
function cross(P, side, x, y, z, r, turn = 0) {
  const at = facing(side), thick = Math.max(0.03, r * 0.03), c = Math.cos(turn), s = Math.sin(turn);
  const width = t => r * (0.14 + 0.32 * Math.pow(t, 1.9));
  for (let arm = 0; arm < 4; arm++) for (let i = 0; i < 3; i++) {
    const t0 = i / 3, t1 = (i + 1) / 3, part = box(P, 'red', 1, 1, 1, 0, 0, 0), p = part.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const t = p.getX(j) > 0 ? t1 : t0, along = t * r, wide = (p.getY(j) > 0 ? 1 : -1) * width(t), out = p.getZ(j) > 0 ? thick : -thick;
      const ca = [1, 0, -1, 0][arm], sa = [0, 1, 0, -1][arm], a = along * ca - wide * sa, b = along * sa + wide * ca;
      // Up faces have a and b the other way round from the walls, so mirror one to keep faces outward.
      const q = side === 4 ? at(x, y, z, a * c - b * s, -(a * s + b * c), out) : at(x, y, z, a, b, out);
      p.setXYZ(j, ...q);
    }
    part.computeVertexNormals();
  }
}
function banner(P, side, x, y, z, w, h) {
  const at = facing(side), along = side < 2;
  const [cx, cy, cz] = at(x, y, z, 0, 0, 0.07);
  box(P, 'banner', along ? 0.04 : w, h, along ? w : 0.04, cx, cy, cz);
  const [rx, ry, rz] = at(x, y, z, 0, h / 2 + 0.03, 0.08);
  box(P, 'oak', along ? 0.09 : w * 1.2, 0.07, along ? w * 1.2 : 0.09, rx, ry, rz);
}
// Merlons round a flat roof.
function battlement(P, x0, z0, x1, z1, y, size) {
  const h = size * 1.15, t = size * 0.55, run = (a, b) => {
    const n = Math.max(2, Math.round((b - a) / (size * 2)));
    return Array.from({ length: n }, (_, i) => a + size / 2 + (b - a - size) * i / (n - 1));
  };
  for (const x of run(x0, x1)) for (const z of [z0 + t / 2, z1 - t / 2]) box(P, 'stone', size, h, t, x, y + h / 2, z);
  for (const z of run(z0, z1).slice(1, -1)) for (const x of [x0 + t / 2, x1 - t / 2]) box(P, 'stone', t, h, size, x, y + h / 2, z);
}
function pennon(P, x, y, z, h) {
  box(P, 'oak', 0.07, h, 0.07, x, y + h / 2, z);
  box(P, 'banner', h * 0.5, h * 0.42, 0.03, x + h * 0.27, y + h * 0.76, z);
}
const OPS = { x: cross, b: banner, m: battlement, p: pennon };

// A model may use 16 tiles. When all are taken, two little-used ones share a square.
function room(P) {
  if (P.tiles.size < 16) return P.tile(KIT, kitTile);
  const moving = new Set([].concat(P.spin || [], P.sway || [], P.wheel || []).flatMap(m => m?.tiles || [m?.tile]));
  const uses = new Map();
  P.partTile.forEach(t => uses.set(t, (uses.get(t) || 0) + 1));
  const free = [...P.tiles.keys()].filter(t => !uses.get(t) && !moving.has(t));
  if (!free.length) return null;
  P.tiles.set(KIT, { ...P.tiles.get(free[0]), fixed: false });
  P.tiles.delete(free[0]);
  const t = P.tiles.get(KIT);
  P.flush();
  kitTile({ _ctx: P._ctx, x0: t.x0, y0: t.y0, fill() {}, _prop: P });
  return KIT;
}

function dress(P, plan) {
  if (!plan) return;
  if (!P.origin) {
    // The game centres a model on its own box, so fix the centre before anything is added.
    const lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (const part of P.parts) {
      const p = part.attributes.position;
      for (let i = 0; i < p.count; i++) [p.getX(i), p.getZ(i)].forEach((v, j) => { lo[j] = Math.min(lo[j], v); hi[j] = Math.max(hi[j], v); });
    }
    P.origin = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2];
  }
  if (!room(P)) return;
  for (const [op, ...args] of plan) OPS[op]?.(P, ...args);
}

// ---------------------------------------------------------------- one model
export function remade(base, id, plan, warn = () => {}) {
  // json is only a mark: the game skips its saved copy of a model when a mod has marked it.
  return Object.assign(Object.create(base), { id, json: { dropknights: true }, build(P, paint) {
    const tile = P.tile;
    P.tile = function (name, painter, opts) {
      return tile.call(this, name, k => {
        painter(k);
        try { repaint(k, base.id, k, name); } catch (error) { warn(base.id + ' ' + name + ': ' + error); }
      }, opts);
    };
    try { base.build(P, paint); } finally { delete P.tile; }
    if (!P._adopt) try { dress(P, plan); } catch (error) { warn(base.id + ': ' + error); }
  } });
}

// The game's own model under our name, for enemies that drive the same vehicles as you.
function original(base, id) {
  return Object.assign(Object.create(base), { id, build(P, paint) {
    const own = P.recipeId, bake = P.bake;
    P.recipeId = base.id;
    P.bake = function () {
      try { return bake.call(this); } finally { delete this.bake; this.recipeId = own; }
    };
    base.build(P, paint);
  } });
}

// Models that are always the player's side, or the towns'.
const OURS = `
scFighter scBomber dropGunshipVtol fobBarrier fobSandbags fobWall fobGate fobTurret fobCannonTurretBase fobCannonTurretHead fobMortarTurretBase
fobMortarTurretHead fobAaTurretBase fobAaTurretHead fobSamSiteBase fobMeteorTurretHead fobWatchtower fobRadar
fobAmmoDepot fobTent fobGenerator fobSolarField fobBattery fobContainer fobMedTent fobRepairBay fobCommsUplink
fobExtractor fobWorkshop fobFuelDepot fobCrane fobLandingPad fobMulePad deepDrillRig colonyAirbase fobShipPad
fobHabitat fobHousing fobGreenhouse fobFarmField fobWindTurbine fobMilitiaPost fobColonyHall fobWaterPump
fobStorehouse fobClinic fobCanteen fobTradePost fobResidence fobBakery fobWashHouse fobMarketStalls
fobRepairShop fobSchoolhouse fobMeetingHall fobWaterTower fobGranary fobDrillYard fobCargoTerminal
fobResearchLab fobGeothermal colonyTurbineStation colonyPowerStation colonyNuclearPlant fobFence fobFloodlight
fobLampPost postCargoNetStack postPackingStation fobSupplyPallet colLBollard colLStringLights colLLightTower
fobSearchlight colonyCottage colonyApartment colonyTenement colonyRestaurant colonyCafe colonyFoodStall
colonyBar colonyWell colonyWaterReclaim colonyBathhouse colonyHospital colonyLibrary colonyGeneralStore
colonyMarketHall colonyPlaza colonyPark colonyTheatre colonyArtisanWorkshop fobFabricator fobRefinery
fobOreSmelter fobFuelCracker fobRevitYard fobMusterYard fobProcureOffice colonyOfficeBlock colonyClockTower
colonyGatheringRing colonyKickballYard colonyTinkerYard colonyQuietGarden colonyTeaGarden colonyGrillPit
colonyDiner colonyFoodHall fobFirePit enemyBurnBarrel siteHermitShack fobTarpLeanTo siteMarketStall
siteTradeCart colonyButcher colonySmokehouse colonyLaundry colonyWarehouse colonyArmory colonyWatchtower
colonyWaterPlant colonyBarracks colonyChapel colonyRadioMast colonyGym colonyNoodleBar colonyKiosk
colonyHighRise fobHesco enemyBunker fobGunNestBase fobGunNestHead fobMortarPitBase fobMortarPitHead
droneSentry fobLandmine sitePoliceBarrier colonyFuelDrums def_dragons_teeth def_razor_wire def_flame_trench
colonySoylentMachine colonySalvageShed colonySmallSmelter colonyScrapWorks colBContainerFlats colBTerraceRow
colBApartmentTower colBMachineShop colBVehicleGarage colBFabWorks colBMediaStudio colBHoloTheatre
colBSalvageDepot colBRecyclingPlant colonyBunkhouse colonyQuonset colonyBarterExchange colonyMonument
colonyWeaponsWorkshop colonyAcademy colonyGovOffice colonyCorpOffice colonyTechCenter colonyRadioTower
colonyPoliceStation colonyLaundromat colonyHabBlock colonyBikeShop colonyRecruitCenter colonyCasualtyOffice
colonyMoraleTheater colonyAtmoReclaim colonyAirPurifier colonyPublicTubs colonyAlgaeFarm colonyLaborExchange
colonyFarmPivot colonyFarmTerrace colonyFarmTunnels colonyChadissarRanch colonyArmyBarracks fobMotorPool
fobMilGarage decoPlough decoHayBales decoIrrigationPipe decoScarecrow decoFeedSilo colonyHoeRack
colonySeedSacks decoWaterBarrel decoGardenPlot colonyGreenhouseTray colonyCompostBin decoUmbrellaTable
decoMenuBoard decoBins decoGasBottles colonyCivBike decoBistroSet siteCivCar shipPallet decoTrashCan
colonyMessTable colonyPicnicBench decoProduceCrates siteDrum decoWashingLine decoSatDish vehBuggy decoBench
decoPlanter decoEngineBlock decoToolRack decoCableSpool decoForklift colonyStoragePallet colonyPalletStack
colonyWaterTap decoPumpHouse decoWaterTank decoAmbulance colonyIVStand colonyMedCabinet colonySolarWasher
colonyDryingRack decoSignpost decoFlagpole colonyShrine colonyMoraleBoard colonyProtestSigns colonyBallHoop
colonySwingSet colonyGenToolbox colonyTurbineLadderKit colonyDrillDummy colonyRangeTarget vehPoliceCruiser
decoBollard colFlavCanvasTent colFlavLeanToWorkshop colFlavWoodpile colFlavOuthouse colFlavWaterBarrelStand
colFlavHandCart colFlavToolShed colFlavChickenCoop colFlavLaundryLine colFlavCompostBin colFlavSawhorse
colFlavSmokerShed colFlavNoticeBoard colFlavSignpost colFlavHandPump colFlavLogPile colFlavMarketStall
colFlavTinkerBench colFlavGreenhouseFrame colFlavBeehives baseLifeMessTable baseLifeCardGame baseLifeDrumGrill
baseLifeHammocks baseLifeFuelPoint baseLifeAmmoPoint baseLifeFieldShower baseLifeKennel baseLifeRadioPost
baseLifeEngineHoist baseLifeTriageCot baseLifeGymRig baseLifeVendingNook baseLifeBriefingBoard
baseLifeCrateGarden townLitterPile townStreetLamp colJTrashHeap colJDumpsterFull colJTyreStack colJBarrelJunk
colJFurniturePile colJCarHulk colJGraffitiWall colJCableTangle colJCrateDebris colJPipeStack dropHeavyLander
dropHeavyLanderRamp dropCargoShuttle dropTiltrotor dropKestrelHull craftOpossum vehApcHull vehApcTurret
vehTankHull vehTankTurret vehMechTorso vehMechLeg vehBike vehPicketTorso vehBastionTurret vehSpg vehSpgTurret
vehAaHalftrack vehAaHalftrackMount vehFieldSupplyTruck vehFieldSupplyTurret vehDozer vehAmbulance
colonyCivPickup colonyCivVan colonyCivScooter colonyCivQuad colonyCivWagon colonyCivJeep colonyCivBoxTruck
colonyCivFlatbed colonyCivTrike colonyCivTractor vehHoverSled vehMilitiaTruck vehMilitiaWalkerTorso
archTurretLight roomQuarters roomBarracks roomMedBay roomArmory roomWorkshop roomHydroponics roomGalley
roomCargo roomReactor roomComms roomStorage roomBridge roomLab roomWaterReclaim roomTraining roomRecreation
colLFloodPole colLNeonSign colLPorchLantern colLStreetLamp colLWallSconce craftKestrelLight craftOpossumDoors
craftOpossumRamps deckAirlockDoor deckBreachedBulkhead deckSparkingConduit droneCargoLifter droneCombat
droneMedic droneRecon droneSentryDrone dropEscapePod dropKestrelHullFE dropKestrelRamp dropKestrelRampFE
dropPod dropPodCargo dropPodDoorGun dropPodMedevac dropPodRockets dropSensorDome dropSlingWinch
dropTiltrotorNacelle dropshipWreck fobAmmoCrateStack fobAmrMount fobApproachLight fobCableRun fobDroneBay
fobFuelBladder fobGardenBeds fobGardenCrop fobHeavySynth fobPadLight fobSamLauncher fobSamMissile fobSamRadar
fobWaterStill fobWindsock roomCorridor roomFabricator roomFuelRefinery roomJunction roomRefinery roomScaffold
shipBulkheadDoor shipBunkSet shipCableReel shipCargoCart shipCoffeeStation shipConsoleStand shipCrateLarge
shipCrateSmall shipCryoPod shipDamageControlLocker shipDeckCrateStack shipDeckLift shipDockArm shipExerciseRig
shipHangarFuelCart shipHoloTerminal shipHullPatch shipLandingGear shipLaundryBin shipLockerBank shipLockerRow
shipMaintKit shipMessTable shipMissileSilo shipMugShelf shipOrbArtillery shipPdLaser shipPipeRun
shipPlantPlanter shipRingSegment shipServerRack shipShieldGen shipSponsonExt shipSponsonPod shipSteamVent
shipTacticalTable shipToolCart shipToolChest shipTowTractor shipTractorBay shipTrayTable shipVendingMachine
shipWallPosters shipWallScreen shipWallTerminal shipWeaponRack shipWorkbench archGunAt archGunAutocannon
archGunCannon archGunMg archGunQuadAa archGunRocketPod archGunRockets archGunRotary archHullCarrier
archHullHeavy archHullLight archHullMedium archMobHalftrack archMobHover archMobLeg archMobTracks
archMobWheels archTurretHeavy archTurretRemote colonyBunkCot colonyClinicCot colonyFootlocker
colonyIrrigationRun colonyQueueRail colonyRoadTile colonyServingCounter colonyShopUnit colonyWaterCistern
craftHeavyCannon craftK1llMurda def_at_gun def_at_gun_base def_at_gun_head hangarTent megaCannon
scCargoPodRack vehAaHalftrackGuns vehSpgGun vehBastionFoot vehBastionHull vehBastionShin vehBastionThigh
vehPicketFoot vehPicketPelvis vehPicketShin vehPicketThigh vehBedCargo vehBedTroop vehTruckChassis
vehSnowCrawler vehSnowCrawlerRear townAnvil townBenchPlank townBenchScrap townChickenCoop townCratePyramid
townHandCart townStallCanvas townStallTin townStreetPlanter townToolRack townTrashBin townWaterBarrel
townWheelbarrow townWorkbench townSignAFrame townNoticeBoard  feClanCapitalHall
feClanCapitalPlinth feClanCapitalRoof feClanCapitalTower feClanCapitalWing feClanLandmarkFooting
feClanLandmarkGate feClanLandmarkPalisade feClanLandmarkSeating feClanLandmarkTowers feClanTempleHall
feClanTempleMound feClanTempleSpires feClanTempleStair feClanTempleTower feCorpCapitalCrown
feCorpCapitalPodium feCorpCapitalTower feCorpCapitalUpper feCorpLandmarkCanopy feCorpLandmarkPlinth
feCorpLandmarkTowers feCorpLandmarkVault feCorpLandmarkWings feCorpTempleAisles feCorpTempleNave
feCorpTemplePlinth feCorpTempleSpire feJunCapitalBastions feJunCapitalGate feJunCapitalKeep feJunCapitalTower
feJunLandmarkArch feJunLandmarkGround feJunLandmarkPylons feJunLandmarkStand feJunTempleCourt feJunTempleFront
feJunTempleNave feJunTempleTowers feRepCapitalHall feRepCapitalPlinth feRepCapitalTower feRepCapitalUpper
feRepLandmarkAnnex feRepLandmarkArchive feRepLandmarkForum feRepLandmarkHall feRepLandmarkTribune
feRepTempleCampanile feRepTempleForecourt feRepTempleNave feRepTempleWings feTheoCapitalCourt
feTheoCapitalFront feTheoCapitalHall feTheoCapitalSides feTheoCapitalTower feTheoLandmarkAstrolabe
feTheoLandmarkHall feTheoLandmarkTower feTheoTempleDome feTheoTempleHalfDomes feTheoTempleHall
feTheoTemplePortal feTheoTempleSpires`.trim().split(/\s+/);

// The game builds models ahead of time in a background worker, which only knows the originals.
// Requests for ours are answered here instead, in idle moments.
function answerWorker(F, ours) {
  if (typeof Worker !== 'function') return;
  const send = Worker.prototype.postMessage;
  const idle = f => typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 0);
  const known = new Set(['id', 'paint', 'vk', 'store']);
  Worker.prototype.postMessage = function (message, ...rest) {
    if (message && typeof message === 'object') {
      if (Array.isArray(message.recipes) && message.recipes.some(r => ours.has(r?.[0]))) {
        const recipes = message.recipes.filter(r => !ours.has(r?.[0]));
        return recipes.length ? send.call(this, { ...message, recipes }, ...rest) : undefined;
      }
      if (ours.has(message.id) && Object.keys(message).every(k => known.has(k))) {
        const { id, vk, paint } = message;
        idle(async () => {
          let reply;
          try {
            const start = performance.now(), P = new F.Prop(id);
            if (vk) { P.id = vk; P.paint = paint; }
            F.getRecipe(id).build(P, paint);
            const { geometry, meta } = P.bake(), a = {};
            for (const [name, attribute] of Object.entries(geometry.attributes)) a[name] = attribute.array;
            const ms = performance.now() - start;
            reply = { id, a, meta, bmp: await createImageBitmap(P.cv), ms };
          } catch (error) { reply = { id, err: String(error?.message || error) }; }
          if (vk) reply.vk = vk;
          this.onmessage?.({ data: reply });
        });
        return undefined;
      }
    }
    return send.call(this, message, ...rest);
  };
}

async function forge() {
  const boot = performance.getEntriesByType('resource').map(e => e.name).find(url => /\/assets\/boot-[^/]*\.js/.test(url)) ||
    document.querySelector('script[src*="/boot-"],link[href*="/boot-"]')?.[document.querySelector('script[src*="/boot-"]') ? 'src' : 'href'];
  if (!boot) return null;
  return Object.values(await import(boot)).find(x => x && typeof x === 'object' && x.getRecipe && x.registerRecipe && x.Prop && x.Painter);
}

export async function remaster(api) {
  const F = await forge();
  if (!F) { api.warn('remaster: the model builder was not found, so models keep their normal look'); return; }
  const [plans] = await Promise.all([fetch(api.url + 'dress.json').then(r => r.json()), F.ensureAllRecipes()]);
  const base = new Map();
  for (const id of OURS) { const recipe = F.getRecipe(id); if (recipe) base.set(id, recipe); }
  const own = id => api.id + ':' + id, plain = id => own('plain_' + id);

  // Enemies keep the originals wherever a table lets them have their own row.
  const kept = new Set(), keep = value => {
    if (typeof value !== 'string' || !base.has(value)) return value;
    if (!kept.has(value)) { kept.add(value); api.registerRecipe(plain(value), original(base.get(value), plain(value))); }
    return plain(value);
  };
  const patch = (table, rows) => {
    if (!Object.keys(rows).length) return;
    try { api.patchTable({ table, patch: rows }); } catch (error) { api.warn('remaster ' + table + ': ' + error); }
  };
  const enemies = {};
  for (const [key, row] of Object.entries(api.getTable('VEHICLES') || {})) {
    if (!/^raider/.test(key)) continue;
    const change = {};
    if (keep(row.prop) !== row.prop) change.prop = keep(row.prop);
    for (const part of ['turret', 'gunPart']) {
      if (!row[part]?.prop || keep(row[part].prop) === row[part].prop) continue;
      // Some enemy rows hold the very same turret as the player's row, so give the enemy its own first.
      try { row[part] = { ...row[part] }; } catch { continue; }
      if (part === 'gunPart') row[part].prop = keep(row[part].prop);
      else change[part] = { prop: keep(row[part].prop) };
    }
    if (Object.keys(change).length) enemies[key] = change;
  }
  patch('VEHICLES', enemies);
  const army = {};
  for (const [key, row] of Object.entries(api.getTable('ENEMY_VEHICLES') || {})) {
    const change = {};
    if (row.props) try { row.props = { ...row.props }; } catch { continue; }
    for (const [part, prop] of Object.entries(row.props || {})) if (keep(prop) !== prop) change[part] = keep(prop);
    if (Object.keys(change).length) army[key] = { props: change };
  }
  patch('ENEMY_VEHICLES', army);
  if (api.getTable('CAMP_PROPS')?.enemyBunker === 'enemyBunker') patch('CAMP_PROPS', { enemyBunker: keep('enemyBunker') });

  // In space both sides fly the same strike craft, so ship.js hands the enemy's back their own look.
  for (const id of ['scFighter', 'scBomber', 'dropGunshipVtol']) keep(id);

  const ours = new Set(OURS.filter(id => base.has(id)));
  for (const id of kept) ours.add(plain(id));
  for (const id of ['kestrelHull', 'kestrelRamp', 'kestrelWreck']) ours.add(own(id));
  answerWorker(F, ours);
  for (const id of ours) if (base.has(id)) F.registerRecipe(id, remade(base.get(id), id, plans[id], api.warn));
  return { build: id => F.buildProp(id), plain };
}
