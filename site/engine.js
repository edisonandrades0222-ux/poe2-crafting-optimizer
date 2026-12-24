// Motor de crafteo PoE 2 1.0 — reglas, solver (coste esperado mínimo) y simulador exacto.
// Se usa igual en la página, en el worker y en las pruebas de Node.
(function (root) {
'use strict';
const P = 1, S = 2, BOTH = 3, bit = k => (k === 'p' ? P : S);
const BONE = { w: 'Jawbone', a: 'Rib', c: 'Collarbone' };
const MARK = { w: ['Crimson Iron', 'Sanguine Iron', 'Sovereign Iron'], a: ['Scarlet Hide', 'Incurable Hide', 'Undying Hide'], j: ['Vermilion Gold', 'Auric Gold', 'Eternal Gold'] };
const GR = ['', 'Greater ', 'Perfect '];
const SIDE = { 1: 'Sinistral', 2: 'Dextral' };
const LOW = [0, 44, 70], MID = [0, 35, 50];

/** Contexto: clase + nivel de objeto + objetivos + precios. targets: [{mi, ti}] (ti = tier mínimo aceptado). */
function context(D, classId, ilvl, targets, prices, basePrice, banned, click = 0) {
  const C = D.C.find(c => c.id === classId), M = D.M;
  const T = targets.map(t => {
    const m = M[t.mi], r = m.r[t.ti];
    return { ...t, m, side: bit(m.k), kind: m.des ? 'd' : m.ess ? 'x' : 'n', lo: r[3][0] ? r[3][0][0] : 0 };
  });
  const cost = n => (prices[n] ?? 1e9);
  const ctx = { D, C, M, ilvl, T, prices, base: basePrice, click, ban: new Set(banned || []), cost };
  // ¿Una esencia concreta cumple el objetivo?
  const meets = (mi, t) => {
    if (mi === t.mi) return true;
    const e = M[mi], r = e.r[0];
    return t.kind === 'n' && e.t === t.m.t && e.k === t.m.k && r[3][0] && r[3][0][0] >= t.lo;
  };
  ctx.meets = meets;
  ctx.ess = []; // esencias que dan un objetivo
  for (const [list, perf] of [[C.e, 0], [C.x, 1]]) for (const [nm, mi] of list) {
    if (M[mi].r[0][1] > ilvl) continue;
    T.forEach((t, i) => { if (meets(mi, t)) ctx.ess.push({ nm, mi, perf, i }); });
  }
  // Candidatos por nivel mínimo
  const famId = new Map(), fid = f => { if (!famId.has(f)) famId.set(f, famId.size); return famId.get(f); };
  ctx.fams = mi => M[mi].f.map(fid);
  const cache = {};
  ctx.pool = (L, soft, des) => {
    const key = L + (soft ? 's' : '') + (des ? 'd' : '');
    if (cache[key]) return cache[key];
    const out = [];
    const list = C.p.concat(C.s, des ? C.d : []);
    for (const mi of list) {
      const m = M[mi]; let ts = [];
      m.r.forEach((r, ti) => { if (r[1] <= ilvl && r[1] >= L) ts.push([ti, r[2]]); });
      if (!ts.length && soft) { let b = -1; m.r.forEach((r, ti) => { if (r[1] <= ilvl) b = ti; }); if (b >= 0) ts = [[b, m.r[b][2]]]; }
      if (ts.length) out.push({ mi, side: bit(m.k), f: ctx.fams(mi), ts, w: ts.reduce((a, t) => a + t[1], 0) });
    }
    return (cache[key] = out);
  };
  // Resumen abstracto por pool: peso que acierta / bloquea cada objetivo, y el resto
  const sum = {};
  ctx.summary = (L, soft, des) => {
    const key = L + (soft ? 's' : '') + (des ? 'd' : '');
    if (sum[key]) return sum[key];
    const hit = T.map(() => 0), blk = T.map(() => 0), o = [0, 0, 0], n = [0, 0, 0];
    for (const c of ctx.pool(L, soft, des)) {
      const i = T.findIndex(t => ctx.fams(t.mi).some(f => c.f.includes(f)));
      if (i < 0) { o[c.side] += c.w; n[c.side]++; continue; }
      for (const [ti, w] of c.ts) (c.mi === T[i].mi && ti >= T[i].ti ? hit : blk)[i] += w;
    }
    return (sum[key] = { hit, blk, o, n });
  };
  return ctx;
}

// ---------- estado abstracto ----------
// {r: rareza, t:[0 falta|1 ocupado por tier bajo|2 listo], fp,fs relleno, lp,ls relleno fracturado, c crafteado, d profanado, g reforjado}
const keyOf = s => s.r + '|' + s.t.join('') + '|' + s.fp + s.fs + s.lp + s.ls + s.c + s.d + s.g;
const cl = s => ({ ...s, t: s.t.slice() });
const NORMAL = n => ({ r: 0, t: Array(n).fill(0), fp: 0, fs: 0, lp: 0, ls: 0, c: 0, d: 0, g: 0 });
const cnt = (ctx, s, side) => { let k = side === P ? s.fp + s.lp : s.fs + s.ls; ctx.T.forEach((t, i) => { if (t.side === side && s.t[i]) k++; }); return k; };
const room = (ctx, s, side) => cnt(ctx, s, side) < (s.r === 2 ? 3 : s.r === 1 ? 1 : 0);
const done = s => s.t.every(x => x === 2);

function addDist(ctx, s, mask, L, o = {}) {
  const q = ctx.summary(L, o.soft, o.des), out = []; let W = 0;
  const put = (w, f) => { if (w > 0) { const n = cl(s); const r = f(n); W += w; out.push([w, r === null ? null : n]); } };
  for (const side of [P, S]) {
    if (!(mask & side) || !room(ctx, s, side)) continue;
    ctx.T.forEach((t, i) => {
      if (t.side !== side || s.t[i]) return;
      put(q.hit[i], n => { n.t[i] = 2; });
      put(q.blk[i], n => { if (o.lock) return null; n.t[i] = 1; });
    });
    const f = side === P ? s.fp + s.lp : s.fs + s.ls, n0 = q.n[side];
    put(n0 ? q.o[side] * Math.max(0, n0 - f) / n0 : 0, n => { n[(o.lock ? 'l' : 'f') + (side === P ? 'p' : 's')]++; });
  }
  if (!W) return null;
  return out.map(([w, n]) => [w / W, n]);
}
function remDist(ctx, s, mask, only) {
  const out = []; let W = 0;
  const put = (w, f) => { if (w > 0) { const n = cl(s); f(n); W += w; out.push([w, n]); } };
  if (only != null) put(1, n => { n.t[only] = 0; });
  else {
    ctx.T.forEach((t, i) => { if ((mask & t.side) && s.t[i]) put(1, n => { n.t[i] = 0; }); });
    if (mask & P) put(s.fp, n => { n.fp--; });
    if (mask & S) put(s.fs, n => { n.fs--; });
  }
  return W ? out.map(([w, n]) => [w / W, n]) : null;
}
function merge(d) { const m = new Map(); for (const [p, n] of d) { const k = n ? keyOf(n) : 'X'; const e = m.get(k); if (e) e[0] += p; else m.set(k, [p, n]); } return [...m.values()]; }
function then(d, f, keep) { const out = []; for (const [p, n] of d) { if (!n) { out.push([p, n]); continue; } const r = f(n); if (!r) { if (!keep) return null; out.push([p, n]); } else for (const [q, m] of r) out.push([p * q, m]); } return merge(out); }

/** Todas las acciones legales en un estado. */
function actions(ctx, s) {
  const A = [], { T, C } = ctx, ilvl = ctx.ilvl;
  const push = (op, use, dist, x = {}) => {
    if (!dist || !dist.length || use.some(([n]) => ctx.ban.has(n))) return;
    const cost = use.reduce((a, [n, k]) => a + ctx.cost(n) * k, 0);
    if (cost < 1e8) A.push({ op, use, cost: cost + ctx.click, dist, ...x });
  };
  const seen = { };
  const grades = (nm, lv, f) => { for (let g = 0; g < 3; g++) if (lv[g] <= ilvl) f(GR[g] + nm, lv[g]); };
  if (s.r === 0) {
    const m = { ...cl(s), r: 1 };
    grades('Orb of Transmutation', LOW, (n, L) => push('trans', [[n, 1]], addDist(ctx, m, BOTH, L), { L }));
    let d = [[1, { ...cl(s), r: 2 }]];
    for (let i = 0; i < 4 && d; i++) d = then(d, x => addDist(ctx, x, BOTH, 0));
    push('alch', [['Orb of Alchemy', 1]], d);
    return A;
  }
  if (s.r === 1) {
    grades('Orb of Augmentation', LOW, (n, L) => push('aug', [[n, 1]], addDist(ctx, s, BOTH, L), { L }));
    const m = { ...cl(s), r: 2 };
    grades('Regal Orb', MID, (n, L) => push('regal', [[n, 1]], addDist(ctx, m, BOTH, L), { L }));
    if (!s.c) for (const e of ctx.ess) if (!e.perf && !s.t[e.i]) { const n = cl(m); n.t[e.i] = 2; n.c = 1; push('ess', [[e.nm, 1]], [[1, n]], { mi: e.mi }); }
  }
  if (s.r === 2) {
    const rp = room(ctx, s, P), rs = room(ctx, s, S), need = (rp ? P : 0) | (rs ? S : 0);
    // Exaltado
    if (need) grades('Exalted Orb', MID, (n, L) => {
      for (const side of [BOTH, P, S]) {
        if (!(need & side) || (side !== BOTH && need !== BOTH)) continue;
        const om = side === BOTH ? [] : [[`Omen of ${SIDE[side]} Exaltation`, 1]];
        const one = addDist(ctx, s, side, L);
        push('exalt', [[n, 1], ...om], one, { L, side });
        const free = (side & P ? 3 - cnt(ctx, s, P) : 0) + (side & S ? 3 - cnt(ctx, s, S) : 0);
        if (one && free > 1) push('exalt2', [[n, 1], ['Omen of Greater Exaltation', 1], ...om], then(one, x => addDist(ctx, x, side, L), true), { L, side });
      }
    });
    // Caos y anulación
    const hasP = remDist(ctx, s, P), hasS = remDist(ctx, s, S);
    for (const side of [BOTH, P, S]) {
      if (side !== BOTH && !(hasP && hasS)) continue;
      const rem = remDist(ctx, s, side); if (!rem) continue;
      push('annul', [['Orb of Annulment', 1], ...(side === BOTH ? [] : [[`Omen of ${SIDE[side]} Annulment`, 1]])], rem, { side });
      grades('Chaos Orb', MID, (n, L) => push('chaos', [[n, 1], ...(side === BOTH ? [] : [[`Omen of ${SIDE[side]} Erasure`, 1]])], then(rem, x => addDist(ctx, x, BOTH, L), true), { L, side }));
    }
    // Esencia perfecta / corrupta / aleación
    if (!s.c) for (const e of ctx.ess) if (e.perf && s.t[e.i] !== 2) {
      const sd = T[e.i].side, full = !room(ctx, s, sd), blocked = s.t[e.i] === 1;
      for (const side of [BOTH, P, S]) {
        const mask = full ? (side & sd ? (side === BOTH ? sd : side) : 0) : side;
        if (!mask || (side !== BOTH && (full || !(hasP && hasS)))) continue;
        const rem = remDist(ctx, s, mask, blocked ? e.i : null); if (!rem || (blocked && side !== BOTH)) continue;
        push('pess', [[e.nm, 1], ...(side === BOTH ? [] : [[`Omen of ${SIDE[side]} Crystallisation`, 1]])], rem.map(([p, n]) => { n = cl(n); n.t[e.i] = 2; n.c = 1; return [p, n]; }), { mi: e.mi, side });
      }
    }
    // Hueso: 3 opciones, eliges la mejor
    if (!s.d && C.d.length) {
      const b = BONE[C.bone], base = { ...cl(s), d: 1 };
      for (const [gr, L] of [['Preserved ', 0], ['Ancient ', 40]]) for (const side of [BOTH, P, S]) {
        if (L > ilvl || (side !== BOTH && need !== BOTH) || (L && b === undefined)) continue;
        const groups = need ? [[1, addDist(ctx, base, side, L, { des: 1 })]] : side === BOTH ? (remDist(ctx, base, BOTH) || []).map(([p, n]) => [p, addDist(ctx, n, BOTH, L, { des: 1 })]) : [];
        if (!groups.length || groups.some(g => !g[1])) continue;
        push('bone', [[gr + b, 1], ...(side === BOTH ? [] : [[`Omen of ${SIDE[side]} Necromancy`, 1]])], [[1, s]], { L, side, groups });
      }
    }
    // Reforja con Forgemarks (una vez por objeto)
    const bad = [P, S].map(sd => (sd === P ? s.fp : s.fs) + T.filter((t, i) => t.side === sd && s.t[i] === 1).length);
    if (!s.g && !s.lp && !s.ls) MARK[C.g].forEach((nm, g) => {
      if (MID[g] > ilvl || (g === 0 && ilvl > 64)) return;
      for (const side of [BOTH, P, S]) {
        if (side === BOTH ? !(bad[0] + bad[1]) : !bad[side - 1] || !bad[2 - side]) continue;
        const n = cl(s); n.g = 1; let k = 0;
        if (side & P) { k += n.fp; n.fp = 0; } if (side & S) { k += n.fs; n.fs = 0; }
        T.forEach((t, i) => { if ((side & t.side) && n.t[i] === 1) { n.t[i] = 0; k++; } });
        let d = [[1, n]]; for (let i = 0; i < k && d; i++) d = then(d, x => addDist(ctx, x, BOTH, MID[g], { soft: 1, lock: 1 }));
        push('forge', [[nm, k]], d, { L: MID[g], side, k });
      }
    });
  }
  A.push({ op: 'reset', use: [['Base nueva', 1]], cost: ctx.base + ctx.click, dist: [[1, null]] });
  return A;
}

/** Iteración de políticas: coste esperado mínimo hasta tener todos los objetivos. */
function solve(ctx, start, limit = 45000) {
  const t0 = Date.now(), n = ctx.T.length, zero = NORMAL(n), idx = new Map(), S0 = [], acts = [];
  const id = s => { const k = keyOf(s); let i = idx.get(k); if (i === undefined) { i = S0.length; idx.set(k, i); S0.push(s); } return i; };
  id(zero); if (start) id(start);
  const conv = d => { const ix = new Int32Array(d.length), pr = new Float64Array(d.length); d.forEach(([p, m], j) => { ix[j] = m ? id(m) : -1; pr[j] = p; }); return { ix, pr }; };
  for (let i = 0; i < S0.length; i++) {
    if (S0.length > limit) return { error: 'grande', n: S0.length };
    if (done(S0[i])) { acts.push([]); continue; }
    acts.push(actions(ctx, S0[i]).map(a => a.groups ? { a, c: a.cost, g: a.groups.map(([q, d]) => [q, conv(merge(d))]) } : { a, c: a.cost, ...conv(a.dist) }));
  }
  const N = S0.length, V = new Float64Array(N), pol = Array(N).fill(null);
  // elección entre 3 opciones ⇒ distribución efectiva según V
  const fold = (o, R) => {
    const ix = [], pr = [];
    for (const [q, d] of o.g) {
      const ord = [...d.ix.keys()].sort((x, y) => (d.ix[x] < 0 ? R : V[d.ix[x]]) - (d.ix[y] < 0 ? R : V[d.ix[y]]));
      let tail = 1; for (const j of ord) { const nt = Math.max(0, tail - d.pr[j]); ix.push(d.ix[j]); pr.push(q * (tail ** 3 - nt ** 3)); tail = nt; }
    }
    return { ix, pr };
  };
  const val = (o, R) => { const d = o.g ? fold(o, R) : o; let v = o.c; for (let j = 0; j < d.ix.length; j++) v += d.pr[j] * (d.ix[j] < 0 ? R : V[d.ix[j]]); return v; };
  const a = new Float64Array(N), b = new Float64Array(N);
  const improve = R => {
    let changed = 0;
    for (let i = 0; i < N; i++) {
      if (!acts[i].length) continue;
      let bv = Infinity, bo = null;
      for (const o of acts[i]) { if (o.c >= bv) continue; const v = val(o, R); if (v < bv) { bv = v; bo = o; } }
      if (pol[i] && val(pol[i].o, R) <= bv * (1 + 1e-7) + 1e-9) bo = pol[i].o; else changed++;
      const d = bo.g ? fold(bo, R) : bo; pol[i] = { o: bo, c: bo.c, ix: d.ix, pr: d.pr };
    }
    return changed;
  };
  // evalúa la política: V = a + b·R, con R = coste de empezar de nuevo
  const evaluate = () => {
    for (let k = 0; k < 4000; k++) {
      let e = 0;
      for (let i = N - 1; i >= 0; i--) {
        const p = pol[i]; if (!p) continue; let x = p.c, y = 0, self = 0;
        for (let j = 0; j < p.ix.length; j++) { const t = p.ix[j], q = p.pr[j]; if (t < 0) y += q; else if (t === i) self += q; else { x += q * a[t]; y += q * b[t]; } }
        if (self < 1 - 1e-12) { x /= 1 - self; y /= 1 - self; }
        e = Math.max(e, Math.abs(x - a[i]) / (1 + Math.abs(x)), Math.abs(y - b[i])); a[i] = x; b[i] = y;
      }
      if (e < 1e-8) break;
    }
    return b[0] >= 1 - 1e-10 ? Infinity : a[0] / (1 - b[0]);
  };
  // Primera cota: R enorme obliga a buscar una política que termine
  let R = 1e9, it = 0; for (let i = 0; i < N; i++) V[i] = acts[i].length ? R : 0;
  let nr = Infinity;
  for (let tr = 0; tr < 6 && !isFinite(nr); tr++) {
    for (let k = 0; k < 9; k++) for (let i = N - 1; i >= 0; i--) { let m = V[i]; for (const o of acts[i]) { const v = val(o, R); if (v < m) m = v; } V[i] = m; }
    improve(R); nr = evaluate();
  }
  if (!isFinite(nr) || nr > 1e8) return { error: 'imposible', n: N };
  for (; it < 60; it++) {
    R = nr; for (let i = 0; i < N; i++) V[i] = pol[i] ? a[i] + b[i] * R : 0;
    // una acción que cuesta más que terminar por la vía conocida nunca puede ser mejor
    for (let i = 0; i < N; i++) if (acts[i].length) acts[i] = acts[i].filter(o => o.c <= V[i] || o === pol[i].o);
    if (!improve(R)) break;
    nr = evaluate(); if (!isFinite(nr)) return { error: 'imposible', n: N };
  }
  return {
    n: N, it, ms: Date.now() - t0, scratch: V[0], ctx,
    get: s => { const i = idx.get(keyOf(s)); return i === undefined ? null : { v: V[i], a: pol[i] && pol[i].o.a, all: acts[i].map(o => ({ a: o.a, v: val(o, R), eff: o.g ? fold(o, R) : o })) }; },
    V: s => { const i = idx.get(keyOf(s)); return i === undefined ? undefined : V[i]; }, state: i => S0[i]
  };
}

// ---------- objeto real ----------
// item: {r, m:[{mi, ti, fr, cr, de}], g}
const mside = (ctx, x) => (x.mi == null ? (x.side || P) : bit(ctx.M[x.mi].k));
function wanted(ctx, x) {
  if (x.mi == null) return -1;
  for (let i = 0; i < ctx.T.length; i++) { const t = ctx.T[i]; if (x.mi === t.mi ? x.ti >= t.ti : (ctx.M[x.mi].ess && ctx.meets(x.mi, t))) return i; }
  return -1;
}
/** Traduce un objeto real al estado del solver. null = contiene algo fracturado que hace imposible el objetivo. */
function abstract(ctx, it, sticky) {
  const s = NORMAL(ctx.T.length); s.r = it.r;
  for (const x of it.m) {
    const w = wanted(ctx, x), sd = mside(ctx, x);
    if (x.cr) s.c = 1; if (x.de) s.d = 1; if (x.fr) s.g = 1;
    if (w >= 0) { s.t[w] = 2; continue; }
    const f = x.mi == null ? [] : ctx.fams(x.mi), i = ctx.T.findIndex(t => ctx.fams(t.mi).some(q => f.includes(q)));
    if (i >= 0 && !s.t[i] && ctx.T[i].side === sd) { if (x.fr) return null; s.t[i] = 1; }
    else s[(x.fr ? 'l' : 'f') + (sd === P ? 'p' : 's')]++;
  }
  // lo que se sabe del objeto aunque no se identifique el mod (resultado marcado a mano)
  if (it.c) s.c = 1; if (it.d) s.d = 1; if (it.g) s.g = 1;
  if (sticky) { s.c |= sticky.c; s.d |= sticky.d; s.g |= sticky.g; }
  // relleno fracturado previo ocupa sitio para siempre
  if ((s.lp && ctx.T.filter(t => t.side === P).length + s.lp > 3) || (s.ls && ctx.T.filter(t => t.side === S).length + s.ls > 3)) return null;
  return s;
}
function options(ctx, it, mask, L, soft, des) {
  const used = new Set(); let p = 0, q = 0;
  for (const x of it.m) { if (x.mi != null) for (const f of ctx.fams(x.mi)) used.add(f); if (mside(ctx, x) === P) p++; else q++; }
  const cap = it.r === 2 ? 3 : it.r, ok = (p < cap ? P : 0) | (q < cap ? S : 0); let W = 0; const out = [];
  for (const c of ctx.pool(L, soft, des)) if ((c.side & ok & mask) && !c.f.some(f => used.has(f))) { out.push(c); W += c.w; }
  return [out, W];
}
function roll(ctx, it, mask, L, rnd, o = {}) {
  const [c, W] = options(ctx, it, mask, L, o.soft, o.des); if (!W) return null;
  let x = rnd() * W; for (const k of c) { if ((x -= k.w) < 0) { let y = rnd() * k.w; for (const [ti, w] of k.ts) if ((y -= w) < 0) return { mi: k.mi, ti, ...(ctx.M[k.mi].des || o.des ? { de: 1 } : {}) }; } }
  const k = c[c.length - 1]; return { mi: k.mi, ti: k.ts[k.ts.length - 1][0] };
}
function remove(ctx, it, mask, rnd) { const c = it.m.filter(x => !x.fr && (mside(ctx, x) & mask)); if (!c.length) return false; const v = c[Math.floor(rnd() * c.length)]; it.m = it.m.filter(x => x !== v); return true; }
/** Ejecuta una acción con las reglas reales. pick(opciones, item) elige la revelación del hueso. */
function apply(ctx, item, a, rnd, pick) {
  const it = { ...item, m: item.m.slice() }, add = (mask, L, o) => { const x = roll(ctx, it, mask, L, rnd, o); if (x) it.m.push(x); return x; };
  switch (a.op) {
    case 'reset': return { r: 0, m: [] };
    case 'trans': it.r = 1; add(BOTH, a.L); break;
    case 'alch': it.r = 2; it.m = []; for (let i = 0; i < 4; i++) add(BOTH, 0); break;
    case 'aug': add(BOTH, a.L); break;
    case 'regal': it.r = 2; add(BOTH, a.L); break;
    case 'exalt': add(a.side, a.L); break;
    case 'exalt2': add(a.side, a.L); add(a.side, a.L); break;
    case 'annul': remove(ctx, it, a.side, rnd); break;
    case 'chaos': if (remove(ctx, it, a.side, rnd)) add(BOTH, a.L); break;
    case 'ess': it.r = 2; it.m.push({ mi: a.mi, ti: 0, cr: 1 }); break;
    case 'pess': {
      const f = ctx.fams(a.mi), sd = bit(ctx.M[a.mi].k), same = it.m.find(x => x.mi != null && !x.fr && ctx.fams(x.mi).some(q => f.includes(q)));
      if (same) it.m = it.m.filter(x => x !== same);
      else remove(ctx, it, it.m.filter(x => mside(ctx, x) === sd).length >= 3 ? sd : a.side, rnd);
      it.m.push({ mi: a.mi, ti: 0, cr: 1 }); break;
    }
    case 'bone': {
      if (it.m.length >= 6) remove(ctx, it, BOTH, rnd);
      const of = [], tmp = { ...it, m: it.m.slice() };
      for (let k = 0; k < 40 && of.length < 3; k++) { const x = roll(ctx, tmp, a.side, a.L, rnd, { des: 1 }); if (x && !of.some(y => y.mi === x.mi && y.ti === x.ti)) of.push(x); }
      if (of.length) it.m.push(pick ? pick(of, it) : of[0]); break;
    }
    case 'forge': {
      const marked = it.m.filter(x => (mside(ctx, x) & a.side) && wanted(ctx, x) < 0 && !x.fr);
      it.m = it.m.filter(x => !marked.includes(x));
      for (let i = 0; i < marked.length; i++) { const x = add(BOTH, a.L, { soft: 1 }); if (x) x.fr = 1; }
      it.g = 1; break;
    }
  }
  return it;
}
const bestPick = (ctx, sol, st) => (of, it) => { let b = of[0], bv = Infinity; for (const x of of) { const s = abstract(ctx, { ...it, m: it.m.concat(x) }, st), v = s ? sol.V(s) ?? 1e9 : 1e9; if (v < bv) { bv = v; b = x; } } return b; };
/** Monte Carlo con el motor exacto siguiendo la política óptima. Cede el control cada cierto número de acciones. */
function* simSteps(ctx, sol, item, runs, ms, rnd = Math.random, progress) {
  const t0 = Date.now(), cost = [], steps = []; const use = new Map(); let lost = 0, tick = 0;
  for (let r = 0; r < runs && Date.now() - t0 < ms; r++) {
    let it = item ? { ...item, m: item.m.slice() } : { r: 0, m: [] }, c = 0, k = 0, st = { c: 0, d: 0, g: 0 }; const u = new Map(); let ok = false;
    for (; k < 200000; k++) {
      const s = abstract(ctx, it, st);
      if (s && done(s)) { ok = true; break; }
      const g = s && sol.get2(s), a = g || { op: 'reset', use: [['Base nueva', 1]], cost: ctx.base + ctx.click };
      if (a.op === 'reset') st = { c: 0, d: 0, g: 0 }; else { st.c = s.c; st.d = s.d | (a.op === 'bone'); st.g = s.g | (a.op === 'forge'); if (a.op === 'ess' || a.op === 'pess') st.c = 1; }
      c += a.cost - ctx.click; for (const [n, q] of a.use) u.set(n, (u.get(n) || 0) + q);
      it = apply(ctx, it, a, rnd, bestPick(ctx, sol, st));
      if ((++tick & 2047) === 0) yield; if ((k & 1023) === 0 && Date.now() - t0 > ms) break;
    }
    if (!ok) { lost++; continue; }
    cost.push(c); steps.push(k); for (const [n, q] of u) use.set(n, (use.get(n) || 0) + q);
    if (progress && !(r & 63)) progress(r / runs);
  }
  const o = cost.slice().sort((x, y) => x - y), pc = p => o[Math.min(o.length - 1, Math.floor(o.length * p))];
  return { n: o.length, lost, mean: o.reduce((x, y) => x + y, 0) / o.length, p10: pc(.1), p50: pc(.5), p75: pc(.75), p95: pc(.95), p99: pc(.99), steps: steps.reduce((x, y) => x + y, 0) / steps.length, use: [...use].map(([n, q]) => [n, q / o.length]).sort((x, y) => y[1] - x[1]), sorted: o };
}
function simulate(...a) { const g = simSteps(...a); let r; while (!(r = g.next()).done); return r.value; }
/** Solve + acceso rápido a la acción. */
function plan(ctx, start) { const s = solve(ctx, start); if (!s.error) { const memo = new Map(); s.get2 = x => { const k = keyOf(x); if (!memo.has(k)) { const g = s.get(x); memo.set(k, g && g.a); } return memo.get(k); }; } return s; }

root.Forge = { context, plan, simulate, simSteps, abstract, actions, apply, wanted, options, bestPick, done, keyOf, bit, NORMAL, mside, P, S };
})(typeof self !== 'undefined' ? self : globalThis);
