#!/usr/bin/env node
import { existsSync, readdirSync } from 'node:fs';
import { abs, estadoQA, estadoSello, leerJSON, ramaActual, rutaTests } from './lib.mjs';
import { RUTAS } from './rutas.mjs';

const rama = ramaActual();
console.log(`rama: ${rama}`);

if (existsSync(abs(RUTAS.trabajo))) {
  for (const n of readdirSync(abs(RUTAS.trabajo)).sort()) {
    if (/^(requisitos|historias)/.test(n) || /^plan-.*\.md$/.test(n)) {
      const r = `${RUTAS.trabajo}/${n}`;
      console.log(`${r}: ${estadoSello(r)}`);
    }
  }
}

const changes = new Set();
if (existsSync(abs(RUTAS.changes)))
  for (const e of readdirSync(abs(RUTAS.changes), { withFileTypes: true }))
    if (e.isDirectory() && e.name !== 'archive') changes.add(e.name);
if (rama && rama !== 'main') changes.add(rama);

const filtro = process.argv[2];
for (const c of [...changes].sort()) {
  if (filtro && c !== filtro) continue;
  const spec = estadoSello(`${RUTAS.changes}/${c}`);
  const t = rutaTests(c);
  const tests = existsSync(abs(t)) ? estadoSello(t) : 'NO_EXISTE';
  const q = estadoQA(c);
  const qa =
    typeof q === 'string'
      ? q
      : `${q.estado} (${q.vigente ? 'diff vigente' : 'DIFF CAMBIADO: revisar otra vez'})`;
  const v = leerJSON(`${RUTAS.estado}/verde-${c}.json`, {});
  const n = Number(v.intento) || 0;
  console.log(`change ${c}: spec ${spec}, tests ${tests}, QA ${qa}, intentos en rojo ${n}/3`);
}
