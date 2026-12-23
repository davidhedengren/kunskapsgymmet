'use strict';
/* Naturliga skrivsätt som underkändes 2026-12-23: "ut ur pappret" för "ut ur bildplanet", "motsols" för
   "moturs", "neråt" för "nedåt", "divergent" för "divergerar" med flera. */
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').replace(/\r\n/g,'\n');
const kod=n=>{const m=new RegExp('function '+n+'\\(').exec(html);assert.ok(m,n);return html.slice(m.index,html.indexOf('\n}',m.index)+2);};
const lista=html.slice(html.indexOf('const TEXT_ORDKLASSER='),html.indexOf('\n];',html.indexOf('const TEXT_ORDKLASSER='))+3);
const c=vm.createContext({stadaSvar:x=>String(x??'').trim()});
vm.runInContext(lista.replace('const TEXT_ORDKLASSER','var TEXT_ORDKLASSER'),c);
for(const n of ['textNyckel','textKarna','textSvarRatt'])vm.runInContext(kod(n),c);

test('Ord med samma betydelse godkänns',()=>{
  for(const [a,f] of [
    ['ut ur','ut ur bildplanet'],['ut ur pappret','ut ur bildplanet'],['Ut ur papperet','ut ur'],['utåt','ut ur bildplanet'],['mot mig','ut ur bildplanet'],
    ['in i','in i bildplanet'],['in i pappret','in i bildplanet'],['inåt','in i'],
    ['motsols','moturs'],['medsols','medurs'],['neråt','nedåt'],['ner','nedåt'],['ned','nedåt'],['upp','uppåt'],
    ['N','nordpol'],['nordände','nordpol'],['en nordpol','nordpol'],['syd','sydpol'],['S','sydpol'],
    ['divergent','divergerar'],['den divergerar','divergent'],['integralen divergerar','divergerar'],['konvergent','konvergerar'],
    ['tan','tangens'],['sin','sinus'],['aritmetisk talföljd','aritmetisk'],['en geometrisk talföljd','geometrisk'],['avtar','minskar'],['växer','ökar']])
    assert.equal(c.textSvarRatt(a,f),true,a+' / '+f);
});

test('Motsatsen underkänns',()=>{
  for(const [a,f] of [
    ['in i pappret','ut ur bildplanet'],['ut ur','in i bildplanet'],['medsols','moturs'],['motsols','medurs'],['uppåt','nedåt'],['ner','uppåt'],
    ['S','nordpol'],['nord','sydpol'],['konvergent','divergerar'],['divergerar inte','divergerar'],['divergerar','konvergent'],['sin','tangens'],['cos','sinus'],
    ['geometrisk talföljd','aritmetisk'],['ökar','minskar'],['växer','minskar'],['växande','avtagande'],['avtar','ökar'],['bildplanet','ut ur bildplanet']])
    assert.equal(c.textSvarRatt(a,f),false,a+' / '+f);
});

test('Talparet a och b kan skrivas i ord',()=>{
  const k=vm.createContext({stadaSvar:x=>String(x??'').replace(/−/g,'-').trim(),BigInt,hogerled:x=>String(x)});
  for(const n of ['rationelltProvTal','negativtTalparRatt'])vm.runInContext(kod(n),k);
  const v={skillnad:6};
  for(const a of ['(-2;-8)','-2 och -8','a=-2 och b=-8','a = -2, b = -8'])assert.equal(k.negativtTalparRatt(a,v),true,a);
  for(const a of ['-8 och -2','b=-2 och a=-8','2 och -4','-2'])assert.equal(k.negativtTalparRatt(a,v),false,a);
});
