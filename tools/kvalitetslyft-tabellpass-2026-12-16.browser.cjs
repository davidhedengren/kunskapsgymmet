'use strict';
/*
 * Kvalitetslyft fas 2, omgång 3 (2026-12-16): hela passet på mobil, tabellkorten.
 *
 *  1. Graf före tabell: när grafen står direkt efter en tabell med svarsrutor flyttas den
 *     ovanför tabellen, så att den syns ovanför tangentbordet medan eleven skriver. Listan är låst.
 *  2. Alla rutor i tabellen är öppna samtidigt, med räknaren ”0 av 5 ifyllda”. En Kontrollera
 *     rättar hela tabellen; en tom ruta stoppar rättningen, och Enter går till nästa tomma ruta.
 *  3. Rättningen är densamma som när rutorna rättas en i taget under uppgiften (samma
 *     partResults för facit, ett fel och flera fel, i alla tabellkort med flera rutor).
 *  4. Efter rättningen står rätt svar direkt i den röda cellen. Raderna under uppgiften,
 *     teckenraden och skrivhjälpen är dolda.
 *  5. Tabeller i lösningen har ram och luft, som tabellerna i uppgiften.
 *
 * Körs utan Supabase. Miljö: DEPS = mapp med katex/package och nerdamer/package
 * (samma som tools/kvalitetslyft-svarsfalt-2026-12-16.browser.cjs), CHROMIUM = webbläsare.
 */
const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const KG = path.resolve(__dirname, '..');
const DEPS = process.env.DEPS || process.env.REVIEW_DEPS;
const typer = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' };

