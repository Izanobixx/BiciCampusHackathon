#!/usr/bin/env node
// Plan de ejecución: agrupa historias por change, calcula olas y carriles.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { abs, leerJSON } from './lib.mjs';
import { RUTAS } from './rutas.mjs';
import { claveRegla, leer, leerHistorias } from './analisis.mjs';

const id = process.argv[2];
if (!id) {
  console.error('uso: plan.mjs <ID>');
  process.exit(1);
}
const md = leer(`${RUTAS.trabajo}/historias-${id}.md`);
if (md === null) {
  console.error(`falta docs/trabajo/historias-${id}.md`);
  process.exit(1);
}
const historias = leerHistorias(id, md);
const sinChange = historias.filter((h) => !h.change);
if (sinChange.length) {
  console.error(`historias sin Change: ${sinChange.map((h) => h.id).join(', ')}`);
  process.exit(1);
}
const avisos = [];

// ---- Equipo y coste --------------------------------------------------------
let coste = { S: 1, M: 2, L: 4 };
const personas = [];
let presupuesto = null;
const eq = leer(RUTAS.equipo);
if (eq === null) avisos.push(`no existe ${RUTAS.equipo}: un solo carril "sin-asignar" y coste S=1 M=2 L=4`);
else
  for (const l of eq.split(/\r?\n/)) {
    const t = l.replace(/[*`]/g, '');
    const c = /^\s*[-*]?\s*coste\s*:\s*(.*)$/i.exec(t);
    if (c) {
      for (const m of c[1].matchAll(/([SML])\s*=\s*(\d+(?:\.\d+)?)/gi)) coste[m[1].toUpperCase()] = Number(m[2]);
      continue;
    }
    const pr = /^\s*[-*]?\s*presupuesto restante\s*:\s*(\d+(?:[.,]\d+)?)/i.exec(t);
    if (pr) {
      presupuesto = Number(pr[1].replace(',', '.'));
      continue;
    }
    const p = /^\s*[-*]\s+([^:]+?)\s*:\s*(.+)$/.exec(t);
    if (p) personas.push({ nombre: p[1], caps: p[2].toLowerCase().split(/[\s,;]+/).filter(Boolean), carga: 0 });
  }
if (!personas.length) personas.push({ nombre: 'sin-asignar', caps: null, carga: 0 });

// ---- Changes ---------------------------------------------------------------
const changes = new Map();
for (const h of historias) {
  const c = changes.get(h.change) ?? { nombre: h.change, historias: [], caps: new Set(), deps: new Set(), coste: 0 };
  c.historias.push(h);
  h.capacidad.split(/[\s,;]+/).filter(Boolean).forEach((x) => c.caps.add(x));
  c.coste += coste[h.estimacion] ?? coste.M;
  changes.set(h.change, c);
}
const nombres = new Map([...changes.keys()].map((n) => [n.toLowerCase(), n]));
for (const h of historias)
  for (const d of h.depende) {
    const o = nombres.get(d.toLowerCase());
    if (!o) avisos.push(`${h.id} depende del change ${d}, que no existe`);
    else if (o !== h.change) changes.get(h.change).deps.add(o);
  }

// Orden topológico estable; detecta ciclos.
const orden = [];
const estado = new Map();
let ciclo = null;
const visitar = (n, ruta) => {
  if (ciclo || estado.get(n) === 2) return;
  if (estado.get(n) === 1) {
    ciclo = [...ruta.slice(ruta.indexOf(n)), n];
    return;
  }
  estado.set(n, 1);
  for (const d of [...changes.get(n).deps].sort()) visitar(d, [...ruta, n]);
  estado.set(n, 2);
  orden.push(n);
};
for (const n of [...changes.keys()].sort()) visitar(n, []);
if (ciclo) {
  console.error(`ciclo de dependencias entre changes: ${ciclo.join(' a ')}`);
  process.exit(3);
}

// ---- Olas ------------------------------------------------------------------
const esNucleo = (n) => n.toLowerCase() === 'nucleo';
const hayNucleo = [...changes.keys()].some(esNucleo);
const olas = [];
for (const n of orden) {
  const c = changes.get(n);
  let ola = esNucleo(n) ? 0 : Math.max(hayNucleo ? 1 : 0, ...[...c.deps].map((d) => changes.get(d).ola + 1));
  if (!esNucleo(n))
    while ((olas[ola] ?? []).some((o) => [...o.caps].some((x) => c.caps.has(x)))) ola++;
  c.ola = ola;
  (olas[ola] ??= []).push(c);
}

// ---- Carriles --------------------------------------------------------------
for (const grupo of olas) {
  for (const c of grupo ?? []) {
    const aptas = personas.filter((p) => !p.caps || [...c.caps].every((x) => p.caps.includes(x)));
    if (!aptas.length) avisos.push(`nadie en el equipo cubre las capacidades de ${c.nombre} (${[...c.caps].join(', ')})`);
    const p = (aptas.length ? aptas : personas).reduce((a, b) => (b.carga < a.carga ? b : a));
    p.carga += c.coste;
    c.carril = p.nombre;
  }
}

// ---- Coste y presupuesto ---------------------------------------------------
// Prioridad de recorte: se deja fuera primero lo de las olas finales y, dentro de una ola, lo más caro.
// Nunca se recorta el núcleo ni un change del que dependa otro que se mantiene.
const costeTotal = [...changes.values()].reduce((a, c) => a + c.coste, 0);
const recorte = [];
if (presupuesto === null) avisos.push('docs/equipo.md no tiene la línea "presupuesto restante:": no se compara el coste');
else if (costeTotal > presupuesto) {
  let resto = costeTotal;
  const mantenidos = new Set(changes.keys());
  const candidatos = [...changes.values()]
    .filter((c) => !esNucleo(c.nombre))
    .sort((a, b) => b.ola - a.ola || b.coste - a.coste || a.nombre.localeCompare(b.nombre));
  for (const c of candidatos) {
    if (resto <= presupuesto) break;
    const hayDependientes = [...mantenidos].some((n) => n !== c.nombre && changes.get(n).deps.has(c.nombre));
    if (hayDependientes) continue;
    mantenidos.delete(c.nombre);
    recorte.push(c);
    resto -= c.coste;
  }
  avisos.push(`el plan cuesta ${costeTotal} y el presupuesto restante es ${presupuesto}: no cabe`);
  if (recorte.length) avisos.push(`sugerencia: dejar fuera ${recorte.map((c) => `${c.nombre} (${c.coste}, ola ${c.ola})`).join(', ')}${resto <= presupuesto ? '' : `; aun así quedarían ${resto}, más que el presupuesto`}`);
  else avisos.push('no hay ningún change recortable: revisad el presupuesto o el alcance');
}

// ---- Cobertura del contrato ------------------------------------------------
const contrato = leerJSON(RUTAS.contrato, null);
if (!contrato?.[id]) avisos.push(`el contrato no tiene la épica ${id}: no se comprueba la cobertura`);
else {
  const cubiertas = new Set(historias.flatMap((h) => h.cubre));
  for (const r of contrato[id].reglas) if (!cubiertas.has(claveRegla(id, r.id))) avisos.push(`regla sin cubrir: ${r.id}`);
}

// ---- Salida ----------------------------------------------------------------
const salida = [`# Plan ${id}`, ''];
olas.forEach((grupo, i) => {
  if (!grupo?.length) return;
  salida.push(`## Ola ${i}${i === 0 && esNucleo(grupo[0].nombre) ? ' (núcleo)' : ''}`, '', '| change | historias | capacidades | carril | coste | estado-cr |', '|---|---|---|---|---|---|');
  for (const c of grupo) {
    const crs = [...new Set(c.historias.map((h) => h.estadoCR).filter(Boolean))].join(', ');
    salida.push(`| ${c.nombre} | ${c.historias.map((h) => h.id).join(', ')} | ${[...c.caps].join(', ')} | ${c.carril} | ${c.coste} | ${crs} |`);
  }
  salida.push('');
});
salida.push('## Coste', '', `- coste estimado: ${costeTotal}`, `- presupuesto restante: ${presupuesto ?? 'sin dato'}`, `- resultado: ${presupuesto === null ? 'sin comparar' : costeTotal <= presupuesto ? 'cabe' : 'no cabe'}`, ...recorte.map((c) => `- dejar fuera: ${c.nombre} (coste ${c.coste}, ola ${c.ola})`), '');
salida.push('## Avisos', '', ...(avisos.length ? avisos.map((a) => `- ${a}`) : ['- (ninguno)']), '');
const destino = abs(`${RUTAS.trabajo}/plan-${id}.md`);
mkdirSync(dirname(destino), { recursive: true });
writeFileSync(destino, salida.join('\n'));

for (const a of avisos) console.log(`AVISO: ${a}`);
console.log(`coste estimado ${costeTotal}, presupuesto restante ${presupuesto ?? 'sin dato'}`);
console.log(`${historias.length} historias, ${changes.size} changes, ${olas.filter((g) => g?.length).length} olas`);
