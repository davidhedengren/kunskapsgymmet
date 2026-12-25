/* Formlerna i kapitlens formelruta har stora bråk, som i uppgifternas facitrubriker (Uppgiftslabbet omgång 282). */
const {test} = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('formelsamlingen i fysik använder \\dfrac', () => {
  const start = html.indexOf('const FYSIK_FORMELSAMLING='), bit = html.slice(start, html.indexOf('const FORMEL_IKON=', start));
  assert.ok(start > 0 && bit.includes('Coulombs lag'));
  assert.ok((bit.match(/\\\\dfrac/g) || []).length > 40);
  assert.doesNotMatch(bit, /\\\\frac/);
});

test('formelrutans textstorlek ändrar inte exponenter och index inne i formeln', () => {
  assert.doesNotMatch(html, /\.gg-formel span\{[^}]*font-size/);
  assert.match(html, /\.gg-formel>span\{[^}]*font-size/);
});
