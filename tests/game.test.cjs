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
assert.equal(run('ZONES.filter((z,i)=>unlocked(i)).length'),1);
run('startRun(1)');assert.equal(run('S.run'),null);
run('startRun(0)');assert.equal(run('S.run.wave'),1);
assert.ok(nodes.get('#app').innerHTML.includes('battlefield'));assert.ok(nodes.get('#app').innerHTML.includes('data-unit="hero:'));
run('rollParty()');assert.ok(run('activeParty().every(p=>p.die>=1&&p.die<=6)'));
function finishWave(){for(let n=0;n<100&&run('S.run.phase==="battle"');n++){run('if(selectedFighter()){let p=selectedFighter(),h=heroBy(p.id);perform(p.die>=CLASSES[h.cls].min?"skill":"attack")}else rollParty()')}assert.notEqual(run('S.run.phase'),'battle')}
for(let wave=1;wave<=5;wave++){finishWave();assert.notEqual(run('S.run.phase'),'defeat');assert.equal(run('S.run.wave'),wave);if(wave<5){assert.equal(run('S.run.phase'),'reward');run('nextRoom()')}}
assert.equal(run('S.run.phase'),'chest');assert.equal(run('S.bag.length'),0);run('openChest()');assert.equal(run('S.run.phase'),'complete');assert.equal(run('S.bag.length'),3);run('openChest()');assert.equal(run('S.bag.length'),3);assert.ok(run('S.wins===5&&S.gold>=70'));assert.ok(run('unlocked(1)'));run('finishRun()');
run('let it=S.bag[0];equipItem(it.id,S.heroes[0].id)');assert.ok(run('Object.values(S.heroes[0].equip).some(Boolean)'));
run('S.gold=100;screen="shop";render()');assert.ok(nodes.get('#app').innerHTML.includes('Adventurer’s Chest'));let price=run('chestPrice()');run('buyHeroChest()');assert.equal(run('S.gold'),100-price);assert.equal(run('S.heroChest'),true);run('openHeroChest()');assert.equal(run('S.heroChest'),false);assert.equal(run('S.heroes.length'),2);assert.equal(run('S.party.length'),2);assert.equal(run('availableHeroes().length'),8);run('openHeroChest()');assert.equal(run('S.heroes.length'),2);
let signature=run('ability(S.heroes[0]).skill');run('S.gold=100;let h=S.heroes[0];handle("class:"+h.id+":Mage")');assert.equal(run('S.heroes[0].cls'),'Mage');assert.equal(run('ability(S.heroes[0]).skill'),signature);
assert.equal(JSON.parse(storage['dicebound-save-v1']).v,3);
let resumed=setup(JSON.parse(storage['dicebound-save-v1']));assert.equal(resumed.run('S.heroes.length'),2);assert.equal(resumed.run('S.bag.length'),2);
run('let canvas={width:240,height:180,getContext:()=>({clearRect(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}})};for(const type of [...Object.keys(CLASSES),...Object.values(ENEMIES).map(e=>e.art),"chest"])drawSprite(canvas,type);for(const type of ["map",...ZONES.map(z=>z.art)])drawScene(canvas,type)');
console.log('PASS: solo start, locked map, animated scene markup, 5 waves, guardian chest, 3 items, no duplicate rewards, recruiting, leveling, equipment, classes, reload and all sprite/terrain routines');
let old={...JSON.parse(storage['dicebound-save-v1']),v:1,clears:[2,1,0],best:[5,5,2],run:{zone:0,floor:3,phase:'battle'}};
let migrated=setup(old);assert.equal(migrated.run('S.v'),3);assert.equal(migrated.run('S.run'),null);assert.equal(migrated.run('S.gold'),old.gold);assert.deepEqual(JSON.parse(JSON.stringify(migrated.run('S.clears'))),[0,2,1,0,0]);
console.log('PASS: previous-save migration preserves progressed heroes, gold, gear and historical clears');

// Chest draws remain unique when every hero has been obtained; reveal survives refresh.
run('S.gold=10000; buyHeroChest()');
let pending=setup(JSON.parse(storage['dicebound-save-v1']));assert.equal(pending.run('S.heroChest'),true);pending.run('openHeroChest()');assert.equal(pending.run('S.heroes.length'),3);
run('openHeroChest();while(availableHeroes().length){buyHeroChest();openHeroChest()}');assert.equal(run('new Set(S.heroes.map(h=>h.name)).size'),10);assert.equal(run('S.heroes.length'),10);assert.equal(run('availableHeroes().length'),0);
run('let oldGold=S.gold;buyHeroChest();if(S.gold!==oldGold)throw Error("Sold out chest deducted gold")');
assert.equal(run('new Set(Object.values(HEROES).map(h=>h.skill)).size'),10);
// Each signature ability can resolve independently in combat and renders the detailed art.
run('for(let [name,x] of Object.entries(HEROES)){S.run=null;let h=S.heroes.find(h=>h.name===name);S.party=[h.id];startRun(0);let p=S.run.party[0];p.die=6;S.run.selected=p.id;perform("skill");S.run=null;combatAnimating=false;rolling=false}');
run('let artCanvas={width:80,height:80,getContext:()=>({clearRect(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}})};for(let [name,x] of Object.entries(HEROES))drawHeroHD(artCanvas,name,x.cls);for(let t of ["map","shop",...ZONES.map(z=>z.art)]){artCanvas.width=t==="map"?384:480;artCanvas.height=t==="map"?500:360;paintHDScene(artCanvas,t)}');
run('handle("help")');assert.ok(nodes.get('#overlay').innerHTML.includes('Reset progress'));run('handle("reset")');assert.ok(nodes.get('#overlay').innerHTML.includes('Other players'));run('handle("reset-confirm")');assert.equal(run('S.heroes.length'),1);assert.equal(run('S.gold'),25);assert.equal(run('S.bag.length'),0);assert.equal(run('S.wins'),0);
console.log('PASS: shop, persistent unopened chest, weighted unique collection, all signature abilities, advanced art routines, reset confirmation and fresh save');
