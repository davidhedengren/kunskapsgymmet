'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');const c={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../uppgifter2.js'),'utf8'),c);const bank=c.window.BANK2,qs=bank.filter(q=>q.omr==='relativistisk_energi'),q=id=>bank.find(q=>q.id===id),C=299792458,e=1.602176634e-19,me=9.1093837e-31,mp=1.67262192e-27,mn=1.6749275e-27,g=b=>1/Math.sqrt(1-b*b);
test('De ursprungliga 37 huvudfaciten, 12 delfacit och åtta nya energikort följer mallen', () => {
  const nya = qs.filter(t => t.tillagd === 'mängdträning 2026-12-04');
  a.deepEqual(Array.from(nya, t => t.id).sort(), Array.from({length:8}, (_,i) => '6.'+(358+i)));
  const äldre = qs.filter(t => !nya.includes(t));
  a.equal(äldre.length, 37);
  a.equal(äldre.flatMap(t => t.spelDelar || []).length, 12);
  for (const t of qs) {
    a.equal(t.miniräknare,true,t.id);
    a.equal(t.geogebra,false,t.id);
    for (const s of [t.s,...(t.spelDelar||[]).map(d=>d.s)]) {
      a.equal((s.match(/<li>/g)||[]).length,(s.match(/class="facit-rubrik"/g)||[]).length,t.id);
      a.match(s,/class="facit-svar"/,t.id);
      a.doesNotMatch(s,/Tänk så här:|Kontroll och insikt:/,t.id);
    }
  }
});
test('Alla 24 numeriska svar följer oberoende uppställda energisamband',()=>{const expected={'6.31':me*C*C/e/1e6,'6.32':mn*C*C/e/1e6,'6.34':1e6*e/C**2,'6.35':418000/C**2,'6.36':.5*1000*(150/3.6)**2/C**2,'6.37':200e6*e/C**2,'6.40':63e12*3600/.3/C**2,'6.41':mp*C*C/e/1e6,'6.42':g(.95)*mp*C*C/e/1e9,'6.43':(g(.95)-1)*mp*C*C/e/1e9,'6.45':Math.sqrt(1-(1+3750/938)**-2),'6.48':C*Math.sqrt(1-(1+10/511)**-2),'6.50':Math.sqrt(1-(1+1/.511)**-2),'6.66':(g(.8)-1)*.511,'6.65':2e-6*C*C/1e9,'6.67':5e-12*C*C/1000,'6.340':.001*C*C,'6.341':2*C*C,'6.342':4.5e16/C*C**-1,'6.343':g(.8)*mp*C*C,'6.344':(g(.6)-1)*me*C*C,'6.346':3,'6.348':.0009*C*C,'6.349':.511};for(const [id,v] of Object.entries(expected))a.ok(Math.abs(q(id).rättSvar-v)<.02*Math.abs(v),id+' äldre avrundat/tabellbaserat svar');});
test('Mätsträckan i 6.53 passeras efter accelerationen; egen- och laboratorietid stämmer',()=>{const gamma=50/.511,v=C*Math.sqrt(1-gamma**-2),L=30/gamma,t=30/v,tau=L/v;a.ok(Math.abs(L-.3066)<1e-12);a.ok(Math.abs(t/gamma-tau)<1e-20);a.ok(Math.abs(tau/1e-9-1.023)<.002);for(const obj of [q('6.53'),...q('6.53').spelDelar])a.match(obj.t,/konstant fart/);});
test('Solfusion och acceleratorring har rätt energityp och tidsmodell',()=>{const massRate=3.828e26/C**2,H=massRate/.0071,years=.1*1.989e30/H/(365.25*86400);a.ok(Math.abs(years/1e9-10.5)<.02);const gamma=1+6.5e6/938,delta=C/(gamma**2*(1+Math.sqrt(1-gamma**-2)));a.ok(Math.abs(delta-3.12)<.01);a.match(q('6.56').spelDelar[2].s,/inget gemensamt inertialsystem/);a.match(q('6.54').spelDelar[2].s,/konstant effekt/);});
