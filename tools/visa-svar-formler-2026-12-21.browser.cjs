'use strict';
// DEPS pekar på lokala katex/package och nerdamer/package. Ingen inloggning behövs.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM || undefined});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.hostname === 'kg.lokal') {
        return route.fulfill({path: path.join(__dirname, '..', url.pathname === '/' ? 'index.html' : url.pathname)});
      }
      const m = url.pathname.match(/^\/npm\/(katex|nerdamer)@[^/]+\/(.+)$/);
      if (url.hostname === 'cdn.jsdelivr.net' && m) {
        return route.fulfill({path: path.resolve(process.env.DEPS, m[1], 'package', m[2])});
      }
      return route.abort();
    });
    await page.goto('http://kg.lokal/');
    await page.waitForFunction(() => typeof selectCourse === 'function' && typeof renderMathInElement === 'function');
    assert.ok(await page.evaluate(() => selectCourse('mato1', {record:false, render:false})));
    for (const width of [390, 1366]) {
      await page.setViewportSize({width, height: 900});
      const issues = await page.evaluate(() => {
        session = null; syncOwner = null; arLarare = false;
        state.track = '1c';
        const fel = [];
        const kort = availableTasks();
        for (const id of ['3.1159','3.1211','3.1287','3.1395','3.1400','3.1550','3.1555','1.1516']) {
          const t = kort.find(q => q.id === id);
          Object.assign(state, {currentTask:t, answered:false, solutionShown:false, noXp:false, partIndex:0,
            partResults:[], altValda:new Set(), altOrdningId:null, kedja:null, samladKomplettering:false});
          renderTraining();
          if (document.querySelector('[id^="altkom-"]:not([hidden])')) fel.push(id + ' för tidig visning');
          showSolution();
          if (!state.noXp || state.answered) fel.push(id + ' ändrad bedömning');
          let antal = 0;
          altLista(t).forEach((a,i) => {
            const kom = document.getElementById('altkom-' + i);
            if (!document.getElementById('alt-' + i).disabled) fel.push(id + ' olåst');
            if (kom.hidden !== !a.ratt || kom.querySelector('.katex-error')) fel.push(id + ' visning');
            if (a.ratt && a.kommentar.includes('\\(')) {
              antal++;
              if (!kom.querySelector('.katex')) fel.push(id + ' orenderad formel');
            }
          });
          if (id !== '3.1159' && !antal) fel.push(id + ' saknar formel i rätt kommentar');
        }
        return fel;
      });
      console.log(width, issues);
      assert.deepEqual(issues, []);
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(err => {console.error(err); process.exitCode = 1;});
