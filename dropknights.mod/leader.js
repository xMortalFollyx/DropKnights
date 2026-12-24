// The Drop Leaders' own armours, five of them. The game deals squad outfits out at random, so this checks
// every Dropnaut: a leader always wears one of these, and nobody else ever does.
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

// Which of the armours a leader wears. It hangs on his first name (kept as face when he is renamed), so he keeps it.
export const VARIANTS = ['marshal', 'lionheart', 'warden', 'pilgrim', 'shieldbearer'];
export function variantOf(u) {
  let h = 2166136261;
  for (const c of String(u?.face || u?.name || u?.id || '')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h ^ (h >>> 13)) >>> 0) % VARIANTS.length;
}

export async function leaderArmour(api) {
  const game = await soldiers();
  // Without a way to pick who wears it, leave it out: the leader stays a knight like the rest.
  if (!game) return api.warn('leader armour: this version of the game is not supported yet');
  // A reload starts this file again: the older copy must stop, or the two would undo each other.
  const turn = globalThis.__dropKnightsLeader = {};
  const { variants } = await (await fetch(api.url + 'leader.json')).json();
  const ids = variants.map(v => api.id + ':leader_' + v.name), knight = api.id + ':knight';
  for (const [i, v] of variants.entries()) api.patchTable({ table: 'OUTFITS', add: { [ids[i]]: v.outfit } });

  // The game picks from the squad's outfits with this sum over a soldier's features. A normal soldier never adds
  // up to more than about 120, so the list is made long: ordinary armour up to START, the leaders' beyond it.
  const START = 200, sum = l => l.skin + l.hair * 3 + l.cloth * 5 + l.head * 7 + l.tint;
  const boot = performance.getEntriesByType('resource').map(e => e.name).find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  const lists = boot && Object.values(await import(boot)).find(p => p && typeof p === 'object' && Array.isArray(p.dropnaut) && p.dropnaut.some(r => r?.id === ids[0]));
  if (!lists) return api.warn('leader armour: the outfit list was not found');
  function arrange() {
    const list = lists.dropnaut;
    if (list.length === START * 2 && list[START]?.id === ids[0]) return;
    const rows = [...new Map(list.map(r => [r.id, r])).values()], leaders = ids.map(id => rows.find(r => r.id === id));
    if (leaders.some(r => !r)) return;
    const others = rows.filter(r => !ids.includes(r.id));
    if (!others.length) return;
    others.sort((a, b) => (b.id === knight) - (a.id === knight));
    lists.dropnaut = Array.from({ length: START * 2 }, (_, i) => i < START ? others[i % others.length] : leaders[(i - START) % leaders.length]);
  }
  arrange();

  function dress(u, world) {
    const l = u?.look;
    if (!l || l.kind !== 'dropnaut' || u.side !== 'friendly') return;
    const now = sum(l), leads = u.role === LEADER, mine = variantOf(u);
    if (leads ? now >= START && (now - START) % ids.length === mine : now < START) return;
    const plain = l.dropknightsHead ?? l.head;
    // Every armour has one head, so a high head number changes nothing but the sum.
    for (let head = leads ? 30 : plain; head < 45; head++) {
      const next = { ...l, head, dropknightsHead: plain }, total = sum(next);
      if (leads && (total < START || (total - START) % ids.length !== mine)) continue;
      u.look = next;
      if (u.body && u.mesh) rebuild(game, u, world);
      return;
    }
  }

  let current = null;
  const inspect = world => {
    if (globalThis.__dropKnightsLeader !== turn || !movingArms(game)) return;
    arrange();
    for (const u of world?.squad || []) dress(u, world);
    thaw(game, world);
  };
  api.registerSystem({ name: 'leaderArmour', every: 0.25,
    init(world) { current = world; inspect(world); },
    update(world) { current = world; inspect(world); }
  });
  const timer = setInterval(() => { if (globalThis.__dropKnightsLeader !== turn) return clearInterval(timer); try { if (current) inspect(current); } catch { /* between campaigns */ } }, 250);
}
