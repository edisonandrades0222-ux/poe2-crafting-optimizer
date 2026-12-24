// Lee el texto que el juego copia con Ctrl+C / Ctrl+Alt+C (cliente en inglés).
(function (root) {
'use strict';
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NUM = '([+-]?[\\d.]+)';
const rx = {};
const lineRx = t => rx[t] || (rx[t] = new RegExp('^' + esc(t).replace(/\\\+#/g, '#').replace(/#/g, NUM) + '$', 'i'));
const clean = l => l.replace(/\((-?[\d.]+)(?:-(-?[\d.]+))?\)/g, '').replace(/\s*\((fractured|crafted|desecrated|augmented|implicit|rune|enchant)\)/gi, '').replace(/ — Unscalable Value/i, '').trim();
/** Busca el mod y tier de una clase que corresponde a esas líneas. */
function match(D, C, lines, side, name) {
  let best = null, near = null;
  for (const mi of C.p.concat(C.s, C.d, C.e.map(x => x[1]), C.x.map(x => x[1]))) {
    const m = D.M[mi]; if (side && m.k !== side) continue;
    const tl = m.t.split('\n'); if (tl.length > lines.length) continue;
    const v = []; let ok = true;
    for (let i = 0; i < tl.length && ok; i++) { const g = lines[i].match(lineRx(tl[i])); if (g) v.push(...g.slice(1).map(Number)); else ok = false; }
    if (!ok) continue;
    m.r.forEach((r, ti) => {
      const inr = r[3].length ? r[3].every((q, j) => v[j] === undefined || (Math.abs(v[j]) >= Math.min(...q.map(Math.abs)) - .01 && Math.abs(v[j]) <= Math.max(...q.map(Math.abs)) + .01)) : true;
      const sc = (name && r[0] === name ? 8 : 0) + (inr ? 4 : 0) + (m.ess ? 0 : 1) + (name && m.des ? 0 : .1);
      // un objeto anterior a un parche puede traer valores fuera del rango actual: vale el tier más cercano
      const far = !inr && !name && r[3][0] ? Math.min(...r[3][0].map(q => Math.abs(Math.abs(q) - Math.abs(v[0])))) : 0;
      if (far && !m.ess && far <= Math.max(4, Math.abs(v[0]) * .25) && (!near || far < near.far)) near = { far, mi, ti, n: tl.length };
      if (sc >= 4 && (!best || sc > best.sc || (sc === best.sc && tl.length > best.n))) best = { sc, mi, ti, n: tl.length };
    });
  }
  return best || near;
}
function parse(D, text) {
  const L = text.replace(/\r/g, '').split('\n').map(x => x.trim()).filter(Boolean);
  if (!L.length) return { error: 'Pega primero el texto del objeto.' };
  const rar = L.find(l => /^Rarity:/i.test(l));
  if (!rar) return { error: /Rareza|Clase de objeto/i.test(text) ? 'El texto está en español. Los datos usan el inglés del juego: cambia el idioma del cliente a English para copiar, o arma el objeto a mano desde la lista de mods.' : 'No reconozco el texto. Pasa el cursor sobre el objeto en el juego y pulsa Ctrl+Alt+C (o Ctrl+C).' };
  const r = { normal: 0, magic: 1, rare: 2 }[rar.split(':')[1].trim().toLowerCase()];
  if (r === undefined) return { error: 'Solo sirven objetos normales, mágicos o raros.' };
  const head = L.slice(L.indexOf(rar) + 1, L.indexOf(rar) + 4).join(' \n ');
  let cls = null, base = '';
  for (const c of D.C) for (const b of c.b) if (b.length > base.length && new RegExp('(^|[^\\w])' + esc(b) + '($|[^\\w])').test(head)) { base = b; cls = c; }
  if (!cls) return { error: 'No encuentro la base en los datos de la 1.0 (joyas, frascos, tablillas y waystones no están incluidos).' };
  const il = L.find(l => /^Item Level:/i.test(l)), ilvl = il ? +il.match(/\d+/)[0] : 1;
  const out = [], bad = [], warn = [];
  if (L.some(l => /^(Corrupted|Mirrored)$/i.test(l))) warn.push('El objeto está corrupto o es un espejo: ya no se puede craftear.');
  const adv = L.some(l => /^\{ .*(Prefix|Suffix) Modifier/i.test(l));
  if (adv) {
    for (let i = 0; i < L.length; i++) {
      const h = L[i].match(/^\{ (.*?)(Prefix|Suffix) Modifier(?: "([^"]*)")?/i); if (!h) continue;
      const ls = []; for (let j = i + 1; j < L.length && !/^(\{|-{4,})/.test(L[j]); j++) if (!/^\(/.test(L[j])) ls.push(L[j]);
      const side = h[2].toLowerCase() === 'prefix' ? 'p' : 's', fl = h[1] + ' ' + ls.join(' ');
      const g = match(D, cls, ls.map(clean), side, h[3]);
      const x = g ? { mi: g.mi, ti: g.ti } : { mi: null, side: side === 'p' ? 1 : 2, raw: ls.map(clean).join(' / ') || h[3] || 'Mod sin revelar' };
      if (/fractured/i.test(fl)) x.fr = 1; if (/crafted/i.test(fl) || (g && D.M[g.mi].ess)) x.cr = 1; if (/desecrated/i.test(fl) || (g && D.M[g.mi].des)) x.de = 1;
      out.push(x); if (!g) bad.push(x.raw);
    }
  } else if (r) {
    const secs = []; let s = []; for (const l of L) { if (/^-{4,}$/.test(l)) { secs.push(s); s = []; } else s.push(l); } secs.push(s);
    const k = secs.findIndex(q => q.some(l => /^Item Level:/i.test(l)));
    for (const q of secs.slice(k + 1)) {
      if (q.every(l => /\((implicit|rune|enchant)\)$/i.test(l)) || q.some(l => /^(Note|Corrupted|Mirrored|Requires|Sockets|Unidentified)/i.test(l))) continue;
      const ls = q.filter(l => !/\((implicit|rune|enchant)\)$/i.test(l)), cs = ls.map(clean);
      for (let i = 0; i < ls.length;) {
        const g = match(D, cls, cs.slice(i, i + 3));
        const n = g ? g.n : 1, fl = ls.slice(i, i + n).join(' ');
        if (g || /\d/.test(ls[i]) || /desecrated/i.test(fl)) {
          const x = g ? { mi: g.mi, ti: g.ti } : { mi: null, side: 1, raw: cs[i] };
          if (/\(fractured\)/i.test(fl)) x.fr = 1; if (/\(crafted\)/i.test(fl) || (g && D.M[g.mi].ess)) x.cr = 1; if (/\(desecrated\)/i.test(fl) || (g && D.M[g.mi].des)) x.de = 1;
          out.push(x); if (!g) bad.push(x.raw);
        }
        i += n;
      }
    }
  }
  if (bad.length) warn.push('Sin identificar: ' + bad.join('; ') + '. Cuentan como relleno; revisa si son prefijo o sufijo.');
  const cap = r === 2 ? 3 : r; for (const x of out) if (x.mi == null && !adv) { const p = out.filter(y => y !== x && (y.mi == null ? y.side === 1 : D.M[y.mi].k === 'p')).length; if (p >= cap) x.side = 2; }
  return { cls: cls.id, base, ilvl, item: { r, m: out }, warn, adv };
}
root.ItemText = { parse, match };
})(typeof self !== 'undefined' ? self : globalThis);
