'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const c=vm.createContext({arAlt:()=>false});
vm.runInContext(html.slice(html.indexOf('const SVAR_ORD='),html.indexOf('function taggatAntalSvar(')),c);
for(const name of ['metadataForDel','expandGameTask','nastlat','faltVarde','faltFlagga','svarsPlan',
  'autoPerDel','expectedAnswersForTask','taggatAntalSvar','subtaskLetters','answerLayout',
  'arTecken']){ // arTecken: svarstypen teckentabell (de8804b), anropas av expectedAnswersForTask
  const start=html.indexOf(`function ${name}(`);
  assert.ok(start>=0,`Saknar ${name}`);
  vm.runInContext(html.slice(start,html.indexOf('\n}',start)+2),c);
}
function bank(file){const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);return Object.values(ctx.window).find(Array.isArray);}
const ma3=bank('uppgiftermato1.js'),ma5=bank('uppgiftermatf1.js');
const cards=id=>c.expandGameTask(ma3.find(q=>q.id===id));
const plain=x=>JSON.parse(JSON.stringify(x));

test('Heluppgiftens gaslagssvar använder rätt alternativ för varje del',()=>{
  const q=bank('uppgifter.js').find(q=>q.id==='6.21');
  const plan=c.svarsPlan(q);
  assert.ok(Math.abs(plan.delar[0].svar273[0]-150*333/293)<1e-12);
  assert.ok(Math.abs(plan.delar[1].svar273[0]-100*(333/293-1))<1e-12);
  assert.notEqual(plan.delar[0].svar273[0],plan.delar[1].svar273[0]);
  const nullFirst=c.svarsPlan(bank('uppgifter.js').find(q=>q.id==='6.4'));
  assert.equal(nullFirst.delar[0].svar273[0],null);
  assert.ok(nullFirst.delar[1].svar273[0]>0);
  const nested=c.svarsPlan({rättSvar:[[10,20],30],rättSvar273:[[11,21],31],självrättning:true});
  assert.deepEqual(plain(nested.delar.map(d=>d.svar273)),[[11,21],[31]]);
});

test('Ma2 3.158 har två namngivna numeriska vinkelfält utan LaTeX-krav',()=>{
  const q=bank('uppgifterma2.js').find(q=>q.id==='3.158');
  const layout=c.answerLayout(q);
  assert.equal(layout.n,2);assert.equal(layout.ordnad,true);
  assert.deepEqual(plain(q.rättSvar),[90,180-34-90]);
  assert.deepEqual(plain(q.svarEtiketter),['Vinkel ACB','Vinkel ABC']);
  assert.deepEqual(plain(q.svarEnhet),['°','°']);
  assert.deepEqual(plain(q.svarFormat),['numeriskt','numeriskt']);
});

test('Grafuppgiften 2.374 har tre självständiga kort utan gemensamt facit',()=>{
  const parts=cards('2.374');
  assert.equal(parts.length,3);
  assert.deepEqual(plain(parts[0].rättSvar),[-1,1]);
  assert.equal(c.answerLayout(parts[0]).n,2);
  assert.equal(parts[0].svarsstruktur,'mängd');
  for(const q of parts){assert.match(q.t,/<svg/);assert.ok(q.s&&q.ledtrad);}
  assert.doesNotMatch(parts[0].s,/maximipunkt|minimipunkt|växande|avtagande/);
  assert.doesNotMatch(parts[1].s,/maximipunkt|minimipunkt/);
  assert.equal(parts[1].självrättning,false);
  assert.equal(parts[2].självrättning,false);
});

test('2.562 använder uttrycksrättning som godtar en funktionsetikett',()=>{
  const q=ma3.find(q=>q.id==='2.562');
  assert.equal(q.svarFormat,'uttryck');
  assert.equal(q.rättSvar,'e^x+e');
  assert.equal(c.answerLayout(q).n,1);
});

