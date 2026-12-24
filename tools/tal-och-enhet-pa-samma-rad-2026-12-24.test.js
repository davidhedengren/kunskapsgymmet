// Tal och enhet hålls ihop på samma rad när texten visas (2026-12-24). Uppgiftens text ändras inte.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const kod=html.slice(html.indexOf('const ENHET_EFTER_TAL='),html.indexOf('function hallIhopTalen('));
const ihop=vm.runInNewContext(kod+';hallIhopTal'), H='\u00a0', syn=(t,c)=>ihop(t,c).replaceAll(H,'~');

test('siffergrupper och enheter hålls ihop',()=>{
  assert.equal(syn('trycket 1 010 mbar vid 17 °C.'),'trycket 1~010~mbar vid 17~°C.');
  assert.equal(syn('kostar 12 500 000 kr'),'kostar 12~500~000~kr');
  assert.equal(syn('farten 8,0 m/s och massan 0,20 kg'),'farten 8,0~m/s och massan 0,20~kg');
  assert.equal(syn('ökar med 15 % på 2 h'),'ökar med 15~% på 2~h');
  assert.equal(syn('arean 25 cm², 400 kr/månad, 230 V'),'arean 25~cm², 400~kr/månad, 230~V');
});
test('vanliga ord efter ett tal rörs inte',()=>{
  for(const t of ['efter 5 minuter','de 30 eleverna','3 gånger','12 kort','2 stenar','5 hästar','4 uppgifter','7 mil','6 Volvobilar']) assert.equal(syn(t),t);
});
test('i en tabellcell hålls bara siffergrupperna ihop',()=>assert.equal(syn('1 250 kr',true),'1~250 kr'));
test('bara mellanslagen ändras, i alla frågor och facit',()=>{
  let n=0;
  for(const f of ['uppgifter','uppgifter2','uppgifterma1','uppgiftermatf1','uppgiftermato1','uppgiftermato2']){
    const w={};new Function('window',fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8'))(w);
    for(const q of Object.values(w).find(Array.isArray)) for(const s of [q.t,q.s]) if(s){
      const ny=ihop(s); assert.equal(ny.replaceAll(H,' '),s.replaceAll(H,' ')); if(ny!==s) n++; }
  }
  assert.ok(n>5000,`${n}`);
});
test('anropas efter formlerna och hoppar över figurer och formler',()=>{
  const r=html.slice(html.indexOf('function renderMath('),html.indexOf('const ENHET_EFTER_TAL='));
  assert.ok(r.indexOf('renderMathInElement(root')<r.indexOf('hallIhopTalen(root)'));
  assert.match(html,/closest\("svg,\.katex,script,style,textarea,pre,code"\)/);
});
