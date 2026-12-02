#!/usr/bin/env node
// Compara los análisis A y B regla a regla y calcula el embudo.
import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { abs, escribirJSON, leerJSON } from './lib.mjs';
import { RUTAS } from './rutas.mjs';
import { agrupar, claveRegla, codesConocidos, codesDeFila, decisiones, decisionesCitadas, firmaContenida, leer, leerAnalisis, rutaAnalisis } from './analisis.mjs';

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

const citadas = (f) => decisionesCitadas(f).some((d) => dec.ids.has(d));
const ids = (fs = []) => fs.map((f) => f.id);

for (const [lado, an] of [['A', A], ['B', B]]) {
  if (ligero && lado === 'A') continue;
  const c = an.cabecera;
  if (c.analista !== lado || c.id !== id) console.log(`AVISO: la cabecera de analisis-${id}.${lado}.md no dice "analista: ${lado}, ID: ${id}"`);
  if (an.hayHuecos === null) console.log(`AVISO: analisis-${id}.${lado}.md no tiene la línea "HUECOS: SÍ (n)" o "HUECOS: NO"`);
}

// Reglas: las de los análisis y las del contrato de la épica.
const contrato = leerJSON(RUTAS.contrato, {});
const delContrato = (contrato[id]?.reglas ?? []).map((r) => claveRegla(id, r.id));
const reglas = [...new Set([...ga.keys(), ...gb.keys(), ...delContrato])].sort();

// Capa por regla: exacta, decidida, difiere o ligero. Guarda las filas elegidas y las de A y B.
const detalle = {};
for (const r of reglas) {
  const a = ga.get(r) ?? [];
  const b = gb.get(r) ?? [];
  let capa;
  let elegidas;
  if (ligero) {
    capa = 'ligero';
    elegidas = b;
  } else if (firmaContenida(a, b)) {
    capa = 'exacta';
    elegidas = b;
  } else if ([...a, ...b].some(citadas)) {
    capa = 'decidida';
    elegidas = [...a, ...b].filter(citadas);
  } else {
    capa = 'difiere';
    elegidas = [];
  }
  detalle[r] = { capa, elegidas: ids(elegidas), a: ids(a), b: ids(b) };
}
const capas = Object.fromEntries(Object.entries(detalle).map(([r, d]) => [r, d.capa]));
const sinFilas = ligero ? reglas.filter((r) => !detalle[r].b.length) : [];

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
  huecosLigero: sinFilas,
  reglas: detalle,
};
escribirJSON(`${RUTAS.trabajo}/embudo-${id}.json`, embudo);

const csv = abs(`${RUTAS.evidencias}/embudo.csv`);
mkdirSync(dirname(csv), { recursive: true });
if (!existsSync(csv)) writeFileSync(csv, 'fecha,epica,modo,reglas,exactas,decididas,reconciliador,ligero,codes_inventados\n');
appendFileSync(csv, [embudo.fecha, id, embudo.modo, total, ex, de, di, li, inventados.length].join(',') + '\n');

if (ligero) console.log(`modo ligero: ${li} reglas solo con B, ${sinFilas.length} sin filas (hueco)`);
console.log(`exactas ${pct(ex)} %, ya decididas ${pct(de)} %, al reconciliador ${di} (${pct(di)} %), codes inventados ${inventados.length}`);
if (inventados.length) console.log(`codes inventados: ${inventados.join(', ')}`);
