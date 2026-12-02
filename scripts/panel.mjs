#!/usr/bin/env node
// Panel de cifras para el jurado: regenera la telemetría y escribe docs/evidencias/panel.md con cada cifra y su fuente.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { decisiones } from './analisis.mjs';
import { abs, estadoSello, ficheros, leerJSON } from './lib.mjs';
import { RUTAS } from './rutas.mjs';
import { SIN_DATO, generarTelemetria } from './telemetria.mjs';

// Tarifa orientativa en dólares por millón de tokens (input, output, cache_read, cache_write).
// Entrada y salida, de .claude/hints/modelos-y-presupuesto.md; la caché, un 10 % (lectura) y un 125 % (escritura) de la entrada.
const TARIFAS = [
  { re: /sonnet/i, p: [2, 10, 0.2, 2.5] },
  { re: /haiku/i, p: [0.1, 0.5, 0.01, 0.125] },
  { re: /opus/i, p: [4, 20, 0.4, 5] },
];

const leerCsv = (ruta) => {
  const f = abs(ruta);
  if (!existsSync(f)) return [];
  const [cab, ...resto] = readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean);
  const cols = (cab ?? '').split(',');
  return resto.map((l) => Object.fromEntries(l.split(',').map((v, i) => [cols[i], v])));
};
const fmt = (n) => (typeof n === 'number' ? (Math.round(n * 100) / 100).toLocaleString('es-ES') : n);
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)} %` : SIN_DATO);
const esNum = (v) => v !== SIN_DATO && v !== '' && Number.isFinite(Number(v));

const salida = ['# Panel de cifras', '', `Generado: ${new Date().toISOString()}`, ''];
const tabla = (cab, filas) => [`| ${cab.join(' | ')} |`, `|${cab.map(() => '---').join('|')}|`, ...filas.map((f) => `| ${f.join(' | ')} |`), ''];

// ---- Embudo ----------------------------------------------------------------
const embudo = leerCsv(`${RUTAS.evidencias}/embudo.csv`);
salida.push('## Embudo de requisitos', '', 'Fuente: docs/evidencias/embudo.csv (lo escribe scripts/comparar.mjs).', '');
if (!embudo.length) salida.push('SIN DATO: todavía no se ha ejecutado comparar.mjs.', '');
else
  salida.push(
    ...tabla(
      ['épica', 'modo', 'reglas', 'exactas', 'ya decididas', 'al reconciliador', 'codes inventados'],
      embudo.map((e) => [e.epica, e.modo, e.reglas, `${e.exactas} (${pct(Number(e.exactas), Number(e.reglas))})`, e.decididas, e.reconciliador, e.codes_inventados]),
    ),
  );

// ---- Decisiones ------------------------------------------------------------
let dec = null;
try {
  dec = decisiones();
} catch {}
salida.push('## Decisiones', '', 'Fuente: docs/memoria/decisiones.md.', '');
salida.push(existsSync(abs(RUTAS.memoria)) && dec ? `- decididas: ${dec.ids.size}\n- propuestas sin decidir: ${dec.propuestas.size}\n` : 'SIN DATO: no existe decisiones.md.\n');

// ---- Changes archivados ----------------------------------------------------
const dirs = (r) => (existsSync(abs(r)) ? readdirSync(abs(r), { withFileTypes: true }).filter((e) => e.isDirectory()) : []);
const archivados = dirs(`${RUTAS.changes}/archive`).length;
const activos = dirs(RUTAS.changes).filter((e) => e.name !== 'archive').length;
salida.push('## Changes', '', 'Fuente: carpetas de openspec/changes.', '', `- archivados: ${archivados}`, `- en curso: ${activos}`, '');

// ---- Tests trazables -------------------------------------------------------
const RE_ESCENARIO = /^####\s+Scenario:\s*(.+?)\s*$/gm;
const RE_IT = /\bit\(\s*(['"`])(.+?)\1\s*,/g;
const escenarios = new Set();
for (const f of ficheros(RUTAS.specs).filter((x) => x.endsWith('spec.md')))
  for (const m of readFileSync(abs(f), 'utf8').matchAll(RE_ESCENARIO)) escenarios.add(m[1]);
const titulosIt = new Set();
let pendientes = 0;
for (const r of [RUTAS.testsAceptacion, RUTAS.testsWeb])
  for (const f of ficheros(r).filter((x) => /\.test\.tsx?$/.test(x))) {
    const txt = readFileSync(abs(f), 'utf8');
    for (const m of txt.matchAll(RE_IT)) titulosIt.add(m[2]);
    pendientes += (txt.match(/PENDIENTE: lo rellena autor-tests/g) ?? []).length;
  }
