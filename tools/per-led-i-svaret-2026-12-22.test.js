'use strict';
// "90 kr per timme" ska godtas när rutans enhet är kr och facits svarsrad skriver ut "per timme".
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').replace(/\r\n/g,'\n');
const c=vm.createContext({});
for(const namn of ['facitSvarsrad','arFacitsSvarsrad','utanPerLed','svarMedRiktning']){
  const i=html.indexOf(`function ${namn}(`);assert.ok(i>0,namn);vm.runInContext(html.slice(i,html.indexOf('\n}\n',i)+3),c);
}
const s=x=>({s:`<p class="facit-svar"><strong>Svar:</strong> ${x}</p>`});
test('Samma nämnare som på svarsraden tas bort före rättningen',()=>{
  for(const [svar,enhet,rad,vantat] of [
    ['90 kr per timme','kr','90 kr per timme.','90 kr'],['90 kr/h','kr','90 kr per timme.','90 kr'],
    ['5,45 % per år','%','5,45 % per år','5,45 %'],['5,45%/år','%','5,45 % per år','5,45%'],
    ['400 kr per försäkring','kr','400 kr per försäkring och år','400 kr'],
    ['7,07 MeV/nukleon','MeV','7,07 MeV per nukleon.','7,07 MeV'],['30 per dag','kr','30 kr per dag','30']])
    assert.equal(c.utanPerLed(svar,enhet,s(rad)),vantat,svar);
});
test('En annan nämnare, eller en enhet som redan har nämnare, lämnas till den vanliga kontrollen',()=>{
  for(const [svar,enhet,rad] of [['90 kr per dag','kr','90 kr per timme.'],['90 kr per timme','kr','90 kr'],
    ['5 m/s','m','5 m'],['20 m per sekund','m/s','20 m/s'],['3/4','kr','90 kr per timme'],['kr per timme','kr','90 kr per timme']])
    assert.equal(c.utanPerLed(svar,enhet,s(rad)),null,svar);
});
test('Regeln kan bara godkänna och används efter den vanliga kontrollen',()=>{
  const d=html.slice(html.indexOf('function delSvarRatt('),html.indexOf('function delSvarRattBas('));
  assert.ok(d.indexOf('utanPerLed(')>d.indexOf('if(delSvarRattBas(anv,facit,enhet,tol,t,idx,format)) return true;'));
});
test('Riktning med ord godtas när svarsraden skriver samma riktning vid samma belopp',()=>{
  for(const [svar,f,rad,vantat] of [
    ['3,6 m/s åt vänster',-3.6,'−3,6 m/s, alltså 3,6 m/s åt vänster.','-3,6 m/s'],['16 Ns till vänster',-16,'−16 Ns, alltså 16 Ns åt vänster.','-16 Ns'],
    ['13 N neråt',-13,'−13 N (13 N nedåt).','-13 N'],['0,049 m under jämviktsläget',-.0489,'Vikten är 0,049 m under jämviktsläget.','-0,049 m'],
    ['1,1 m/s mot strömmen',1.1,'1,1 m/s mot strömmen','1,1 m/s'],['5,0 m/s österut',5,'5,0 m/s österut.','5,0 m/s'],['5 N åt höger',5,'5,0 N åt höger.','5 N'],['8 % minskning',-8,'Arean minskar med 8 %.','-8 %'],['1 % lägre',-1,'Nej, priset är 1 % lägre än från början.','-1 %'],
    ['förlust på 5 kr',-5,'en förlust på 5 kr per lott i genomsnitt','-5 kr'],['sjunker med 0,052 °C/s',-.052,'\\(-0{,}052\\) °C/s, det vill säga temperaturen sjunker med 0,052 °C per sekund.','-0,052 °C/s']])
    assert.equal(c.svarMedRiktning(svar,f,s(rad)),vantat,svar);
});
test('Fel riktning och svar utan riktning ändras inte',()=>{
  for(const [svar,f,rad] of [['3,6 m/s åt höger',-3.6,'−3,6 m/s, alltså 3,6 m/s åt vänster.'],['3,6 m/s',-3.6,'−3,6 m/s, alltså 3,6 m/s åt vänster.'],
    ['5,0 m/s västerut',5,'5,0 m/s österut.'],['3 m/s åt höger',-3,'−3 m/s, om åt höger är positiv riktning.'],['8 % minskning',8,'Ökningen är 8 %.'],['8 % ökning',-8,'Arean minskar med 8 %.'],['-3,6 m/s åt vänster',-3.6,'3,6 m/s åt vänster.']])
    assert.equal(c.svarMedRiktning(svar,f,s(rad)),null,svar);
});
test('Facits egen svarsrad godtas som svar',()=>{
  const r=(svar,rad,extra)=>c.arFacitsSvarsrad(svar,{...s(rad),...extra},0);
  for(const [svar,rad] of [['a^8','\\(a^8\\)'],['2^19','\\(2^{19}\\)'],['P(X<1) = 1/2','\\(P(X\\lt1)=\\frac12\\).'],['T_10≈23,38','\\(T_{10}\\approx23{,}38\\)'],['37/520 ≈ 7,1 %','\\(\\frac{37}{520}\\approx7{,}1\\) %']])
    assert.equal(r(svar,rad),true,svar);
  for(const [svar,rad] of [['a^7','\\(a^8\\)'],['8','\\(a^8\\)'],['2^1','\\(2^{19}\\)'],['','']])assert.equal(r(svar,rad),false,svar);
  const flera={s:s('3').s+s('12').s,rättSvar:[3,12]};
  assert.equal(c.arFacitsSvarsrad('12',flera,1),true);assert.equal(c.arFacitsSvarsrad('12',flera,0),false);
});
test('Ett fysikfacit på 0,20 lagras som 0.2 men läses med minst två siffror',()=>{
  assert.match(html,/const fd=Math\.max\(2,String\(Math\.abs\(facit\)\)/);
});
