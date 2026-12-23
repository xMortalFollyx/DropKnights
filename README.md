# DropKnights

Your Dropnauts become crusader knights. Looks and sound only: weapons, equipment, classes, health and balance are the
base game's own.

- **Knights:** great helm with a brass cross, chainmail, white surcoat with red crosses, a sheathed sword for show.
- **Drop Leaders:** five different armours: Crowned Marshal, Lionheart, Winged Warden, Pilgrim Captain and Shieldbearer. Each leader is given one and keeps it. Nobody else wears them.
- **Ground Forces:** men-at-arms in quilted red and linen jacks, with three helmets and a shield or a pack. Colony
  militia wear the same, and so do colonists while they are called up to a militia post.
- **Colonists:** peasants in tunics, gowns, hoods, straw hats and aprons. Six kinds of dress and no armour.
- **Buildings:** every building and prop you can put up, redone in stone, oak, plaster, slate and red tile, with
  battlements, banners and crosses. Doors, sizes and what they do are unchanged.
- **Vehicles and craft:** tanks, walkers, trucks, guns, drones, landers, shuttles, gunships, fighters and bombers in
  white enamel with red crosses. Civilian cars are oak wagons.
- **Mothership:** white and stone hull with a great red cross, stone rooms, oak fittings.
- **Ship's crew:** squires in mail and short tabards, dyed by the job they do. Officers and medics wear white with a red cape.
- **Kestrel:** white hull and red crosses, with a matching ramp, wreck and menu pictures. Same size and performance.
- **Title screen:** "Drop-Knights", with drop pods landing in the desert.
- **Interface:** oak, parchment, gold and heraldic red, with pixel titles and frames and clear, plain small text. Every button and panel works
  and sits where it did. Health, hostile and warning colours are unchanged.
- **Portraits:** the great helm, on one background colour per class.
- **Names:** every Dropnaut is Sir Somebody, drawn at random from about 180 men's names. This covers campaigns started
  with this mod; older saves keep their names.
- **Voices:** every squad line in one deep, helmeted voice, pitched slightly differently per soldier.
- **Music:** 16 original 2-bit songs and 6 short jingles. They replace every piece of the game's own music: title, hub,
  orbit, travel, each kind of world, tension, enemy towns, ground combat, ship combat and the victory and defeat cues.

Enemies keep their normal look, also when they drive a vehicle you can own. Neutral towns share some of your buildings
and props, so those look medieval too. Wrecks, map scenery, event pictures and the small ship diagram in the hull panel
are unchanged.

## Install

1. Put the `dropknights.mod` folder in the mods folder (Main menu > Mods > Open mods folder). Keep that exact
   folder name: the game does not load the mod from a folder called anything else.
2. Delete older copies (`xmortalfollyx.crusaders`, `xmortalfollyx.dropknights`) and turn off Imperial Dominion.
3. Turn on DropKnights and allow Run code. The buildings, vehicles, ships, Drop Leader's armour, title art, interface, music, portraits and names need it.
4. Press Reload mods.

## Source and licence

Source: https://github.com/xMortalFollyx/DropKnights

The mod's code, models, art and music are free software under the GNU General Public License, version 3 (see
`LICENSE`). You may use, change and share them, as long as you share your version under the same licence.

**Not covered by the GPL:** the files in `sfx/voice/knights`. They are the game's own squad recordings, reprocessed,
and belong to KAL Foundry. The Barlow Condensed font in `ui` is under the SIL Open Font License (see `ui/OFL.txt`).
DROPNAUTS and its name also belong to KAL Foundry.

This is an unofficial fan mod. It is not made or endorsed by KAL Foundry.

## In this repository

- `dropknights.mod/`: the mod itself. Copy this folder into the game's mods folder.
- `tools/music/`: the Python scripts that make the songs. From a folder holding the scripts and `dropknights.mod/`, run
  `python3 songs.py` (needs numpy, scipy and ffmpeg). `march.py`, `chant.py` and `metal.py` make the first three songs.
- `tools/models/`: `plan.js` works out where the crosses, banners and battlements in `dress.json` go; `peasants.py` and
  `arms.py` write the colonist and Ground Forces outfits.
- `tools/ui/ui.py`: makes the interface style sheet, lettering and frames. It reads the game's own style sheets.
- `STEAM_DESCRIPTION.txt`: the Steam Workshop page text.