test('Ma2 2.146 b har en symmetrilinje som ekvationssvar i ett eget kort',()=>{
  const q=bank('uppgifterma2.js').find(q=>q.id==='2.146');
  const [a,b,last]=c.expandGameTask(q);
  assert.equal(c.answerLayout(a).n,2);
  assert.equal(c.answerLayout(b).n,1);
  assert.equal(c.answerLayout(last).n,2);
  const roots=q.rättSvar[0].map(Number);
  assert.equal(b.rättSvar,`x=${(roots[0]+roots[1])/2}`);
  assert.match(b.t,/symmetrilinjens ekvation/);
  // 2026-12-17: texten omskriven i språkpasset; svarsfältet visar x= själv, så x=\ldots står inte längre i frågan.
  assert.match(b.s,/x=1/);
  assert.doesNotMatch(b.s,/Minimipunkten/);
});
test('Rapporterade mittpunktsuppgifter visar namngivna koordinatfält i rätt ordning',()=>{
  const ma2=bank('uppgifterma2.js');
  for(const [id,expected] of [['3.184',[-1,3]],['3.343',[7,5]]]){
    const q=ma2.find(q=>q.id===id),layout=c.answerLayout(q);
    assert.equal(layout.n,2);
    assert.deepEqual(plain(q.rättSvar),expected);
    assert.deepEqual(plain(q.svarEtiketter),['x-koordinat','y-koordinat']);
    // 2026-12-17: texten omskriven i språkpasset; fälten har etiketterna x-koordinat och y-koordinat, så instruktionen om fältens ordning behövs inte.
  }
});
test('Rotekvationen 2.70 har ett rent numeriskt rättningsvärde för sin enda giltiga rot',()=>{
  const q=bank('uppgifterma2.js').find(q=>q.id==='2.70');
  const x=q.rättSvar;
  assert.equal(typeof x,'number');
  assert.ok(x>=1);
  assert.ok(Math.abs(Math.sqrt(x+7)-(x-1))<1e-12);
  assert.equal(q.svarFormat,'numeriskt');
  assert.equal(c.answerLayout(q).n,1);
});

test('Ma2-geometrins delkort får egna facit och kan lösas utan föregående del',()=>{
  const ma2=bank('uppgifterma2.js');
  const geometryCards=id=>c.expandGameTask(ma2.find(q=>q.id===id));
  for(const id of ['3.03','3.05']){
    const [a,b]=geometryCards(id);
    assert.ok(a.s&&b.s,id);
    assert.notEqual(a.s,b.s,id);
  }
  assert.doesNotMatch(geometryCards('3.03')[0].s,/32/);
  assert.doesNotMatch(geometryCards('3.03')[1].s,/58/);
  assert.match(geometryCards('3.145')[1].t,/höjd är 6/);
  assert.match(geometryCards('3.177')[1].t,/0,4/);
  assert.match(geometryCards('3.181')[1].t,/x=30/);
  const centralAngle=geometryCards('3.417')[1];
  assert.match(centralAngle.t,/58/);
  assert.equal(centralAngle.traningsniva,1);
  assert.equal(Number(centralAngle.rättSvar),116);
});
test('Ma2-geometrins gemensamma figurer finns på vart och ett av delkorten',()=>{
  const ma2=bank('uppgifterma2.js');
  for(const id of ['3.132','3.145','3.151','3.175','3.176','3.177','3.181']){
    for(const card of c.expandGameTask(ma2.find(q=>q.id===id)))assert.match(card.t,/<svg\b/,`${id}: ${card.id}`);
  }
});

