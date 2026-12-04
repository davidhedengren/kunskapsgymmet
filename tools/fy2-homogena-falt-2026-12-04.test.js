'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = {window: {}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../uppgifter2.js'), 'utf8'), context);
const figures = new Map(context.window.BANK2.map(q => [q.id, q.t.match(/<svg\b[\s\S]*?<\/svg>/)?.[0]]));
function equallySpaced(values) {
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  assert.ok(sorted.length >= 5);
  for (let i = 2; i < sorted.length; i++) {
    assert.equal(sorted[i] - sorted[i - 1], sorted[1] - sorted[0]);
  }
  return sorted;
}

test('Fält i pappersplanet visas med likriktade, genomgående och jämnt fördelade pilar', () => {
  for (const [id, dx, dy] of [[167,1,0],[168,-1,0],[169,0,-1],[170,0,1],[171,1,0],[172,-1,0],[462,0,-1],[465,1,0]]) {
    const svg = figures.get('3.' + id);
    const lines = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="#2867a8"/g)];
    for (const match of lines) {
      const [x,y,X,Y] = match.slice(1).map(Number);
      assert.equal(Math.sign(X - x), dx);
      assert.equal(Math.sign(Y - y), dy);
      assert.ok(dx ? Math.min(x,X) < 70 && Math.max(x,X) > 410 : Math.min(y,Y) < 55 && Math.max(y,Y) > 225);
    }
    const coords = equallySpaced(lines.map(m => Number(m[dx ? 2 : 1])));
    const middle = dx ? 140 : 240;
    assert.ok(coords.some(x => Math.abs(x-middle) <= (coords[1]-coords[0])/2));
  }
});

test('Vinkelräta fält fyller hela ytan med ett regelbundet rutnät av kryss eller punkter', () => {
  const inward = new Set([165,166,461,464,466]);
  for (const id of [161,162,163,164,165,166,460,461,463,464,466,467]) {
    const svg = figures.get('3.' + id);
    const marks = [...svg.matchAll(/<circle cx="(\d+)" cy="(\d+)" r="8" fill="none" stroke="#2867a8"/g)];
    const xs=equallySpaced(marks.map(m=>Number(m[1]))), ys=equallySpaced(marks.map(m=>Number(m[2])));
    const positions=new Set(marks.map(m=>m[1]+','+m[2]));
    for (const x of xs) for (const y of ys) assert.ok(positions.has(x+','+y));
    assert.equal(xs[1]-xs[0],ys[1]-ys[0]);
    assert.ok(xs[0]<90 && xs.at(-1)>390 && ys[0]<65 && ys.at(-1)>215);
    const marksOfType = inward.has(id) ? /<path [^>]+stroke="#2867a8"/g : /<circle [^>]+r="2.4" fill="#2867a8"/g;
    assert.equal([...svg.matchAll(marksOfType)].length, marks.length);
  }
});
