// Cálculo fuera de la interfaz. La página también puede llamar a Brain directamente si no hay workers.
if (typeof importScripts === 'function') importScripts('engine.js');
(function (root) {
'use strict';
const F = root.Forge; let D = null, memo = { k: '', ctx: null, sol: null };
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
  return { v: g.v, best: row(pick), all: all.slice(0, 14), s };
}
function handle(q, post) {
  if (q.data) { D = q.data; return; }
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
  const m = F.simulate(memo.ctx, memo.sol, q.item, q.runs || 4000, q.ms || 3500);
  if (!m.n) { post({ id: q.id, mc: { n: 0 } }); return; }
  const top = m.p95 * 1.15 || 1, B = 24, h = Array(B).fill(0); for (const c of m.sorted) h[Math.min(B - 1, Math.floor(c / top * B))]++;
  const cdf = q.budget ? m.sorted.filter(c => c <= q.budget).length / m.n : null;
  delete m.sorted; post({ id: q.id, mc: { ...m, h, top, cdf } });
}
root.Brain = { handle };
if (typeof importScripts === 'function') onmessage = e => { try { handle(e.data, m => postMessage(m)); } catch (x) { postMessage({ id: e.data.id, error: 'fallo', msg: String(x) }); } };
})(typeof self !== 'undefined' ? self : globalThis);
