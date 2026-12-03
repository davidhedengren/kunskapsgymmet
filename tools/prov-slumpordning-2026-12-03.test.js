// Områdesordningen i lärarens träningspass ska skilja sig mellan elever (2026-12-03).
// Kör: node tools/prov-slumpordning-2026-12-03.test.js
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split(String.fromCharCode(13)).join('');
const start=src.indexOf('function provValjOmrade(pool){');
assert(start>0,'provValjOmrade finns');
const fn=src.slice(start,src.indexOf('\n}\n',start)+2);

// Fast slumpfrö, så att testet alltid ger samma resultat.
let fro=12345;
const slump=()=>{fro=(fro*1103515245+12345)%2147483648;return fro/2147483648;};
const matte=Object.create(Math,{random:{value:slump}});

function elev(n,antal,kan={},traff={}){
  const omraden=Array.from({length:n},(_,k)=>'o'+k),d={omr:{}};
  const c={Math:matte,state:{prov:{id:1,omraden,antal},lastArea:null},
    ensureCourseProfile:()=>({areas:kan}),provLokal:()=>d,provKlara:()=>0,mastery:(a,o)=>a[o]??.3};
  vm.createContext(c);vm.runInContext(fn,c);
  const pool=omraden.map(omr=>({omr})),ut=[];
  for(let k=0;k<antal;k++){
    const o=c.provValjOmrade(pool);
    ut.push(o);d.omr[o]=d.omr[o]||{f:0,r:0};d.omr[o].f++;
    if(slump()<(traff[o]??.7))d.omr[o].r++;
    c.state.lastArea=o;
  }
  return ut;
}
const N=600,antalAv=(e,o)=>e.filter(x=>x===o).length;
for(const n of [2,3,6,10]){
  const E=Array.from({length:N},()=>elev(n,30));
  for(let k=0;k<n;k++){
    const andel=E.filter(e=>e[0]==='o'+k).length/N;
    assert(andel>.5/n&&andel<1.6/n,`${n} områden: o${k} först för ${(100*andel).toFixed(0)} %`);
  }
  assert(E.every(e=>new Set(e).size===n),`${n} områden: alla områden kommer med`);
  const upprep=E.reduce((s,e)=>s+e.filter((x,k)=>k&&x===e[k-1]).length,0)/N/29;
  if(n>2)assert(upprep<.1,`${n} områden: samma område två gånger i rad ${upprep}`);
}
const S=Array.from({length:N},()=>elev(4,30,{o0:.1,o1:.9,o2:.5,o3:.5},{o0:.4,o1:.95}));
const snitt=o=>S.reduce((s,e)=>s+antalAv(e,o),0)/N;
assert(snitt('o0')>snitt('o1')+1,`svagt område oftare: ${snitt('o0')} mot ${snitt('o1')}`);
console.log(`OK – svagt område ${snitt('o0').toFixed(1)}, starkt ${snitt('o1').toFixed(1)} av 30 uppgifter`);
