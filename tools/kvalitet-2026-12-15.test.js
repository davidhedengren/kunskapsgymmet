'use strict';
/* Kvalitetsgranskningen (admin) 2026-12-15. Uppgiftslabbet: agent/KVALITETSRAPPORT_2026-12-15.md.
   - Flervalskort rättas av kollaAlt på alternativens ratt-flagga. kvFacit skrev in rättSvar utan LaTeX som om
     eleven skrev svaret, vilket gav 145 falsklarm (”del a (utan LaTeX) … godkänns inte”). Nu kontrolleras bara
     att minst ett alternativ är rätt.
   - 34 matteuppgifter är granskade och ska vara utan miniräknare (KV_RAKNARE_GRANSKADE). */
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const kod = (n) => { const i = html.indexOf('function ' + n + '('); assert.ok(i >= 0, n); return html.slice(i, html.indexOf('\n}', i) + 2); };

test('kvFacit: flervalskort kontrolleras på ratt-flaggan, inte som inskrivet svar', () => {
  const k = kod('kvFacit');
  assert.match(k, /if\(arAlt\(q\)\) return altRader\(q\)\.some\(a=>a\.ratt\) \? \[\] : \["inget alternativ är markerat som rätt"\];/);
  assert.ok(k.indexOf('if(arAlt(q))') < k.indexOf('const prova='), 'flervalskontrollen kommer före textprovet');
  assert.match(kod('expectedAnswersForTask'), /if\(arAlt\(t\)\) return \{answers:\[\],source:"alternativ"/);
});

test('KV_RAKNARE_GRANSKADE har de 34 granskade uppgifterna från 2026-12-15', () => {
  const start = html.indexOf('const KV_RAKNARE_GRANSKADE=');
  const lista = html.slice(start, html.indexOf(']);', start));
  for (const id of ['ma1:2.656', 'ma2:2.1314', 'ma2:1.1289', 'ma2:4.2249', 'mato1:2.1515', 'mato1:1.1527', 'mato1:2.1843', 'mato2:2.820', 'matf1:3.120'])
    assert.ok(lista.includes(`"${id}"`), id);
  assert.ok(!/"fy[12]:/.test(lista), 'fysik ska aldrig vara undantagen');
});
