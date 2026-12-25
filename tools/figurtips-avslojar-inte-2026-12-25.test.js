// En figurs <title> visas när man pekar på figuren och kunde avslöja avläsningen (2026-12-25). Skärmläsare får texten från aria-label.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const start=html.indexOf('function taBortFigurtips('), kod=html.slice(start,html.indexOf('\n}',start)+2);

test('rutan tas bort varje gång en uppgift eller ett facit visas',()=>{
  const r=html.slice(html.indexOf('function renderMath('),html.indexOf('const ENHET_EFTER_TAL='));
  assert.match(r,/taBortFigurtips\(root\);/);
  let valt='',bort=0;
  const rot={querySelectorAll:v=>{valt=v;return [{remove:()=>bort++},{remove:()=>bort++}];}};
  vm.runInNewContext(kod+';taBortFigurtips',{})(rot);
  assert.equal(bort,2);
  assert.equal(valt,"svg[role='img'][aria-label]:not([aria-label=''])>title");
});
test('varje figur med title har samma text i aria-label, så inget går förlorat',()=>{
  const fel=[];
  for(const f of ['uppgifter','uppgifter2','uppgifterma1','uppgiftermatf1','uppgiftermato1','uppgiftermato2']){
    const w={};new Function('window',fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8'))(w);
    for(const q of Object.values(w).find(Array.isArray)) if(!q.historisk) for(const m of String(q.t).matchAll(/<svg\b([^>]*)>\s*<title>([^<]*)<\/title>/g)){
      const namn=(m[1].match(/aria-label="([^"]+)"/)||[])[1];
      if(namn&&(!/role="img"/.test(m[1])||namn!==m[2])) fel.push(`${f} ${q.id}`); // utan aria-label får title vara kvar
    }
  }
  assert.deepEqual(fel,[]);
});
