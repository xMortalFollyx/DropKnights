// Ground Forces and militia shout while they keep an enemy pinned. The game has no such line for them.
const LINE = 'dropknights_levy_suppressing_1';
const GAP = 25, OWN_GAP = 90; // seconds between any two shouts, and between two from the same soldier

// The game's own "Dropnaut chatter" setting: Off and Low leave out calls like this one.
const quiet = () => {
  try { return ['off', 'low'].includes(JSON.parse(localStorage.getItem('megaship.settings'))?.gameplay?.chatter); } catch { return false; }
};

const canShout = u => !!u && (u.militia || u.civMilitia) && u.side === 'friendly' && u.alive && !u.downed && !u.dead &&
  !u.mounted && !u.boarded && !u.isVehicle && !u.structure && !!u.pos;

// Firing at the spot where an enemy was last seen, or at one who already has his head down.
export function suppressing(u, now) {
  if (!canShout(u) || !(now - (u.lastShot ?? -99) < 0.8)) return false;
  if (u._sa?.until > now) return true;
  const foe = u.target;
  return !!foe?.alive && foe.side === 'hostile' && !foe.structure && (!!foe.ducked || (foe.suppressed || 0) >= 0.5);
}

export function groundShouts(api) {
  let last = -99, now = 0, own = new WeakMap();
  const shout = u => {
    if (!canShout(u) || now - last < GAP || now - (own.get(u) ?? -99) < OWN_GAP || quiet()) return;
    // False when he is off screen or the sound is off, and then the wait does not start.
    if (!api.playSound(LINE, { x: u.pos.x, z: u.pos.z })) return;
    last = now;
    own.set(u, now);
  };
  api.on('bark', (name, u) => { if (name === 'suppressing') shout(u); });
  api.registerSystem({ name: 'groundShouts', every: 0.5, update(world) {
    const time = world?.time;
    if (!Number.isFinite(time)) return;
    if (time < now) { last = -99; own = new WeakMap(); } // another map or an older save
    now = time;
    if (now - last < GAP) return;
    for (const u of world.units || []) if (suppressing(u, now)) { shout(u); if (last === now) return; }
  } });
}
