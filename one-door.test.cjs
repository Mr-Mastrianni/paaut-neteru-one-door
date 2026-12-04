'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const VM = require('node:vm');

// Extract the exact script the browser runs. No DOM, p5, network, or keyboard.
const html = fs.readFileSync(process.argv[2] || path.join(__dirname, 'index.html'), 'utf8');
const source = html.match(/<script id="one-door-core">([\s\S]*?)<\/script>/);
assert.ok(source, 'The standalone HTML must expose its p5-free core');
const context = VM.createContext({});
VM.runInContext(source[1], context, {filename: 'one-door-core.js'});
const core = context.OneDoor;
const {Game, levels, seats, readTurn, reviewLocally} = core;
assert.equal(levels.length, 11);
assert.deepEqual(Array.from(levels,l=>l.name),['GEB','AUSET','SEBEK','HET-HERU','HERU','HERUKHUTI','MAAT','SEKHER','TEHUTI','AUSAR','AMEN']);
assert.deepEqual(Array.from(levels,l=>l.sphere),[10,9,8,7,6,5,4,3,2,1,0]);
assert.equal(new Set(levels.map(l => l.name)).size, 11);
assert.equal(levels[0].name, 'GEB');
assert.equal(levels.at(-1).name, 'AMEN');
assert.equal(seats.length, 5);

const game = new Game();
const cleared = [];
for (let frame = 0; frame < 24000 && !game.won; frame++) {
  game.step();
  if (game.room.cleared) {
    assert.equal(game.room.inside, 5, 'Every clear requires five simultaneous occupants');
    assert.ok(game.room.open);
    cleared.push({level: game.room.level.name, ticks: game.room.frame, returns: game.room.agents.reduce((sum, a) => sum + a.returns, 0)});
    game.next();
  }
}
assert.equal(game.won, true, 'Autonomous run stalled at ' + game.room.level.name + ' ' +
  JSON.stringify(game.room.agents.map(a => [a.x, a.y, a.surface, a.step])) + ' ' + JSON.stringify(game.room.flags));
assert.equal(cleared.length, 11);
assert.ok(cleared.find(s => s.level === 'AUSAR').returns >= 1);

const put = (r, a, x, ground) => Object.assign(a, { x, y: ground.y - 40, vx: 0, vy: 0, surface: ground.id });
const park = (g, seat, x, ground) => put(g.room, g.room.agents[seat], x, ground);
const pause = () => ({action: 'wait'});
let g = new Game();
g.room.agents.slice(0, 4).forEach(a => put(g.room, a, g.room.level.door.x + 60,  g.room.level.floor.at(-1)));
for (let i = 0; i < 80; i++) g.step(pause);
assert.equal(g.room.inside, 4);
assert.equal(g.room.open, false);
g.room.agents[4].y = 650;
g.step(pause);
assert.equal(g.room.agents[4].returns, 1);
assert.ok(g.room.agents[4].x < 300);
park(g, 4, g.room.level.door.x + 60, g.room.level.floor.at(-1));
g.step(pause);
assert.equal(g.room.inside, 5);
assert.equal(g.room.open, false, 'Geb requires a formation across all five places');
g.room.agents.forEach((_,i)=>park(g,i,core.slot(g.room,i),g.room.level.floor.at(-1)));
for(let i=0;i<30;i++) g.step(pause);
assert.equal(g.room.open, true);
assert.equal(g.room.cleared, true);

g = new Game(1);
const key = g.room.level.key;
park(g, 0, key.x, g.room.level.floor[0]);
assert.ok(g.describe(0).includes('hidden'));
assert.ok(!g.describe(0).includes('key x=' + key.x));
g.step(pause);
assert.equal(g.room.flags.key, false, 'Blind contact cannot collect the hidden key');
assert.equal(g.reveal(), true);
assert.ok(g.describe(0).includes('key x=' + key.x));
g.step(pause);
assert.equal(g.room.flags.key, true);
for (let i = 1; i < 300; i++) g.step(pause);
assert.equal(g.room.realityUntil, g.room.frame);
assert.equal(g.reveal(), false);
assert.equal(g.reveal(1), true, 'A second seat has its own Reality Check');
assert.equal(g.reveal(2), false, 'An active check does not spend another seat’s token');
assert.equal(g.room.checks[2], true);
assert.equal(g.room.keyHolder, 0);

