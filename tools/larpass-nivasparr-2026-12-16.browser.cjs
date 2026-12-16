'use strict';
/*
 * Nivåspärr i lärarens träningspass (användarbeslut 2026-12-16).
 *
 * Ett pass till en grupp ska inte ge en svag elev nivå 4–5 som hen inte har nått i sin egen träning.
 * Elever som läraren har valt individuellt (prov.individuell, sql/2026-12-16-traningspass-individuell.sql)
 * får alla nivåer läraren har valt. Kontrollerar i Ma1 med E, C och A valda och 60 uppgifter:
 *  1. Svag elev i ett gruppass: ingen uppgift över provNivaTak (högsta upplåsta eller öppna nivån).
 *  2. Samma elev individuellt: nivå 4–5 förekommer (lärarens val gäller). Utan fältet gäller spärren.
 *  3. Stark elev i ett gruppass: nivå 4–5 förekommer fortfarande.
 *  4. Läget ”Alla”: passet tar slut på uppgifter först när alla är gjorda (spärren tar då områdets
 *     lägsta återstående nivå), så eleven kan göra klart passet.
 *  5. Lärarens formulär förklarar spärren under nivåvalet.
 *
 * Körs utan Supabase. Miljö: DEPS = mapp med katex/package och nerdamer/package, CHROMIUM = webbläsare.
 */
const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const KG = path.resolve(__dirname, '..');
const DEPS = process.env.DEPS || process.env.REVIEW_DEPS;
const typer = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' };

async function sida(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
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
  await page.waitForFunction(() => typeof selectCourse === 'function' && typeof provInomElevensNivaer === 'function', null, { timeout: 60000 });
  await page.evaluate(async () => {
    session = null; syncOwner = null; arLarare = false; cheer = () => {};
    await selectCourse('ma1', { record: false, render: false });
    /* Kör ett pass och räkna nivåerna. th: elevens förmåga i passets områden. */
    window.korPass = (namn, { th, individuell, alla, antal = 60, omrN = 6 }) => {
      const omr = [...new Set(availableTasks().map((t) => t.omr))].slice(0, omrN);
      const cp = ensureCourseProfile();
      cp.formaga = {}; cp.nivaUpplast = {}; cp.history = []; cp.nivaOppnad = {};
      for (const o of omr) cp.formaga[o] = { mu: th, sd: 0.35, n: 20, v: FORM_VERSION };
      const p = { id: 990200 + namn.length, kurs: 'ma1', spar: state.track, omraden: omr, nivaer: ['E', 'C', 'A'],
        antal, alla: !!alla, titel: namn };
      if (individuell !== undefined) p.individuell = individuell;
      localStorage.removeItem(PROV_LOKAL_KEY + ggAgare() + ':' + p.id);
      state.prov = { ...p }; state.focusOmr = omr.slice(); state.focusArea = null; state.focusFamily = null;
      beginSession('prov');
      const niv = {}, over = [], sedda = new Set();
      let n = 0;
      for (; n < antal; n++) {
        const t = chooseTask();
        if (!t) break;
        const L = Number(levelOf(t));
        niv[L] = (niv[L] || 0) + 1;
        if (L > provNivaTak(t.omr)) over.push(t.id + ':' + L);
        sedda.add(t.id);
        provRegistrera(t, true);
        state.sessionDone++; state.lastIds.push(t.id);
      }
      const totalt = alla ? provPool(p).length : null;
      state.prov = null;
      return { niv, over, n, totalt, unika: sedda.size };
    };
  });
  return { page, fel };
}

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  try {
    const { page, fel } = await sida(browser);
    const hog = (r) => (r.niv[4] || 0) + (r.niv[5] || 0);

    const svag = await page.evaluate(() => korPass('svag', { th: -1.6 }));
    assert.equal(svag.n, 60);
    assert.deepEqual(svag.over, [], 'svag elev i gruppass fick nivåer över sin nivå');
    assert.equal(hog(svag), 0, JSON.stringify(svag.niv));

    const utanFalt = await page.evaluate(() => korPass('utanfalt', { th: -1.6, individuell: false }));
    assert.equal(hog(utanFalt), 0, 'individuell:false ska spärras');

    const indiv = await page.evaluate(() => korPass('individuell', { th: -1.6, individuell: true }));
    assert.ok(hog(indiv) >= 5, 'individuellt pass ska följa lärarens nivåer: ' + JSON.stringify(indiv.niv));

    const stark = await page.evaluate(() => korPass('stark elev', { th: 1.8 }));
    assert.ok(hog(stark) >= 10, 'stark elev ska få nivå 4–5: ' + JSON.stringify(stark.niv));
    assert.deepEqual(stark.over, []);

    const alla = await page.evaluate(() => korPass('alla uppgifter', { th: -1.6, alla: true, antal: 400, omrN: 1 }));
    assert.equal(alla.unika, alla.totalt, 'läget Alla ska nå alla uppgifter: ' + JSON.stringify(alla));

    const text = await page.evaluate(async () => {
      larProfil = { namn: 'Lärare' };
      provSkapa = { kurs: 'ma1', spar: null, titel: '', datum: '', grupper: [], grupplista: [], elever: [], elevlista: [], elevstod: false,
        oppnaGrupper: [], nivaer: ['E', 'C', 'A'], antal: 30, alla: false, omraden: [], kd: await provKursData('ma1'), redigeraId: null };
      const k = document.createElement('div'); k.id = 'provlarare-kropp'; document.body.append(k);
      provRitaSkapa();
      return k.textContent.replace(/\s+/g, ' ');
    });
    assert.match(text, /I en grupp får varje elev bara nivåer som hen har nått i sin egen träning/);

    assert.deepEqual(fel, []);
    console.log(`larpass-nivasparr: godkänt (svag ${JSON.stringify(svag.niv)}, individuell ${JSON.stringify(indiv.niv)}, stark ${JSON.stringify(stark.niv)}, alla ${alla.unika}/${alla.totalt})`);
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
