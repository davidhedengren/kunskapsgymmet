'use strict';
/*
 * Kvalitetslyft fas 2 (2026-12-16): svarsfält och mobilvy.
 *
 *  1. Svar direkt i värdetabeller: frågetecknen motsvarar svarsfälten ett till ett,
 *     och kopplingen stämmer med fältens etiketter (”x när y = −3”, ”y”, ”A: d”).
 *     Listan över kort som får svar i tabellen är låst nedan; en ändring ska granskas.
 *  2. Rättningen är densamma med och utan tabellrutor (samma svar ger samma partResults).
 *  3. Enheten står en gång, direkt efter rutan (Ma1 2.550 b: ”min”).
 *  4. Teckenraden följer svarsformatet: talsvar får minus och komma, π, i och ∅ ligger
 *     bakom ”Fler tecken” utom när svaret behöver dem.
 *  5. På mobil börjar uppgiftstexten högre upp än förut (235 px före ändringen).
 *
 * Körs utan Supabase. Miljö: DEPS = mapp med katex/package och nerdamer/package
 * (samma som Uppgiftslabbets tools/kg-sjalvrattning-kontroll.cjs), CHROMIUM = webbläsare.
 */
const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const KG = path.resolve(__dirname, '..');
const DEPS = process.env.DEPS || process.env.REVIEW_DEPS;
const typer = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' };

/* Kort som får svar direkt i tabellen (2026-12-16). */
const TABELLKORT = {
  ma1: ['0.797', '0.830', '2.433', '2.443', '2.660', '2.664', '2.666', '2.667', '2.672', '2.675', '2.681', '2.683',
    '2.686', '2.689', '2.694', '2.695', '2.696', '2.698', '2.710', '2.712', '2.715', '2.716', '2.725', '2.728', '2.732',
    '2.738', '2.740', '2.744', '2.748', '2.760', '2.767', '2.770', '2.771', '2.776', '2.795', '2.811', '2.816', '3.673', '6.433',
    '6.450', '6.452', '7.723'],
  ma2: ['1.1136', '1.1389', '1.1538', '4.290'],
  mato1: ['2.1170'],
  fy1: ['4.1378'],
  fy2: ['5.28'],
};