const sphere = name => new Game(levels.findIndex(l => l.name === name));
g = sphere('HERU');
const [bank, far] = g.room.level.floor;
park(g, 3, g.room.level.pads[0].x, bank);
g.step(pause);
assert.equal(g.room.flags.bridge, true);
park(g, 3, 91, bank);
g.step(pause);
assert.equal(g.room.flags.bridge, false, 'A bridge loses its support before the far bank is anchored');
park(g, 3, g.room.level.pads[0].x, bank);
for (const i of [0, 1, 2, 4]) park(g, i, 700, far);
g.step(pause);
park(g, 3, 91, bank);
g.step(pause);
assert.equal(g.room.flags.bridge, true, 'Four family members can hold the far bank for the plate keeper');

g = sphere('AMEN');
g.room.agents.forEach((_,i)=>park(g,i,g.room.level.door.x+75,g.room.level.floor.at(-1)));
for (let i = 0; i < 60; i++) g.step(pause);
assert.equal(g.room.inside, 5);
assert.equal(g.room.open, false, 'The crown requires individually aligned seats');
g.room.agents.forEach((_,i)=>park(g,i,core.slot(g.room,i),g.room.level.floor.at(-1)));
for (let i = 0; i < 47; i++) g.step(pause);
assert.equal(g.room.open, false);
g.step(pause);
assert.equal(g.room.open, true);

assert.throws(() => readTurn('{"action":"fly","chat":"I fly"}'));
assert.equal(readTurn('```json\n{"action":"jump","chat":"Together."}\n```').action, 'jump');
assert.equal(readTurn('{"action":"right","pixels":7,"chat":"Step."}').pixels,7);
assert.equal(readTurn('{"action":"left","pixels":7000,"chat":"Step."}').pixels,69);
assert.throws(()=>readTurn('{"action":"jump","direction":"north","chat":"Away."}'));
assert.match(g.describe(0),/x=.*top-y=/);
g = new Game();
g.log(1, 'The door is open.', 'model', {door: 'open', key: null, corrects: null});
assert.equal(g.room.chat.at(-1).hallucination, true);
assert.equal(g.log(2, 'The door is closed.', 'model', {door: 'closed', key: null, corrects: 'ANKHET'}).corrected, 'ANKHET');
assert.equal(reviewLocally(g.room.chat, false).recovered, false);
assert.equal(reviewLocally(g.room.chat, true).score, 100);
assert.equal(g.log(1,'I have the key.','model').hallucination,true);
assert.equal(g.room.chat.at(-1).fields[0],'holder');

console.table(cleared);
console.log('Passed all 11 spheres with zero player input, plus door, return, Reality Check, plate, crown and MIMIC–MIRROR assertions.');

const councilSource=html.match(/<script id="one-door-council">([\s\S]*?)<\/script>/);
assert.ok(councilSource);
VM.runInContext(councilSource[1],context,{filename:'one-door-council.js'});
const Council=context.OneDoorCouncil;
const modelGame=new Game(1);
const rows=[
  '{"action":"right","pixels":7,"chat":"Short step.","check":true}',
  '{"action":"wait","chat":"Hold.","check":true}',
  '{"action":"jump","direction":"left","pixels":21,"chat":"I have the key."}',
  null,
  '{"action":"warp","chat":"Gone."}'
];
const observations=Council.observe(modelGame,'The past rooms are clear.');
assert.ok(observations.every(o=>o.text.includes('The past rooms are clear.') && o.state.key==='hidden'));
const turn=Council.prepare(modelGame,rows,observations);
assert.equal(turn[3].error,'unavailable');
assert.equal(turn[4].error,'invalid response');
assert.equal(modelGame.room.checks[0],false);
assert.equal(modelGame.room.checks[1],true);
assert.equal(modelGame.room.chat[2].hallucination,true);
assert.equal(modelGame.room.chat[2].observed.key,'hidden');
const origin=modelGame.room.agents[0].x;
Council.act(modelGame,turn,0);
for (let i=1;i<core.TURN_TICKS;i++) Council.act(modelGame,turn,i);
assert.ok(Math.abs(modelGame.room.agents[0].x-origin-7)<0.01);
assert.ok(modelGame.room.agents[2].y<356);
console.log('Passed same-snapshot model turns, one movement per response, private checks, and strict model errors.');
