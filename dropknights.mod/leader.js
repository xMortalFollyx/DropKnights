// The Drop Leader's own armour. The game deals squad outfits out at random, so this checks
// every Dropnaut: leaders always wear theirs, and nobody else ever does.
const LEADER = 'leader';

// Arms only move once the game's combat module has loaded. A body built before that has its arms fixed in one
// pose, and the game keeps such a body for everyone who looks the same. So never build one early, and if any
// soldier has one, forget the stored bodies and build theirs again.
export const movingArms = game => !game.ARMS || game.ARMS.rig === true;
const tries = new WeakMap();

// Swapping a body must also take the old one away. The game can leave it standing where the soldier was, frozen in
// its last pose, while the real soldier walks off.
export function rebuild(game, u, world) {
  const old = u.mesh, holder = old.parent;
  game.setBody(u, u.bodyVariant || '', world);
  if (u.mesh === old) return;
  holder?.remove(old);
  old.parent?.remove(old);
}

function thaw(game, world) {
  if (!world || !game.ARMS?.rig) return;
  const stuck = [...new Set([...(world.squad || []), ...(world.units || [])])].filter(u =>
    u?.body?.armsBaked && u.body.legL && u.mesh && u.look && !u.isVehicle && u.alive !== false && (tries.get(u) || 0) < 3);
  if (!stuck.length) return;
  game.bakeCacheResetForTest?.();
  for (const u of stuck) {
    tries.set(u, (tries.get(u) || 0) + 1);
    const size = u.mesh.scale.clone();
    rebuild(game, u, world);
    if (u.kid) u.mesh.scale.copy(size);
  }
}

// The module that builds soldiers. Its file name changes with each game update.
export async function soldiers() {
  const urls = [...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href)
    .concat(performance.getEntriesByType('resource').map(e => e.name));
  const boot = urls.find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  if (!boot) return null;
  const parts = Object.values(await import(boot));
  return parts.find(p => p && typeof p === 'object' && typeof p.setBody === 'function' && typeof p.lookFor === 'function') || null;
}

export async function leaderArmour(api) {
  const game = await soldiers();
  // Without a way to pick who wears it, leave it out: the leader stays a knight like the rest.
  if (!game) return api.warn('leader armour: this version of the game is not supported yet');
  // A reload starts this file again: the older copy must stop, or the two would undo each other.
  const turn = globalThis.__dropKnightsLeader = {};
  const { id, outfit } = await (await fetch(api.url + 'leader.json')).json();
  api.patchTable({ table: 'OUTFITS', add: { [id]: outfit } });
  const knight = api.id + ':knight';

  // The game picks from the squad's outfits with this sum over a soldier's features.
  const pick = (l, n) => (l.skin + l.hair * 3 + l.cloth * 5 + l.head * 7 + l.tint) % n;
  function dress(u, world) {
    const l = u?.look;
    if (!l || l.kind !== 'dropnaut' || u.side !== 'friendly') return;
    const rows = Object.entries(api.getTable('OUTFITS')).filter(([, row]) => row.squad?.includes('dropnaut')).map(([key]) => key);
    const mine = rows.indexOf(id), now = pick(l, rows.length);
    const want = u.role === LEADER ? mine : now === mine ? Math.max(0, rows.indexOf(knight)) : now;
    if (now === want || mine < 0) return;
    // Hair and eye tint never show under a helm, so change those until the sum fits.
    for (let i = 0; i < 25; i++) {
      const next = { ...l, tint: i % 5, hair: Math.floor(i / 5) };
      if (pick(next, rows.length) !== want) continue;
      u.look = next;
      if (u.body && u.mesh) rebuild(game, u, world);
      return;
    }
  }

  let current = null;
  const inspect = world => {
    if (globalThis.__dropKnightsLeader !== turn || !movingArms(game)) return;
    for (const u of world?.squad || []) dress(u, world);
    thaw(game, world);
  };
  api.registerSystem({ name: 'leaderArmour', every: 0.25,
    init(world) { current = world; inspect(world); },
    update(world) { current = world; inspect(world); }
  });
  const timer = setInterval(() => { if (globalThis.__dropKnightsLeader !== turn) return clearInterval(timer); try { if (current) inspect(current); } catch { /* between campaigns */ } }, 250);
}
