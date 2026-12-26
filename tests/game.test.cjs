const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8').split('<script>')[1].split('</script>')[0];
function setup(saved){
 const nodes=new Map(), storage=saved?{'dicebound-save-v1':JSON.stringify(saved)}:{};
 function stub(){return {innerHTML:'',style:{setProperty(){}},classList:{add(){},remove(){}},append(){},remove(){},getContext(){return {clearRect(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}}}}}
 const doc={querySelector(s){if(s==='.toast')return null;if(!nodes.has(s))nodes.set(s,stub());return nodes.get(s)},querySelectorAll(){return []},createElement:stub,head:stub(),body:stub(),addEventListener(){}};
 const ctx=vm.createContext({document:doc,localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},navigator:{},location:{protocol:'file:'},setTimeout:fn=>{fn();return 1},clearTimeout(){},console});
 vm.runInContext(source,ctx);return {nodes,storage,run:s=>vm.runInContext(s,ctx)}
}
let {nodes,storage,run}=setup();
assert.equal(run('S.heroes.length'),1);assert.equal(run('S.heroes[0].cls'),'Adventurer');
assert.ok(nodes.get('#app').innerHTML.includes('World map'));
assert.equal(run('ZONES.length'),12);assert.equal(run('ZONES.reduce((a,z)=>a+z.dungeons.length,0)'),36);assert.equal(run('ZONES.filter((z,i)=>unlocked(i)).length'),1);
assert.ok(run('dungeonUnlocked(0,0)&&!dungeonUnlocked(0,1)'));run('S.heroes[0].lv=99');assert.equal(run('unlocked(1)'),false);run('S.heroes[0].lv=1');
run('handle("dungeon:0:0")');assert.ok(nodes.get('#overlay').innerHTML.includes('Possible chest loot'));assert.ok(nodes.get('#overlay').innerHTML.includes('Meadow Blade'));run('handle("close")');
run('let h0=S.heroes[0];handle("talent:"+h0.id)');assert.ok(nodes.get('#overlay').innerHTML.includes('skill tree'));assert.equal(run('availablePoints(S.heroes[0])'),1);let hp=run('stats(S.heroes[0]).hp');run('learnTalent(S.heroes[0],"0-0")');assert.equal(run('stats(S.heroes[0]).hp'),hp+4);assert.equal(run('availablePoints(S.heroes[0])'),0);run('learnTalent(S.heroes[0],"0-0")');assert.equal(run('talentSet(S.heroes[0]).length'),1);run('handle("close")');
run('startRun(1)');assert.equal(run('S.run'),null);
run('startRun(0)');assert.equal(run('S.run.wave'),1);
assert.ok(nodes.get('#app').innerHTML.includes('battlefield'));assert.ok(nodes.get('#app').innerHTML.includes('data-unit="hero:'));
run('rollParty()');assert.ok(run('activeParty().every(p=>p.die>=1&&p.die<=6)'));
function finishWave(){for(let n=0;n<100&&run('S.run.phase==="battle"');n++){run('if(selectedFighter()){let p=selectedFighter(),h=heroBy(p.id);perform(p.die>=ability(h).min?"skill":"attack")}else rollParty()')}assert.notEqual(run('S.run.phase'),'battle')}
for(let wave=1;wave<=5;wave++){finishWave();assert.notEqual(run('S.run.phase'),'defeat');assert.equal(run('S.run.wave'),wave);if(wave<5){assert.equal(run('S.run.phase'),'reward');run('nextRoom()')}}
assert.equal(run('S.run.phase'),'chest');assert.equal(run('S.bag.length'),0);run('openChest()');assert.equal(run('S.run.phase'),'complete');assert.equal(run('S.bag.length'),3);run('openChest()');assert.equal(run('S.bag.length'),3);assert.ok(run('S.wins===5&&S.gold>=70'));assert.ok(run('dungeonUnlocked(0,1)&&!dungeonUnlocked(0,2)&&!unlocked(1)'));assert.ok(run('S.bag.every(item=>ZONES[0].dungeons[0].loot.some(t=>t.name===item.name))'));run('finishRun()');
run('let it=S.bag[0];equipItem(it.id,S.heroes[0].id)');assert.ok(run('Object.values(S.heroes[0].equip).some(Boolean)'));
run('S.gold=100;screen="shop";render()');assert.ok(nodes.get('#app').innerHTML.includes('Adventurer’s Chest'));let price=run('chestPrice()');run('buyHeroChest()');assert.equal(run('S.gold'),100-price);assert.equal(run('S.heroChest'),true);run('openHeroChest()');assert.equal(run('S.heroChest'),false);assert.equal(run('S.heroes.length'),2);assert.equal(run('S.party.length'),2);assert.equal(run('availableHeroes().length'),8);run('openHeroChest()');assert.equal(run('S.heroes.length'),2);
let signature=run('ability(S.heroes[0]).skill');run('S.gold=100;let h=S.heroes[0];handle("class:"+h.id+":Mage")');assert.equal(run('S.heroes[0].cls'),'Mage');assert.equal(run('ability(S.heroes[0]).skill'),signature);
assert.equal(JSON.parse(storage['dicebound-save-v1']).v,4);
let resumed=setup(JSON.parse(storage['dicebound-save-v1']));assert.equal(resumed.run('S.heroes.length'),2);assert.equal(resumed.run('S.bag.length'),2);
run('let canvas={width:240,height:180,getContext:()=>({clearRect(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}})};for(const type of [...Object.keys(CLASSES),...Object.values(ENEMIES).map(e=>e.art),"chest"])drawSprite(canvas,type);drawScene(canvas,"map")');
console.log('PASS: solo start, locked map, animated scene markup, 5 waves, guardian chest, 3 items, no duplicate rewards, recruiting, leveling, equipment, classes, reload and all sprite/terrain routines');
let old={...JSON.parse(storage['dicebound-save-v1']),v:1,clears:[2,1,0],best:[5,5,2],run:{zone:0,floor:3,phase:'battle'}};
let migrated=setup(old);assert.equal(migrated.run('S.v'),4);assert.equal(migrated.run('S.run'),null);assert.equal(migrated.run('S.gold'),old.gold);assert.deepEqual(JSON.parse(JSON.stringify(migrated.run('S.campaign.slice(0,5).map(d=>d[0].clears)'))),[0,2,1,0,0]);assert.ok(migrated.run('S.regionCredits[1]'));
console.log('PASS: previous-save migration preserves progressed heroes, gold, gear and historical clears');

