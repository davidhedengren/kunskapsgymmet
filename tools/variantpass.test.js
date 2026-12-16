'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {välj} = require('../passvariation');
const kort = (id, verb, familj='pris') => ({ id:String(id), t:verb+' för '+id+' kr.', omr:'index', familj });
const bank = [kort(1,'Jämför'),kort(2,'Tolka'),kort(3,'Beräkna'),kort(4,'Jämför'),kort(5,'Tolka'),
  kort(6,'Beräkna'),kort(7,'Rita','graf'),kort(8,'Ange')];

test('respekterar de tre senaste mallarna även vid passbyte med sparad historik',()=>{
  const historik = JSON.parse(JSON.stringify({seq:3,ids:{1:1,2:2,3:3}}));
  assert.deepEqual(välj(bank.slice(3),bank,historik,null),[bank[6]]);
  assert.deepEqual(välj(bank.slice(3),bank,historik,'pris'),bank.slice(6));
  assert.deepEqual(välj(bank.slice(3,6),bank,historik,null),[bank[3]]);
});

test('en enda mall, enstaka kort och tom eller äldre historik fungerar',()=>{
  const enda=[bank[0],bank[3]], sett={ids:{1:3}};
  assert.deepEqual(välj(enda,bank,sett),enda);
  assert.deepEqual(välj([bank[0]],bank,sett),[bank[0]]);
  assert.deepEqual(välj(bank,bank,{}),bank);
  assert.deepEqual(välj(bank,bank,{ids:{borttagen:1}}),bank);
  assert.deepEqual(välj([],bank,sett),[]);
});

test('tre delar av samma uppgift räknas som ett besök och gammal bank påverkar inte ny kurs',()=>{
  const delar=['a','b','c'].map(id=>({...kort('9'+id,'Läs av'),ursprungsId:'9'}));
  const historik={ids:{1:1,'9a':2,'9b':3,'9c':4}};
  const val=[bank[3],bank[4]];
  assert.deepEqual(välj(val,[...bank,...delar],historik),[bank[4]]);
  assert.deepEqual(välj(val,[kort(1,'Tolka'),...val],historik),[bank[3]]);
});

test('varierar metod först efter två lika och släpper aldrig in andra kandidater',()=>{
  const val=[bank[6],bank[7]];
  assert.deepEqual(välj(val,bank,{ids:{1:1}}),val);
  assert.deepEqual(välj(val,bank,{ids:{1:1,2:2}}),[bank[6]]);
  assert.deepEqual(välj(val,bank,{ids:{1:1,2:2}},'pris'),val);
  assert.deepEqual(välj([bank[7]],bank,{ids:{1:1,2:2}}),[bank[7]]);
});


test('likadan inledning får vila även när två frågor söker olika storheter',()=>{
  const xs=['En cyklist kör till skolan. Beräkna tiden.', 'En cyklist kör till affären. Beräkna sträckan.',
    'En simmare tränar i bassängen. Beräkna farten.'].map((t,i)=>({id:String(i),t}));
  assert.deepEqual(välj(xs.slice(1),xs,{ids:{0:1}}),[xs[2]]);
});
