// The mothership's crew as squires. The game draws them all from a few shared figures, so those are
// swapped for our own. People on the ground are not touched.
import { soldiers } from './leader.js';

// Tabard colour by the job colour the game gives each of the crew.
const TABARD = {
  0xb08a4a: 0xe9dfc8, 0x6d777b: 0x8c7a5c, 0xb4b6ae: 0xf1ece0, 0x3c4a56: 0xf1ece0,
  0x9a5444: 0xb5702f, 0x6b7350: 0x7a8450, 0x7d6f4c: 0xc9b48c
};

async function parts() {
  const url = performance.getEntriesByType('resource').map(e => e.name).find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  return url ? Object.values(await import(url)) : [];
}

export async function squireCrew(api) {
  const all = await parts(), game = await soldiers();
  const baker = all.find(p => p && typeof p === 'object' && typeof p.figureBake === 'function');
  if (!baker || !game) return api.warn('squires: this version of the game is not supported yet');
  const { dye, rows } = await (await fetch(api.url + 'squires.json')).json();
  const white = parseInt(dye.slice(1), 16);

  // One outfit list per kind of soldier. Each squire is the only entry for the moment it takes to build it.
  const kinds = all.find(p => p && typeof p === 'object' && Array.isArray(p.militia) && p.militia.some(r => r?.G && r.id === api.id + ':manAtArms'));
  if (!kinds) return api.warn('squires: the outfit list was not found');

  let figures = null;
  function build() {
    if (figures) return figures;
    const made = {}, before = kinds.militia;
    for (const [name, outfit] of Object.entries(rows)) {
      const id = api.id + ':squire_' + name;
      api.patchTable({ table: 'OUTFITS', add: { [id]: outfit } });
      const mine = kinds.militia.find(r => r.id === id);
      try {
        kinds.militia = [mine];
        const look = game.lookFor({ name: 'squire', role: 'rifleman', kitLook: 'militia' }, 'friendly');
        made[name] = baker.figureBake('rifleman', { ...look, head: 0, gear: 0, beard: false, pack: 0, pads: false });
      } finally { kinds.militia = before; }
      api.patchTable({ table: 'OUTFITS', patch: { [id]: { squad: [] } } });
      kinds.militia = before;
    }
    // Tabards are painted pure white, so mark those faces as the ones that take the job colour.
    for (const { torso } of Object.values(made)) {
      const color = torso.attributes.color, mark = torso.attributes.aDye;
      let top = 0;
      for (let i = 0; i < color.count; i++) top = Math.max(top, color.getX(i));
      for (let i = 0; i < color.count; i++) if (Math.min(color.getX(i), color.getY(i), color.getZ(i)) > top * 0.985) mark.setX(i, 1);
      mark.needsUpdate = true;
    }
    return figures = made;
  }

  function dress(crew) {
    const f = build();
    const swap = (meshes, name, part) => { if (meshes?.[name]) meshes[name].geometry = f[name === 'plain' && part === 'leg' ? 'tool' : name][part]; };
    for (const name of ['tool', 'plain']) swap(crew.torsos, name, 'torso');
    for (const name of ['cap', 'hair', 'beard']) swap(crew.heads, name, 'head');
    swap(crew.legSets, 'plain', 'leg');
  }

  function enlist(crew) {
    if (crew.dropknights || !crew.torsos || !crew.heads || !crew.legSets || !crew.list) return;
    const { paint, alloc } = crew, color = new crew.mat.arms.color.constructor();
    crew.paint = function (t, n) {
      paint.call(this, t, n);
      if (t.T === this.torsos.sol) return;
      t.T.setColorAt(t.ti, color.setHex(TABARD[t.color] ?? 0xe9dfc8));
      for (const arm of [this.upper, this.fore]) for (const i of [n * 2, n * 2 + 1]) arm.setColorAt(i, color.setHex(arm === this.upper ? 0x7b848d : 0x6a5a48));
      for (const m of [t.T, this.upper, this.fore]) m.instanceColor.needsUpdate = true;
    };
    // The game makes the figures again when more crew arrive.
    crew.alloc = function (n) { alloc.call(this, n); dress(this); };
    dress(crew);
    crew.list.forEach((t, n) => crew.paint(t, n));
    crew.dropknights = true;
  }

  const turn = globalThis.__dropKnightsSquires = {};
  let wait = 0;
  const step = now => {
    if (globalThis.__dropKnightsSquires !== turn) return;
    requestAnimationFrame(step);
    if (now < wait) return;
    wait = now + 500;
    const crew = globalThis.__director?.views?.ship?.crew;
    try { if (crew) enlist(crew); } catch (error) { wait = Infinity; api.warn('squires: ' + error); }
  };
  requestAnimationFrame(step);
}