test('1.19 b frågar bara efter f(2) och har ett självrättande svarsfält',()=>{
  const [a,b]=cards('1.19');
  assert.equal(a.rättSvar,3);assert.equal(b.rättSvar,1);
  assert.equal(c.answerLayout(b).n,1);
  assert.equal(c.expectedAnswersForTask(b).auto,true);
  assert.equal(b.manuellKomplettering,false);
  assert.equal(b.svarFormat,'numeriskt');
});
test('Samma fel i 1.02 och 1.32 rättas utan att blanda delar eller facit',()=>{
  const [a,b]=cards('1.02');
  assert.equal(a.rättSvar,6);assert.equal(b.rättSvar,2);
  assert.equal(c.answerLayout(a).n,1);assert.equal(c.answerLayout(b).n,1);
  const [roots,interval]=cards('1.32');
  assert.deepEqual(plain(roots.rättSvar),[-1,3]);
  assert.equal(c.answerLayout(roots).n,2);
  assert.equal(interval.rättSvar,'x<-1 eller x>3');
  assert.match(interval.t,/Bestäm alla/);
  assert.equal(c.answerLayout(interval).n,1);
  assert.deepEqual(plain(roots.svarFormat),['numeriskt','numeriskt']);
});
test('Originalbladets manuellbedömda c-del finns kvar',()=>{
  for(const id of ['1.02','1.19','1.32']){
    const q=ma3.find(q=>q.id===id);
    assert.equal(q.rättSvar.length,3);
    assert.deepEqual(plain(q.självrättning),[true,true,false]);
    assert.deepEqual(plain(q.manuellKomplettering),[false,false,true]);
    assert.match(q.t,/c\)/);
  }
});
test('Intervallfrågorna ber om alla x-värden som rättaren förväntar sig',()=>{
  for(const id of ['1.27','1.32']){
    const q=ma3.find(q=>q.id===id);
    assert.match(q.t,/Bestäm alla/);
    assert.match(c.expandGameTask(q)[1].t,/Bestäm alla/);
    assert.doesNotMatch(q.t,/Bestäm ett intervall/);
  }
});
test('Delens etikett fungerar även när spelkorten börjar med b eller visas i annan ordning',()=>{
  const q={id:'test',svarEtiketter:['a','b','c'],rättSvar:[10,20,30],
    självrättning:[true,false,true],svarFormat:['heltal','uttryck','numeriskt'],
    tolerans:[0,0.1,0.2],rättSvar273:[11,null,31],svarEnhet:['m','s','N'],manuellKomplettering:[false,true,false],
    traningsniva:[1,2,3],arbetsinsats:[1,2,3],spelDelning:'deluppgifter',
    spelDelar:[{etikett:'c',t:'c'},{etikett:'b',t:'b'}]};
  const [last,middle]=c.expandGameTask(q);
  assert.equal(last.rättSvar,30);assert.equal(last.svarEnhet,'N');assert.equal(last.tolerans,0.2);
  assert.equal(last.rättSvar273,31);assert.equal(middle.rättSvar273,null);
  assert.equal(last.traningsniva,3);assert.equal(last.arbetsinsats,3);
  assert.equal(middle.rättSvar,20);assert.equal(middle.självrättning,false);
  assert.equal(middle.manuellKomplettering,true);
});
test('Gaslagens alternativa temperatursvar följer rätt delkort utan att ändra facit',()=>{
  const q=bank('uppgifter.js').find(q=>q.id==='6.38');
  const cards=c.expandGameTask(q);
  assert.deepEqual(plain(cards.map(x=>x.rättSvar)),[310.15,255.15,-78.15]);
  assert.deepEqual(plain(cards.map(x=>x.rättSvar273)),[310,255,-78]);
  for(const card of cards){
    assert.equal(c.answerLayout(card).n,1);
    assert.equal(c.expectedAnswersForTask(card).auto,true);
  }
});
test('Oförändrad delning med nästlade svar och metadata utan etiketter',()=>{
  const q={id:'test',rättSvar:[[2,3],4],självrättning:[true,true],
    svarFormat:[['heltal','heltal'],'numeriskt'],spelDelning:'deluppgifter',
    spelDelar:[{t:'a'},{t:'b'}]};
  const [a,b]=c.expandGameTask(q);
  assert.deepEqual(plain(a.rättSvar),[2,3]);assert.equal(b.rättSvar,4);
  assert.equal(c.answerLayout(a).n,2);assert.equal(c.answerLayout(b).n,1);
});
test('Variabelnamn i svarsetiketter ska inte förväxlas med delarnas a/b/c',()=>{
  for(const [file,id,expected] of [['uppgifterma1.js','1.20','4a-8'],
    ['uppgifterma2.js','2.261',23.21],['uppgifterma2.js','2.463',3]]){
    const q=bank(file).find(q=>q.id===id);
    const r=c.expandGameTask(q)[0].rättSvar; // 2.261 har nu det oavrundade värdet 23,2079…
    if(typeof expected==='number') assert.ok(Math.abs(r-expected)<0.01,id); else assert.equal(r,expected,id);
  }
});
test('Ma2 2.164 har en rotmängd för p och ett separat numeriskt svar för q',()=>{
  const q=bank('uppgifterma2.js').find(q=>q.id==='2.164');
  const pairs=[];
  for(let a=-36;a<=36;a++)for(let b=a+1;b<=36;b++){
    if(b-a===5&&a*b===36)pairs.push([a,b]);
  }
  const ps=pairs.map(([a,b])=>-(a+b)).sort((a,b)=>a-b);
  assert.deepEqual(String(q.rättSvar[0]).split(',').map(Number).sort((a,b)=>a-b),ps);
  assert.ok(pairs.every(([a,b])=>a*b===q.rättSvar[1]));
  assert.deepEqual(plain(q.svarEtiketter),['p','q']);
  assert.deepEqual(plain(q.svarFormat),['lösningsmängd','numeriskt']);
  const layout=c.answerLayout(q);
  assert.equal(layout.n,2);assert.equal(layout.ordnad,true);
  assert.deepEqual(plain(layout.delAuto),[true,true]);
  assert.doesNotMatch(q.s,/4\{,\}9/,'Rötterna 4 och 9 får inte se ut som decimaltalet 4,9');
});
test('1.124 bevaras som läraruppgift utan omöjlig självrättning',()=>{
  const q=ma3.find(q=>q.id==='1.124');
  assert.equal(q.spel,false);assert.equal(q.självrättning,false);
  assert.equal(c.expectedAnswersForTask(q).auto,false);
  assert.match(q.t,/Formulera villkoret med ett gränsvärde/); // 2026-12-17: texten omskriven i språkpasset; 
  assert.match(q.s,/\\lim_/);
});
test('Numeriska termer har flera_delar och ordnade svar för Enter-flödet',()=>{
  for(const id of ['1.29','1.33','2.74','2.108','2.174']){
    const q=ma5.find(q=>q.id===id);
    assert.equal(q.svarstyp,'flera_delar',id);
    assert.equal(c.answerLayout(q).ordnad,true,id);
    assert.equal(c.answerLayout(q).n,q.rättSvar.length,id);
  }
});
test('Räknare tillåts för de granskade rekursionsuppgifterna',()=>{
  for(const id of ['2.466','2.469','2.74','2.108','2.130','2.173','2.174','2.177','2.201','2.202'])
    assert.equal(ma5.find(q=>q.id===id).miniräknare,true,id);
});