// Chest draws remain unique when every hero has been obtained; reveal survives refresh.
run('S.gold=10000; buyHeroChest()');
let pending=setup(JSON.parse(storage['dicebound-save-v1']));assert.equal(pending.run('S.heroChest'),true);pending.run('openHeroChest()');assert.equal(pending.run('S.heroes.length'),3);
run('openHeroChest();while(availableHeroes().length){buyHeroChest();openHeroChest()}');assert.equal(run('new Set(S.heroes.map(h=>h.name)).size'),10);assert.equal(run('S.heroes.length'),10);assert.equal(run('availableHeroes().length'),0);
run('let oldGold=S.gold;buyHeroChest();if(S.gold!==oldGold)throw Error("Sold out chest deducted gold")');
assert.equal(run('new Set(Object.values(HEROES).map(h=>h.skill)).size'),10);
// Each signature ability can resolve independently in combat and renders the detailed art.
run('for(let [name,x] of Object.entries(HEROES)){S.run=null;let h=S.heroes.find(h=>h.name===name);S.party=[h.id];startRun(0);let p=S.run.party[0];p.die=6;S.run.selected=p.id;perform("skill");S.run=null;combatAnimating=false;rolling=false}');
run('let artCanvas={width:80,height:80,getContext:()=>({clearRect(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}})};for(let [name,x] of Object.entries(HEROES))drawHeroHD(artCanvas,name,x.cls);for(let t of ["campaign","map","shop",...ZONES.map(z=>z.art)]){artCanvas.width=t==="map"||t==="campaign"?384:480;artCanvas.height=t==="campaign"?1800:t==="map"?500:360;paintHDScene(artCanvas,t)}');
run('handle("help")');assert.ok(nodes.get('#overlay').innerHTML.includes('Reset progress'));run('handle("reset")');assert.ok(nodes.get('#overlay').innerHTML.includes('Other players'));run('handle("reset-confirm")');assert.equal(run('S.heroes.length'),1);assert.equal(run('S.gold'),25);assert.equal(run('S.bag.length'),0);assert.equal(run('S.wins'),0);
console.log('PASS: shop, persistent unopened chest, weighted unique collection, all signature abilities, advanced art routines, reset confirmation and fresh save');

