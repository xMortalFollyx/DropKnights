// Under the Light HD (KAL Foundry) next to DropKnights. That mod knows a soldier's body parts by their size and trades
// them for its own modern ones: vests with pouches, plated shoulders, visored helmets. On our people those stick out of
// the surcoats. So when it is there, everyone in one of our outfits gets the plain parts back. Its light, surfaces and
// rounder shapes stay, and so does its armour on everybody else. Nothing in that mod is changed.
import { soldiers, rebuild } from './leader.js';

export const hdMod = () => { const hd = globalThis.__wf; return hd?.P && hd?.U ? hd : null; };

export async function hdCompat(api) {
  const game = await soldiers();
  const boot = performance.getEntriesByType('resource').map(e => e.name).find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  const mine = api.id + ':';
  const lists = boot && Object.values(await import(boot)).find(p => p && typeof p === 'object' && Array.isArray(p.dropnaut) && p.dropnaut.some(r => r?.G && String(r.id).startsWith(mine)));
  if (!game?.buildBody || !lists) return api.warn('hd: this version of the game is not supported yet');
  const turn = globalThis.__dropKnightsHd = {}, before = new WeakMap(), done = new WeakSet();
  // The groups of the body being dressed. Several people can be made in one go, so it goes by body, not by time.
  let ours = null;
  const within = group => { if (ours) for (let g = group; g; g = g.parent) if (ours.has(g)) return true; return false; };

  // One of our bodies starts here: the game has just put the plain soldier together and now asks for our helmet.
  function undo(t) {
    const body = ours = new Set([t.upper, t.legL, ...(t.legL?.parent?.children || [])].filter(Boolean));
    // It is dressed at once, so whatever is put on later is not part of the outfit.
    queueMicrotask(() => { if (ours === body) ours = null; });
    for (const group of body) {
      if (!group?.children) continue;
      delete group.userData.wfPlate;
      for (const part of [...group.children]) {
        if (!part.isMesh) continue;
        const old = before.get(part);
        if (!old) { if (part.userData.wf) group.remove(part); continue; }
        part.geometry = old.geometry;
        part.material = old.material;
        part.position.copy(old.position);
        part.rotation.copy(old.rotation);
        part.scale.copy(old.scale);
        delete part.userData.wfPart;
        // Put on again in the same order, so that the plain shape is still made rounder.
        group.add(part);
      }
    }
  }
  function mark() {
    for (const rows of Object.values(lists)) for (const row of Array.isArray(rows) ? rows : []) {
      if (!row?.G || done.has(row) || !String(row.id).startsWith(mine)) continue;
      done.add(row);
      row.heads = row.heads.map(head => function (e, t) { if (hdMod() && t?.upper) undo(t); return head.call(this, e, t); });
    }
  }

  let root = null, hook = null;
  function install() {
    if (!hdMod()) return false;
    mark();
    if (!root) {
      root = game.buildBody('rifleman', 'friendly', null, '', game.lookFor({ role: 'rifleman', name: 'hd' }, 'friendly')).g;
      while (root && !Object.prototype.hasOwnProperty.call(root, 'add')) root = Object.getPrototypeOf(root);
      if (!root) return true;
    }
    if (root.add === hook) return true;
    const add = root.add;
    // Ours has to run before the HD mod's, which skips every part that carries its mark.
    root.add = hook = function (...parts) {
      if (globalThis.__dropKnightsHd === turn) for (const o of parts) {
        if (!o?.isMesh || o.isInstancedMesh || o.isBatchedMesh || o.userData.wf || !o.material?.color) continue;
        if (within(this)) o.userData.wf = 1;
        else if (!o.name) before.set(o, { geometry: o.geometry, material: o.material, position: o.position.clone(), rotation: o.rotation.clone(), scale: o.scale.clone() });
      }
      return add.apply(this, parts);
    };
    // Bodies made before now are wrong and kept for reuse: forget them, and dress whoever wears one again.
    game.bakeCacheResetForTest?.();
    const world = globalThis.__game;
    for (const u of new Set([...(world?.squad || []), ...(world?.units || [])]))
      if (u?.body?.legL && u.mesh && u.look && !u.isVehicle && u.alive !== false && u.side === 'friendly') try { rebuild(game, u, world); } catch { /* it keeps the body it has */ }
    api.log('Under the Light HD found: knights keep their own armour');
    return true;
  }

  // The HD mod may load after this one, so look on every frame until the game has been running for a while.
  let frames = 0;
  const look = () => {
    if (globalThis.__dropKnightsHd !== turn) return;
    try { if (install()) return; } catch (error) { return api.warn('hd: ' + error); }
    if (++frames < 3600) requestAnimationFrame(look);
  };
  look();
  api.registerSystem({ name: 'hdCompat', every: 1, update() { if (hdMod() && globalThis.__dropKnightsHd === turn) mark(); } });
}
