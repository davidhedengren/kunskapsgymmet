'use strict';
// Lokalt test med fast elevprofil, utan elevsvar eller uppkoppling. Sätt MA1_BANK till en äldre bank för jämförelse.
// Före aktivering i index.html körs LOKALT_FORSOK=1 node tools/variantpass.browser.cjs.
// Efter aktivering körs samma kommando utan LOKALT_FORSOK så att sidans riktiga koppling testas.
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const bank=process.env.MA1_BANK || path.join(root,'uppgifterma1.js');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>{
      const u=new URL(route.request().url());
      if(u.hostname!=='test.local') return route.abort();
      const f=u.pathname==='/'?'index.html':u.pathname.slice(1);
      const full=f==='uppgifterma1.js'?bank:path.join(root,f);
      if(!fs.existsSync(full)) return route.abort();
      if(f==='index.html' && process.env.LOKALT_FORSOK==='1'){
        console.log('Lokalt försök. Kopplingen till chooseTask finns bara i webbläsarens testkopia.');
        const html=fs.readFileSync(full,'utf8');
        assert.ok(!html.includes('Passvariation.välj'));
        return route.fulfill({contentType:'text/html',body:html
          .replace('<script src="uppdragsbok.js','<script src="tools/variantnyckel.js"></script><script src="passvariation.js"></script><script src="uppdragsbok.js')
          .replace('    // En uppgift med många delkort får en lott','    if(state.course!=="hist" && state.course!=="ai" && globalThis.Passvariation) cands=Passvariation.välj(cands,availableTasks(),sedda,state.focusFamily);\n    // En uppgift med många delkort får en lott')});
      }
      return route.fulfill({path:full});
    });
    await page.addInitScript(()=>localStorage.setItem('kunskapsgymmet-beta-info','2'));
    await page.goto('http://test.local/');
    const result=await page.evaluate(async()=>{
      await selectCourse('ma1',{record:false,render:false});
      state.track='1a';
      beginSession();
      state.view='training';
      const fn=globalThis.Passvariation;
      if(!fn || !chooseTask.toString().includes('Passvariation.välj')) throw Error('Saknar koppling till chooseTask');
      const originalRandom=Math.random;
      const stats=[];
      const variant=t=>Variantnyckel.nyckel(t.t);
      for(const [area,level] of [['index','2'],['index','1'],['avrundning','1'],['tiopotenser_prefix','2']]){
        state.focusArea=area;state.focusNiva=level;
        const pool=availableTasks().filter(x=>x.omr===area&&levelOf(x)===level);
        if(pool.length<8)continue;
        for(const active of [false,true]){
          globalThis.Passvariation=active?fn:null;
          let dubbel=0,direkt=0,tätt=0,par=0,metoder=0,kpi=0,kpiDirekt=0;
          for(let i=0;i<100;i++){
            let seed=85061+i*439;
            Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
            localStorage.removeItem(seddaNyckel());
            const mallar=[],familjer=[];
            for(let pass=0;pass<2;pass++){
              state.lastIds=[];state.senasteUrsprung=[];state.passHistory=[];state.sessionDone=0;
              const ursprung=new Set();
              for(let j=0;j<8;j++){
                const t=chooseTask();
                if(!pool.includes(t)) throw Error('Fel nivå eller område');
                const id=t.ursprungsId||t.id;
                if(ursprung.has(id) && new Set(pool.map(t=>t.ursprungsId||t.id)).size>=8) throw Error('Upprepat id');
                ursprung.add(id);
                mallar.push(variant(t)); familjer.push(String(t.familj));
                noteraSedd(t.id,id);state.lastIds.push(t.id);state.passHistory.push({task:t,completed:true});state.sessionDone++;
              }
              if(!pass){
                // Bara jämförbart med den första granskningen för den gamla banken.
                const grupp=state.lastIds.map(id=>/^3\.(459|46[0-3])$/.test(id));
                kpi+=Number(grupp.filter(Boolean).length>1);
                kpiDirekt+=Number(grupp.some((x,j)=>x&&grupp[j+1]));
                dubbel+=Number(new Set(mallar).size<8);
                direkt+=Number(mallar.some((m,j)=>j>0&&mallar[j-1]===m));
                tätt+=Number(mallar.some((m,j)=>mallar.slice(j+1,j+4).includes(m)));
                metoder+=new Set(familjer).size;
              }
            }
            par+=Number(mallar.slice(8,11).some((m,j)=>mallar.slice(j+5,8).includes(m)));
          }
          const gamlaKpi=pool.filter(x=>/^3\.(459|46[0-3])$/.test(x.id)).map(variant);
          const jämförbara=gamlaKpi.length===5 && new Set(gamlaKpi).size===1;
          stats.push({area,level,kort:pool.length,active,dubbel,direkt,tätt,par,metoder:metoder/100,
            ...(jämförbara ? {kpi,kpiDirekt} : {})});
        }
      }
      globalThis.Passvariation=fn; Math.random=originalRandom;
      return stats;
    });
    assert.deepEqual(errors,[]);
    assert.equal(result.length,8);
    console.table(result);
    for(let i=0;i<result.length;i+=2){
      assert.ok(result[i+1].tätt <= result[i].tätt, result[i].area);
      assert.ok(result[i+1].par <= result[i].par, result[i].area);
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
