// Every Dropnaut is Sir Somebody. Names come from this list at random, but the same soldier
// always draws the same one, so the New Campaign screen and the campaign itself agree.
const NAMES = `Aaron Adam Adrian Alan Albert Alexander Alfred Andrew Anthony Archibald Arnold Arthur Barnaby Barry
Bartholomew Basil Benedict Benjamin Bernard Bertram Brandon Brian Bruce Calvin Cecil Charles Christopher Clarence Clement
Clifford Clive Colin Connor Conrad Craig Cuthbert Cyril Daniel David Dennis Derek Desmond Dominic Donald Douglas Duncan
Dustin Dylan Edgar Edmund Edward Edwin Eric Ernest Ethan Eugene Evan Felix Ferdinand Francis Frank Frederick Gareth Gary
Geoffrey George Gerald Gilbert Giles Godfrey Gordon Graham Gregory Harold Harry Harvey Henry Herbert Horace Howard Hubert
Hugh Humphrey Ian Isaac Jack Jacob James Jason Jeffrey Jeremy Jerome Jonathan Joseph Joshua Julian Justin Keith Kenneth
Kevin Kyle Lance Lawrence Leonard Leopold Lionel Louis Lucas Luke Malcolm Marcus Mark Martin Matthew Maurice Maxwell
Michael Miles Mortimer Nathan Neil Nicholas Nigel Norman Oliver Oscar Oswald Owen Patrick Paul Percival Percy Peter Philip
Quentin Ralph Randolph Raymond Reginald Richard Robert Roderick Rodney Roger Roland Ronald Rupert Russell Samuel Scott Sean
Sebastian Simon Stanley Stephen Stuart Terence Theodore Thomas Timothy Tobias Trevor Tristan Victor Vincent Walter Warren
Wesley Wilfred William Winston Zachary`.split(/\s+/);
const ROLES = ['leader', 'rifleman', 'gunner', 'medic', 'engineer', 'recon'];

// The game cuts "Sir William" down to "S. William" at the space. This blank character is not
// a space to the game, so the name stays whole. font.ttf gives it the width of a normal space.
const GAP = '\u2800';
const SIR = 'Sir' + GAP;
const isKnight = name => String(name || '').startsWith(SIR);

function hash(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}
const NUMERALS = ['', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

// A knight's name for this recruit that nobody in "taken" has yet.
function dub(original, taken) {
  const start = hash(original);
  for (const numeral of NUMERALS) for (let i = 0; i < NAMES.length; i++) {
    const name = SIR + NAMES[(start + i) % NAMES.length] + (numeral && GAP + numeral);
    if (!taken.has(name)) return name;
  }
  return SIR + original;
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
  // Only campaigns started with this mod are renamed. Older saves keep the names you know.
  const key = api.registerCampaignField('company', c => ({ knights: !(c?.time > 60) }));
  const mine = c => !!(c?.[key]?.knights || c?.['mod:xmortalfollyx.dropknights:company']?.knights);

  let current = null;
  const enlist = game => {
    if (!mine(game?.campaign)) return;
    const squad = game.squad || [];
    const taken = new Set(squad.map(u => u?.name));
    for (const u of squad) {
      if (!u || u.militia || u.civilian || !ROLES.includes(u.role) || isKnight(u.name)) continue;
      u.name = dub(u.name, taken);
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
      if (!mine(current?.campaign)) return;
      const cards = new Set([...document.querySelectorAll('[data-portrait^="c:"]')]
        .map(p => p.closest('.rc-desk, .rc-cand, .rc-card, .dz')).filter(card => card && !card.closest('.m-crew')));
      // Every window showing this recruit must agree, so each starts from the same squad list.
      for (const card of cards) rename([card], new Set((current.squad || []).map(u => u?.name)));
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
