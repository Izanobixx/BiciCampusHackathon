#!/usr/bin/env node
// Mide la duración de una fase: medir.mjs <id> <fase> inicio|fin. Escribe docs/evidencias/medicion.csv (minutos).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { abs } from './lib.mjs';
import { RUTAS } from './rutas.mjs';

const [id, fase, evento] = process.argv.slice(2);
if (!id || !fase || !['inicio', 'fin'].includes(evento)) {
  console.error('uso: medir.mjs <id> <fase> inicio|fin');
  process.exit(1);
}
const CAB = 'id,fase,inicio,fin,minutos';
const csv = abs(`${RUTAS.evidencias}/medicion.csv`);
mkdirSync(dirname(csv), { recursive: true });
const filas = existsSync(csv) ? readFileSync(csv, 'utf8').split(/\r?\n/).filter((l) => l && l !== CAB) : [];
const ahora = new Date().toISOString();

if (evento === 'inicio') {
  filas.push([id, fase, ahora, '', ''].join(','));
  console.log(`inicio medido: ${id} ${fase}`);
} else {
  let i = -1;
  filas.forEach((l, k) => {
    const c = l.split(',');
    if (c[0] === id && c[1] === fase && !c[3]) i = k;
  });
  if (i < 0) {
    console.error(`no hay un inicio abierto para ${id} ${fase}`);
    process.exit(1);
  }
  const c = filas[i].split(',');
  const min = Math.round(((Date.parse(ahora) - Date.parse(c[2])) / 60000) * 100) / 100;
  filas[i] = [c[0], c[1], c[2], ahora, min].join(',');
  console.log(`fin medido: ${id} ${fase}, ${min} minutos`);
}
writeFileSync(csv, [CAB, ...filas].join('\n') + '\n');
