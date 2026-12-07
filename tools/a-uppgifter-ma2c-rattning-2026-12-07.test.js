'use strict';const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');const html=fs.readFileSync('index.html','utf8'),c=vm.createContext({});vm.runInContext(html.slice(html.indexOf('const SI_PREFIX='),html.indexOf('\nfunction numerisktSvar(')),c);
const names=['raknTolka','normalizeDecimalComma','explicitMultiplikation','isPureNumberExpression','numericValue','tillNerdamer','normalizeMathInput','rotListor','rotVarde','latexToPlain','helTalvarde','normaliseraGrundpotens','utanEnhet','rotListaRatt','formatRatt','enhetsJamforelse','rentNumerisktSvar','talAv','hogerled','naraNog','numerisktSvar','friAvrundningRatt','metadataForDel','expandGameTask','faltVarde','faltFlagga','svarsPlan','arLatexSvar','latexElevsvar','delSvarRatt','delSvarRattBas','stadaSvar','enhetMedOrd','skrivetMattal','fysikVardesiffror','fysikVardesiffrorRatt','formelTokens','arEnhetsord','delaEnhet','formelLatex'];for(const name of ['ENHETSBASER','ENHETSORD']){const i=html.indexOf('const '+name+'=');vm.runInContext(html.slice(i,html.indexOf('\n',i)),c)}let i=html.indexOf('const FORMEL_FN=');vm.runInContext(html.slice(i,html.indexOf(';',i)+1),c);for(const n of names){const a=html.indexOf(`function ${n}(`);assert.ok(a>=0,n);vm.runInContext(html.slice(a,html.indexOf('\n}',a)+2),c)}i=html.indexOf('const MATTEFUNKTIONER=');vm.runInContext(html.slice(i,html.indexOf(';',i)+1),c);
const b={window:{}};vm.runInNewContext(fs.readFileSync(process.env.MA2_BANK||'uppgifterma2.js','utf8'),b);const q=id=>b.window.BANKMA2.find(x=>x.id===id);function grade(id,value,idx=0){let t=q(id),many=Array.isArray(t.rättSvar);return c.delSvarRatt(value,many?t.rättSvar[idx]:t.rättSvar,many?(Array.isArray(t.svarEnhet)?t.svarEnhet[idx]:t.svarEnhet):t.svarEnhet,many?t.tolerans[idx]:t.tolerans,t,idx,many?(Array.isArray(t.svarFormat)?t.svarFormat[idx]:t.svarFormat):t.svarFormat)}
/* Ma2c: tolv nya A-uppgifter 2026-12-07 (Uppgiftslabbet agent/A_UPPGIFTER_MA2C_2026-12-07.md).
   Rättningen godtar rätt svar i vanliga skrivsätt och nekar de typiska felen. 4,8 cm godtas även som 5
   (avrundningsregeln 2026-11-24) och 62,5 % även som 0,625. */
const kort=(id,i)=>c.expandGameTask(q(id))[i];
const gk=(id,i,v)=>{const k=kort(id,i);const f=x=>Array.isArray(x)?x[0]:x;return c.delSvarRatt(v,f(k.rättSvar),f(k.svarEnhet),f(k.tolerans),k,0,f(k.svarFormat))};
test('Rätta svar godtas och typiska fel nekas',()=>{
 for(const [id,v,i] of [['2.1235','3',0],['2.1235','-2',1],['2.1235','-4',2],['2.1236','12',0],['2.1236','q=12',0],['3.2175','4',0],['3.2175','x=4',0],
  ['3.2176','20',0],['3.2177','4',0],['3.2177','8',1],['4.2160','62,5',0],['4.2160','62,5 %',0],['4.2161','18',0],['4.2163','6',0],['4.2164','4,69',0],
  ['4.2164','4,690',0],['4.2165','9',0],['4.2165','12',1]])assert.equal(grade(id,v,i),true,id+' '+v);
 for(const [id,v,i] of [['2.1235','4',2],['2.1236','16',0],['3.2175','-6',0],['3.2176','40',0],['3.2177','6',0],['4.2160','48',0],['4.2161','17',0],
  ['4.2163','7',0],['4.2164','4,62',0],['4.2165','10',0]])assert.equal(grade(id,v,i),false,id+' '+v);
});
test('Delkorten i 3.2174 och 4.2162 rättas var för sig, sista delen är A på nivå 5',()=>{
 for(const [id,i,v] of [['3.2174',0,'4,8'],['3.2174',0,'4,8 cm'],['3.2174',0,'24/5'],['3.2174',1,'24'],['3.2174',1,'24 cm²'],['4.2162',0,'65,8'],['4.2162',0,'65,76'],['4.2162',1,'2027']])
  assert.equal(gk(id,i,v),true,id+' '+v);
 for(const [id,i,v] of [['3.2174',1,'48'],['4.2162',0,'59,0'],['4.2162',1,'2026']])assert.equal(gk(id,i,v),false,id+' '+v);
 for(const id of ['3.2174','4.2162']){const k=c.expandGameTask(q(id));assert.equal(k.length,2);assert.equal(k[1].niva,'A');assert.equal(k[1].traningsniva,5);}
 assert.equal(c.expandGameTask(q('4.2162'))[1].geogebra,true);
});
test('Flerfältskort: mängd där ordningen inte spelar roll, ordnad för lådagrammet',()=>{
 for(const id of ['2.1235','3.2177'])assert.equal(q(id).svarsstruktur,'mängd',id);
 assert.equal(q('4.2165').svarsstruktur,'ordnad');assert.equal(q('4.2165').svarEtiketter.length,2);
});
