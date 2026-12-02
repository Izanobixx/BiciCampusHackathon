import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { escribir, git, node, repoTemporal } from './_util.mjs';

const lib = await import('../../scripts/lib.mjs');

const EPICA_TABLA = `---
title: Alquiler
phase: 1
priority: alta
size: M
---
| Id | Regla | Errores |
|---|---|---|
| **R1** | Una bici por usuario | \`YA_ALQUILADA\` |
| R2 | Bici libre \`NO_DISPONIBLE\` o \`SIN_SALDO\` | \`NO_DISPONIBLE\`, \`SIN_SALDO\` |
`;

test('parsear: tabla con y sin negrita', () => {
  const e = lib.parsear('E1', EPICA_TABLA);
  assert.equal(e.titulo, 'Alquiler');
  assert.equal(e.fase, '1');
  assert.equal(e.prioridad, 'alta');
  assert.equal(e.tamano, 'M');
  assert.deepEqual(e.reglas.map((r) => r.id), ['E1-R1', 'E1-R2']);
  assert.equal(e.reglas[0].texto, 'Una bici por usuario');
  assert.deepEqual(e.reglas[0].codes, ['YA_ALQUILADA']);
  assert.deepEqual(e.reglas[1].codes, ['NO_DISPONIBLE', 'SIN_SALDO']);
});

test('parsear: viñetas', () => {
  const e = lib.parsear('E2', '- **R5** Devolver en estación `ESTACION_LLENA`\n- **R6**: sin código\n');
  assert.deepEqual(e.reglas.map((r) => r.id), ['E2-R5', 'E2-R6']);
  assert.deepEqual(e.reglas[0].codes, ['ESTACION_LLENA']);
  assert.deepEqual(e.reglas[1].codes, []);
});

test('parsear: solo cuenta UPPER_SNAKE con guion bajo como código', () => {
  const e = lib.parsear('E3', '- **R1** `GET` a `/bicis` falla con `NO_ENCONTRADO` y `OK`\n');
  assert.deepEqual(e.reglas[0].codes, ['NO_ENCONTRADO']);
});

test('estado.mjs lee el contador {"intento": n}', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b rojo');
  escribir(d, '.claude/.estado/verde-rojo.json', '{ "intento": 2 }');
  assert.match(node(d, ['scripts/estado.mjs']).out, /intentos en rojo 2\/3/);
});

test('filasRegla lee tablas a objetos', () => {
  const f = lib.filasRegla(EPICA_TABLA);
  assert.equal(f.length, 2);
  assert.equal(f[0].Id, '**R1**');
  assert.deepEqual(lib.filasRegla(EPICA_TABLA, ['a', 'b'])[1], { a: 'R2', b: 'Bici libre `NO_DISPONIBLE` o `SIN_SALDO`' });
});

test('epicas --local genera contrato.json', () => {
  const d = repoTemporal();
  escribir(d, 'docs/epicas/E1.md', EPICA_TABLA);
  escribir(d, 'docs/epicas/E2.md', '# vacía\n');
  const r = node(d, ['scripts/epicas.mjs', '--local']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /NUEVA: E1 \(2 reglas\)/);
  assert.match(r.err, /E2 tiene 0 reglas/);
  const c = JSON.parse(readFileSync(join(d, 'docs/epicas/contrato.json'), 'utf8'));
  assert.equal(c.E1.titulo, 'Alquiler');
  assert.equal(c.E1.reglas.length, 2);
  assert.deepEqual(c._catalogo, ['NO_DISPONIBLE', 'SIN_SALDO', 'YA_ALQUILADA']);
  assert.equal(node(d, ['scripts/epicas.mjs', '--local']).out.includes('NUEVA'), false);
});

test('aprobar bloquea con CLAUDECODE y sella sin ella', () => {
  const d = repoTemporal();
  escribir(d, 'docs/trabajo/plan-x.md', 'plan');
  const env = { ...process.env, CLAUDE_PROJECT_DIR: d, CLAUDECODE: '1' };
  const bloq = spawnSync(process.execPath, ['scripts/aprobar.mjs', 'docs/trabajo/plan-x.md'], { cwd: d, env, encoding: 'utf8' });
  assert.equal(bloq.status, 2);
  assert.match(bloq.stderr, /lo aprueba una persona/);
  const ok = node(d, ['scripts/aprobar.mjs', 'docs/trabajo/plan-x.md']);
  assert.equal(ok.code, 0, ok.err);
  assert.match(ok.out, /^SELLADO docs\/trabajo\/plan-x\.md, [0-9a-f]{12}, Tester/);
});

test('sello pasa de INTACTO a ROTO al editar', () => {
  const d = repoTemporal();
  escribir(d, 'docs/trabajo/plan-x.md', 'v1');
  process.env.CLAUDE_PROJECT_DIR = d;
  assert.equal(lib.estadoSello('docs/trabajo/plan-x.md'), 'SIN_SELLO');
  lib.sellar('docs/trabajo/plan-x.md', 'humano');
  assert.equal(lib.estadoSello('docs/trabajo/plan-x.md'), 'INTACTO');
  escribir(d, 'docs/trabajo/plan-x.md', 'v2');
  assert.equal(lib.estadoSello('docs/trabajo/plan-x.md'), 'ROTO');
});

test('hashDiff: estable al commitear y sensible al código', () => {
  const d = repoTemporal();
  process.env.CLAUDE_PROJECT_DIR = d;
  git(d, 'checkout -q -b feat');
  escribir(d, 'apps/api/src/a.ts', 'export const a = 1;\n');
  escribir(d, 'docs/trabajo/ruido.md', 'no cuenta');
  const antes = lib.hashDiff();
  git(d, 'add -A');
  git(d, 'commit -q -m cambio');
  assert.equal(lib.hashDiff(), antes);
  escribir(d, 'apps/api/src/a.ts', 'export const a = 2;\n');
  assert.notEqual(lib.hashDiff(), antes);
});

test('estado.mjs resume el change de la rama', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b mi-change');
  const r = node(d, ['scripts/estado.mjs']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /rama: mi-change/);
  assert.match(r.out, /change mi-change: spec SIN_SELLO, tests NO_EXISTE, QA SIN_VEREDICTO, intentos en rojo 0\/3/);
});

test('sello de un change ignora tasks.md pero no su spec.md', () => {
  const d = repoTemporal();
  process.env.CLAUDE_PROJECT_DIR = d;
  const c = 'openspec/changes/alquilar';
  escribir(d, `${c}/specs/a/spec.md`, '#### Scenario: [US-1] Algo\n');
  escribir(d, `${c}/tasks.md`, '- [ ] 1.1 Hacer algo\n');
  lib.sellar(c, 'humano');
  assert.equal(lib.estadoSello(c), 'INTACTO');
  escribir(d, `${c}/tasks.md`, '- [x] 1.1 Hacer algo\n');
  assert.equal(lib.estadoSello(c), 'INTACTO');
  escribir(d, `${c}/specs/a/spec.md`, '#### Scenario: [US-1] Otro\n');
  assert.equal(lib.estadoSello(c), 'ROTO');
});
