#!/usr/bin/env node
// Descarga las épicas de la wiki y genera docs/epicas/contrato.json.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { abs, escribirJSON, leerJSON, parsear } from './lib.mjs';
import { IDS_WIKI, RUTAS } from './rutas.mjs';

const local = process.argv.includes('--local');
const previo = leerJSON(RUTAS.contrato, {});
mkdirSync(abs(RUTAS.epicas), { recursive: true });

const contrato = {};
const catalogo = new Set();

for (const id of IDS_WIKI) {
  const destino = abs(`${RUTAS.epicas}/${id}.md`);
  if (!local) {
    try {
      const r = await fetch(`${RUTAS.wikiBase}${id}.md?v=${Date.now()}`);
      if (r.ok) writeFileSync(destino, await r.text());
      else console.error(`aviso: ${id} no disponible (HTTP ${r.status})`);
    } catch (e) {
      console.error(`aviso: no se pudo descargar ${id}: ${e.message}`);
    }
  }
  if (!existsSync(destino)) continue;
  const e = parsear(id, readFileSync(destino, 'utf8'));
  contrato[id] = { titulo: e.titulo, prioridad: e.prioridad, reglas: e.reglas.map(({ id, texto, codes, afecta }) => ({ id, texto, codes, afecta })) };
  for (const r of e.reglas) r.codes.forEach((c) => catalogo.add(c));
  if (!(id in previo)) console.log(`NUEVA: ${id} (${e.reglas.length} reglas)`);
  if (!e.reglas.length) console.error(`AVISO: ${id} tiene 0 reglas`);
}

contrato._catalogo = [...catalogo].sort();
escribirJSON(RUTAS.contrato, contrato);