/* Tabellkort med flera rutor (samma som i kvalitetslyft-svarsfalt-2026-12-16, de med fler än en ruta). */
const FLERA = {
  ma1: ['2.660', '2.664', '2.666', '2.667', '2.672', '2.675', '2.681', '2.683', '2.689', '2.694', '2.695', '2.696',
    '2.698', '2.710', '2.712', '2.715', '2.716', '2.725', '2.728', '2.732', '2.738', '2.740', '2.748', '2.760', '2.767',
    '2.770', '2.771', '2.776', '2.816'],
  fy2: ['5.28'],
};
/* Kort där grafen flyttas ovanför tabellen (granskade 2026-12-16). Ma1 2.776 har redan grafen först. */
const GRAF_FORE = ['2.667', '2.695', '2.698', '2.716', '2.725', '2.732', '2.740'];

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
    window.riktigFinish = finishAttempt;
    window.toasts = [];
    const riktigToast = toast;
    toast = (m) => { window.toasts.push(m); riktigToast(m); };
    window.visaKort = async (kurs, id, riktig) => {
      if (state.course !== kurs) await selectCourse(kurs, { record: false, render: false });
      finishAttempt = riktig ? window.riktigFinish : (r) => { state.answered = true; window.resultat = r; };
      const q = state.data.bank.find((x) => x.id === id);
      const c = expandGameTask(q)[0];
      state.kedja = null;
      Object.assign(state, { currentTask: c, answered: false, solutionShown: false, partResults: [], partIndex: 0, aktivRuta: 0, altValda: new Set(), samladKomplettering: false, hintVisible: false });
      window.resultat = null; window.toasts = [];
      renderTraining();
    };
    /* Facit i rutornas ordning; ”fel” är index som får ett felaktigt svar. */
    window.facitSvar = (fel) => {
      const p = svarsPlan(state.currentTask);
      return p.rutor.map((r, j) => {
        let v = p.delar[r.del].svar[r.plats];
        v = Array.isArray(v) ? v[0] : v;
        return fel.includes(j) ? '9999' : String(v).replace('.', ',');
      });
    };
  });
  return { page, fel };
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const { page, fel } = await sida(browser, { width: 390, height: 844 });

    /* 1. Graf före tabell: bara de låsta korten, och bara när grafen kom efter tabellen. */
    const flyttade = [];
    for (const [kurs, ids] of Object.entries(FLERA)) for (const id of ids) {
      const r = await page.evaluate(async ({ kurs, id }) => {
        await visaKort(kurs, id);
        const tb = document.querySelector('.task table.svarstabell');
        const svg = [...document.querySelectorAll('.task .tbody svg')].find((s) => s.getBoundingClientRect().height > 60);
        return {
          flyttad: !!document.querySelector('.task .graf-fore-tabell'),
          grafForst: !!svg && !!(tb.compareDocumentPosition(svg) & Node.DOCUMENT_POSITION_PRECEDING),
          grafEfter: !!svg && !!(tb.compareDocumentPosition(svg) & Node.DOCUMENT_POSITION_FOLLOWING),
          oppna: [...document.querySelectorAll('.task td.cellsvar input')].every((el) => !el.disabled),
          raknare: document.getElementById('cellraknare')?.textContent,
          n: answerLayout(state.currentTask).n,
        };
      }, { kurs, id });
      if (r.flyttad) flyttade.push(id);
      assert.ok(!r.grafEfter, `${kurs} ${id}: grafen står fortfarande under tabellen`);
      assert.ok(r.oppna, `${kurs} ${id}: alla rutor ska vara öppna`);
      assert.equal(r.raknare, `0 av ${r.n} ifyllda`, `${kurs} ${id}: räknaren`);
    }
    assert.deepEqual(flyttade.sort(), GRAF_FORE.slice().sort(), 'listan över kort där grafen flyttas har ändrats');

    /* 3. Samma partResults som när rutorna rättas en i taget under uppgiften. */
    for (const [kurs, ids] of Object.entries(FLERA)) for (const id of ids) {
      for (const felIdx of [[], [0], [1, 2]]) {
        const res = [];
        for (const tabell of [true, false]) {
          res.push(await page.evaluate(async ({ kurs, id, felIdx, tabell }) => {
            const orig = window.svarITabell;
            if (!tabell) window.svarITabell = () => {};
            try {
              await visaKort(kurs, id);
              const svar = facitSvar(felIdx);
              if (tabell) {
                svar.forEach((v, i) => { document.getElementById('ans-' + i).value = v; });
                checkAnswer();
              } else {
                for (let i = 0; i < svar.length; i++) {
                  const el = document.getElementById('ans-' + i);
                  el.disabled = false; el.value = svar[i];
                  if (!state.answered) checkAnswer();
                }
              }
            } finally { window.svarITabell = orig; }
            return { svarat: state.answered, part: state.partResults.slice(), resultat: window.resultat };
          }, { kurs, id, felIdx, tabell }));
        }
        assert.ok(res[0].svarat && res[1].svarat, `${kurs} ${id}: båda vägarna ska ge ett rättat svar`);
        assert.deepEqual(res[0].part, res[1].part, `${kurs} ${id} fel ${felIdx}: partResults`);
        assert.deepEqual(res[0].resultat, res[1].resultat, `${kurs} ${id} fel ${felIdx}: resultat`);
      }
    }

    /* 2. Tom ruta stoppar rättningen; Enter går till nästa tomma ruta; räknaren följer med. */
    const tom = await page.evaluate(async () => {
      await visaKort('ma1', '2.716');
      const f = (i) => document.getElementById('ans-' + i);
      f(0).value = '-4'; f(0).dispatchEvent(new Event('input', { bubbles: true }));
      f(2).value = '2'; f(2).dispatchEvent(new Event('input', { bubbles: true }));
      const raknare = document.getElementById('cellraknare').textContent;
      document.getElementById('kollaknapp').click();
      const efterKnapp = { toast: window.toasts.slice(), part: state.partResults.length, svarat: state.answered };
      f(0).focus();
      f(0).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      const fokus = document.activeElement?.id;
      return { raknare, efterKnapp, fokus, part: state.partResults.length };
    });
    assert.equal(tom.raknare, '2 av 5 ifyllda');
    assert.deepEqual(tom.efterKnapp, { toast: ['3 rutor i tabellen är tomma.'], part: 0, svarat: false });
    assert.equal(tom.fokus, 'ans-1', 'Enter ska gå till nästa tomma ruta');
    assert.equal(tom.part, 0, 'Enter med tomma rutor rättar inget');

    /* 4. Efter rättningen (riktig finishAttempt): rätt svar i den röda cellen, inget annat kvar. */
    const efter = await page.evaluate(async () => {
      await visaKort('ma1', '2.716', true);
      ['-4', '2', '2', '1', '6'].forEach((v, i) => { document.getElementById('ans-' + i).value = v; });
      document.getElementById('kollaknapp').click();
      await new Promise((r) => setTimeout(r, 150));
      const syns = (el) => !!el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0;
      const td = document.getElementById('ans-1').closest('td');
      return {
        part: state.partResults.slice(),
        cell: td.className, facit: td.querySelector('.cellfacit')?.textContent,
        rader: [...document.querySelectorAll('.ainputs .apart')].filter(syns).length,
        symrad: syns(document.querySelector('.azone .symrad')), hint: syns(document.querySelector('.cellhint')),
        rubrik: syns(document.querySelector('.azone > h3')),
      };
    });
    assert.deepEqual(efter.part, [true, false, true, true, true]);
    assert.match(efter.cell, /\bno\b/);
    assert.equal(efter.facit, 'Rätt svar: -1', 'samma text som raden under uppgiften hade');
    assert.deepEqual([efter.rader, efter.symrad, efter.hint, efter.rubrik], [0, false, false, false]);

    /* Teckenraden döljs efter rättningen även i vanliga kort. */
    const vanlig = await page.evaluate(async () => {
      await visaKort('ma1', '0.236', true);
      const n = answerLayout(state.currentTask).n;
      const fore = getComputedStyle(document.querySelector('.azone .symrad')).display;
      for (let i = 0; i < n; i++) { const el = document.getElementById('ans-' + i); el.disabled = false; el.value = facitSvar([])[i]; if (!state.answered) checkAnswer(); }
      return { fore, efter: getComputedStyle(document.querySelector('.azone .symrad')).display, svarat: state.answered };
    });
    assert.ok(vanlig.svarat && vanlig.fore !== 'none' && vanlig.efter === 'none', JSON.stringify(vanlig));

    /* Tabellen i lösningen (steg 6 i Ma1 2.716) har ram och luft, som tabellerna i uppgiften. */
    const losning = await page.evaluate(async () => {
      await visaKort('ma1', '2.716');
      showSolution();
      await new Promise((r) => setTimeout(r, 100));
      const td = document.querySelector('#solution-holder .sol td');
      const st = td && getComputedStyle(td);
      return st ? { ram: st.borderTopWidth, luft: st.paddingLeft } : null;
    });
    assert.ok(losning && parseFloat(losning.ram) > 0 && parseFloat(losning.luft) >= 4, 'tabell i lösningen: ' + JSON.stringify(losning));

    /* Mobil: grafen står direkt ovanför tabellen i Ma1 2.716. */
    const lage = await page.evaluate(async () => {
      await visaKort('ma1', '2.716');
      const tb = document.querySelector('.task table.svarstabell').getBoundingClientRect();
      const g = document.querySelector('.task .graf-fore-tabell').getBoundingClientRect();
      return { mellan: Math.round(tb.top - g.bottom), hojd: Math.round(tb.bottom - g.top) };
    });
    assert.ok(lage.mellan >= 0 && lage.mellan < 40, 'grafen ska stå direkt ovanför tabellen: ' + JSON.stringify(lage));
    assert.ok(lage.hojd < 844 - 320, 'graf och tabell ska tillsammans få plats ovanför tangentbordet: ' + JSON.stringify(lage));

    assert.deepEqual(fel, [], 'sidfel: ' + fel.join('; '));
    console.log(`kvalitetslyft-tabellpass: godkänt (${Object.values(FLERA).flat().length} tabellkort, graf före tabell i ${GRAF_FORE.length})`);
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
