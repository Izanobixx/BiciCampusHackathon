#!/usr/bin/env node
// Une A, B y la reconciliación en docs/trabajo/requisitos-<ID>.md.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { abs, filasRegla, leerJSON } from './lib.mjs';
import { RUTAS } from './rutas.mjs';
import { COLUMNAS, claveRegla, leer, leerAnalisis, rutaAnalisis } from './analisis.mjs';

const id = process.argv[2];
if (!id) {
  console.error('uso: consolidar.mjs <ID>');
  process.exit(1);
}
const fallo = (m) => {
  console.error(m);
  process.exit(1);
};

const embudo = leerJSON(`${RUTAS.trabajo}/embudo-${id}.json`, null);
if (!embudo) fallo(`falta docs/trabajo/embudo-${id}.json: ejecuta antes comparar.mjs ${id}`);
const mdA = embudo.modo === 'ligero' ? '' : leer(rutaAnalisis(id, 'A'));
const mdB = leer(rutaAnalisis(id, 'B'));
if (mdA === null || mdB === null) fallo('faltan los análisis A o B');
const A = leerAnalisis(id, mdA);
const B = leerAnalisis(id, mdB);

const pendientes = Object.entries(embudo.reglas).filter(([, d]) => d.capa === 'difiere').map(([r]) => r);
const rec = new Map();
const mdR = leer(`${RUTAS.trabajo}/reconciliacion-${id}.md`);
if (mdR !== null)
  for (const f of filasRegla(mdR, ['regla', 'clase', 'usar', 'pregunta'])) {
    const r = claveRegla(id, f.regla);
    if (r && !/^-*$/.test(r) && r !== 'REGLA') rec.set(r, [...(rec.get(r) ?? []), f]);
  }

const usarDe = (r) => (rec.get(r) ?? []).map((f) => f.usar.replace(/[`*]/g, '').trim()).filter(Boolean);
const sinFila = pendientes.filter((r) => !rec.has(r));
const sinUsar = pendientes.filter((r) => rec.has(r) && (!usarDe(r).length || usarDe(r).some((u) => /^pendiente$/i.test(u))));
if (sinFila.length || sinUsar.length) {
  if (sinFila.length) console.error(`sin fila en reconciliacion-${id}.md: ${sinFila.join(', ')}`);
  if (sinUsar.length) console.error(`usar = PENDIENTE: ${sinUsar.join(', ')}`);
  process.exit(1);
}

// Filas elegidas por regla. En "difiere", usar = ids de fila separados por coma ("-" o NINGUNA: ninguna).
const porId = new Map([...A.filas, ...B.filas].map((f) => [f.id, f]));
const salida = [];
for (const [r, d] of Object.entries(embudo.reglas)) {
  let elegidas = d.elegidas;
  if (d.capa === 'difiere') {
    elegidas = usarDe(r).flatMap((u) => (/^(-|ninguna?)$/i.test(u) ? [] : u.split(/[\s,;]+/).filter(Boolean).map((x) => x.toUpperCase())));
    const ajenos = elegidas.filter((x) => ![...d.a, ...d.b].includes(x));
    if (ajenos.length) fallo(`usar de ${r} cita filas que no son de esa regla: ${ajenos.join(', ')}`);
  }
  for (const x of new Set(elegidas)) salida.push({ ...porId.get(x), origen: x });
}

const conAfecta = salida.some((f) => String(f.afecta ?? '').trim());
const cab = [...COLUMNAS.filter((c) => c !== 'id' && (c !== 'afecta' || conAfecta)), 'origen'];
const celda = (t) => String(t ?? '').replace(/\|/g, '/').trim();
const tabla = [
  `| ${cab.join(' | ')} |`,
  `|${cab.map(() => '---').join('|')}|`,
  ...salida.map((f) => `| ${cab.map((c) => celda(f[c])).join(' | ')} |`),
];
const sinFilas = (embudo.huecosLigero ?? []).map((r) => `- (B) ${r}: sin filas en el análisis`);
const huecos = [...A.huecos.map((h) => `- (A) ${h}`), ...B.huecos.map((h) => `- (B) ${h}`), ...sinFilas];
const md = [
  `# Requisitos ${id}`,
  '',
  ...tabla,
  '',
  '## Huecos señalados por los analistas (revisar antes de sellar)',
  '',
  ...(huecos.length ? huecos : ['- (ninguno)']),
  '',
].join('\n');

const destino = abs(`${RUTAS.trabajo}/requisitos-${id}.md`);
mkdirSync(dirname(destino), { recursive: true });
writeFileSync(destino, md);
console.log(`${salida.length} filas, ${huecos.length} huecos en docs/trabajo/requisitos-${id}.md`);
