// DropKnights. Looks and sound only: nothing here changes combat, prices or saves' balance.
import { crusaderKestrel } from './kestrel.js';
import { dropKnightsTitle } from './title.js';
import { knightNames } from './names.js';
import { leaderArmour } from './leader.js';
import { militiaArmour } from './militia.js';
import { crusaderShip } from './ship.js';
import { squireCrew } from './squires.js';
import { medievalUI } from './ui.js';
import { remaster } from './remaster.js';
import { rightSongs } from './music.js';

const ROLES = ['leader', 'rifleman', 'gunner', 'medic', 'engineer', 'recon'];

const PICTURES = {
  'kestrel heavyLander cargoShuttle tiltrotor gunship fighter bomber': ['iso', 'top'],
  'buggy apc tank walker bike truck spg aaHalftrack hoverSled snowCrawler arch dozer ambulance colonyTechnical militiaWalker picketWalker bastionWalker': ['iso', 'side'],
  'inf-rifle inf-heavy inf-antitank inf-marksman inf-medic inf-engineer': ['iso']
};

function portraits(api) {
  const url = role => 'url("' + api.url + 'portraits/' + role + '.png")';

  // Large portraits. The game only uses these pictures for Dropnauts, one per class.
  const cards = document.createElement('style');
  cards.textContent = ROLES.map(role =>
    'img.dz-art__i[src*="crew/' + role + '.png"]{content:' + url(role) + '}').join('\n');

  // The ship menus show every vehicle and craft as fixed pictures, so each has its own new one here.
  for (const [names, views] of Object.entries(PICTURES)) for (const name of names.split(' ')) for (const view of views)
    cards.textContent += '\nimg[src*="vdeck/' + name + '-' + view + '.png"]{content:url("' + api.url + 'pictures/' + name + '-' + view + '.png")}';

  // Small pixel portraits are shared with Ground Forces, so pick out the squad by id.
  const small = document.createElement('style');
  const rule = (selector, role) => selector + '{object-position:-9999px 0!important;' +
    'background:' + url(role) + ' center/cover no-repeat!important}';
  const recruits = ROLES.map(role =>
    rule('canvas.dz-pt[data-portrait^="c:"][data-portrait$=":' + role + '"]', role));
  small.textContent = recruits.join('\n');
  document.head.append(cards, small);

  let last = '';
  api.registerSystem({ name: 'portraits', every: 0.5, update(game) {
    const squad = (game?.squad || []).filter(u =>
      u?.id != null && !u.militia && !u.groundForces && !u.civilian && ROLES.includes(u.role));
    const key = squad.map(u => u.id + u.role).join();
    if (key === last) return;
    last = key;
    small.textContent = recruits.concat(squad.map(u =>
      rule('canvas.dz-pt[data-portrait="u' + CSS.escape(String(u.id)) + '"]', u.role))).join('\n');
  } });
}

export default async function setup(api) {
  // Each part stands alone, so a game update that breaks one leaves the others working.
  const parts = { kestrel: crusaderKestrel };
  // The background model builder has no page, and nothing to draw the new paint on.
  if (typeof document !== 'undefined' && document.body) Object.assign(parts, { remaster, ship: crusaderShip, portraits, title: dropKnightsTitle, names: knightNames, leader: leaderArmour, militia: militiaArmour, squires: squireCrew, ui: medievalUI, music: rightSongs });
  const done = {};
  for (const [name, run] of Object.entries(parts)) {
    try { done[name] = await run(api, done.remaster); } catch (error) { api.warn(name + ': ' + error); }
  }
}
