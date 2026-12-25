# Dicebound — Tales Below

An original, mobile-first fantasy RPG built with plain HTML, CSS, JavaScript and canvas pixel art. No dependencies or build step.

## Play

Open `index.html` on a desktop or serve the folder with `python3 -m http.server 8080`. On GitHub Pages, enable **Settings → Pages → Deploy from a branch → main / (root)**. The game can be installed to your phone's home screen from a supported browser once hosted over HTTPS.

## Rules

- Begin with a single Adventurer, Alden. Recruit new heroes to form a party of up to three.
- Explore an illustrated world map with five biomes: Greenreach Plains (level 1), Mosswood Forest (level 2), Ember Hollow (level 4), Frostmarch Peaks (level 6), and Hollow Crown (level 9). Unlock regions according to your highest-level hero.
- Each expedition comprises five waves. Enemies enter from the top of the battlefield; your party stands at the bottom.
- Roll a d6 for each living hero every round. Choose enemies and spend each rolled die on an attack, class skill, or guard. A six adds critical attack damage. Enemy intents show the intended target and raw damage, reduced by armor and shields.
- Battles grant XP and gold. After each regular wave, living heroes recover a small amount of health. Defeat the final guardian to open a chest with three or four equipment items.
- Five specialized classes: Knight, Rogue, Cleric, Mage, Ranger. Train an Adventurer into one of these in town.
- Equip weapons, armor and charms. Recruit new heroes at the guild and change your party outside an expedition.
- Retreat with earned rewards or keep fighting for the guardian's chest. Replay cleared areas for more rewards.
- Progress saves locally on the current browser/device. Existing progressed saves retain heroes, gold, XP, and loot when upgrading from version 1; an old in-progress expedition returns to the world map.

The map, terrain, and character sprites are drawn with original Canvas art. Test the game logic with `node tests/game.test.cjs`.

## Hero chests and customization (v3)

- Purchase an Adventurer's Chest from Shop using 75 in-game gold. No real-money purchases.
- Each chest contains one undiscovered hero, never a duplicate. The shop displays the actual rarity chances based on which heroes remain.
- Nine collectible adventurers each have different stat bonuses and a signature ability, kept even after changing class. Opened heroes join the active party automatically if a slot is available.
- Unopened chests persist across reloads; all rewards and progress are stored locally.
- Settings → Reset progress opens a confirmation to restart with Alden on the current device. Visiting the site with `?reset=1` also opens that confirmation. No other player's save is modified.
- The Lanternwood visual redesign uses original 80×80 character art, higher-resolution map/battle terrain, handcrafted wooden UI, and local Eczar and DM Sans fonts. The fonts are provided under their SIL Open Font License in `fonts/`.
