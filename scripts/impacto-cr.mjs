#!/usr/bin/env node
// Impacto de un CR: reglas que toca, changes y tests que las citan ([Ex-Rn] o [CRn-Cm]) y modo LIGERO o COMPLETO.
// Modo: LIGERO solo si el CR no define reglas propias y todas las reglas que toca ya llevan su etiqueta
// en negocio.ts (es decir, solo cambian valores). En cualquier otro caso, o si hay duda, COMPLETO.
// El analista B puede escalar a COMPLETO con "ALCANCE: COMPORTAMIENTO"; nunca se baja de COMPLETO a LIGERO.
import { existsSync, readdirSync } from 'node:fs';
import { abs, escribirJSON, ficheros, leerJSON } from './lib.mjs';
import { RUTAS } from './rutas.mjs';
import { leer } from './analisis.mjs';

const id = (process.argv[2] ?? '').toUpperCase();
if (!/^CR\d+$/.test(id)) {
  console.error('uso: impacto-cr.mjs CR<n>');
  process.exit(1);
}
const md = leer(`${RUTAS.epicas}/${id}.md`);
if (md === null) {
  console.error(`falta ${RUTAS.epicas}/${id}.md: ejecuta node scripts/epicas.mjs`);
  process.exit(1);
}
const contrato = leerJSON(RUTAS.contrato, {});
if (!contrato[id]) {
  console.error(`${id} no está en ${RUTAS.contrato}: ejecuta node scripts/epicas.mjs`);
  process.exit(1);
}

const clave = (r) => {
  const m = /^([A-Z]+)(\d+)-[A-Z]+(\d+)$/.exec(r);
  return m ? [m[1], Number(m[2]), Number(m[3])] : [r, 0, 0];
};
const orden = (a, b) => {
  const [x, y] = [clave(a), clave(b)];
  return x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1] || x[2] - y[2];
};

// ---- Reglas que toca el CR ------------------------------------------------
const conocidas = new Set(
  Object.entries(contrato)
    .filter(([k]) => k !== '_catalogo')
    .flatMap(([, e]) => (e.reglas ?? []).map((r) => r.id)),
);
const propias = (contrato[id].reglas ?? []).map((r) => r.id);
// Reglas de épica tocadas: el campo afecta de cada regla del CR (ya con los rangos expandidos).
// Si el contrato no trae ninguno, se recurre a las citas "E2-R5" o "E2 R5" del texto del CR.
const deAfecta = (contrato[id].reglas ?? []).flatMap((r) => r.afecta ?? []);
const deTexto = [...md.matchAll(/\b([A-Z]+\d+)[-\s]R(\d+)\b/g)].map((m) => `${m[1]}-R${m[2]}`);
const citadas = [...new Set(deAfecta.length ? deAfecta : deTexto)].filter((r) => !r.startsWith(`${id}-`));
const desconocidas = citadas.filter((r) => !conocidas.has(r)).sort(orden);
const tocadas = [...new Set([...citadas.filter((r) => conocidas.has(r)), ...propias])].sort(orden);

const cita = (texto, regla) => texto.includes(`[${regla}]`);
const citadasEn = (texto) => tocadas.filter((r) => cita(texto, r));

// ---- Changes en curso (no se pausan los changes cr) -----------------------
const esCR = (c) => /^cr\d+-/i.test(c);
const enCurso = existsSync(abs(RUTAS.changes))
  ? readdirSync(abs(RUTAS.changes), { withFileTypes: true })
      .filter((e) => e.isDirectory() && e.name !== 'archive')
      .map((e) => e.name)
      .sort()
  : [];
const afectados = new Set();
for (const c of enCurso) {
  if (esCR(c)) continue;
  const texto = ficheros(`${RUTAS.changes}/${c}/specs`)
    .filter((f) => /(^|\/)spec\.md$/.test(f))
    .map((f) => leer(f) ?? '')
    .join('\n');
  if (citadasEn(texto).length) afectados.add(c);
}

// ---- Tests que citan las reglas -------------------------------------------
const tests = [];
for (const f of [...ficheros(RUTAS.testsAceptacion), ...ficheros(RUTAS.testsWeb)].filter((f) => /\.test\.tsx?$/.test(f))) {
  const reglas = citadasEn(leer(f) ?? '');
  if (!reglas.length) continue;
  tests.push({ fichero: f, reglas });
  const change = f.split('/').pop().replace(/\.test\.tsx?$/, '');
  if (enCurso.includes(change) && !esCR(change)) afectados.add(change);
}

// ---- Capacidades ya archivadas que citan las reglas -----------------------
const specs = [];
for (const f of ficheros(RUTAS.specs).filter((f) => /(^|\/)spec\.md$/.test(f))) {
  const reglas = citadasEn(leer(f) ?? '');
  if (reglas.length) specs.push({ fichero: f, capacidad: f.split('/')[2], reglas });
}

// ---- Modo -------------------------------------------------------------------
const negocio = leer(RUTAS.negocio);
let modo = 'COMPLETO';
let motivo;
if (propias.length) motivo = `el CR define reglas propias (${propias.join(', ')})`;
else if (!tocadas.length) motivo = 'no se ha podido identificar ninguna regla tocada';
else if (negocio === null) motivo = `no existe ${RUTAS.negocio}`;
else if (!tocadas.every((r) => cita(negocio, r))) motivo = `hay reglas sin etiqueta en ${RUTAS.negocio}`;
else {
  modo = 'LIGERO';
  motivo = `solo toca reglas ya etiquetadas en ${RUTAS.negocio} y no define reglas propias`;
}

const lista = (a) => (a.length ? a.join(', ') : 'ninguno');
const afectadosOrd = [...afectados].sort();
console.log(`${id}: ${tocadas.length} reglas tocadas`);
console.log(`REGLAS: ${lista(tocadas)}`);
if (desconocidas.length) console.log(`AVISO: reglas citadas que no están en el contrato: ${desconocidas.join(', ')}`);
console.log(`CHANGES: ${lista(afectadosOrd)}`);
for (const t of tests) console.log(`test: ${t.fichero}: ${t.reglas.join(', ')}`);
for (const s of specs) console.log(`spec archivada: ${s.fichero} (${s.capacidad}): ${s.reglas.join(', ')}`);
console.log(`MODO: ${modo}`);
console.log(`MOTIVO: ${motivo}`);

escribirJSON(`${RUTAS.trabajo}/impacto-${id}.json`, {
  cr: id,
  reglas: tocadas,
  propias,
  desconocidas,
  changes: afectadosOrd,
  tests,
  specs,
  modo,
  motivo,
});
