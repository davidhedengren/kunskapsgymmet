// Breda formler bryts på mobilen (2026-12-23). Delningen får aldrig ändra formelns innehåll
// eller dela mitt i en parentes, ett bråk eller ett index.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const rot=path.join(__dirname,'..'),html=fs.readFileSync(path.join(rot,'index.html'),'utf8');
const kod=html.slice(html.indexOf('const FORMELDELARE='),html.indexOf('function brytBredFormel('));
const dela=vm.runInNewContext(kod+';delaFormel');
const bitar=(tex,niva)=>[...dela(tex,niva)];

test('delar vid komma, pil, likhetstecken, plus och minus samt gånger',()=>{
  assert.deepEqual(bitar('a=1,\\qquad b=2',0),['a=1,','b=2']);
  assert.deepEqual(bitar('x^2=4\\quad\\Rightarrow\\quad x=2',1),['x^2=4','\\Rightarrow\\quad x=2']);
  assert.deepEqual(bitar('a=b\\approx3',2),['a','=b','\\approx3']);
  assert.deepEqual(bitar('a+b-c',3),['a','+b','-c']);
  assert.deepEqual(bitar('2\\cdot3',4),['2','\\cdot3']);
});

test('delar inte inne i parenteser, bråk, index eller vid ett tecken framför ett tal',()=>{
  assert.deepEqual(bitar('f(a+b)',3),['f(a+b)']);
  assert.deepEqual(bitar('\\frac{a+b}{c}',3),['\\frac{a+b}{c}']);
  assert.deepEqual(bitar('\\left(a+b\\right)',3),['\\left(a+b\\right)']);
  assert.deepEqual(bitar('\\sum_{n=1}^5',2),['\\sum_{n=1}^5']);
  assert.deepEqual(bitar('-3',3),['-3']);
  assert.deepEqual(bitar('\\cdot-3',3),['\\cdot-3']);
});

test('ingen formel i bankerna ändras av delningen',()=>{
  const rensa=t=>t.replace(/\\q?quad(?![a-zA-Z])|\\ |\s/g,'');
  let antal=0;
  for(const fil of ['uppgifter','uppgifter2','uppgifterma1','uppgiftermatf1','uppgiftermato1','uppgiftermato2']){
    const text=fs.readFileSync(path.join(rot,fil+'.js'),'utf8'),w={};new Function('window',text)(w);
    for(const q of Object.values(w)[0])for(const m of String(q.s||'').matchAll(/\\\[([\s\S]*?)\\\]/g)){
      if(/\\begin|\\\\/.test(m[1]))continue;
      antal++;
      for(let niva=0;niva<5;niva++){
        const d=bitar(m[1],niva);
        assert.equal(rensa(d.join('')),rensa(m[1]),fil+' '+q.id);
        for(const x of d)assert.equal((x.match(/(?<!\\)\{/g)||[]).length,(x.match(/(?<!\\)\}/g)||[]).length,fil+' '+q.id+' '+x);
      }
    }
  }
  assert.ok(antal>40000,String(antal));
});

test('formeln byts inne i samma element, så att framskrivningen hittar den',()=>{
  assert.match(html,/el\.replaceChildren\(\.\.\.ny\.firstElementChild\.childNodes\)/);
  assert.match(html,/if\(formelVakt\) root\.querySelectorAll\("\.katex-display"\)/);
});
