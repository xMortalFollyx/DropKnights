// The crusader Kestrel: white hull, red crosses. Same size and layout as the game's own
// Kestrel, so the ramp, doors, weapon mounts and landing pads all still line up.
const HALF = Math.PI / 2;

// Reshape a part after the game has made it. f gets each corner as [x, y, z].
function shape(part, f) {
  const p = part.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i), p.getY(i), p.getZ(i)));
  part.computeVertexNormals();
}

// A box that narrows along x, from full size at x0 to (ky, kz) of it at x1.
function taper(P, tile, x0, x1, y, h, d, ky, kz, drop = 0) {
  const part = P.box(tile, Math.abs(x1 - x0), h, d, (x0 + x1) / 2, y, 0);
  shape(part, (px, py, pz) => {
    const t = (px - x0) / (x1 - x0), mid = y + h / 2;
    return [px, mid + (py - mid) * (1 + (ky - 1) * t) + drop * t, pz * (1 + (kz - 1) * t)];
  });
}

// A flared templar cross lying in the plane named by axes u and v, raised off the hull along w.
function cross(P, tile, r, at, u, v, w) {
  const steps = 5, thick = 0.04;
  const width = t => r * (0.13 + 0.33 * Math.pow(t, 1.9));
  for (let arm = 0; arm < 4; arm++) {
    const c = [1, 0, -1, 0][arm], s = [0, 1, 0, -1][arm];
    for (let i = 0; i < steps; i++) {
      const a = i / steps, b = (i + 1) / steps;
      const part = P.box(tile, 1, 1, 1, 0, 0, 0, { center: true });
      shape(part, (x, y, z) => {
        const t = x > 0 ? b : a, along = t * r, across = (y > 0 ? 1 : -1) * width(t);
        const out = [0, 0, 0];
        // Swapping axes mirrors the box, so flip its depth where needed to keep faces outward.
        out[u] = at[u] + along * c - across * s;
        out[v] = at[v] + along * s + across * c;
        const right = (v - u + 3) % 3 === 1 ? 1 : -1;
        out[w] = at[w] + z * right * thick;
        return out;
      });
    }
  }
}

function paints(P, burnt) {
  const white = burnt ? 0x5a544b : 0xe2dccd, panel = burnt ? 0x6b6459 : 0xefeadd;
  const plate = (name, base, cols, rows) => P.tile(name, k => {
    k.fill(base).mottle(0.05).panels(cols, rows).rivets(32).scratches(burnt ? 14 : 5).grime(burnt ? 0.6 : 0.16, burnt ? 0.5 : 0.1).edges();
  });
  const flat = (name, base, m = 0.1) => P.tile(name, k => { k.fill(base).mottle(m); });
  return {
    hull: plate('hull', white, 4, 2),
    spine: P.tile('spine', k => { k.fill(panel).mottle(0.03).grime(burnt ? 0.6 : 0.08, 0.05).edges(); }),
    wing: plate('wing', white, 2, 2),
    red: flat('red', burnt ? 0x571316 : 0xa81219, 0.05),
    steel: flat('steel', burnt ? 0x3a3a3b : 0x8b949c),
    dark: flat('dark', 0x24292e),
    glass: P.tile('canopy', k => { k.fill(0x141c25).mottle(0.05).rect(122, 0, 12, 256, 0x8b949c).rect(20, 24, 70, 18, 0x5c7488).rect(150, 24, 70, 18, 0x5c7488); }),
    brass: flat('brass', burnt ? 0x4d3f28 : 0xb08a45),
    fan: P.tile('fan', k => { k.fill(0x15181b); }),
    door: P.tile('door', k => { k.fill(white).mottle(0.05).rect(20, 20, 216, 216, 0x8d887c).rect(26, 26, 204, 204, panel).rect(190, 110, 30, 14, 0x2a2c2f); }),
    port: flat('navR', 0xe05a4c, 0), starboard: flat('navG', 0x9ae0b4, 0)
  };
}

