/* Urval inom redan vald nivå. Inga nya elevdata: sedda.ids omfattar även föregående pass. */
(function (rot, bygg) {
  if (typeof module === 'object' && module.exports) module.exports = bygg(require('./tools/variantnyckel.js'));
  else rot.Passvariation = bygg(rot.Variantnyckel);
})(globalThis, function (variant) {
  'use strict';
  const nycklar = new WeakMap(), register = new WeakMap();
  function mall(kort) {
    if (!kort.t) return null;
    const gammal = nycklar.get(kort);
    if (gammal?.text === kort.t) return gammal.mall;
    const ny = variant.nyckel(kort.t);
    const ord = variant.inledning(kort.t);
    nycklar.set(kort, {text:kort.t, mall:ny, början:ord.length===4 ? ord.join(' ') : null});
    return ny;
  }
  function senaste(bank, sedda) {
    // availableTasks ger en ny lista när bank, kurs eller spår ändras.
    if (!register.has(bank)) register.set(bank, new Map(bank.map(k=>[String(k.id), k])));
    const kort = register.get(bank), resultat = [], använda = new Set();
    const ids = Object.keys(sedda.ids || {}).sort((a,b)=>sedda.ids[b]-sedda.ids[a]);
    for (const id of ids) {
      const t = kort.get(id);
      if (!t) continue;
      const ursprung = t.ursprungsId || t.id;
      if (använda.has(ursprung)) continue;
      använda.add(ursprung);
      resultat.push(t);
      if (resultat.length === 3) break;
    }
    return resultat;
  }

  function välj(kandidater, bank, sedda, fokusFamilj) {
    if (!variant || kandidater.length < 2) return kandidater;
    const senasteKort = senaste(bank, sedda);
    if (!senasteKort.length) return kandidater;
    const mallar = senasteKort.map(mall);
    // Undvik alla tre mallarna om det går. Vid brist får den äldsta komma först.
    let val = kandidater;
    for (const m of mallar) {
      if (!m) continue;
      const andra = val.filter(t=>mall(t)!==m);
      if (andra.length) val = andra;
    }
    // Växla metod efter två likadana när eleven inte har valt just den metoden.
    const [a,b] = senasteKort;
    if (!fokusFamilj && b && a.omr === b.omr && a.omr === val[0].omr) {
      const gemensamma = [].concat(a.familj || []).filter(f=>[].concat(b.familj || []).includes(f));
      if (gemensamma.length) {
        const andra = val.filter(t=>t.familj && ![].concat(t.familj).some(f=>gemensamma.includes(f)));
        if (andra.length) val = andra;
      }
    }
    // Samma inledning kan också signalera samma situation trots olika frågor.
    // Den får bara skilja mellan kvarvarande alternativ.
    const början = nycklar.get(a)?.början;
    if (början && val.length>1) {
      const andra = val.filter(t=>nycklar.get(t)?.början!==början);
      if (andra.length) val = andra;
    }
    return val;
  }
  return {välj};
});
