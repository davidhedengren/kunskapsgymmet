/* Förmågor i lärarens statistik (matematik), 2026-12-02.
   Kör mot en lokal server i repots rot (python3 -m http.server 8031).
   Ingen inloggning och ingen skrivning till Supabase; databasen ersätts av
   påhittade svar. Databasdelen: sql/2026-12-02-formagor-statistik.sql.
   Kontrollerar:
   - förmågorna hämtas ur uppgiftens formaga (även delkort), problemlosning
     normaliseras och kommunikation räknas inte;
   - ett matematikpass räknar förmågor lokalt, ett fysikpass gör det inte;
   - passets sammanställning visar ”Per förmåga” och en tabell elev × förmåga,
     men inte för fysik och inte när servern saknar förmågor;
   - elevsidan räknar förmågor ur elevens senaste svar (även delkort);
   - ingen sidledsrullning i mobil- och datorbredd. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const out=process.env.REVIEW_OUT||'/tmp/formagor-statistik';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});try{
 const page=await browser.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://*.supabase.co/**',r=>r.abort());await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:''}));
 await page.addInitScript(()=>localStorage.setItem('kunskapsgymmet-beta-info','2'));
 await page.goto(process.env.REVIEW_URL||'http://localhost:8031');await page.waitForFunction(()=>typeof provVisaResultat==='function');

 // Hjälpfunktioner
 const h=await page.evaluate(()=>({
   a:formagorFor({formaga:['procedur','problemlosning','kommunikation','procedur']}),
   b:formagorFor({formaga:'begrepp'}),c:formagorFor({}),
   ma:['ma1','ma2','mato1','mato2','matf1'].every(formagaKurs),fy:formagaKurs('fy1')||formagaKurs('ai'),
   lagg:formagaLagg({},{formaga:['procedur','modellering']},true),
   sammanf:formagaSammanfattning({procedur:{f:10,r:9},modellering:{f:8,r:2},begrepp:{f:2,r:0}})}));
 assert.deepEqual(h.a,['procedur','problemlösning']);assert.deepEqual(h.b,['begrepp']);assert.deepEqual(h.c,[]);
 assert.ok(h.ma);assert.equal(h.fy,false);
 assert.deepEqual(h.lagg,{procedur:{f:1,r:1},modellering:{f:1,r:1}});
 assert.equal(h.sammanf,'Starkast i procedur (90 %), svagast i modellering (25 %).');

 // Delkort ärver huvuduppgiftens förmågor
 const del=await page.evaluate(async()=>{const kd=await provKursData('ma2');
   const t=kd.bank.find(x=>x.spelDelning==='deluppgifter'&&Array.isArray(x.spelDelar)&&x.spelDelar.length>1&&x.formaga?.length);
   const d=expandGameTask(t);return {f:[...t.formaga],d:d.map(x=>[...x.formaga])};});
 assert.ok(del.d.length>1);for(const f of del.d) assert.deepEqual(f,del.f);

 // Ett pass räknar förmågor lokalt bara i matematik
 const pass=await page.evaluate(async()=>{
   window.provRpc=async()=>({ok:true});
   const kd=await provKursData('ma2');const t=kd.bank.find(x=>x.formaga?.includes('procedur'));
   state.prov={id:990001,kurs:'ma2',antal:30,alla:false,nivaer:['E'],titel:'Test'};provRegistrera(t,true);provRegistrera(t,false);
   const ma=provLokal(990001).formaga;
   state.prov={id:990002,kurs:'fy1',antal:30,alla:false,nivaer:['E'],titel:'Test'};provRegistrera({id:'1.1',omr:'x',formaga:['procedur']},true);
   const fy=provLokal(990002).formaga;state.prov=null;return {ma,fy};});
 assert.deepEqual(pass.ma.procedur,{f:2,r:1});assert.deepEqual(pass.fy,{});

 // Passets sammanställning
 const svar=(kurs,formagor)=>({ok:true,tranat:3,elever:3,uppgifter:40,omraden:{},
   formagor:formagor?{procedur:{f:30,r:24,elever:3},problemlösning:{f:9,r:4,elever:3},modellering:{f:3,r:3,elever:1}}:undefined,
   elevlista:[{namn:'Ali',klara:20,ratt:16,formagor:formagor?{procedur:{f:15,r:14},problemlösning:{f:5,r:1}}:undefined},
              {namn:'Bea',klara:15,ratt:10,formagor:formagor?{procedur:{f:12,r:8},problemlösning:{f:4,r:3},modellering:{f:3,r:3}}:undefined},
              {namn:'Cem',klara:5,ratt:2,formagor:formagor?{procedur:{f:3,r:2}}:undefined}],
   prov:{kurs,antal:30,omraden:[]}});
 const visa=async(kurs,formagor)=>page.evaluate(async([s])=>{
   document.body.innerHTML='<main style="padding:16px"><div id="provres-1"></div></main>';
   window.provRpc=async()=>s;await provVisaResultat(1);return document.getElementById('provres-1').innerHTML;},[svar(kurs,formagor)]);
 let html=await visa('ma2',true);
 assert.match(html,/Per förmåga/);assert.match(html,/<table class="formtab"/);
 for(const n of ['Ali','Bea','Cem','Procedur','Problemlösning','Modellering']) assert.ok(html.includes(n),n);
 assert.ok(!html.includes('Begrepp'),'förmåga utan svar visas inte');
 assert.match(html,/Starkast i procedur \(93 %\), svagast i problemlösning \(20 %\)/);
 for(const [w,hh,namn] of [[1280,900,'pass-dator'],[390,844,'pass-mobil']]){
   await page.setViewportSize({width:w,height:hh});
   const bred=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
   assert.ok(bred,'ingen sidledsrullning på sidan '+namn);
   await page.screenshot({path:`${out}/${namn}.png`,fullPage:true});
 }
 assert.ok(!(await visa('ma2',false)).includes('Per förmåga'),'inga förmågor från servern');
 assert.ok(!(await visa('fy1',true)).includes('Per förmåga'),'fysik visar inga förmågor');

 // Elevsidan: förmågor ur senaste svaren
 const elev=await page.evaluate(async()=>{const kd=await provKursData('ma2');
   const t=kd.bank.find(x=>x.spelDelning==='deluppgifter'&&x.spelDelar?.length>1&&x.formaga?.includes('procedur'));
   const u=kd.bank.find(x=>x.formaga?.length===1&&x.formaga[0]==='begrepp');
   const s=[[t.id+'a',true,t.id],[t.id+'b',false,null],[u.id,true,null],['finns-inte',true,null]];
   const el=larKursFormagorEl(kd,s);document.body.innerHTML='<main style="padding:16px"></main>';document.querySelector('main').append(el);
   return {per:formagaPerSvar(kd.bank,s),tb:t.formaga.includes('begrepp'),html:el.innerHTML,tom:larKursFormagorEl(kd,[])};});
 assert.equal(elev.per.procedur.f,2);assert.equal(elev.per.procedur.r,1);assert.equal(elev.per.begrepp.f,1+(elev.tb?2:0));assert.equal(elev.per.begrepp.r,1+(elev.tb?1:0));
 assert.match(elev.html,/Förmågor/);assert.match(elev.html,/senaste 4 svar/);assert.equal(elev.tom,null);
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:`${out}/elev-mobil.png`,fullPage:true});

 // Gruppens flik ”Förmågor per elev” (sql/2026-12-02-formagor-grupp.sql)
 const grupp=await page.evaluate(async()=>{
   const kd=await provKursData('mato1');
   const p=kd.bank.filter(x=>x.formaga?.includes('procedur')).slice(0,8), m=kd.bank.filter(x=>x.formaga?.includes('modellering')).slice(0,6);
   const svar=[{id:'u1',namn:'Ali',svar:[...p.map(t=>[t.id,true,null]),...m.map((t,i)=>[t.id,i<2,null])]},
               {id:'u2',namn:'Bea',svar:p.slice(0,3).map(t=>[t.id,false,null])},{id:'u3',namn:'Cem',svar:[]}];
   larData.grupper=[{id:5,namn:'NA23',kod:'ABC',kurs:'mato1',larare:[]}];state.larGrupp=5;state.larGruppFlik='formagor';state.larElev=null;
   document.body.innerHTML='<main style="padding:16px"><div id="largruppkropp"></div></main>';
   const anrop=[];window.klassRpc=async(namn,kropp)=>{anrop.push([namn,kropp]);return {ok:true,elever:svar};};
   await larRitaFormagor();
   const html=document.getElementById('largruppkropp').innerHTML;
   const kurser=[...document.querySelectorAll('#largruppkropp select option')].map(o=>o.value);
   window.klassRpc=async()=>({saknas:true});await larRitaFormagor();
   const saknas=document.getElementById('largruppkropp').textContent;
   window.klassRpc=async()=>({ok:true,elever:svar});await larRitaFormagor();
   return {anrop,html,kurser,saknas,ali:formagaPerSvar(kd.bank,svar[0].svar)};});
 assert.deepEqual(grupp.anrop[0],['kg_lar_grupp_svar',{p_grupp:5,p_kurs:'mato1'}]);
 assert.deepEqual(grupp.kurser.slice().sort(),['ma1','ma2','matf1','mato1','mato2'].sort(),'bara matematikkurser');
 assert.match(grupp.html,/Hela gruppen/);assert.match(grupp.html,/Per elev \(2\)/);
 assert.match(grupp.html,/larValjElev\('u1'\)/);assert.match(grupp.html,/1 elev har inte tränat kursen/);
 assert.ok(grupp.ali.procedur.f>=8 && grupp.ali.modellering.f>=6);
 assert.match(grupp.saknas,/2026-12-02-formagor-grupp\.sql/);
 for(const [w,hh,namn] of [[1280,900,'grupp-dator'],[390,844,'grupp-mobil']]){
   await page.setViewportSize({width:w,height:hh});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'ingen sidledsrullning '+namn);
   await page.screenshot({path:`${out}/${namn}.png`,fullPage:true});
 }

 // Elevens egen vy: ”Min utveckling” (2026-12-04)
 await page.goto(process.env.REVIEW_URL||'http://localhost:8031');await page.waitForFunction(()=>typeof selectCourse==='function');
 const mu=await page.evaluate(async()=>{
   await selectCourse('mato1',{render:false});
   const b=state.data.bank, p=b.filter(x=>x.formaga?.includes('procedur')).slice(0,7), r=b.filter(x=>x.formaga?.includes('resonemang')).slice(0,5);
   const cp=ensureCourseProfile();
   cp.history=[...p.map((t,i)=>({id:t.id,ok:i<6,at:Date.now(),area:t.omr})),...r.map((t,i)=>({id:t.id,ok:i<1,at:Date.now(),area:t.omr}))];
   showProgress(false);
   const html=document.querySelector('.mu-formagor')?.innerHTML||'';
   cp.history=[];showProgress(false);const tom=!document.querySelector('.mu-formagor');
   await selectCourse('fy1',{render:false});ensureCourseProfile().history=cp.history=[{id:'1.1',ok:true,at:Date.now()}];showProgress(false);
   const fy=!document.querySelector('.mu-formagor');
   return {html,tom,fy};});
 assert.match(mu.html,/Procedur/);assert.match(mu.html,/Resonemang/);assert.match(mu.html,/senaste 12 svar/);
 assert.match(mu.html,/Vad betyder förmågorna\?/);assert.ok(mu.tom,'ingen ruta utan svar');assert.ok(mu.fy,'fysik visar inga förmågor');
 await page.evaluate(async()=>{await selectCourse('mato1',{render:false});
   const b=state.data.bank,cp=ensureCourseProfile();
   cp.history=b.filter(x=>x.formaga?.length).slice(0,40).map((t,i)=>({id:t.id,ok:i%3!==0,at:Date.now(),area:t.omr}));
   showProgress(false);document.querySelector('.mu-formagor-info').open=true;document.querySelector('.mu-formagor').scrollIntoView();});
 for(const [w,hh,namn] of [[1280,900,'elev-mu-dator'],[390,844,'elev-mu-mobil']]){
   await page.setViewportSize({width:w,height:hh});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'ingen sidledsrullning '+namn);
   await page.evaluate(()=>document.querySelector('.mu-formagor').scrollIntoView());
   await page.screenshot({path:`${out}/${namn}.png`});
 }

 assert.deepEqual(errors,[]);
 console.log('OK: förmågor i passets sammanställning och på elevsidan. Bilder i',out);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
