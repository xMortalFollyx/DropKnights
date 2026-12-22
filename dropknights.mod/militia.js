// Colonists called up to a militia post put on the men-at-arms' harness, the same as the Ground
// Forces wear, and go back to their peasant clothes when they are stood down.
import { soldiers, rebuild, movingArms } from './leader.js';

export async function militiaArmour(api) {
  const game = await soldiers();
  if (!game) return api.warn('militia armour: this version of the game is not supported yet');
  const plain = new WeakMap();
  api.registerSystem({ name: 'militiaArmour', every: 0.5, update(world) {
    if (!movingArms(game)) return;
    for (const u of world?.units || []) {
      if (!u?.colonist || u.kid || !u.look || !u.body || !u.mesh || u.dead) continue;
      const called = !!(u.civMilitia || u.postGuard || u.militia), wearing = plain.has(u);
      if (called === wearing) continue;
      if (called) {
        plain.set(u, u.look);
        u.look = game.lookFor({ role: 'rifleman', name: u.name, lookSeed: 'levy:' + (u.cid ?? u.name), kitLook: 'militia' }, 'friendly');
      } else {
        u.look = plain.get(u);
        plain.delete(u);
      }
      rebuild(game, u, world);
    }
  } });
}