test('Fysikrapport 5.133 a visar bara givna massor och hastighet',()=>{
  const [a,b,c]=cxtPhysicsCards('5.133');
  assert.match(a.t,/1500 kg/);assert.match(a.t,/800 kg/);assert.match(a.t,/25 m\/s/);
  assert.doesNotMatch(a.t,/22 kW|60 m|broms/);
  assert.equal(a.rättSvar,(1500+800)*25);
  assert.equal(b.rättSvar,22000/25);
  assert.equal(c.rättSvar,(1500+800)*25**2/2/60);
  assert.equal(c.tolerans,0.005);
  // 2026-12-17: texten omskriven i språkpasset; KG jämför svar utan uttalad precision med facit avrundat till elevens precision.
});
test('Fysikrapport 5.575 får separata givna data och metoder för varje del',()=>{
  const [a,b,last]=cxtPhysicsCards('5.575');
  assert.match(a.t,/120 W/);assert.match(a.t,/4,0 m\/s/);assert.doesNotMatch(a.t,/60 kg|4,0°/);
  assert.equal(a.rättSvar,120/4);
  assert.match(b.t,/30 N/);assert.match(last.t,/30 N/);
  const gravity=60*9.82*Math.sin(4*Math.PI/180);
  assert.ok(Math.abs(b.rättSvar-(30+gravity)*3)<1e-9);
  assert.ok(Math.abs(last.rättSvar-(30/4**2*3**2+gravity)*3)<1e-9);
});
test('Fysikrapport 6.506 d anger klotform och hela massan som heliumet ska bära',()=>{
  const d=cxtPhysicsCards('6.506')[3];
  assert.match(d.t,/klotformad/);assert.match(d.t,/hölje, korg och nät/i);assert.match(d.t,/196 kg/);
  const expected=Math.cbrt(3*(7700+196)/(4*Math.PI*(1.29-.179)));
  assert.ok(Math.abs(d.rättSvar-expected)<1e-9);
});
test('Bollstudsens golvimpuls inkluderar tyngdkraftens impuls under kontakten',()=>{
  const [impulse,force]=cxtPhysicsCards('5.386');
  const change=1.2*(2.1-(-5.2));
  const floorImpulse=change+1.2*9.82*0.020;
  assert.ok(Math.abs(impulse.rättSvar-floorImpulse)<1e-10);
  // Del b är ett fristående kort med den uttryckligen givna impulsen 9,00 Ns.
  assert.ok(Math.abs(force.rättSvar-9.00/0.020)<1e-10);
  assert.ok(impulse.rättSvar>change);
  assert.match(force.t,/9,00 Ns/);
  assert.match(force.t,/20,0 ms/);
  assert.equal(impulse.svarEnhet,'Ns');
  assert.equal(force.svarEnhet,'N');
});
test('Batterikortet och handens bromskort innehåller givna data från sina egna delar',()=>{
  const battery=cxtPhysicsCards('8.465')[1];
  assert.match(battery.t,/90 Ah/);assert.match(battery.t,/24 timmar/);
  assert.equal(battery.rättSvar,90/24);
  assert.equal(c.answerLayout(battery).n,1);
  const hand=cxtPhysicsCards('5.515')[3];
  assert.match(hand.t,/7,0 kg/);assert.match(hand.t,/10,0 m\/s/);
  assert.match(hand.t,/2,00 cm/);
  assert.equal(hand.rättSvar,7*10**2/(2*.02));
});
test('Rekylkort anger samma hastighetsreferens som rörelsemängdsberäkningen',()=>{
  const [pistol,boat]=cxtPhysicsCards('5.412');
  // 2026-12-17: texten omskriven i språkpasset; ”mätt från marken/bryggan/skeppet” togs bort 2026-11-17 (läroboksspråk); svaren räknas som förut.
  assert.ok(Math.abs(pistol.rättSvar-.03*175/3)<1e-10);
  assert.ok(Math.abs(boat.rättSvar-5.3*10/59)<1e-10);
  const astronaut=cxtPhysicsCards('5.423')[0];
  assert.match(astronaut.t,/8,00 m\/s/);
  assert.ok(Math.abs(astronaut.rättSvar-12*8/75)<1e-10);
});
test('Friktion, nedsänkt is och solpanelernas återbetalning kan lösas från egna delkort',()=>{
  const friction=cxtPhysicsCards('5.514')[1];
  assert.match(friction.t,/1250 kg/);
  assert.match(friction.t,/4,24 kN/);
  assert.ok(Math.abs(friction.rättSvar-4240/(1250*9.82))<friction.tolerans);
  const ice=cxtPhysicsCards('6.483')[1];
  assert.match(ice.t,/0,90 kg/);
  // Densiteterna står i kgInstruktion, som Kunskapsgymmet lägger till i texten när banken laddas (kgInstruktionerIn).
  const iceText=ice.t+(bank('uppgifter.js').find(q=>q.id==='6.483').spelDelar[1].kgInstruktion||'');
  assert.match(iceText,/917 kg\/m³/);
  assert.match(iceText,/1\s?000 kg\/m³/);
  assert.ok(Math.abs(ice.rättSvar-1000*(.90/917)*9.82)<1e-10);
  const panels=cxtPhysicsCards('5.600')[3];
  assert.match(panels.t,/2600 kWh (el )?per år/);
  assert.match(panels.t,/64 000 kr/);
  assert.match(panels.t,/0,95 kr\/kWh/);
  assert.ok(Math.abs(panels.rättSvar-64000/(2600*.95))<1e-10);
});
test('Värmekorten använder samma svarsenheter som självrättningen',()=>{
  const [mass,energy,time]=cxtPhysicsCards('7.36');
  // 2026-12-17: texten omskriven i språkpasset; enheten visas efter svarsfältet, så ”Svara i …” togs bort.
  assert.equal(mass.svarEnhet,'kg');
  assert.equal(energy.svarEnhet,'kJ');
  assert.equal(time.svarEnhet,'min');
  assert.match(time.t,/868 320 J|868,3 kJ/);assert.doesNotMatch(time.t,/1005|12 m³/);
});
function cxtPhysicsCards(id){return c.expandGameTask(bank('uppgifter.js').find(q=>q.id===id));}

