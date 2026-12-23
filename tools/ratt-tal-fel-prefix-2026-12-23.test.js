'use strict';
/* "4 cm" godtogs när svaret var 4 m på kort utan svarsformat, och på kort med formatet heltal eller uttryck
   (2026-12-23). Nu avvisas rätt tal med fel prefix. Omräknade svar och svar utan enhet påverkas inte. */
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').replace(/\r\n/g,'\n');
const kod=n=>{const m=new RegExp('function '+n+'\\(').exec(html);assert.ok(m,n);return html.slice(m.index,html.indexOf('\n}',m.index)+2);};
const c=vm.createContext({});
vm.runInContext(html.slice(html.indexOf('const SI_PREFIX='),html.indexOf('\nfunction numerisktSvar(')),c);
for(const n of ['numerisktSvar','enhetMedOrd','rattTalFelPrefix'])vm.runInContext(kod(n),c);
/* Grundrättningen ersätts av en ren taljämförelse: det är den genvägen spärren ska stoppa. */
c.delSvarRattBas=(anv,facit)=>Math.abs(Number(String(anv).replace(',','.'))-Number(facit))<1e-9;
const fel=(anv,facit,enhet,format)=>c.rattTalFelPrefix(anv,facit,enhet,1e-9,{},0,format);

test('Rätt tal med fel prefix stoppas',()=>{
  for(const [a,f,e,fm] of [['4 cm',4,'m'],['4 km',4,'m'],['17143 tkr',17143,'kr','heltal'],['105 tkr',105,'kr','uttryck'],
    ['9 cm²',9,'m²','heltal'],['630 kg',630,'g','heltal'],['3,18 cm',3.18,'m'],['589,2 kN',589.2,'N']])
    assert.equal(fel(a,f,e,fm),true,a+' / '+f+' '+e);
});
test('Rätt enhet, omräknat svar och tal utan enhet går vidare till den vanliga rättningen',()=>{
  for(const [a,f,e,fm] of [['4 m',4,'m'],['4',4,'m'],['400 cm',4,'m'],['4 meter',4,'m'],['17,143 tkr',17143,'kr','heltal'],['0 cm',0,'m'],
    ['5 cm',4,'m'],['4 kr',4,'m'],['x+2','x+2','m'],['4 cm',4,'m','numeriskt'],['4 cm',4,null]])
    assert.equal(fel(a,f,e,fm),false,a+' / '+f+' '+e);
});
test('Spärren ligger i delSvarRatt',()=>assert.match(kod('delSvarRatt'),/rattTalFelPrefix\(anv,facit,enhet,tol,t,idx,format\)\) return false/));
