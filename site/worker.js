// Cálculo fuera de la interfaz. La página también puede llamar a Brain directamente si no hay workers.
if (typeof importScripts === 'function') importScripts('engine.js');
(function (root) {
'use strict';
const F = root.Forge; let D = null, turn = 0, memo = { k: '', ctx: null, sol: null };
function describe(ctx, sol, it) {
  const s = F.abstract(ctx, it); if (!s) return { dead: true };
  if (F.done(s)) return { done: true, v: 0 };
  const g = sol.get(s); if (!g) return null;
  const n0 = s.t.filter(x => x === 2).length;
  const row = o => {
    let up = 0, dn = 0, x = 0;
    if (o.eff.ix) for (let j = 0; j < o.eff.ix.length; j++) { const i = o.eff.ix[j], p = o.eff.pr[j]; if (i < 0) { x += p; continue; } const n = sol.state(i).t.filter(q => q === 2).length; if (n > n0) up += p; if (n < n0) dn += p; }
    const { op, use, cost, L, side, mi, k } = o.a; return { op, use, cost: cost - ctx.click, L, side, mi, k, v: o.v, up, dn, dead: op === 'reset' ? 0 : x };
  };
  const all = g.all.map(row).sort((a, b) => a.v - b.v), pick = g.all.find(o => o.a === g.a);
  return { v: g.v, best: row(pick), all: all.slice(0, 14), s, after: after(ctx, sol, s, pick) };
}
/** Qué hacer según lo que salga, para no tener que leer el objeto en cada tirada. */
function after(ctx, sol, s, pick) {
  if (pick.a.op === 'reset' || !pick.eff.ix) return [];
  const m = new Map(), e = pick.eff;
  for (let j = 0; j < e.ix.length; j++) {
    const n = e.ix[j] < 0 ? null : sol.state(e.ix[j]); if (e.pr[j] < 1e-9) continue;
    const gain = [], lose = [], low = [];
    if (n) n.t.forEach((x, i) => { if (x === 2 && s.t[i] !== 2) gain.push(i); if (x !== 2 && s.t[i] === 2) lose.push(i); if (x === 1 && !s.t[i]) low.push(i); });
    const nx = !n ? { op: 'reset', use: [['Base nueva', 1]] } : F.done(n) ? { op: 'done', use: [] } : sol.get2(n);
    const act = nx.op + JSON.stringify(nx.use) + (nx.side || ''), k = gain + '|' + lose + '|' + act;
    const x = m.get(k) || { p: 0, gain, lose, tags: [], sts: [], act, next: { op: nx.op, use: nx.use, side: nx.side } };
    x.p += e.pr[j]; const tg = !n ? [] : low.map(i => 'l' + i).concat(n.fp + n.lp > s.fp + s.lp ? 'p' : [], n.fs + n.ls > s.fs + s.ls ? 's' : []); const key = tg.join('+'); if (!x.tags.includes(key)) x.tags.push(key);
    x.sts.push({ p: e.pr[j], gain, lose, low, side: !n ? 0 : (n.fp + n.lp > s.fp + s.lp ? 1 : 0) + (n.fs + n.ls > s.fs + s.ls ? 2 : 0), st: n }); m.set(k, x);
  }
  const L = [...m.values()];
  for (const x of L) x.dup = L.some(y => y !== x && y.gain + '|' + y.lose === x.gain + '|' + x.lose);
  return L.sort((a, b) => b.gain.length - a.gain.length || a.lose.length - b.lose.length || b.p - a.p).slice(0, 7);
}
/** Los tiers más altos cuyo coste esperado cabe en el presupuesto. */
function fit(q, post) {
  const t0 = Date.now(), M = D.M, tops = q.targets.map(t => { let b = 0; M[t.mi].r.forEach((r, i) => { if (r[1] <= q.ilvl) b = i; }); return b; });
  let n = 0; const cost = ti => {
    post({ id: q.id, fitting: ++n });
    const ctx = F.context(D, q.cls, q.ilvl, q.targets.map((t, i) => ({ mi: t.mi, ti: ti[i] })), q.prices, q.base, q.ban, q.click), st = F.abstract(ctx, q.item), sol = F.plan(ctx, st);
    if (sol.error) return Infinity; if (!st) return sol.scratch + q.base; return F.done(st) ? 0 : sol.V(st);
  };
  const at = o => tops.map(b => Math.max(0, b - o)), deep = Math.max(...tops); let cur = null, v = Infinity, o = 0;
  for (; o <= deep; o++) { v = cost(at(o)); if (v <= q.budget) { cur = at(o); break; } if (Date.now() - t0 > 150000) break; }
  if (!cur) { post({ id: q.id, fit: { ok: false, v } }); return; }
  // sube de a un tier por vuelta mientras quepa; un mod que no cabe no se vuelve a probar
  const stop = new Set();
  for (let more = o > 0; more && Date.now() - t0 < 60000;) {
    more = false;
    for (let i = 0; i < cur.length; i++) {
      if (stop.has(i) || cur[i] >= tops[i]) continue;
      const c = cur.slice(); c[i]++; const w = cost(c);
      if (w <= q.budget) { cur = c; v = w; more = true; } else stop.add(i);
    }
  }
  post({ id: q.id, fit: { ok: true, ti: cur, v } });
}
function handle(q, post) {
  if (q.data) { D = q.data; return; }
  const mine = ++turn;
  if (q.fit) { fit(q, post); return; }
  const k = JSON.stringify([q.cls, q.ilvl, q.targets, q.prices, q.base, q.ban, q.click]);
  let r = null;
  if (memo.k === k) r = describe(memo.ctx, memo.sol, q.item);
  if (!r) {
    post({ id: q.id, busy: true });
    const ctx = F.context(D, q.cls, q.ilvl, q.targets, q.prices, q.base, q.ban, q.click);
    const sol = F.plan(ctx, F.abstract(ctx, q.item));
    if (sol.error) { memo.k = ''; post({ id: q.id, error: sol.error }); return; }
    memo = { k, ctx, sol }; r = describe(ctx, sol, q.item);
  }
  post({ id: q.id, step: r, scratch: memo.sol.scratch });
  if (r.done) return;
  // en trozos cortos, para atender enseguida el siguiente toque
  const g = F.simSteps(memo.ctx, memo.sol, q.item, q.runs || 4000, q.ms || 3500);
  if (q.sync || typeof setTimeout !== 'function') { let r; while (!(r = g.next()).done); finish(r.value, q, post); return; }
  const slice = () => { if (turn !== mine) return; const t = Date.now(); let r; do r = g.next(); while (!r.done && Date.now() - t < 25); if (r.done) finish(r.value, q, post); else setTimeout(slice, 0); };
  slice();
}
function finish(m, q, post) {
  if (!m.n) { post({ id: q.id, mc: { n: 0 } }); return; }
  const top = m.p95 * 1.15 || 1, B = 24, h = Array(B).fill(0); for (const c of m.sorted) h[Math.min(B - 1, Math.floor(c / top * B))]++;
  const cdf = q.budget ? m.sorted.filter(c => c <= q.budget).length / m.n : null;
  delete m.sorted; post({ id: q.id, mc: { ...m, h, top, cdf } });
}
root.Brain = { handle };
if (typeof importScripts === 'function') onmessage = e => { try { handle(e.data, m => postMessage(m)); } catch (x) { postMessage({ id: e.data.id, error: 'fallo', msg: String(x) }); } };
})(typeof self !== 'undefined' ? self : globalThis);
