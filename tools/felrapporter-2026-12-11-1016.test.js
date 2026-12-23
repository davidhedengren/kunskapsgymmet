// Felrapporter 2026-12-11 10:16: delfrågor säger själv vad som ska göras, och inledningen upprepas inte.
// Se agent/FELRAPPORTER_2026-12-11_1016.md och tools/sprak/felrapporter_2026-12-11_1016.py.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rot = path.join(__dirname, '..');
const bank = fil => {
  const c = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(rot, fil), 'utf8'), c);
  const B = Object.values(c.window).find(v => Array.isArray(v));
  return id => B.find(q => q.id === id);
};
const text = s => String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('Ma3c 1.14 är en C-uppgift (lärarens bedömning 0/3/0)', () => {
  const q = bank('uppgiftermato1.js')('1.14');
  assert.equal(q.niva, 'C');
  assert.equal(q.poang, '0/3/0');
  assert.equal(q.traningsniva, 3);
  for (const d of q.spelDelar) { assert.equal(d.niva, 'C'); assert.equal(d.poang, '0/1/0'); }
});

test('Ma3c 1.41, 1.46 och 1.1092–1.1099 börjar inte med en gemensam instruktion', () => {
  const Q = bank('uppgiftermato1.js');
  for (const id of ['1.41', '1.46']) assert.doesNotMatch(text(Q(id).t), /eller faktorisera/i, id);
  for (let n = 1092; n <= 1099; n++) {
    const q = Q(`1.${n}`);
    assert.match(text(q.t), /^a\) Förenkla \\\(/, q.id);
    assert.match(text(q.t), /b\) Förenkla \\\(/, q.id);
    assert.match(text(q.t), /c\) Skriv som ett enda bråk/, q.id);
    assert.equal(q.spelIntro, '', q.id);
    assert.match(q.spelDelar[0].fraga, /^Förenkla /, q.id);
    assert.match(q.spelDelar[1].fraga, /^Förenkla /, q.id);
  }
});

test('Ma1: ingen inledning som delarnas egna frågor upprepar', () => {
  const Q = bank('uppgifterma1.js');
  const ids = ['0.102', '0.105', '0.108', '2.32'];
  for (let n = 1290; n <= 1301; n++) ids.push(`0.${n}`);
  for (const id of ids) {
    const t = text(Q(id).t);
    assert.match(t, /^a\) /, id);
    assert.doesNotMatch(t, /Lös uppgifterna|Beräkna delen|Beräkna andelen|Beräkna det hela|följdfrågan|därefter/, id);
  }
  for (const d of Q('2.32').spelDelar) assert.match(text(d.t), /^Linjen /);
});

test('Fy1 värme: ingen ”Beräkna följande” eller ”Bestäm … i varje försök” före egna frågor', () => {
  const Q = bank('uppgifter.js');
  for (const id of ['7.140', '7.160', '7.166', '7.167', '7.176', '7.177', '7.190', '7.191']) {
    const q = Q(id);
    const alla = [q.t, q.spelIntro, ...q.spelDelar.map(d => d.t)].map(text).join(' | ');
    assert.doesNotMatch(alla, /Beräkna följande|i följande fall|följande fasändringar|i varje (försök|blandning)/, id);
  }
  // Förbehållet om värmeförluster står kvar, och alla delkort har samma inledning.
  for (const id of ['7.166', '7.167', '7.176', '7.177']) {
    const q = Q(id);
    assert.match(text(q.t), /^Bortse från eventuella värmeförluster till omgivningen\. /, id);
    assert.match(q.t, /<ol type="a"><li>/, id);
    for (const d of q.spelDelar) assert.ok(d.t.startsWith(q.spelIntro), id);
  }
});

test('Delkort upprepar inte inledningens instruktion (Ma2 och Ma4)', () => {
  const M2 = bank('uppgifterma2.js'), M4 = bank('uppgiftermato2.js');
  for (const [Q, id] of [[M2, '1.46'], [M2, '1.52'], [M2, '1.134'], [M2, '1.196'], [M4, '1.85'], [M4, '2.171'], [M4, '2.194']]) {
    const q = Q(id);
    assert.equal(q.spelIntro, '', id);
    for (const d of q.spelDelar) assert.match(text(d.fraga), /^(Utveckla|Faktorisera|Bestäm|Ange|Derivera) /, id);
  }
  for (const id of ['1.36', '1.143']) {
    const q = M4(id);
    assert.match(text(q.t), /^a\) /, id);
    assert.equal(q.spelIntro, '', id);
  }
  const q = M4('4.53');
  assert.match(text(q.t), /^Talen \\\(z_1=3.*a\) \\\(z_1z_2\\\)/);
  assert.match(text(q.spelIntro), /z_1=3.*z_2=2/);
  assert.equal(JSON.stringify(q.spelDelar.map(d => text(d.fraga).replace(/\\dfrac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2'))), JSON.stringify(['z_1z_2', 'z_1/z_2', 'z_2^2', '1/z_1'].map(u => `Bestäm absolutbelopp och argument för \\(${u}\\).`)));
});
