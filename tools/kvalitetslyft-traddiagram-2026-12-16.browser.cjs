'use strict';
/*
 * Kvalitetslyft fas 2 (2026-12-16): svar direkt i träddiagram.
 *
 *  1. Bara träddiagram får svarsrutan i figuren, som värdetabellerna: ett helt kort med
 *     exakt ett ”?” i ett diagram märkt ”Träddiagram” och ett talsvar som rättas automatiskt.
 *     Vanliga figurer (trianglar, kretsar, grafer, stapeldiagram) får ingen ruta
 *     (användarens beslut 2026-12-16). Listan är låst nedan; en ändring ska granskas.
 *  2. Rättningen är densamma med och utan rutan i diagrammet (samma svar ger samma partResults).
 *  3. Rutan täcker ingen annan text i diagrammet, på mobil och dator, och färgas rätt eller fel.
 *  4. Delkort och diagram med flera ”?” får ingen ruta i figuren.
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

/* Kort som får svaret direkt i träddiagrammet (granskade 2026-12-16). */
const TRADKORT = {
  ma1: ['5.600', '5.601', '5.602', '5.604', '5.608', '5.609', '5.647', '5.656'],
  ma2: [], mato1: [], mato2: [], matf1: [], fy1: [], fy2: [], ai: [],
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
      const c = del == null ? kort[0] : kort[del];
      state.kedja = null;
      Object.assign(state, { currentTask: c, answered: false, solutionShown: false, partResults: [], partIndex: 0, aktivRuta: 0, altValda: new Set(), samladKomplettering: false, hintVisible: false });
      window.resultat = null;
      renderTraining();
    };
    /* Täcker rutan någon annan text i figuren? */
    window.rutanKrockar = () => {
      const ruta = document.querySelector('.task .figurruta');
      const svg = ruta.parentElement.querySelector('svg');
      const r = ruta.getBoundingClientRect();
      return [...svg.querySelectorAll('text')].filter((x) => !x.classList.contains('figursvar') && !x.querySelector('.figursvar') && x.textContent.trim())
        .map((x) => x.getBoundingClientRect()).some((q) => r.left < q.right - 1 && r.right > q.left + 1 && r.top < q.bottom - 1 && r.bottom > q.top + 1);
    };
  });
  return { page, fel };
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
      const { page, fel } = await sida(browser, vp);

      /* 1. Vilka kort får rutan i figuren, och täcker den något? */
      for (const kurs of Object.keys(TRADKORT)) {
        const res = await page.evaluate(async (kurs) => {
          await selectCourse(kurs, { record: false, render: false });
          const div = document.createElement('div');
          const ut = { figur: [], fel: [] };
          for (const q of state.data.bank) {
            let kort; try { kort = expandGameTask(q); } catch (e) { continue; }
            for (const c of kort) {
              div.innerHTML = String(c.t || '');
              if (![...div.querySelectorAll('svg text, svg tspan')].some((x) => x.textContent.trim() === '?')) continue;
              Object.assign(state, { currentTask: c, answered: false, solutionShown: false, partResults: [], partIndex: 0, aktivRuta: 0, kedja: null, hintVisible: false });
              renderTraining();
              if (!document.querySelector('.task .figurruta')) continue;
              ut.figur.push(c.id);
              if (!document.querySelector('.task .figurruta #ans-0')) ut.fel.push(c.id + ': svarsrutan ligger inte i figuren');
              if (rutanKrockar()) ut.fel.push(c.id + ': rutan täcker text i figuren');
              if (c.ursprungsId) ut.fel.push(c.id + ': delkort');
            }
          }
          return ut;
        }, kurs);
        assert.deepEqual(res.fel, [], `${kurs} (${vp.width}px): ${res.fel.join('; ')}`);
        assert.deepEqual(res.figur.map(String).sort(), TRADKORT[kurs].slice().sort(), `${kurs} (${vp.width}px): listan över kort med ruta i träddiagrammet har ändrats`);
      }

      /* 4. Vanliga figurer, delkort och diagram med flera ”?”: ingen ruta i figuren. */
      for (const [kurs, id, del] of [['ma2', '3.08'], ['fy1', '8.621'], ['ma2', '3.2029'], ['ma1', '3.606'], ['ma1', '1.1524'],
        ['ma1', '5.123', 1], ['ma1', '5.157', 0], ['ma1', '5.610']]) {
        await page.evaluate(({ kurs, id, del }) => visaKort(kurs, id, del), { kurs, id, del });
        assert.equal(await page.locator('.task .figurruta').count(), 0, kurs + ' ' + id + (del != null ? ' del ' + del : ''));
      }
      assert.deepEqual(fel, [], 'sidfel: ' + fel.join('; '));
      if (vp.width > 600) { await page.close(); continue; }

      /* 2. Samma svar ger samma rättning med och utan rutan i diagrammet. */
      const fall = [['ma1', '5.600', ['5/8', '0,625', '3/8', '10/16']], ['ma1', '5.647', ['0,3', '3/10', '0,7']],
        ['ma1', '5.656', ['0,7', '7/10', '0,42']], ['ma1', '5.601', ['3/5', '0,6', '2/5']]];
      for (const [kurs, id, svarslista] of fall) {
        for (const svar of svarslista) {
          const res = [];
          for (const figur of [true, false]) {
            res.push(await page.evaluate(async ({ kurs, id, svar, figur }) => {
              const orig = window.svarIFigur;
              if (!figur) window.svarIFigur = () => {};
              try {
                await visaKort(kurs, id);
                const el = document.getElementById('ans-0');
                el.value = svar; el.dispatchEvent(new Event('input', { bubbles: true }));
                checkAnswer();
              } finally { window.svarIFigur = orig; }
              return { figur: document.querySelectorAll('.task .figurruta').length, part: state.partResults.slice() };
            }, { kurs, id, svar, figur }));
          }
          assert.equal(res[0].figur, 1, kurs + ' ' + id + ' ska ha rutan i diagrammet');
          assert.equal(res[1].figur, 0);
          assert.deepEqual(res[0].part, res[1].part, `${kurs} ${id} "${svar}": rättningen skiljer sig`);
        }
      }

      /* 3. Skriva i diagrammet, rätt och fel. */
      await page.evaluate(() => visaKort('ma1', '5.600'));
      assert.equal(await page.locator('.task .figurruta input').getAttribute('placeholder'), '?');
      await page.locator('.task .figurruta input').tap();
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'ans-0');
      await page.locator('#ans-0').fill('5/8');
      assert.equal(await page.evaluate(() => rutanKrockar()), false);
      await page.locator('#ans-0').press('Enter');
      assert.match(await page.locator('.task .figurruta').getAttribute('class'), /\bok\b/);
      await page.evaluate(() => visaKort('ma1', '5.601'));
      await page.locator('#ans-0').fill('2/5');
      await page.locator('#ans-0').press('Enter');
      assert.match(await page.locator('.task .figurruta').getAttribute('class'), /\bno\b/);
      assert.match(await page.locator('#part-0').innerText(), /3\/5|3⁄5|0,6/, 'rätt svar ska visas under uppgiften');
      assert.deepEqual(fel, [], 'sidfel: ' + fel.join('; '));
      await page.close();
    }
    console.log('kvalitetslyft-traddiagram: godkänt (' + Object.values(TRADKORT).flat().length + ' kort, mobil och dator)');
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
