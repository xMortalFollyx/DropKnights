// DropKnights. Looks and sound only: nothing here changes combat, prices or saves' balance.
import { crusaderKestrel } from './kestrel.js';
import { dropKnightsTitle } from './title.js';
import { knightNames } from './names.js';
import { leaderArmour, variantOf, VARIANTS } from './leader.js';
import { militiaArmour } from './militia.js';
import { crusaderShip } from './ship.js';
import { squireCrew } from './squires.js';
import { medievalUI } from './ui.js';
import { remaster } from './remaster.js';
import { rightSongs } from './music.js';
import { buildFigure } from './figure.js';
import { groundShouts } from './shouts.js';
import { hdCompat } from './hd.js';

const ROLES = ['leader', 'rifleman', 'gunner', 'medic', 'engineer', 'recon'];

const PICTURES = {
  'kestrel heavyLander cargoShuttle tiltrotor gunship fighter bomber': ['iso', 'top'],
  'buggy apc tank walker bike truck spg aaHalftrack hoverSled snowCrawler arch dozer ambulance colonyTechnical militiaWalker picketWalker bastionWalker': ['iso', 'side'],
  'inf-rifle inf-heavy inf-antitank inf-marksman inf-medic inf-engineer': ['iso']
};

function portraits(api) {
  const url = role => 'url("' + api.url + 'portraits/' + role + '.png")';

  // Large portraits, one per class, wherever the game shows them: cards, windows and the Dropteam Template.
  // The game only uses these pictures for Dropnauts.
  const cards = document.createElement('style');
  cards.textContent = ROLES.map(role =>
    'img[src*="crew/' + role + '.png"]{content:' + url(role) + '}').join('\n');

  // The ship menus show every vehicle and craft as fixed pictures, so each has its own new one here.
  for (const [names, views] of Object.entries(PICTURES)) for (const name of names.split(' ')) for (const view of views)
    cards.textContent += '\nimg[src*="vdeck/' + name + '-' + view + '.png"]{content:url("' + api.url + 'pictures/' + name + '-' + view + '.png")}';

  // The four armours in the Dropteam Template: gambeson, surcoat over mail, coat of plates and full plate.
  for (const n of [0, 1, 2, 3])
    cards.textContent += '\nimg[src*="equipment/armour/' + n + '.png"]{content:url("' + api.url + 'pictures/armour-' + n + '.png")}';

  // Small pixel portraits are shared with Ground Forces, so pick out the squad by id.
  const small = document.createElement('style');
  const rule = (selector, role) => selector + '{object-position:-9999px 0!important;' +
    'background:' + url(role) + ' center/cover no-repeat!important}';
  const recruits = ROLES.map(role =>
    rule('canvas.dz-pt[data-portrait^="c:"][data-portrait$=":' + role + '"]', role));
  small.textContent = recruits.join('\n');
  const lead = document.createElement('style');
  document.head.append(cards, small, lead);

  let last = '';
  api.registerSystem({ name: 'portraits', every: 0.5, update(game) {
    const squad = (game?.squad || []).filter(u =>
      u?.id != null && !u.militia && !u.groundForces && !u.civilian && ROLES.includes(u.role));
    const face = u => u.role === 'leader' ? 'leader-' + VARIANTS[variantOf(u)] : u.role;
    const key = squad.map(u => u.id + face(u)).join();
    if (key === last) return;
    last = key;
    small.textContent = recruits.concat(squad.map(u =>
      rule('canvas.dz-pt[data-portrait="u' + CSS.escape(String(u.id)) + '"]', face(u)))).join('\n');
    // The game has one large leader picture, so it shows the leader you have with you.
    const leader = squad.find(u => u.role === 'leader');
    if (leader) lead.textContent = 'img[src*="crew/leader.png"]{content:' + url(face(leader)) + '}';
  } });
}

export default async function setup(api) {
  // Each part stands alone, so a game update that breaks one leaves the others working.
  const parts = { kestrel: crusaderKestrel };
  // The background model builder has no page, and nothing to draw the new paint on.
  if (typeof document !== 'undefined' && document.body) Object.assign(parts, { remaster, ship: crusaderShip, portraits, title: dropKnightsTitle, names: knightNames, leader: leaderArmour, militia: militiaArmour, squires: squireCrew, ui: medievalUI, music: rightSongs, figure: buildFigure, shouts: groundShouts, hd: hdCompat });
  const done = {};
  for (const [name, run] of Object.entries(parts)) {
    try { done[name] = await run(api, done.remaster); } catch (error) { api.warn(name + ': ' + error); }
  }
}
