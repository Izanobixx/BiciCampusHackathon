#!/usr/bin/env node
// Compara los análisis A y B regla a regla y calcula el embudo.
import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { abs, escribirJSON } from './lib.mjs';
import { RUTAS } from './rutas.mjs';
import { agrupar, codesConocidos, codesDeFila, decisiones, decisionesCitadas, firma, leer, leerAnalisis, rutaAnalisis } from './analisis.mjs';

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const ligero = args.includes('--ligero');
if (!id) {
  console.error('uso: comparar.mjs <ID> [--ligero]');
  process.exit(1);
}

const mdB = leer(rutaAnalisis(id, 'B'));
const mdA = ligero ? '' : leer(rutaAnalisis(id, 'A'));
if (mdB === null || mdA === null) {
  console.error(`falta ${mdB === null ? rutaAnalisis(id, 'B') : rutaAnalisis(id, 'A')}`);
  process.exit(1);
}
const A = leerAnalisis(id, mdA ?? '');
const B = leerAnalisis(id, mdB);
const ga = agrupar(A.filas);
const gb = agrupar(B.filas);
const dec = decisiones();

const conjunto = (filas = []) => [...new Set(filas.map(firma))].sort().join('\u0002');
const cita = (filas = []) => filas.some((f) => decisionesCitadas(f).some((d) => dec.ids.has(d)));

const capas = {};
const reglas = [...new Set([...ga.keys(), ...gb.keys()])].sort();
for (const r of reglas) {
  if (ligero) capas[r] = 'ligero';
  else if (conjunto(ga.get(r)) === conjunto(gb.get(r))) capas[r] = 'exacta';
  else if (cita(ga.get(r)) || cita(gb.get(r))) capas[r] = 'decidida';
  else capas[r] = 'difiere';
}

const conocidos = codesConocidos(dec);
const inventados = [
  ...new Set([...A.filas, ...B.filas].flatMap(codesDeFila).filter((c) => !conocidos.has(c))),
].sort();

const n = (capa) => Object.values(capas).filter((c) => c === capa).length;
const total = reglas.length;
const pct = (x) => (total ? Math.round((x / total) * 100) : 0);
const [ex, de, di, li] = [n('exacta'), n('decidida'), n('difiere'), n('ligero')];

const embudo = {
  epica: id,
  fecha: new Date().toISOString(),
  modo: ligero ? 'ligero' : 'completo',
  total,
  exactas: ex,
  decididas: de,
  difiere: di,
  ligero: li,
  codesInventados: inventados,
  capas,
};
escribirJSON(`${RUTAS.trabajo}/embudo-${id}.json`, embudo);

const csv = abs(`${RUTAS.evidencias}/embudo.csv`);
mkdirSync(dirname(csv), { recursive: true });
if (!existsSync(csv)) writeFileSync(csv, 'fecha,epica,modo,reglas,exactas,decididas,reconciliador,ligero,codes_inventados\n');
appendFileSync(csv, [embudo.fecha, id, embudo.modo, total, ex, de, di, li, inventados.length].join(',') + '\n');

if (ligero) console.log(`modo ligero: ${li} reglas solo con B`);
console.log(`exactas ${pct(ex)} %, ya decididas ${pct(de)} %, al reconciliador ${di} (${pct(di)} %), codes inventados ${inventados.length}`);
if (inventados.length) console.log(`codes inventados: ${inventados.join(', ')}`);