// All classes have prerequisites, active-only stats, distinct branching trees and mastery.
run('let h4=S.heroes[0];h4.lv=12;for(let cls of Object.keys(CLASSES)){h4.cls=cls;if(classNodes(cls).length!==10)throw Error("Node count");let cap=classNodes(cls).find(n=>n.id==="cap");if(canLearn(h4,cap))throw Error("Premature mastery");for(let b=0;b<2;b++)for(let tier=0;tier<3;tier++)learnTalent(h4,b+"-"+tier);if(!canLearn(h4,cap))throw Error("Mastery failed");learnTalent(h4,"cap");if(!talentSet(h4).includes("cap"))throw Error("Mastery not learned")}');
assert.ok(run('stats(S.heroes[0]).hp>CLASSES[S.heroes[0].cls].hp'));
run('S.heroes[0].cls="Knight";S.heroes[0].lv=12;let before=availablePoints(S.heroes[0]);S.heroes[0].cls="Rogue";S.heroes[0].cls="Knight";if(availablePoints(S.heroes[0])!==before)throw Error("Class points lost")');
console.log('PASS: all 6 class trees, 60 nodes, prerequisites, mastery, bonuses and persistent allocations');
// Exercise each region, every dungeon gate, the actual possible loot pool and no duplicate chest grants.
run('S=newState(); for(let z=0;z<ZONES.length;z++){if(!unlocked(z))throw Error("Region blocked "+z);for(let d=0;d<3;d++){if(!dungeonUnlocked(z,d))throw Error("Dungeon blocked");if(d<2&&dungeonUnlocked(z,d+1))throw Error("Premature dungeon");startRun(z,d);if(!S.run)throw Error("Could not start");S.run.wave=5;spawnWave();if(S.run.enemies[0].name!==ZONES[z].dungeons[d].boss)throw Error("Boss mismatch");S.run.reward={gold:0,xp:0,items:[],boss:true};S.run.phase="chest";let before=S.bag.length;openChest();let items=S.bag.slice(before);if(items.length<3||items.length>4||!items.every(i=>ZONES[z].dungeons[d].loot.some(t=>t.name===i.name)))throw Error("Loot pool mismatch");if(new Set(items.map(i=>i.name)).size!==items.length)throw Error("Duplicate chest loot");let clear=S.campaign[z][d].clears;openChest();if(S.campaign[z][d].clears!==clear)throw Error("Duplicate clear");finishRun()}}');
assert.equal(run('S.campaign.flat().filter(x=>x.clears>0).length'),36);assert.equal(run('ZONES.filter((_,i)=>unlocked(i)).length'),12);
console.log('PASS: all 36 dungeons, sequential gates, all 36 guardians, preview-matched rewards, region unlocks');
run('S=newState();let heroGear=S.heroes[0],beforeGear=stats(heroGear),blade=dungeonLoot(0,0,ZONES[0].dungeons[0].loot[0],40);S.bag.push(blade);equipItem(blade.id,heroGear.id);if(stats(heroGear).def!==beforeGear.def+blade.def||stats(heroGear).atk!==beforeGear.atk+blade.atk)throw Error("Weapon bonuses not applied")');
console.log('PASS: mixed-stat loot applies all listed equipment bonuses');