test('Elektroskopet behåller rätt svar och nivå när b utelämnas från spelet',()=>{
 const original=bank('uppgifter.js').find(q=>q.id==='8.73');
 const parts=cxtPhysicsCards('8.73');
 assert.equal(parts.length,2);
 assert.deepEqual(plain(parts.map(q=>q.rättSvar)),[original.rättSvar[0],original.rättSvar[2]]);
 assert.deepEqual(plain(parts.map(q=>q.traningsniva)),[2,1]);
 assert.ok(parts.every(q=>q.självrättning===true));
 assert.match(parts[0].t,/oladdat/);
 assert.match(parts[0].t,/vilken laddning/);
 assert.match(parts[1].t,/tas bort/);
});

test('Coulombkort prövar riktning och belopp med rätt svarmetadata',()=>{
 for(const id of ['8.57','8.74']){
  const [direction,magnitude]=cxtPhysicsCards(id);
  assert.equal(direction.svarstyp,'alternativ');
  assert.equal(direction.traningsniva,1);
  assert.equal(magnitude.svarEnhet,'N');
  assert.equal(magnitude.traningsniva,2);
  assert.ok(c.expectedAnswersForTask(magnitude).auto);
 }
 const [direction,magnitude]=cxtPhysicsCards('8.68');
 assert.equal(direction.svarstyp,'alternativ');
 assert.equal(direction.traningsniva,2);
 assert.equal(magnitude.svarEnhet,'µN');
 assert.equal(magnitude.traningsniva,3);
 const cards=cxtPhysicsCards('8.21');
 assert.equal(cards.length,3);
 assert.ok(cards.every(x=>x.självrättning===true));
 assert.equal(cards[2].rättSvar,bank('uppgifter.js').find(q=>q.id==='8.21').rättSvar[2]);
 assert.equal(cxtPhysicsCards('8.23')[2].svarstyp,'alternativ');
});


