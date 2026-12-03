#!/usr/bin/env node
// Genera el esqueleto de tests de aceptación a partir de la spec sellada.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { abs, estadoSello, ficheros, rutaTests } from './lib.mjs';
import { RUTAS } from './rutas.mjs';
import { leer } from './analisis.mjs';

const args = process.argv.slice(2);
const change = args.find((a) => !a.startsWith('--'));
const forzar = args.includes('--forzar');
if (!change) {
  console.error('uso: esqueletos.mjs <change> [--forzar]');
  process.exit(1);
}
const dir = `${RUTAS.changes}/${change}`;
const sello = estadoSello(dir);
if (sello !== 'INTACTO') {
  console.error(`la spec no está sellada (${sello}): ${dir}`);
  process.exit(1);
}

const RE_ETIQUETA = /^\[(US-\d+|NUCLEO-\d+|[A-Z]+\d+-[A-Z]+\d+)\]/;
const titulos = [];
for (const f of ficheros(`${dir}/specs`).filter((f) => /(^|\/)spec\.md$/.test(f)))
  for (const l of leer(f).split(/\r?\n/)) {
    const m = /^####\s+Scenario:\s*(.+?)\s*$/.exec(l);
    if (m && RE_ETIQUETA.test(m[1]) && !titulos.includes(m[1])) titulos.push(m[1]);
  }
if (!titulos.length) {
  console.error(`no hay escenarios con etiqueta en ${dir}/specs`);
  process.exit(1);
}

const destino = rutaTests(change);
if (existsSync(abs(destino)) && !forzar) {
  console.error(`ya existe ${destino}: usa --forzar para sobrescribir`);
  process.exit(1);
}
const lit = (t) => `'${t.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const cuerpo = [
  "import { describe, it } from 'vitest';",
  '',
  `describe(${lit(change)}, () => {`,
  ...titulos.map((t) => `  it(${lit(t)}, () => {\n    throw new Error('PENDIENTE: lo rellena autor-tests');\n  });`),
  '});',
  '',
].join('\n');
mkdirSync(dirname(abs(destino)), { recursive: true });
writeFileSync(abs(destino), cuerpo);
console.log(`${titulos.length} esqueletos en ${destino}`);