// Tactical combat, defensive counters, low dice and distinct enemy intents.
run('S=newState(); startRun(0); let fp=S.run.party[0];fp.die=2;S.run.selected=fp.id;render()');
assert.ok(nodes.get('#app').innerHTML.includes('Expose'));run('focusDie()');assert.equal(run('fp.die'),4);assert.equal(run('S.run.focus'),0);run('focusDie()');assert.equal(run('fp.die'),4);
run('S.run.enemies[0].hp=99;S.run.enemies[0].max=99;S.run.enemies[0].atk=5;S.run.enemies[0].intent="heavy";S.run.enemies[0].power=15;S.run.enemies[0].ward=7;fp.die=2;S.run.selected=fp.id;let beforeHp=fp.hp;perform("expose")');
assert.equal(run('S.run.enemies[0].ward'),0);assert.ok(run('S.run.enemies[0].exposed>=3'));assert.ok(run('beforeHp-fp.hp<15'));
run('fp.die=6;S.run.selected=fp.id;let beforeEnemy=S.run.enemies[0].hp;S.run.enemies[0].intent="strike";S.run.enemies[0].power=3;perform("guard")');
assert.equal(run('beforeEnemy-S.run.enemies[0].hp'),2);
run('fp.hp=10;fp.poison=2;fp.die=4;S.run.selected=fp.id;drinkPotion()');assert.equal(run('S.potions'),0);assert.ok(run('fp.hp>10&&fp.poison===0'));run('drinkPotion()');assert.equal(run('S.potions'),0);
run('S.run.enemies[0].art="serpent";S.run.turn=2;newIntents()');assert.equal(run('S.run.enemies[0].intent'),'poison');
run('S.run.enemies[0].art="golem";S.run.turn=1;newIntents()');assert.equal(run('S.run.enemies[0].intent'),'ward');
run('S.run.wave=5;spawnWave();S.run.turn=2;newIntents()');assert.equal(run('S.run.enemies[0].intent'),'heavy');
run('fp.die=5;S.run.selected=fp.id;perform("technique")');
console.log('PASS: focus charges, expose, guard counter, healing tonic, enemy intents and class technique');

// Choosing rewards and upgrading preserves all existing progression.
run('S=newState();startRun(0);let rr=S.run;rr.party[0].hp=1;rr.phase="reward";rr.boonOffers=["rest","blade","lucky"];nextRoom("rest")');
assert.ok(run('rr.party[0].hp>1'));assert.equal(run('rr.wave'),2);
run('rr.phase="reward";rr.boonOffers=["blade","rest","lucky"];nextRoom("blade")');assert.ok(run('hasRelic("blade")'));
run('rr.phase="reward";rr.boonOffers=["lucky","rest","cache"];nextRoom("lucky")');assert.equal(run('rr.focus'),2);
let relicReload=setup(JSON.parse(storage['dicebound-save-v1']));assert.equal(relicReload.run('hasRelic("blade")'),true);assert.equal(relicReload.run('S.run.focus'),2);
run('finishRun();S.gold=1000;S.materials=100;let fi=dungeonLoot(0,0,ZONES[0].dungeons[0].loot[0],100);S.bag.push(fi);let origAtk=fi.atk;let origRank=fi.rank;forgeItem(fi.id);forgeItem(fi.id);forgeItem(fi.id);forgeItem(fi.id)');
assert.equal(run('fi.upgrade'),3);assert.equal(run('fi.atk-origAtk'),6);assert.equal(run('fi.rank-origRank'),1);assert.equal(run('S.records.forges'),3);
run('let mat=S.materials;salvageItem(fi.id)');assert.ok(run('S.materials>mat&&!S.bag.includes(fi)'));
run('let g=S.gold;claimContract("forges");claimContract("forges")');assert.equal(run('S.gold-g'),20);assert.equal(run('S.contracts.forges'),1);
run('startRun(0,0,"hard")');assert.equal(run('S.run.mode'),'normal');run('finishRun();S.campaign[0][0].clears=1;startRun(0,0,"hard")');assert.equal(run('S.run.mode'),'hard');
run('S.run.wave=3;spawnWave()');assert.ok(run('S.run.enemies.some(e=>e.elite)'));
run('S.run.wave=5;spawnWave();S.run.reward={gold:0,xp:0,items:[]};S.run.phase="chest";openChest()');assert.equal(run('S.run.reward.items.length'),4);assert.equal(run('S.campaign[0][0].hardClears'),1);
console.log('PASS: persistent relics, wave choices, forge cap, gear traits, salvage, tiered contracts, veteran gates, elites and veteran rewards');