const trazables = [...titulosIt].filter((t) => /^\[(US-\d+|NUCLEO-\d+)\]/.test(t));
const conSpec = trazables.filter((t) => escenarios.has(t));
salida.push(
  '## Tests trazables',
  '',
  'Fuente: "#### Scenario:" de openspec/specs y los it() de apps/api/test/aceptacion y apps/web/test/aceptacion.',
  '',
  `- escenarios en las specs: ${escenarios.size}`,
  `- tests con título C4: ${trazables.length}`,
  `- tests cuyo título coincide con un escenario de spec: ${conSpec.length} (${pct(conSpec.length, escenarios.size)} de los escenarios)`,
  `- tests aún pendientes de rellenar: ${pendientes}`,
  '',
);

// ---- Sellos ----------------------------------------------------------------
const sellos = ficheros(RUTAS.aprobaciones).filter((f) => f.endsWith('.json') && !/\/qa-/.test(f));
const cuenta = { INTACTO: 0, ROTO: 0, SIN_SELLO: 0 };
for (const f of sellos) {
  const s = leerJSON(f, null);
  if (s?.ruta) cuenta[estadoSello(s.ruta)]++;
}
salida.push('## Sellos de aprobación', '', 'Fuente: docs/aprobaciones/*.json comparados con el contenido actual de cada ruta.', '', `- sellos: ${sellos.length}`, `- intactos: ${cuenta.INTACTO}`, `- rotos: ${cuenta.ROTO}`, '');

// ---- Tokens por agente y coste --------------------------------------------
const tele = generarTelemetria();
const porAgente = new Map();
let costeTotal = 0;
let costeCalculable = true;
let sinDato = 0;
for (const [, , agente, modelo, i, o, cr, cw] of tele) {
  const a = porAgente.get(agente) ?? { n: 0, i: 0, o: 0, cr: 0, cw: 0, coste: 0, sin: 0 };
  a.n++;
  porAgente.set(agente, a);
  if (![i, o, cr, cw].every(esNum)) {
    a.sin++;
    sinDato++;
    continue;
  }
  a.i += Number(i);
  a.o += Number(o);
  a.cr += Number(cr);
  a.cw += Number(cw);
  const t = TARIFAS.find((x) => x.re.test(modelo));
  if (t) {
    const c = (Number(i) * t.p[0] + Number(o) * t.p[1] + Number(cr) * t.p[2] + Number(cw) * t.p[3]) / 1e6;
    a.coste += c;
    costeTotal += c;
  } else costeCalculable = false;
}
salida.push('## Tokens por agente', '', 'Fuente: docs/evidencias/telemetria.csv (scripts/telemetria.mjs, a partir de .claude/.estado/agentes.jsonl).', '');
salida.push(
  ...(porAgente.size
    ? tabla(['agente', 'ejecuciones', 'input', 'output', 'cache_read', 'cache_write', 'coste estimado (USD)'], [...porAgente].map(([n, a]) => [n, `${a.n}${a.sin ? ` (${a.sin} sin dato)` : ''}`, fmt(a.i), fmt(a.o), fmt(a.cr), fmt(a.cw), fmt(a.coste)]))
    : ['SIN DATO: no hay ejecuciones registradas.', '']),
);

// ---- Duración por fase -----------------------------------------------------
const med = leerCsv(`${RUTAS.evidencias}/medicion.csv`).filter((m) => esNum(m.minutos));
const porFase = new Map();
for (const m of med) porFase.set(m.fase, (porFase.get(m.fase) ?? 0) + Number(m.minutos));
salida.push('## Duración por fase', '', 'Fuente: docs/evidencias/medicion.csv (lo escribe scripts/medir.mjs).', '');
salida.push(...(porFase.size ? tabla(['fase', 'minutos'], [...porFase].map(([f, m]) => [f, fmt(m)])) : ['SIN DATO: no hay mediciones cerradas.', '']));

// ---- Coste -----------------------------------------------------------------
salida.push(
  '## Coste',
  '',
  'Fuente: tokens de telemetria.csv por la tarifa orientativa de scripts/panel.mjs (TARIFAS). Es una estimación, no la factura.',
  '',
  `- coste estimado total: ${porAgente.size ? `${fmt(costeTotal)} USD${costeCalculable ? '' : ' (sin contar modelos sin tarifa)'}` : SIN_DATO}`,
  `- ejecuciones sin dato: ${sinDato}`,
  '',
);

const destino = abs(`${RUTAS.evidencias}/panel.md`);
mkdirSync(dirname(destino), { recursive: true });
writeFileSync(destino, salida.join('\n'));
console.log(`panel escrito en ${RUTAS.evidencias}/panel.md`);
