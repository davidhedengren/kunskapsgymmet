'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../uppgifter2.js'), 'utf8'), ctx);
const bank = ctx.window.BANK2;
const get = id => bank.find(t => t.id === id);

test('Fysik 2 har miniräknare och ett uttryckligt GeoGebra-val, även efter arv till delkort', () => {
  assert.ok(bank.length >= 1928);
  for (const t of bank) {
    assert.equal(t.miniräknare, true, t.id);
    assert.equal(typeof t.geogebra, 'boolean', t.id);
    for (const del of t.spelDelar || []) {
      const kort = {...t, ...del};
      assert.equal(kort.miniräknare, true, t.id + del.etikett);
      assert.equal(typeof kort.geogebra, 'boolean', t.id + del.etikett);
    }
  }
});

test('Numerisk vägskillnad och brytning får GeoGebra, givna grafer och direktberäkning klarar sig utan', () => {
  for (const id of ['2.170','2.171','2.356','2.625','4.404']) assert.equal(get(id).geogebra, true, id);
  const [a,b] = get('2.171').spelDelar;
  assert.equal(a.etikett, 'a');
  assert.equal(a.geogebra, false);
  assert.equal(b.etikett, 'b');
  assert.equal(b.geogebra, true);
  for (const id of ['1.40','2.6','2.18','2.149','2.150','2.167','2.168','2.169','3.90','4.10','4.60','5.47']) {
    assert.equal(get(id).geogebra, false, id);
  }
});

test('Kontrollera lägen och frekvens med vägskillnaden, infallsvinkeln med Snells lag', () => {
  const diff = (a,d,x) => Math.hypot(a+x,d) - Math.hypot(a-x,d);
  const läge = (a,d,s) => {
    let lo = 0, hi = a*2;
    for (let i=0; i<60; i++) {
      const mid = (lo+hi)/2;
      if (diff(a,d,mid) < s) lo = mid;
      else hi = mid;
    }
    return (lo+hi)/2;
  };
  const prova = (id,x,i=0) => {
    const t = get(id);
    const y = [t.rättSvar].flat()[i], tol = [t.tolerans].flat()[i];
    assert.ok(Math.abs(y-x) <= tol, id+' '+x);
  };
  prova('2.170', läge(1.5,4,340/(2*248)));
  const våglängd = 2*diff(1.6,4.5,0.65);
  prova('2.171', 340/våglängd);
  prova('2.171', läge(1.6,4.5,våglängd), 1);
  prova('2.356', läge(1.5,3.2,340/(2*474)));
  prova('2.625', läge(0.8,3,2*diff(0.8,3,0.4)));
  const rad = Math.PI/180;
  prova('4.404', Math.atan2(1.33*Math.sin(10*rad),1.33*Math.cos(10*rad)-1)/rad);
});

test('Spolen i 3.585 prövar halverad frekvens, 3.546 tredubblad', () => {
  const t = get('3.585');
  assert.match(t.t, /80 Hz.*30 Ω.*40 Hz/);
  assert.equal(t.rättSvar, 30*40/80);
  assert.equal(t.svarEnhet, 'Ω');
  assert.match(t.s, /15 Ω/);
  assert.equal(get('3.546').rättSvar, 30*150/50);
});