test('Mato1:s reviderade tangent, exponentialfunktion och integral har korrekta svarsfält',()=>{
 for(const [id,values]of [['2.254',[2,1]],['2.309',[2,2]],['3.481',[1,2]]]){
  const qs=cards(id);assert.equal(qs.length,2);
  qs.forEach((q,i)=>{assert.equal(q.traningsniva,values[i]);assert.equal(c.answerLayout(q).n,1);assert.equal(c.expectedAnswersForTask(q).auto,true);assert.equal(c.answerLayout(q).blandad,false);});
 }
 assert.deepEqual(plain(cards('3.481').map(q=>q.manuellKomplettering)),[false,false]);
 assert.deepEqual(plain(cards('2.254').map(q=>q.rättSvar)),['6e^(2x)+5e^(-x)',11]);
 assert.deepEqual(plain(cards('2.309').map(q=>q.rättSvar)),[9,'y=9x-16']);
});

test('Namngivna fysikstorheter behåller ordning och etiketter efter delning',()=>{
 const fy1=bank('uppgifter.js');
 for(const [id,index,labels,answers] of [
  ['8.49',1,['200 Ω','400 Ω'],[3,6]],
  ['8.103',1,['R₁','R₂'],[4,8]],
  ['8.117',1,['Laddaren','Batteriet','Resistorn'],[1.4,1.2,.2]],
  ['8.144',2,['A','B'],[10,0]],
  ['8.149',2,['Pluspol','Minuspol'],[4,-8]],
  ['8.150',3,['A','B','C'],[0,-5,-12]],
 ]){
  const part=c.expandGameTask(fy1.find(q=>q.id===id))[index];
  assert.deepEqual(plain(part.rättSvar),answers,id);
  assert.deepEqual(plain(part.svarEtiketter),labels,id);
  assert.equal(c.answerLayout(part).ordnad,true,id);
  assert.equal(c.answerLayout(part).n,answers.length,id);
 }
 // Övriga rotmängder ska fortsätta godta valfri ordning.
 assert.equal(cards('2.374')[0].svarsstruktur,'mängd');
});

test('Elastisk stöt definieras av rörelseenergin utan ett andra sant alternativ',()=>{
 const q=bank('uppgifter.js').find(q=>q.id==='5.364');
 const correct=q.alternativ.filter(a=>a.ratt);
 assert.equal(correct.length,1);
 assert.match(correct[0].txt,/rörelseenergin/);
 assert.ok(!q.alternativ.some(a=>!a.ratt&&a.txt==='Rörelsemängden bevaras.'));
 assert.match(q.alternativ[3].txt,/Varje boll/);
 assert.match(q.alternativ[3].kommentar,/sammanlagda/);
});

