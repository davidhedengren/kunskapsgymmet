'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {nivamotor, html} = require('./nivamotor-hjalp.js');

function gym(tasks, storage = new Map(), course = 'ma1') {
  const c = nivamotor({uppgifter: tasks, state: {
    course, focusArea: 'A', passHistory: [], lastIds: [], senasteUrsprung: [], sessionDone: 0
  }});
  Object.assign(c, {
    SEDDA_MAX: 400, SEDDA_KEY: 'test:', ggAgare: () => 'elev',
    localStorage: {getItem: k => storage.get(k), setItem: (k,v) => storage.set(k,v)},
    familyMastery: () => 0.5
  });
  for (const name of ['seddaNyckel','lasSedda','noteraSedd','mjukaUppgifter','chooseTask']) {
    const start = html.indexOf('function '+name+'(');
    // seddaNyckel ryms på en rad.
    assert.ok(start >= 0);
    const lineEnd = html.indexOf('\n',start);
    const end = html[lineEnd-1] === '}' ? lineEnd : html.indexOf('\n}',start)+2;
    vm.runInContext(html.slice(start,end),c);
  }
  return c;
}

function pass(c, count) {
  c.state.passHistory = []; c.state.lastIds = []; c.state.sessionDone = 0;
  const origins = [];
  for (let i=0; i<count; i++) {
    const picked = c.chooseTask();
    const origin = picked.ursprungsId || picked.id;
    // Kedjan kan börja med a även om nivåmotorn ursprungligen valde del b.
    const shown = picked.ursprungsId ? c.uppgifter.find(t=>t.ursprungsId===origin) : picked;
    c.noteraSedd(shown.id,origin);
    c.state.passHistory.push({task:shown}); c.state.lastIds.push(shown.id);
    c.state.sessionDone++; origins.push(origin);
  }
  return origins;
}

const tasks = Array.from({length:16}, (_,i) => ['a','b'].map((suffix,j) => ({
  id: i+suffix, ursprungsId: String(i), omr: 'A', traningsniva: j+1
}))).flat();

test('Två pass på samma område efter omladdning har olika ursprungsuppgifter', () => {
  const store = new Map();
  const first = gym(tasks,store);
  first.state.focusNiva = '1';
  const a = pass(first,8);
  const second = gym(tasks,store);
  second.state.focusNiva = '2';
  const b = pass(second,8);
  assert.equal(new Set([...a,...b]).size,16);
  assert.equal(first.lasSedda().foregaendePass.length,8);
  assert.equal(gym(tasks,store,'fy2').lasSedda().seq,0);
});

test('En liten bank ger så många nya uppgifter som möjligt och fungerar efter flera varv', () => {
  const c = gym(tasks.filter(t=>Number(t.ursprungsId)<10));
  const a = pass(c,8), b = pass(c,8);
  assert.equal(new Set(b).size,8);
  assert.equal(new Set([...a,...b]).size,10);
  assert.ok(b.slice(0,2).every(id=>!a.includes(id)));
  const tiny = gym(tasks.slice(0,4));
  const all = [...pass(tiny,8),...pass(tiny,8)];
  assert.ok(all.slice(1).every((id,i)=>id!==all[i]));
  assert.deepEqual(pass(gym(tasks.slice(0,1)),2),['0','0']);
});

test('Äldre historik kan läsas och kön för egna felsvar har företräde', () => {
  const store = new Map([['test:elev|ma1',JSON.stringify({seq:1,ids:{'0a':1}})]]);
  const c = gym(tasks,store);
  pass(c,3);
  assert.equal(c.lasSedda().seq,4);
  c.state.felKo = [c.state.lastIds.at(-1)];
  assert.equal(c.chooseTask().id,c.state.lastIds.at(-1));
});
