# Dicebound — Tales Below

An original, mobile-first fantasy RPG built with plain HTML, CSS, JavaScript and canvas pixel art. No dependencies or build step.

## Play

Open `index.html` on a desktop or serve the folder with `python3 -m http.server 8080`. On GitHub Pages, enable **Settings → Pages → Deploy from a branch → main / (root)**. The game can be installed to your phone's home screen from a supported browser once hosted over HTTPS.

## Rules

- Begin with a single Adventurer, Alden. Recruit new heroes to form a party of up to three.
- Explore a scrollable illustrated campaign with 12 regions and 36 dungeons, starting in Greenreach Plains and ending at Elderwild Citadel. Complete each dungeon to open the next; defeat the third dungeon guardian and open its chest to unlock the next region. Recommended hero levels are guidance, not gates. Preview every dungeon’s actual equipment loot pool before entering.
- Each expedition comprises five waves. Enemies enter from the top of the battlefield; your party stands at the bottom.
- Roll a d6 for each living hero every round. Choose enemies and spend each rolled die on an attack, class skill, or guard. A six adds critical attack damage. Enemy intents show the intended target and raw damage, reduced by armor and shields.
- Battles grant XP and gold. After each regular wave, living heroes recover a small amount of health. Defeat the final guardian to open a chest with three or four equipment items.
- Six classes: Adventurer, Knight, Rogue, Cleric, Mage, and Ranger. Each has three connected talent branches and a mastery node (60 nodes total). Earn a skill point for each hero level, unlock talents for permanent stat and combat bonuses, and switch classes for 25 gold. Allocations are saved per hero and class; only the active class’s talents apply.
- Equip weapons, armor and charms. Recruit new heroes at the guild and change your party outside an expedition.
- Retreat with earned rewards or keep fighting for the guardian's chest. Replay cleared areas for more rewards.
- Progress saves locally on the current browser/device. Existing progressed saves retain heroes, gold, XP, inventory, equipment, and historical region completion credits when upgrading to v4; an old in-progress expedition returns to the world map.

The map, terrain, and character sprites are drawn with original Canvas art. Test the game logic with `node tests/game.test.cjs`.

## Hero chests and customization (v3)

- Purchase an Adventurer's Chest from Shop using 75 in-game gold. No real-money purchases.
- Each chest contains one undiscovered hero, never a duplicate. The shop displays the actual rarity chances based on which heroes remain.
- Nine collectible adventurers each have different stat bonuses and a signature ability, kept even after changing class. Opened heroes join the active party automatically if a slot is available.
- Unopened chests persist across reloads; all rewards and progress are stored locally.
- Settings → Reset progress opens a confirmation to restart with Alden on the current device. Visiting the site with `?reset=1` also opens that confirmation. No other player's save is modified.
- The Lanternwood visual redesign uses original 80×80 character art, higher-resolution map/battle terrain, handcrafted wooden UI, and local Eczar and DM Sans fonts. The fonts are provided under their SIL Open Font License in `fonts/`.

## Ash & Iron combat update

- Battle decisions now include Strike, signature abilities, a separate class technique, guard/counter and low-die Expose. Expose breaks barriers, improves the next hit and disrupts heavy attacks. Focus raises a selected die by 2 once per wave (additional charges from relics and class talents).
- Enemies telegraph strikes, heavy attacks, warding, venom and piercing moves. Bosses use distinct patterns and can enrage in later regions; elite encounters provide extra gold and iron. The battlefield has casting, lunging sprites, projectiles, impact arcs, particle bursts, critical-hit and knockdown effects.
- After each regular wave choose a campfire recovery or a run-specific relic. Relics remain active until the expedition ends. Veteran difficulty is unlocked per dungeon on normal completion, with tougher encounters and improved rewards.
- Uncommon, Rare and Epic gear can roll combat traits. The Guild Forge uses gold and iron earned from waves/salvaging equipment. Each item can be forged up to three times, improving its stats and final trait.
- Guild contracts offer repeatable tiers for kills, elite kills, guardian chests and forging. Healing tonics are available from the merchant for in-game gold.
- Completed class talent branches provide starting shield, opening damage or shared Focus charges; mastery strengthens active skills. Each class has a technique separate from the hero's signature ability.
- Existing saves retain their gear, heroes, levels, gold, campaign unlocks and current expeditions; the new fields are initialized on load.