test('Ett fristående korts uttryckliga metadata går före huvuduppgiftens',()=>{
 const task={id:'prov',rättSvar:[100,200],självrättning:[true,false],tolerans:[1,2],svarEnhet:['N','N'],svarFormat:['numeriskt',null],manuellKomplettering:true,svarEtiketter:['a','b'],spelDelning:'deluppgifter',spelDelar:[
  {etikett:'a',t:'Eget mellanresultat',rättSvar:101,tolerans:.1,svarEnhet:'µN',svarFormat:'numeriskt',självrättning:true,manuellKomplettering:false},
  {etikett:'b',t:'Två egna värden',rättSvar:[3,4],tolerans:[.01,.02],svarEnhet:['V','A'],svarFormat:['numeriskt','numeriskt'],självrättning:true,svarsstruktur:'ordnad',svarEtiketter:['Spänning','Ström']}
 ]};
 const[a,b]=c.expandGameTask(task);assert.equal(a.rättSvar,101);assert.equal(a.tolerans,.1);assert.equal(a.svarEnhet,'µN');assert.equal(a.manuellKomplettering,false);
 assert.deepEqual(plain(b.rättSvar),[3,4]);assert.equal(b.svarsstruktur,'ordnad');assert.equal(c.answerLayout(b).n,2);assert.equal(c.answerLayout(b).ordnad,true);assert.equal(b.självrättning,true);
 assert.deepEqual(plain(task.rättSvar),[100,200]);
});

test('Namngivna Ma2-delkort bevarar fältordningen även efter uppdelning',()=>{
  const ma2=bank('uppgifterma2.js');
  for(const [id,index,labels] of [['2.711',0,['a','b','c']],['2.711',1,['E(3)','Q(3)']],
    ['2.407',0,['a','b']],['2.436',2,['x-koordinat','y-koordinat']],
    ['1.313',1,['Lådans vikt (kg)','Bokens vikt (kg)']],['2.707',0,['Biljettpris (kr)','Biljettintäkt (kr)']],
    ['2.718',0,['k','x-koordinat','y-koordinat']],['2.141',1,['x-koordinat','y-koordinat']],
    ['2.146',2,['x-koordinat','y-koordinat']],['4.299',1,['Alva (s)','Bea (s)']],
    ['4.302',0,['Medelvärde','Standardavvikelse']],['4.302',1,['Medelvärde','Standardavvikelse']]]){
    const q=c.expandGameTask(ma2.find(t=>t.id===id))[index],layout=c.answerLayout(q);
    assert.equal(layout.ordnad,true,id);assert.equal(layout.n,labels.length,id);
    assert.deepEqual(plain(q.svarEtiketter),labels,id);
  }
  // Rotlistor måste fortfarande tillåta omvänd ordning.
  assert.equal(c.answerLayout(c.expandGameTask(ma2.find(t=>t.id==='2.04'))[0]).ordnad,false);
});
test('Ma2 4.95 c visar sin egen figur och procentdata på nivå 1',()=>{
  const q=c.expandGameTask(bank('uppgifterma2.js').find(t=>t.id==='4.95'))[2];
  assert.equal(q.rättSvar,80);assert.equal(q.svarEnhet,'%');assert.equal(q.traningsniva,1);
  assert.match(q.t,/<svg/);assert.match(q.t,/10 %/);assert.match(q.s,/100-10-10/);
  assert.equal(c.answerLayout(q).n,1);
});

test('Ma2 yttervinklar utan namngiven ordning är svarsmängder',()=>{
 const ma2=bank('uppgifterma2.js');for(const [id,n] of [['3.172',2],['3.173',3]]){const q=ma2.find(t=>t.id===id),layout=c.answerLayout(q);assert.equal(layout.n,n,id);assert.equal(layout.ordnad,false,id);assert.equal(layout.flersvar,true,id)}
 for(const id of ['3.181','3.197']){const q=ma2.find(t=>t.id===id);assert.equal(c.answerLayout(q).ordnad,true,id)}
});
