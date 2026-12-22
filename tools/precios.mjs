// Descarga los precios de la liga y escribe site/precios.json. Falla si los datos no son creíbles,
// para que siga publicada la versión anterior.
import { readFile, writeFile } from 'node:fs/promises';
import { mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const PKG = 'poe2-craft-assistant-prices', LIGA = 'conquerors-of-wraeclast';
// Solo se descarga y lee el paquete; no se ejecuta nada de él.
const tmp = mkdtempSync(join(tmpdir(), 'precios-'));
const run = (c, a) => execFileSync(c, a, { cwd: tmp, encoding: 'utf8', maxBuffer: 1 << 28 });
const tgz = run('npm', ['pack', `${PKG}@latest`, '--silent', '--ignore-scripts']).trim().split('\n').pop();
const L = JSON.parse(run('tar', ['-xzOf', tgz, 'package/prices.json'])).leagues[LIGA];
const D = JSON.parse(await readFile(new URL('../site/data.json', import.meta.url)));
const by = new Map(Object.values(L.items).map(v => [v[0], v[2]])), P = {};
for (const n of Object.keys(D.P)) { const v = by.get(n); if (typeof v === 'number' && isFinite(v) && v > 0) P[n] = v; }
const n = Object.keys(P).length, all = Object.keys(D.P).length;
if (n < all * .85) throw new Error(`Solo hay precio para ${n} de ${all} monedas`);
if (!(L.divine > 5 && L.divine < 1e5) || isNaN(Date.parse(L.updatedAt))) throw new Error('Divine o fecha no creíbles');
await writeFile(new URL('../site/precios.json', import.meta.url), JSON.stringify({ precios: L.updatedAt, divine: +L.divine, P }));
console.log(`${n}/${all} precios, Divine = ${L.divine} ex, ${L.updatedAt}`);
