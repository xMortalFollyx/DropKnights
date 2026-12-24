// Every Dropnaut is Sir and his own last name: Zeno Valcourt becomes Sir Valcourt. The game makes up the last names,
// so the New Campaign screen, the recruit window and the campaign itself always agree.
const ROLES = ['leader', 'rifleman', 'gunner', 'medic', 'engineer', 'recon'];

// The game cuts "Sir William" down to "S. William" at the space. This blank character is not
// a space to the game, so the name stays whole. font.ttf gives it the width of a normal space.
const GAP = '\u2800';
const SIR = 'Sir' + GAP;
const isKnight = name => String(name || '').startsWith(SIR);

const NUMERALS = ['', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

// A knight's name for this recruit that nobody in "taken" has yet. Two of the same last name become Sir Voss and Sir Voss II.
function dub(original, taken) {
  const words = String(original || '').trim().split(/[\s\u2800]+/).filter(Boolean);
  // A player who types "Sir John Smith" himself gets just that.
  const typed = words.length > 1 && /^sir$/i.test(words[0]);
  const last = typed ? words.slice(1).join(GAP) : words[words.length - 1] || 'Knight';
  for (const numeral of NUMERALS) {
    const name = SIR + last + (numeral && GAP + numeral);
    if (!taken.has(name)) return name;
  }
  return SIR + last;
}

function fitGap(api) {
  // The browser only mixes fonts whose weight and style match, so shadow each of the game's faces.
  const done = new Set();
  for (const f of [...document.fonts]) {
    const family = f.family.replace(/["']/g, ''), key = [family, f.weight, f.style, f.stretch].join();
    if (done.has(key)) continue;
    done.add(key);
    const face = new FontFace(family, 'url("' + api.url + 'font.ttf")',
      { unicodeRange: 'U+2800', weight: f.weight, style: f.style, stretch: f.stretch });
    document.fonts.add(face);
    face.load().catch(() => {});
  }
}

export function knightNames(api) {
  fitGap(api);
  // Campaigns begun without the mod are renamed too. The game knows its soldiers by number, not by name.
  let current = null;
  const enlist = game => {
    if (!game?.campaign) return;
    const squad = game.squad || [];
    const taken = new Set(squad.map(u => u?.name));
    for (const u of squad) {
      if (!u || u.dead || !u.name || u.militia || u.groundForces || u.civilian || !ROLES.includes(u.role) || isKnight(u.name)) continue;
      const name = dub(u.name, taken);
      // The game's own Rename keeps the first name here, so face, voice and a leader's armour stay the same.
      u.face ??= u.name;
      u.name = name;
      taken.add(u.name);
    }
  };
  api.registerSystem({ name: 'names', every: 0.25,
    init(game) { current = game; enlist(game); },
    update(game) { current = game; enlist(game); }
  });
  // Game time stands still during the opening briefing, so check by the clock as well.
  setInterval(() => { try { if (current) enlist(current); } catch { /* between campaigns */ } }, 250);

  // The New Campaign crew list and the recruit window print names before the soldier exists.
  // Each portrait beside them carries the full name, as "c:Mara Voss:medic".
  const rename = (cards, taken) => {
    for (const card of cards) {
      const name = card.querySelector('[data-portrait^="c:"]')?.dataset.portrait.split(':')[1];
      if (!name || isKnight(name)) continue;
      const knight = dub(name, taken);
      taken.add(knight);
      const brief = name.replace(/^(\S)\S*\s+/, '$1. ');
      const walk = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) {
        const text = n.nodeValue.replaceAll(name, knight).replaceAll(brief, knight);
        if (text !== n.nodeValue) n.nodeValue = text;
      }
    }
  };
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      rename(document.querySelectorAll('.m-crew .dz-row'), new Set());
      if (!current?.campaign) return;
      const cards = new Set([...document.querySelectorAll('[data-portrait^="c:"]')]
        .map(p => p.closest('.rc-desk, .rc-cand, .rc-card, .dz')).filter(card => card && !card.closest('.m-crew')));
      // Every window showing this recruit must agree, so each starts from the same squad list.
      for (const card of cards) rename([card], new Set((current.squad || []).map(u => u?.name)));
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
