/* Variantnyckel för uppgifter och Kunskapsgymmet-kort (kvalitetslyftet fas 1, 2026-12-16).
 *
 * En variantnyckel säger vilka uppgifter som är "samma uppgift med nya tal". Den räknas fram
 * ur texten och sparas inte i bankerna, så att språkomskrivningar i andra sessioner aldrig gör
 * den inaktuell. Samma fil fungerar i Node (require) och i webbläsaren (window.Variantnyckel),
 * så att Kunskapsgymmet (fas 3) och Uppgiftslabbet (fas 6) kan räkna nyckeln på samma sätt.
 *
 * Nyckelns delar (se agent/KVALITETSLYFT_2026-12-16.md, fas 1):
 *   mall      textmallen: HTML och figurer bort, tal ersatta med #, mellanrum utjämnade
 *   familj    lösningsmetoden, finns redan i banken (u.familj)
 *   sammanhang (senare) – inte byggd än
 *
 * Funktionerna ändrar aldrig något. De är underlag för granskning och slumpning, inte bevis för
 * att en uppgift måste skrivas om. Höj VERSION om normaliseringen ändras, eftersom sparade
 * elevhistoriker i fas 3 kan bero på nyckelns värde.
 */
(function (rot, fabrik) {
  if (typeof module === 'object' && module.exports) module.exports = fabrik();
  else rot.Variantnyckel = fabrik();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VERSION = 1;
  /* Användarens mått för mallserier (granskningen 2026-12-16): minst tre uppgifter i samma bank
     och område, minst 90 tecken text, ingen tabell eller SVG. */
  const MALLSERIE_MINSTA_LANGD = 90;
  const MALLSERIE_MINSTA_ANTAL = 3;

  const ENTITETER = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", minus: '−', thinsp: ' ', ndash: '–', mdash: '—' };
  function avkodaEntiteter(text) {
    return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (hel, namn) => {
      if (namn[0] === '#') {
        const kod = namn[1] === 'x' || namn[1] === 'X' ? parseInt(namn.slice(2), 16) : parseInt(namn.slice(1), 10);
        return Number.isFinite(kod) ? String.fromCodePoint(kod) : ' ';
      }
      return Object.prototype.hasOwnProperty.call(ENTITETER, namn.toLowerCase()) ? ENTITETER[namn.toLowerCase()] : ' ';
    });
  }

  /* Ren text ur en uppgifts-HTML, som användarens metod: taggar bort, entiteter avkodade,
     mellanrum utjämnade. LaTeX står kvar som text. */
  function renText(html) {
    return avkodaEntiteter(String(html == null ? '' : html)
      .replace(/<svg\b[\s\S]*?<\/svg\s*>/gi, ' ')
      .replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim();
  }

  const harFigurEllerTabell = (html) => /<svg\b|<table\b|<img\b/i.test(String(html == null ? '' : html));

  /* Textmallen. Skillnader mot användarens enklaste metod (tal → markör):
     - tusentalsavgränsare ("1 200", "1\,200") och LaTeX-decimaler ("1{,}5") blir ett enda tal,
     - en figur blir ordet [figur], så att två figuruppgifter med samma text kan jämföras,
     - gemener, så att versaler i början av en mening inte skiljer två varianter åt. */
  function mall(html) {
    const text = avkodaEntiteter(String(html == null ? '' : html)
      .replace(/<svg\b[\s\S]*?<\/svg\s*>/gi, ' [figur] ')
      .replace(/<img\b[^>]*>/gi, ' [figur] ')
      .replace(/<[^>]+>/g, ' '));
    return text
      .replace(/\\[,;:! ]/g, ' ')
      .replace(/\{,\}/g, ',')
      .replace(/\d+(?:[   ]\d{3})*(?:[.,]\d+)?/g, '#')
      .toLocaleLowerCase('sv-SE')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* cyrb53: liten deterministisk 53-bitars hash (fri kod). Kollisionsrisken är försumbar för
     bankernas ungefär 35 000 kort. */
  function cyrb53(str, seed) {
    let h1 = 0xdeadbeef ^ (seed || 0), h2 = 0x41c6ce57 ^ (seed || 0);
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  }

  /* Variantnyckeln för en text: "v1-" + hash av mallen. Två kort med samma nyckel skiljer sig
     bara i tal (och i figurernas innehåll). */
  const nyckel = (html) => `v${VERSION}-${cyrb53(mall(html)).toString(36)}`;

  /* Användarens kriterium för att en text får ingå i en mallserie. */
  const langMallText = (html) => !harFigurEllerTabell(html) && renText(html).length >= MALLSERIE_MINSTA_LANGD;

  /* Korten som Kunskapsgymmet visar för en uppgift. Speglar expandGameTask i Kunskapsgymmets
     index.html (2026-12-16): delkort med spel:false visas inte, en ensam del visas som hela
     uppgiften utom med visaSomDelkort, och kortets text är del.t, annars spelIntro + fraga,
     annars huvudtexten. Kortets id är uppgiftens id + delens etikett (3.459, 8.5c). */
  function spelkort(u) {
    if (!u || typeof u !== 'object') return [];
    const hel = [{ kortId: String(u.id), ursprungsId: String(u.id), del: null, html: u.t, traningsniva: u.traningsniva }];
    if (u.spelDelning !== 'deluppgifter' || !Array.isArray(u.spelDelar)) return hel;
    const synliga = u.spelDelar.map((del, i) => [del, i]).filter(([del]) => !del || del.spel !== false);
    const dolda = synliga.length < u.spelDelar.length;
    if (!synliga.length) return [];
    if (!dolda && u.spelDelar.length < 2 && u.visaSomDelkort !== true) return hel;
    return synliga.map(([del, i]) => {
      const etikett = String((del && del.etikett) || String.fromCharCode(97 + i)).toLowerCase();
      const html = (del && del.t)
        || (del && del.fraga != null && u.spelIntro != null ? `${u.spelIntro}<div class="spel-en-del">${del.fraga}</div>` : u.t);
      const niva = del && del.traningsniva != null ? del.traningsniva
        : (Array.isArray(u.traningsniva) ? u.traningsniva[i] : u.traningsniva);
      return { kortId: `${u.id}${etikett}`, ursprungsId: String(u.id), del: etikett, html, traningsniva: niva };
    });
  }

  /* Mallserier i en bank: grupper inom samma område (omr) med minst tre uppgifter vars
     huvudtext (t) har samma mall. metod "anvandare" är användarens enklare normalisering
     (bara tal → markör), som gav 61 grupper och 203 uppgifter på commit e864629. */
  function anvandarmall(html) {
    if (harFigurEllerTabell(html)) return null;
    const t = renText(html);
    if (t.length < MALLSERIE_MINSTA_LANGD) return null;
    return t.replace(/\d+(?:[.,]\d+)?/g, '#').replace(/\s+/g, ' ');
  }
  function mallserier(bank, val) {
    const metod = (val && val.metod) || 'nyckel';
    const minsta = (val && val.minstaAntal) || MALLSERIE_MINSTA_ANTAL;
    const grupper = new Map();
    for (const u of Array.isArray(bank) ? bank : []) {
      if (!u || typeof u !== 'object') continue;
      let m;
      if (metod === 'anvandare') m = anvandarmall(u.t);
      else m = langMallText(u.t) ? mall(u.t) : null;
      if (m == null) continue;
      const k = `${u.omr}\u0000${m}`;
      if (!grupper.has(k)) grupper.set(k, { omr: u.omr, mall: m, nyckel: nyckel(u.t), uppgifter: [] });
      grupper.get(k).uppgifter.push(u);
    }
    return [...grupper.values()].filter((g) => g.uppgifter.length >= minsta);
  }

  /* Grupper av Kunskapsgymmet-kort med samma nyckel inom ett område, där korten kommer från
     minst `minsta` olika uppgifter (delkort i samma uppgift räknas inte som varianter av varandra). */
  function kortserier(bank, val) {
    const minsta = (val && val.minstaAntal) || MALLSERIE_MINSTA_ANTAL;
    const grupper = new Map();
    for (const u of Array.isArray(bank) ? bank : []) {
      if (!u || typeof u !== 'object' || u.spel === false) continue;
      for (const kort of spelkort(u)) {
        const k = `${u.omr}\u0000${nyckel(kort.html)}`;
        if (!grupper.has(k)) grupper.set(k, { omr: u.omr, nyckel: nyckel(kort.html), mall: mall(kort.html), kort: [] });
        grupper.get(k).kort.push(kort);
      }
    }
    return [...grupper.values()].filter((g) => new Set(g.kort.map((k) => k.ursprungsId)).size >= minsta);
  }

  /* Inledningen (de första orden) med matematik som § och tal som #. Används för att hitta
     samma inledning många gånger inom ett område, till exempel "för funktionen § gäller". */
  function inledning(html, antalOrd) {
    const n = antalOrd || 4;
    let t = avkodaEntiteter(String(html == null ? '' : html)
      .replace(/<svg\b[\s\S]*?<\/svg\s*>/gi, ' ')
      .replace(/<[^>]+>/g, ' '));
    t = t.replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g, ' § ')
      .replace(/\d+(?:[   ]\d{3})*(?:[.,]\d+)?/g, ' # ');
    return t.toLocaleLowerCase('sv-SE').split(/[^a-zåäöéü§#]+/).filter(Boolean).slice(0, n);
  }

  return { VERSION, MALLSERIE_MINSTA_LANGD, MALLSERIE_MINSTA_ANTAL, renText, mall, nyckel, harFigurEllerTabell, langMallText, spelkort, mallserier, kortserier, anvandarmall, inledning, cyrb53 };
}));
