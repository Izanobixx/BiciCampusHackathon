#!/usr/bin/env node
// Une A, B y la reconciliación en docs/trabajo/requisitos-<ID>.md.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { abs, filasRegla, leerJSON } from './lib.mjs';
import { RUTAS } from './rutas.mjs';
import { COLUMNAS, agrupar, claveRegla, decisiones, decisionesCitadas, leer, leerAnalisis, rutaAnalisis } from './analisis.mjs';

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
const ga = agrupar(A.filas);
const gb = agrupar(B.filas);
const dec = decisiones();

const pendientes = Object.entries(embudo.capas).filter(([, c]) => c === 'difiere').map(([r]) => r);
const rec = new Map();
const mdR = leer(`${RUTAS.trabajo}/reconciliacion-${id}.md`);
if (mdR !== null)
  for (const f of filasRegla(mdR, ['regla', 'clase', 'usar', 'pregunta']))
    rec.set(claveRegla(id, f.regla), f);

const sinFila = pendientes.filter((r) => !rec.has(r));
const sinUsar = pendientes.filter((r) => rec.has(r) && /^(pendiente)?$/i.test(rec.get(r).usar.trim()));
if (sinFila.length || sinUsar.length) {
  if (sinFila.length) console.error(`sin fila en reconciliacion-${id}.md: ${sinFila.join(', ')}`);
  if (sinUsar.length) console.error(`usar = PENDIENTE: ${sinUsar.join(', ')}`);
  process.exit(1);
}

const salida = [];
const poner = (filas = [], origen) => filas.forEach((f) => salida.push({ ...f, origen }));
for (const [r, capa] of Object.entries(embudo.capas)) {
  const a = ga.get(r);
  const b = gb.get(r);
  if (capa === 'exacta') poner(a, 'A=B');
  else if (capa === 'ligero') poner(b, 'B (ligero)');
  else if (capa === 'decidida') {
    const cita = (fs = []) => fs.some((f) => decisionesCitadas(f).some((d) => dec.ids.has(d)));
    if (cita(a)) poner(a, 'decidida (A)');
    else poner(b, 'decidida (B)');
  } else {
    const u = rec.get(r).usar.trim().toUpperCase().replace(/\s+/g, '');
    if (u === 'A') poner(a, 'reconciliada (A)');
    else if (u === 'B') poner(b, 'reconciliada (B)');
    else if (u === 'A+B' || u === 'AB') {
      poner(a, 'reconciliada (A)');
      poner(b, 'reconciliada (B)');
    } else if (u !== 'NINGUNA') fallo(`valor de usar no válido para ${r}: ${rec.get(r).usar} (usa A, B, A+B o NINGUNA)`);
  }
}

const cab = [...COLUMNAS, 'origen'];
const celda = (t) => String(t ?? '').replace(/\|/g, '/').trim();
const tabla = [
  `| ${cab.join(' | ')} |`,
  `|${cab.map(() => '---').join('|')}|`,
  ...salida.map((f) => `| ${cab.map((c) => celda(f[c])).join(' | ')} |`),
];
const huecos = [...A.huecos.map((h) => `- (A) ${h}`), ...B.huecos.map((h) => `- (B) ${h}`)];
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