async function sida(browser, viewport) {
  const page = await browser.newPage({ viewport, isMobile: viewport.width < 600, hasTouch: viewport.width < 600 });
  const fel = [];
  page.on('pageerror', (e) => fel.push(e.message));
  await page.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (u.hostname.endsWith('supabase.co')) return r.abort();
    if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') return r.fulfill({ body: '' });
    const m = u.hostname === 'cdn.jsdelivr.net' && u.pathname.match(/^\/npm\/(katex|nerdamer)@[^/]+\/(.+)$/);
    if (m && DEPS) return r.fulfill({ path: path.join(DEPS, m[1], 'package', m[2]) });
    if (u.hostname === 'kg.lokal') {
      const fil = u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname.slice(1));
      const full = path.join(KG, fil);
      if (fs.existsSync(full)) return r.fulfill({ path: full, contentType: typer[path.extname(full)] || 'application/octet-stream' });
      return r.fulfill({ status: 404, body: '' });
    }
    return m ? r.continue() : r.abort();
  });
  await page.addInitScript(() => localStorage.setItem('kunskapsgymmet-beta-info', '2'));
  await page.goto('http://kg.lokal/');
  await page.waitForFunction(() => typeof selectCourse === 'function' && typeof nerdamer === 'function', null, { timeout: 60000 });
  await page.evaluate(() => {
    session = null; syncOwner = null; arLarare = false; cheer = () => {};
    finishAttempt = (r) => { state.answered = true; window.resultat = r; };
    window.visaKort = async (kurs, id, del) => {
      if (state.course !== kurs) await selectCourse(kurs, { record: false, render: false });
      const q = state.data.bank.find((x) => x.id === id);
      const kort = expandGameTask(q);
      const c = del === 'hel' ? q : del == null ? kort[0] : kort[del];
      state.kedja = null;
      Object.assign(state, { currentTask: c, answered: false, solutionShown: false, partResults: [], partIndex: 0, aktivRuta: 0, altValda: new Set(), samladKomplettering: false, hintVisible: false });
      window.resultat = null;
      renderTraining();
    };
  });
  return { page, fel };
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const { page, fel } = await sida(browser, { width: 390, height: 844 });

    /* 1. Vilka kort får svar i tabellen, och stämmer kopplingen med etiketterna? */
    for (const kurs of Object.keys(TABELLKORT).concat(['mato2', 'matf1'])) {
      const res = await page.evaluate(async (kurs) => {
        await selectCourse(kurs, { record: false, render: false });
        const div = document.createElement('div');
        const ut = { tabell: [], fel: [] };
        for (const q of state.data.bank) {
          let kort; try { kort = expandGameTask(q); } catch (e) { continue; }
          for (let k = 0; k < kort.length; k++) {
            const c = kort[k];
            div.innerHTML = String(c.t || '');
            if (![...div.querySelectorAll('td,th')].some((x) => x.textContent.trim() === '?')) continue;
            Object.assign(state, { currentTask: c, answered: false, solutionShown: false, partResults: [], partIndex: 0, aktivRuta: 0, kedja: null, hintVisible: false });
            renderTraining();
            const celler = [...document.querySelectorAll('.task td.cellsvar')];
            if (!celler.length) continue;
            ut.tabell.push(c.id);
            const n = answerLayout(c).n;
            const id = celler.map((td) => td.querySelector('input')?.id).filter(Boolean);
            if (new Set(id).size !== n || id.length !== n) ut.fel.push(c.id + ': ' + id.length + ' rutor i tabellen men ' + n + ' fält');
            /* Oberoende kontroll av ”A när B = v”: cellens rad/kolumn har namnet A, och samma kolumn/rad har v vid B. */
            for (let i = 0; i < n; i++) {
              const inp = document.getElementById('ans-' + i), td = inp?.closest('td');
              const lbl = document.querySelector(`label[for="ans-${i}"]`)?.textContent.trim().replace(/^[a-zåäö]\)\s*/i, '') || '';
              const m = lbl.match(/^(.+?)\s+när\s+(.+?)\s*=\s*(.+)$/);
              if (!td || !m) continue;
              const tb = td.closest('table'), rader = [...tb.rows].map((r) => [...r.cells]);
              const ri = rader.findIndex((r) => r.includes(td)), ci = rader[ri].indexOf(td);
              const norm = (s) => tabellNorm(s);
              const vagratt = norm(rader[ri][0].textContent) === norm(m[1]);
              const linje = vagratt ? rader.find((r) => norm(r[0].textContent) === norm(m[2])) : rader[0];
              const ok = vagratt ? norm(linje?.[ci]?.textContent) === norm(m[3])
                : norm(rader[0][ci].textContent) === norm(m[1]) && norm(rader[ri][rader[0].findIndex((x) => norm(x.textContent) === norm(m[2]))]?.textContent) === norm(m[3]);
              if (!ok) ut.fel.push(c.id + ': fält ' + i + ' (' + lbl + ') står i fel cell');
            }
          }
        }
        return ut;
      }, kurs);
      assert.deepEqual(res.fel, [], kurs + ': ' + res.fel.join('; '));
      assert.deepEqual(res.tabell.map(String).sort(), (TABELLKORT[kurs] || []).slice().sort(), kurs + ': listan över tabellkort har ändrats');
    }

    /* Kort som inte får tabellrutor trots ett frågetecken: frågan gäller något annat än cellen. */
    for (const [kurs, id] of [['fy1', '8.717'], ['ma2', '4.2070'], ['ma2', '4.2189'], ['ma1', '3.641']]) {
      await page.evaluate(({ kurs, id }) => visaKort(kurs, id), { kurs, id });
      assert.equal(await page.locator('td.cellsvar').count(), 0, kurs + ' ' + id);
    }

    /* 2. Samma svar ger samma rättning med och utan tabellrutor (Ma1 2.716, Fy2 5.28, Ma1 2.760). */
    const fall = [
      ['ma1', '2.716', [['-4', '-1', '2', '1', '6'], ['-4', '2', '2', '1', '6'], ['−4', '-1,0', '2', '1', '5']]],
      ['ma1', '2.760', [['8', '21'], ['6', '19'], ['21', '8']]],
      ['fy2', '5.28', [['10', '1', '0,04', '1', '50', '1', '25', '0,03'], ['10,0', '1,00', '0,0400', '1,00', '50', '0,00', '25', '0,03']]],
    ];
    for (const [kurs, id, svarslistor] of fall) {
      for (const svar of svarslistor) {
        const res = [];
        for (const tabell of [true, false]) {
          const r = await page.evaluate(async ({ kurs, id, svar, tabell }) => {
            const orig = window.svarITabell;
            if (!tabell) window.svarITabell = () => {};
            try {
              await visaKort(kurs, id);
              for (let i = 0; i < svar.length; i++) {
                const el = document.getElementById('ans-' + i);
                el.disabled = false; el.value = svar[i];
                if (!state.answered) checkAnswer();
              }
            } finally { window.svarITabell = orig; }
            return { celler: document.querySelectorAll('td.cellsvar').length, part: state.partResults.slice() };
          }, { kurs, id, svar, tabell });
          res.push(r);
        }
        assert.ok(res[0].celler > 0 && res[1].celler === 0, id + ': tabelläget ska bara finnas i den första körningen');
        assert.deepEqual(res[0].part, res[1].part, id + ' ' + svar.join('|'));
      }
    }

    /* 3. Enheten en gång direkt efter rutan, och 4. tecken efter svarsformat. */
    await page.evaluate(() => visaKort('ma1', '2.550', 1));
    const enhet = await page.evaluate(() => {
      const zon = document.getElementById('answer-zone');
      const dolj = document.createElement('style'); dolj.textContent = '.sr-only{display:none!important}';
      document.head.appendChild(dolj);
      const synligText = zon.innerText.split('\n').map((x) => x.trim()).filter(Boolean);
      dolj.remove();
      const knappar = [...zon.querySelectorAll('.symrad button')].filter((b) => b.offsetParent).map((b) => b.textContent.trim());
      return { synligText, placeholder: document.getElementById('ans-0').placeholder, knappar, suffixEfterRuta: document.getElementById('ans-0').nextElementSibling?.classList.contains('svarsuffix') };
    });
    assert.equal(enhet.synligText.filter((x) => /\bmin\b/.test(x)).length, 1, JSON.stringify(enhet.synligText));
    assert.ok(!enhet.synligText.some((x) => /Svara i|Enhet/i.test(x)), JSON.stringify(enhet.synligText));
    assert.doesNotMatch(enhet.placeholder, /min/);
    assert.equal(enhet.suffixEfterRuta, true);
    assert.deepEqual(enhet.knappar, ['−', ',', 'Fler tecken']);
    /* ”Fler tecken” visar resten, och inget tecken har försvunnit. */
    const fler = await page.evaluate(() => {
      document.querySelector('.symfler').click();
      return [...document.querySelectorAll('.symrad .symtgt')].filter((b) => b.offsetParent).map((b) => b.textContent.trim());
    });
    for (const s of ['π', 'i', '∅', '√', 'a/b', 'e']) assert.ok(fler.includes(s), s);

    const synliga = (kurs, id, del) => page.evaluate(async ({ kurs, id, del }) => {
      await visaKort(kurs, id, del);
      return [...document.querySelectorAll('.symrad .symtgt')].filter((b) => b.offsetParent).map((b) => b.textContent.trim());
    }, { kurs, id, del });
    const ma4 = await synliga('mato2', '1.37', null);
    assert.ok(ma4.includes('π'), 'Ma4 1.37 har π i facit: ' + ma4);
    const ma3 = await synliga('mato1', '1.93', 'hel');
    for (const s of ['≠', '≤', '≥']) assert.ok(ma3.includes(s), s);
    /* Decimalform: ingen tiopotensknapp. Fysikens talsvar: minus, komma och tiopotens. */
    assert.deepEqual(await synliga('ma1', '0.236', 'hel'), ['−', ',']);
    assert.deepEqual(await synliga('fy1', '2.38', 0), ['−', ',', '·10n']);
    /* Tiopotensknappen i matematik ger ett svar som godtas (Ma1 och Ma2, alla kort där den visas). */
    const tiopotens = await page.evaluate(async () => {
      const ej = [];
      for (const kurs of ['ma1', 'ma2']) {
        await selectCourse(kurs, { record: false, render: false });
        for (const q of state.data.bank) for (const c of expandGameTask(q)) {
          if (!symbolUrval(c, 'matematik').synliga.some((k) => k[0] === '·10ⁿ')) continue;
          const plan = svarsPlan(c);
          plan?.rutor.forEach((ru, idx) => {
            const d = plan.delar[ru.del], f = d.svar[ru.plats];
            if (typeof f !== 'number' || !f || !d.auto) return;
            const e = Math.floor(Math.log10(Math.abs(f))), m = Number((f / 10 ** e).toPrecision(4));
            const svar = String(m).replace('.', ',') + '·10^(' + e + ')';
            if (delSvarRatt(svar, f, d.enhet[ru.plats], d.tol[ru.plats], c, idx, d.format[ru.plats]) !== true) ej.push(c.id + ' ' + svar);
          });
        }
      }
      return ej;
    });
    assert.deepEqual(tiopotens, []);
    assert.deepEqual(await page.evaluate(async () => {
      await selectCourse('ai', { record: false, render: false });
      const q = state.data.bank.find((x) => !(Array.isArray(x.alternativ) && x.alternativ.length) && !Array.isArray(x.rättSvar));
      await visaKort('ai', q.id);
      return [...document.querySelectorAll('.symtgt')].map((b) => b.textContent.trim());
    }), ['−']);

    /* 5. Mobil: uppgiften börjar högre upp (235 px före ändringen) och XP-mätaren ligger i toppraden. */
    const topp = await page.evaluate(async () => {
      await selectCourse('ma1', { record: false, render: false });
      beginSession(); state.sessionTarget = 8;
      const q = state.data.bank.find((x) => x.id === '2.716');
      visaUppgift(expandGameTask(q)[0]);
      await new Promise((r) => setTimeout(r, 300));
      const y = (s) => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY);
      return { tbody: y('.task .tbody'), xp: y('.ttop .xpmeter'), avsluta: y('.ttop .crumb') };
    });
    assert.ok(topp.tbody < 170, JSON.stringify(topp));
    assert.ok(Math.abs(topp.xp - topp.avsluta) < 20, JSON.stringify(topp));

    assert.deepEqual(fel, []);
    console.log('Kvalitetslyft fas 2: tabellrutor, rättning, enhet, teckenrad och mobilvy kontrollerade.', JSON.stringify(topp));
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
