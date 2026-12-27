// AI-banken, maskininlärning: språkgranskning 2026-12-14 (tools/ai-ml-sprak-2026-12-14.py,
// agent/AI_ML_SPRAK_2026-12-14.md). Mallfraser, maskinellt sammansatta kNN-kommentarer och
// AI1-främmande begrepp i 4.96–4.260 ska inte komma tillbaka. Svaren är oförändrade.
const test = require('node:test');
const a = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'uppgifterai.js'), 'utf8');
const bank = JSON.parse(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1));
const q = id => bank.find(u => u.id === id);
const ml = bank.filter(u => u.id.startsWith('4.'));
const utanFigur = h => h.replace(/<svg[\s\S]*?<\/svg>/g, '');
const allt = JSON.stringify(ml);

test('mallfraser är borta i hela maskininlärningen', () => {
  for (const s of ['Positiv klass är', '(accuracy)', '(täckningen)', 'AI:n använder k närmaste grannar',
    'av de 1 närmaste', 'Bara 0 av', 'närmaste är stannar', 'En annan vanlig aktiveringsfunktion',
    'räknar ut = ReLU', 'Vilket fel som är värst beror på', 'En AI kan använda linjär regression'])
    a.ok(!allt.includes(s), s);
  a.match(q('4.20').t, /Spam räknas som positivt\..*Beräkna träffsäkerheten\..*Beräkna recall\./s);
  a.match(q('4.28').t, /Att orden sägs räknas som positivt\./);
  a.match(q('4.61').spelDelar[1].alternativ.find(x => x.ratt).kommentar, /^Den närmaste grannen hör till klassen ”stannar kvar”\.$/);
  a.equal(q('4.66').spelDelar[2].alternativ.find(x => !x.ratt && x.txt === 'Inte spam').kommentar,
    'Ingen av de tre närmaste grannarna hör till klassen ”inte spam”.');
});

test('inledningar och papperstext', () => {
  for (const id of ['4.16', '4.33', '4.35', '4.47']) a.equal(q(id).spelIntro, '', id);
  const t35 = q('4.35').t;
  a.equal((t35.match(/Motivera/g) || []).length, 1);
  a.match(t35, /^<p>Vilket fel är allvarligast i varje fall, falskt positivt eller falskt negativt\? Motivera\.<\/p>/);
  a.ok(!utanFigur(q('4.94').t).includes('?'), '4.94 ”Ge exempel på …” utan frågetecken på papper');
  for (const d of q('4.94').spelDelar.slice(1)) a.match(d.fraga, /\?<\/p>$/, '4.94 delkorten är frågor');
  a.match(q('4.13').spelDelar[2].rättSvar, /både barn och vuxna, kvinnor och män/);
});

test('4.96–4.260: AI1-begrepp, kommentarer till alternativen och oförändrade svar', () => {
  const nya = ml.filter(u => +u.id.split('.')[1] >= 96);
  a.equal(nya.length, 165);
  const text = JSON.stringify(nya);
  for (const s of ['esidual', 'validering', 'derivata', 'förlust', 'η', 'gradienten', 'utsignal', 'Svar</strong>'])
    a.ok(!text.includes(s), s);
  for (const u of nya) {
    a.ok(u.s.includes('<strong>Svar:</strong>'), u.id);
    for (const x of u.alternativ || []) a.ok(x.kommentar && u.s.includes(x.kommentar), u.id + ' ' + x.txt);
  }
  const svar = { '4.98': 2, '4.100': 5, '4.101': 4, '4.102': 4, '4.104': 3, '4.106': 9.5, '4.107': 3, '4.108': 5,
    '4.109': 5, '4.110': 3, '4.111': 4 };
  for (const [id, v] of Object.entries(svar)) a.equal(q(id).rättSvar, v, id);
  a.equal(q('4.97').alternativ.find(x => x.ratt).txt, 'Lägg alla bilder av en viss fågel i samma grupp, antingen träning eller test.');
  a.equal(q('4.103').alternativ.find(x => x.ratt).txt, 'Minska w.');
  a.match(q('4.98').t, /Fel på testdata/);
});