function hull(P, burnt) {
  const T = paints(P, burnt);
  P.origin = [0, 0];
  const g = 0.72;                       // floor of the hull above the ground
  // Landing legs
  for (const x of [2.6, -3.4]) for (const s of [-1, 1]) {
    P.pipe(T.steel, [[x, g + 0.05, s * 1.2], [x + 0.05, 0.4, s * 1.32], [x + 0.1, 0.08, s * 1.45]], 0.07, { radial: 6, seg: 3 });
    P.box(T.steel, 0.5, 0.08, 0.35, x + 0.1, 0, s * 1.45);
  }
  // Fuselage, nose and windscreen
  P.box(T.hull, 9, 2, 3.2, -0.7, g, 0);
  P.box(T.dark, 2.2, 0.08, 0.5, 0, g - 0.06, 0);
  taper(P, T.hull, 3.8, 7, g + 0.2, 1.7, 2.8, 0.55, 0.6, -0.1);
  P.box(T.glass, 1.7, 0.05, 2.1, 4.6, g + 1.9, 0, { center: true, rz: -0.38 });
  for (const s of [-1, 1]) P.box(T.dark, 0.55, 0.5, 0.06, 4.75, g + 1.0, s * 1.24, { ry: s * 0.17 });
  P.box(T.steel, 0.4, 0.06, 0.4, 5.4, g + 0.38, 0);
  // Open rear bay
  P.box(T.dark, 0.04, 1.7, 2.7, -5.21, g + 0.05, 0);
  P.box(T.brass, 0.1, 0.1, 2.8, -5.22, g, 0);
  // Roof block, the big cross and the side vents
  P.box(T.spine, 7, 0.42, 2.6, -0.8, g + 2, 0);
  cross(P, T.red, 1.18, [-0.8, g + 2.43, 0], 0, 2, 1);
  for (const s of [-1, 1]) P.box(T.dark, 1.4, 0.26, 0.04, -0.8, g + 2.07, s * 1.31);
  // Side doors with a cross on each, and a second cross towards the tail
  for (const s of [-1, 1]) {
    P.box(T.door, 1.7, 1.7, 0.05, 1.6, g + 0.15, s * 1.61);
    cross(P, T.red, 0.72, [1.6, g + 1.0, s * 1.65], 0, 1, 2);
    cross(P, T.red, 0.72, [-3.5, g + 1.0, s * 1.61], 0, 1, 2);
    P.box(T.dark, 0.3, 0.1, 0.12, 1.4, g + 1.86, s * 1.66);
  }
  // Stub wings with ducted lift fans
  for (const s of [-1, 1]) {
    if (burnt && s < 0) { P.box(T.wing, 1.6, 0.3, 1.1, -0.9, 1.95, s * 2.1, { rx: 0.25, rz: 0.12 }); continue; }
    const x = -0.8, z = s * 3.65;
    P.box(T.wing, 2.2, 0.32, 2.4, x, 2.15, s * 2.7);
    P.box(T.dark, 0.9, 0.12, 0.28, x, 2.05, s * 2.5);
    P.cyl(T.wing, 0.8, 1.3, x, 1.75, z, { seg: 16, open: true });
    P.cyl(T.dark, 0.72, 0.1, x, 1.9, z, { seg: 16 });
    P.cyl(T.fan, 0.77, 0.04, x, 2.72, z, { seg: 16 });
    P.torus(T.brass, 0.78, 0.06, x, 3.05, z, { rx: HALF, seg: 16 });
    P.cyl(T.steel, 0.18, 0.3, x, 2.62, z, { seg: 10 });
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      P.box(T.steel, 0.56, 0.03, 0.16, x + Math.cos(a) * 0.42, 2.8, z + Math.sin(a) * 0.42, { ry: -a, rx: 0.3 });
    }
    P.cyl(s < 0 ? T.port : T.starboard, 0.07, 0.08, x - 0.6, 2.3, s * 4.42, { rx: HALF, center: true, seg: 8 });
  }
  // Tail boom and fins
  taper(P, T.hull, -4.8, -6.6, g + 1.4, 1, 2, 0.6, 0.7);
  for (const s of [-1, 1]) P.box(T.red, 1.3, 0.75, 0.08, -5.6, g + 1.95, s * 0.7, { rx: s * 0.35, rz: 0.4 });
  P.cyl(T.port, 0.06, 0.06, -6.95, g + 1.9, 0, { rz: HALF, center: true, seg: 8 });
}

// The ramp hangs from its hinge at the origin and runs back along -x.
function ramp(P) {
  const T = paints(P, false), len = 3, wide = 2.7;
  P.origin = [0, 0];
  P.box(T.hull, len, 0.12, wide, -len / 2, 0, 0);
  P.box(T.dark, len - 0.1, 0.02, wide - 0.3, -len / 2, 0.12, 0);
  for (const s of [-1, 1]) {
    P.box(T.brass, len, 0.08, 0.12, -len / 2, 0.12, s * (wide / 2 - 0.06));
    P.cyl(T.steel, 0.08, 0.2, -0.05, 0.08, s * 1.3, { rx: HALF, center: true, seg: 8 });
  }
  for (let i = 1; i < 6; i++) P.box(T.steel, 0.06, 0.03, wide - 0.3, -i * 0.5, 0.13, 0);
}

export function crusaderKestrel(api) {
  api.registerRecipe(api.id + ':kestrelHull', { build: P => hull(P, false) });
  api.registerRecipe(api.id + ':kestrelRamp', { build: ramp });
  api.registerRecipe(api.id + ':kestrelWreck', { build: P => hull(P, true) });
  api.patchTable({ table: 'CRAFT', patch: { kestrel: {
    prop: api.id + ':kestrelHull', ramp: api.id + ':kestrelRamp', wreck: api.id + ':kestrelWreck'
  } } });
}
