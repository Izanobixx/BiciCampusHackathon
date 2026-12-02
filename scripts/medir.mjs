#!/usr/bin/env node
// Mide el tiempo de una fase. Uso: medir.mjs <id> <fase> inicio|fin
// "inicio" guarda la hora, el commit actual y el coste acumulado en .claude/.estado/.
// "fin" añade una fila (en minutos) a docs/evidencias/medicion.csv y, si el id empieza por CR,
// una sección a docs/evidencias/cambios-requisitos.md.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { abs, escribirJSON, leerJSON, sh } from './lib.mjs';
import { RUTAS } from './rutas.mjs';
import { leer, leerCabecera } from './analisis.mjs';

const [id, fase, momento] = process.argv.slice(2);
if (!id || !fase || !['inicio', 'fin'].includes(momento) || !/^[\w.-]+$/.test(id) || !/^[\w.-]+$/.test(fase)) {
  console.error('uso: medir.mjs <id> <fase> inicio|fin');
  process.exit(1);
}

const CSV = `${RUTAS.evidencias}/medicion.csv`;
const CAMBIOS = `${RUTAS.evidencias}/cambios-requisitos.md`;
const LIBRO_COSTE = '.claude/scratchpad/coste.json';
const estadoRuta = `${RUTAS.estado}/medicion-${id}-${fase}.json`;

const hora = (d) =>
  new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);

// Total acumulado de node .claude/hooks/budget.js report; null si no da una cifra.
function costeTotal() {
  if (!existsSync(abs(LIBRO_COSTE))) return null;
  const m = /Total: \*\*([\d.]+) \$\*\*/.exec(sh('node .claude/hooks/budget.js report'));
  return m ? Number(m[1]) : null;
}

if (momento === 'inicio') {
  const commit = sh('git rev-parse HEAD').trim();
  const ahora = new Date();
  escribirJSON(estadoRuta, { id, fase, inicio: ahora.toISOString(), commit, coste: costeTotal() });
  console.log(`INICIO ${id} ${fase}: ${hora(ahora)} (Europe/Madrid), commit ${commit.slice(0, 7) || 'ninguno'}`);
  process.exit(0);
}

const est = leerJSON(estadoRuta, null);
if (!est) {
  console.error(`no hay inicio para ${id} ${fase}: ejecuta primero medir.mjs ${id} ${fase} inicio`);
  process.exit(1);
}
const fin = new Date();
const minutos = Math.round(((fin - new Date(est.inicio)) / 60000) * 10) / 10;

mkdirSync(dirname(abs(CSV)), { recursive: true });
if (!existsSync(abs(CSV))) writeFileSync(abs(CSV), 'id,fase,inicio,fin,minutos\n');
appendFileSync(abs(CSV), `${id},${fase},${hora(new Date(est.inicio))},${hora(fin)},${minutos}\n`);
unlinkSync(abs(estadoRuta));
console.log(`FIN ${id} ${fase}: ${minutos} minutos`);

if (/^CR/i.test(id)) {
  const cr = id.toUpperCase();
  const lista = (a) => (a.length ? a.join(', ') : 'ninguno');
  const impacto = leerJSON(`${RUTAS.trabajo}/impacto-${cr}.json`, null);
  const analisisB = leer(`${RUTAS.trabajo}/analisis-${cr}.B.md`);
  const escalado =
    (analisisB && leerCabecera(analisisB).alcance === 'COMPORTAMIENTO') || leer(`${RUTAS.trabajo}/analisis-${cr}.A.md`) !== null;
  let modo = impacto?.modo ?? (escalado ? 'COMPLETO' : 'SIN DATO');
  if (impacto?.modo === 'LIGERO' && escalado) modo = 'COMPLETO (escalado desde LIGERO)';

  const pausados = [];
  const pausasRuta = abs(`${RUTAS.estado}/pausas.jsonl`);
  if (existsSync(pausasRuta))
    for (const l of readFileSync(pausasRuta, 'utf8').split(/\r?\n/).filter(Boolean))
      try {
        const e = JSON.parse(l);
        if (e.accion === 'poner' && e.t >= est.inicio && !pausados.includes(e.change)) pausados.push(e.change);
      } catch {}

  const patron = new RegExp(`(^|-)${cr.toLowerCase()}-`);
  const nombres = (d) =>
    existsSync(abs(d)) ? readdirSync(abs(d), { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== 'archive').map((e) => e.name) : [];
  const creados = [...nombres(RUTAS.changes), ...nombres(`${RUTAS.changes}/archive`)].filter((n) => patron.test(n)).sort();

  const commit = /^[0-9a-f]{7,40}$/.test(est.commit ?? '') ? est.commit : '';
  const bloque = (t) => '```\n' + t + '\n```';
  const tests = commit ? sh(`git diff --stat ${commit}..HEAD -- apps/api/test apps/web/test`).trim() : null;
  const sistema = commit ? sh(`git log --oneline ${commit}..HEAD -- .claude/agents .claude/skills`).trim() : null;

  const costeIni = est.coste;
  const costeFin = costeTotal();
  const coste =
    typeof costeIni === 'number' && typeof costeFin === 'number' && costeFin >= costeIni
      ? `${(costeFin - costeIni).toFixed(2)} $`
      : 'SIN DATO';

  const seccion = [
    `## ${cr}`,
    '',
    `- Llegada: ${hora(new Date(est.inicio))} (Europe/Madrid)`,
    `- Cierre: ${hora(fin)} (Europe/Madrid)`,
    `- Minutos: ${minutos}`,
    `- Modo: ${modo}`,
    `- Reglas tocadas: ${lista(impacto?.reglas ?? [])}`,
    `- Changes pausados: ${lista(pausados)}`,
    `- Changes creados: ${lista(creados)}`,
    `- Tests modificados: ${tests === null ? 'SIN DATO' : tests ? '\n' + bloque(tests) : 'ninguno'}`,
    `- Agentes o skills modificados: ${
      sistema === null
        ? 'SIN DATO'
        : sistema
          ? '\n' + bloque(sistema) + '\n  INCUMPLIDO: durante un CR no se modifica ningún agente ni ninguna skill.'
          : 'ninguno'
    }`,
    `- Coste: ${coste}`,
    '',
  ].join('\n');

  if (!existsSync(abs(CAMBIOS))) writeFileSync(abs(CAMBIOS), '# Cambios de requisitos\n\nUna sección por CR, generada por scripts/medir.mjs al cerrar.\n\n');
  appendFileSync(abs(CAMBIOS), seccion + '\n');
  console.log(`SECCION ${cr} añadida a ${CAMBIOS}`);
  if (sistema) console.error('INCUMPLIDO: se han modificado agentes o skills durante el CR');
}
