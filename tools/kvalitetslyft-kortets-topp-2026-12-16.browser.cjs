'use strict';
/*
 * Kvalitetslyft fas 2, omgång 4 (2026-12-16): kortets topp och teckenrad för textsvar.
 *
 *  1. Uppgiftsnummer och ”Föregående” står i kortets topp, på samma rad som nivån, i vanliga
 *     pass. På mobilen visas bara pilen, och ingen pil på passets första uppgift. Öva igen
 *     behåller raden över kortet (Föregående, Framåt och förklaringen).
 *  2. Självbedömda svar som är rena textsvar (”Har han rätt? Motivera ditt svar.”) har alla
 *     tecken bakom ”Fler tecken”. Frågor med formler, beräkningar, exempel eller flera
 *     deluppgifter behåller raden. Antalet per kurs är låst (räknat i hela banken, även kort med
 *     spel:false; i träningen är det 71 kort 2026-12-16); en ändring ska granskas.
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

/* Självbedömda textsvar utan tecken framme, per kurs (granskade 2026-12-16). */
const TEXTSVAR = { ma1: 51, ma2: 21, mato1: 11, mato2: 6, matf1: 9, fy1: 51, fy2: 37 };
const DOLDA = [['ma1', '2.445a'], ['ma1', '2.18a'], ['fy1', '8.56b'], ['fy2', '3.68']];
const FRAMME = [['ma1', '3.75'], ['ma1', '2.200'], ['ma1', '0.286'], ['ma1', '1.447'], ['mato1', '2.272'], ['fy1', '3.123'], ['fy1', '6.27']];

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
    /* Ett helt kort, eller ett delkort som 2.445a ur kortet 2.445. */
    window.kort = (id) => {
      const q = state.data.bank.find((x) => x.id === id) || state.data.bank.find((x) => x.id === id.replace(/[a-z]$/, ''));
      const k = expandGameTask(q);
      return k.find((c) => c.id === id) || k[0];
    };
    /* Ett pass med två uppgifter, den första besvarad. */
    window.tvaUppgifter = async () => {
      if (state.course !== 'ma1') await selectCourse('ma1', { record: false, render: false });
      beginSession(); state.kedja = null;
      visaUppgift(kort('0.236'));
      const forsta = { nav: document.querySelectorAll('.passnav').length, kortnav: document.querySelector('.tmeta .kortnav')?.innerText.trim() };
      state.passHistory[0].completed = true; state.sessionDone = 1;
      visaUppgift(kort('2.660'));
      return forsta;
    };
  });
  return { page, fel };
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
      const mobil = vp.width < 600;
      const { page, fel } = await sida(browser, vp);
      const r = await page.evaluate(async () => {
        const forsta = await tvaUppgifter();
        const syns = (el) => !!el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0;
        const nav = document.querySelector('.tmeta .kortnav'), knapp = document.getElementById('pass-back');
        const meta = document.querySelector('.tmeta').getBoundingClientRect();
        const ut = {
          forsta, utanfor: [...document.querySelectorAll('.passnav')].filter((n) => !n.closest('.tmeta')).length,
          nr: nav?.querySelector('.kortnav-nr')?.textContent, knapp: syns(knapp), knapptext: knapp?.innerText.replace(/\s+/g, ' ').trim(), knapphojd: Math.round(knapp?.getBoundingClientRect().height || 0),
          enRad: Math.round(meta.height), niva: !!document.querySelector('.tmeta .lv'),
          tbody: Math.round(document.querySelector('.task .tbody').getBoundingClientRect().top + scrollY),
        };
        knapp.click();
        ut.ovaIgen = document.querySelector('.passnav:not(.kortnav)')?.innerText.replace(/\s+/g, ' ').trim();
        ut.kortnavIgen = document.querySelectorAll('.tmeta .kortnav').length;
        ut.uppgift = state.currentTask.id;
        return ut;
      });
      assert.equal(r.utanfor, 0, 'i ett vanligt pass står passraden bara i kortets topp');
      assert.equal(r.nr, 'Uppgift 2');
      assert.ok(r.knapp && r.niva, JSON.stringify(r));
      assert.equal(r.knapptext, mobil ? '←' : '← Föregående');
      assert.ok(r.knapphojd < 40, 'knappen på en rad: ' + r.knapphojd);
      assert.ok(r.enRad < 70, 'nivå och uppgiftsnummer på en rad: ' + r.enRad);
      if (mobil) {
        assert.equal(r.forsta.kortnav, 'Uppgift 1', 'första uppgiften: bara numret, ingen pil');
        assert.ok(r.tbody <= 165, 'uppgiftstexten börjar högre upp på andra uppgiften (förut 187 px): ' + r.tbody);
      }
      assert.equal(r.uppgift, '0.236', 'Föregående öppnar den första uppgiften');
      assert.match(r.ovaIgen, /Öva igen · Uppgift 1 av 2/);
      assert.equal(r.kortnavIgen, 0, 'Öva igen behåller raden över kortet');
      assert.deepEqual(fel, [], 'sidfel: ' + fel.join('; '));

      if (!mobil) { await page.close(); continue; }

      /* 2. Teckenrad för självbedömda textsvar. */
      const antal = {};
      for (const kurs of Object.keys(TEXTSVAR)) {
        antal[kurs] = await page.evaluate(async (kurs) => {
          await selectCourse(kurs, { record: false, render: false });
          const amne = COURSES[kurs]?.subject === 'Fysik' ? 'fysik' : 'matematik';
          let n = 0;
          for (const q of state.data.bank) {
            let kort; try { kort = expandGameTask(q); } catch (e) { continue; }
            for (const c of kort) {
              const layout = answerLayout(c);
              const lang = ['resonemang', 'text'].includes(String(c.svarstyp || '').toLowerCase());
              if (!lang && layout.info.auto && !layout.delAuto?.some((x) => !x)) continue;
              const u = symbolUrval(c, amne);
              if (!u.synliga.length && u.fler.length) n++;
            }
          }
          return n;
        }, kurs);
      }
      assert.deepEqual(antal, TEXTSVAR, 'antalet textsvar utan tecken framme har ändrats');
      for (const [lista, dold] of [[DOLDA, true], [FRAMME, false]]) for (const [kurs, id] of lista) {
        const s = await page.evaluate(async ({ kurs, id }) => {
          await selectCourse(kurs, { record: false, render: false });
          const c = kort(id);
          Object.assign(state, { currentTask: c, answered: false, solutionShown: false, partResults: [], partIndex: 0, aktivRuta: 0, kedja: null, hintVisible: false, passHistory: [] });
          renderTraining();
          const syns = (el) => getComputedStyle(el).display !== 'none';
          const knappar = [...document.querySelectorAll('.azone .symrad .symtgt')];
          const fore = knappar.filter(syns).length;
          document.querySelector('.azone .symrad .symfler')?.click();
          return { fore, efter: knappar.filter(syns).length, alla: knappar.length };
        }, { kurs, id });
        if (dold) assert.ok(s.fore === 0 && s.efter === s.alla && s.alla > 0, `${kurs} ${id}: tecknen ska ligga bakom Fler tecken ${JSON.stringify(s)}`);
        else assert.ok(s.fore > 0, `${kurs} ${id}: tecknen ska vara framme ${JSON.stringify(s)}`);
      }
      assert.deepEqual(fel, [], 'sidfel: ' + fel.join('; '));
      await page.close();
    }
    console.log('kvalitetslyft-kortets-topp: godkänt (mobil och dator, ' + Object.values(TEXTSVAR).reduce((a, b) => a + b) + ' textsvar)');
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
