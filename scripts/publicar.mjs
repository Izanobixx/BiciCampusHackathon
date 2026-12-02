#!/usr/bin/env node
// Crea las issues de las historias selladas. Sin --publicar solo ensaya.
import { spawnSync } from 'node:child_process';
import { estadoSello } from './lib.mjs';
import { RUTAS } from './rutas.mjs';
import { leer, leerHistorias } from './analisis.mjs';

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const publicar = args.includes('--publicar');
if (!id) {
  console.error('uso: publicar.mjs <ID> [--publicar]');
  process.exit(1);
}
const ruta = `${RUTAS.trabajo}/historias-${id}.md`;
const md = leer(ruta);
if (md === null) {
  console.error(`falta ${ruta}`);
  process.exit(1);
}
const sello = estadoSello(ruta);
if (sello !== 'INTACTO') {
  console.error(`las historias no están selladas (${sello}): ${ruta}`);
  process.exit(1);
}

const historias = leerHistorias(id, md);
const cuerpo = (h) =>
  [
    `Parte de la épica ${h.epica}, fichero: ${RUTAS.epicas}/${h.epica}.md`,
    '',
    h.texto.trim(),
    '',
    '## Reglas de la épica que cubre',
    ...h.cubre.map((r) => `- ${r}`),
    '',
    '## Estimación',
    h.estimacion || 'M',
  ].join('\n');
const etiquetas = (h) => ['historia', ...(h.estimacion ? [`estimacion:${h.estimacion}`] : [])];

for (const h of historias) {
  const titulo = `[${h.id}] ${h.titulo}`;
  if (!publicar) {
    console.log(`ENSAYO: ${titulo} (${etiquetas(h).join(', ')})`);
    continue;
  }
  const r = spawnSync('gh', ['issue', 'create', '--title', titulo, '--label', etiquetas(h).join(','), '--body-file', '-'], {
    input: cuerpo(h),
    encoding: 'utf8',
  });
  if (r.status !== 0) {
    console.error(`fallo al crear ${titulo}: ${r.stderr || r.error?.message}`);
    process.exit(1);
  }
  console.log(`CREADA: ${titulo} ${r.stdout.trim()}`);
}
console.log(publicar ? `${historias.length} issues creadas` : `ENSAYO: ${historias.length} issues, usa --publicar para crearlas`);
