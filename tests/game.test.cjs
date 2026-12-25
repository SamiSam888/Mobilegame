const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const nodes=new Map(), storage={};
function stub(){return {innerHTML:'',style:{},classList:{add(){},remove(){}},append(){},remove(){},getContext(){return {clearRect(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}}}}}
const doc={querySelector(s){if(s==='.toast')return null;if(!nodes.has(s))nodes.set(s,stub());return nodes.get(s)},querySelectorAll(){return []},createElement:stub,head:stub(),body:stub(),addEventListener(){}};
const ctx=vm.createContext({document:doc,localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},navigator:{},location:{protocol:'file:'},setTimeout:fn=>{fn();return 1},clearTimeout(){},console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
assert.equal(run('S.heroes.length'),3);
assert.ok(nodes.get('#app').innerHTML.includes('Gather your party'));
run('startRun(0);chooseNode("battle");rollParty()');assert.ok(run('activeParty().every(p=>p.die>=1&&p.die<=6)'));
for(let n=0;n<100 && run('S.run.phase==="battle"');n++){run('if(selectedFighter()) perform("attack");else rollParty()')}
assert.equal(run('S.run.phase'),'reward');assert.ok(run('S.wins===1&&S.gold>85'));run('nextRoom();chooseNode("cache")');assert.ok(run('S.bag.length>0'));run('nextRoom();chooseNode("camp");nextRoom()');assert.equal(run('S.run.floor'),4);run('finishRun()');
run('let it=S.bag[0];equipItem(it.id,S.heroes[0].id)');assert.ok(run('Object.values(S.heroes[0].equip).some(Boolean)'));
run('S.gold=300;recruit("Bram")');assert.equal(run('S.heroes.length'),4);
run('let h=S.heroes[0];handle("class:"+h.id+":Mage")');assert.equal(run('S.heroes[0].cls'),'Mage');
run('let before=S.heroes[0].lv;gainXp(S.heroes[0],300);if(S.heroes[0].lv<=before)throw Error("XP not awarded")');
run('finishRun();startRun(0);S.run.floor=5;setNodes();chooseNode("boss");S.run.enemies[0].hp=1;rollParty();perform("attack")');assert.equal(run('S.run.phase'),'reward');assert.equal(run('S.unlocked'),1);run('nextRoom();finishRun()');assert.equal(run('S.run'),null);
assert.ok(JSON.parse(storage['dicebound-save-v1']).heroes.length===4);
run('let canvas={getContext:()=>({clearRect(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}})};for(const type of [...Object.keys(CLASSES),...Object.values(ENEMIES).map(e=>e.art)])drawSprite(canvas,type)');
console.log('PASS: rendering markup, die rolls, battle victory, treasure, camps, gear, recruitment, class training, XP, boss unlock, saving and sprite routines');
