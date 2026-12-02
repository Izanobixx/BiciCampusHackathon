// Ensayo de punta a punta con una épica ficticia (E1) sobre un repo temporal.
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { escribir, node, repoTemporal } from './_util.mjs';

const CAB = '| regla | caso | actor | disparador | dado | resultado | code | parametros | decision |\n|---|---|---|---|---|---|---|---|---|\n';

const EPICA = `---
title: Alquiler
phase: 1
priority: alta
size: M
---
| Id | Regla | Errores |
|---|---|---|
| **R1** | Una bici por usuario | \`YA_ALQUILADA\` |
| R2 | Bici libre | \`NO_DISPONIBLE\` |
| R3 | Saldo suficiente | \`SIN_SALDO\` |
| R4 | Se registra la hora | |
`;

const DECISIONES = `# Decisiones
- D-1 (2026-12-01) El plazo vencido devuelve \`PLAZO_VENCIDO\`.
Texto suelto con \`CODE_SUELTO\` que no cuenta.
`;

const A = `${CAB}| E1-R1 | ok | usuario | POST /alquileres | ya tiene bici | 409 | \`YA_ALQUILADA\` | | |
| E1-R2 | plazo | usuario | POST | bici libre | 409 | PLAZO_VENCIDO | | D-1 |
| E1-R3 | sin saldo | usuario | POST | saldo 0 | 402 | SIN_SALDO | | |
| E1-R4 | hora | sistema | POST | alquiler ok | guarda hora | | | |

## Huecos
- E1-R3: no dice el saldo mínimo
`;

const B = `${CAB}| E1-R1 | OK | Usuario | post /alquileres | ya   tiene \`bici\` | 409 | YA_ALQUILADA | | |
| E1-R2 | plazo b | usuario | POST | bici libre | 409 | PLAZO_VENCIDO | | D-1 |
| E1-R3 | sin saldo | usuario | POST | saldo 0 | 402 | BATERIA_BAJA | | |

## Huecos
- E1-R2: falta la unidad del plazo
`;

function preparar() {
  const d = repoTemporal();
  escribir(d, 'docs/epicas/E1.md', EPICA);
  assert.equal(node(d, ['scripts/epicas.mjs', '--local']).code, 0);
  escribir(d, 'docs/memoria/decisiones.md', DECISIONES);
  escribir(d, 'docs/trabajo/analisis-E1.A.md', A);
  escribir(d, 'docs/trabajo/analisis-E1.B.md', B);
  return d;
}

const leerF = (d, r) => readFileSync(join(d, r), 'utf8');

test('comparar: capas, codes inventados, embudo.json y csv', () => {
  const d = preparar();
  const r = node(d, ['scripts/comparar.mjs', 'E1']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /exactas 25 %, ya decididas 25 %, al reconciliador 2 \(50 %\), codes inventados 1/);
  const e = JSON.parse(leerF(d, 'docs/trabajo/embudo-E1.json'));
  assert.deepEqual(e.capas, { 'E1-R1': 'exacta', 'E1-R2': 'decidida', 'E1-R3': 'difiere', 'E1-R4': 'difiere' });
  assert.deepEqual(e.codesInventados, ['BATERIA_BAJA']);
  node(d, ['scripts/comparar.mjs', 'E1']);
  const csv = leerF(d, 'docs/evidencias/embudo.csv').trim().split('\n');
  assert.equal(csv.length, 3);
  assert.match(csv[0], /^fecha,epica/);
  assert.match(csv[1], /,E1,completo,4,1,1,2,0,1$/);
});

test('comparar --ligero: solo B y sin A', () => {
  const d = preparar();
  const r = node(d, ['scripts/comparar.mjs', 'E1', '--ligero']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /al reconciliador 0 \(0 %\)/);
  const e = JSON.parse(leerF(d, 'docs/trabajo/embudo-E1.json'));
  assert.equal(e.ligero, 3);
  assert.equal(e.modo, 'ligero');
});

test('comparar falla si falta un análisis', () => {
  const d = repoTemporal();
  assert.equal(node(d, ['scripts/comparar.mjs', 'E1']).code, 1);
});

test('consolidar: exige reconciliar todo y genera requisitos con huecos', () => {
  const d = preparar();
  assert.equal(node(d, ['scripts/consolidar.mjs', 'E1']).code, 1, 'sin embudo');
  node(d, ['scripts/comparar.mjs', 'E1']);

  let r = node(d, ['scripts/consolidar.mjs', 'E1']);
  assert.equal(r.code, 1);
  assert.match(r.err, /E1-R3, E1-R4/);

  const REC = (r3, r4) => `| regla | clase | usar | pregunta |\n|---|---|---|---|\n| E1-R3 | code | ${r3} | |\n| E1-R4 | falta | ${r4} | |\n`;
  escribir(d, 'docs/trabajo/reconciliacion-E1.md', REC('PENDIENTE', 'A'));
  r = node(d, ['scripts/consolidar.mjs', 'E1']);
  assert.equal(r.code, 1);
  assert.match(r.err, /PENDIENTE: E1-R3/);

  escribir(d, 'docs/trabajo/reconciliacion-E1.md', REC('A', 'A'));
  r = node(d, ['scripts/consolidar.mjs', 'E1']);
  assert.equal(r.code, 0, r.err);
  const md = leerF(d, 'docs/trabajo/requisitos-E1.md');
  assert.match(md, /\| regla \| caso .* \| decision \| origen \|/);
  assert.match(md, /E1-R1 .*\| A=B \|/);
  assert.match(md, /E1-R2 .*\| decidida \(A\) \|/);
  assert.match(md, /E1-R3 .*SIN_SALDO .*\| reconciliada \(A\) \|/);
  assert.doesNotMatch(md, /BATERIA_BAJA/);
  assert.match(md, /## Huecos señalados por los analistas \(revisar antes de sellar\)\n\n- \(A\) E1-R3: no dice el saldo mínimo\n- \(B\) E1-R2: falta la unidad del plazo/);

  escribir(d, 'docs/trabajo/reconciliacion-E1.md', REC('B', 'NINGUNA'));
  assert.equal(node(d, ['scripts/consolidar.mjs', 'E1']).code, 0);
  const md2 = leerF(d, 'docs/trabajo/requisitos-E1.md');
  assert.match(md2, /BATERIA_BAJA .*reconciliada \(B\)/);
  assert.doesNotMatch(md2, /E1-R4/);
});

const HISTORIAS = `# Historias E1

## [US-1] Alquilar una bici
- Épica: E1
- Cubre: R1, R2
- Estimación: M
- Depende de: -
- Change: nucleo
- Capacidad: api
- Estado-CR: base

Como **usuario** quiero **alquilar** para **moverme**.

## [US-2] Pagar con saldo
- Épica: E1
- Cubre: E1-R3
- Estimación: S
- Depende de: US-1
- Change: pagos
- Capacidad: api
- Estado-CR: base

## [US-3] Ver el saldo
- Épica: E1
- Cubre: E1-R3
- Estimación: L
- Depende de: US-1
- Change: saldo-web
- Capacidad: web
- Estado-CR: base

## [US-4] Informe
- Épica: E1
- Cubre: E1-R3
- Estimación: S
- Depende de: -
- Change: informe
- Capacidad: web
- Estado-CR: nuevo
`;

const EQUIPO = `# Equipo
- Ana: api, web
- Luis: web
coste: S=1 M=3 L=5
`;

test('plan: olas, núcleo, capacidad única por ola, carriles y avisos', () => {
  const d = preparar();
  escribir(d, 'docs/trabajo/historias-E1.md', HISTORIAS);
  escribir(d, 'docs/equipo.md', EQUIPO);
  const r = node(d, ['scripts/plan.mjs', 'E1']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /4 historias, 4 changes, 3 olas/);
  assert.match(r.out, /AVISO: regla sin cubrir: E1-R4/);
  const p = leerF(d, 'docs/trabajo/plan-E1.md');
  const ola = (n) => p.split('## Ola ')[n + 1].split('\n## ')[0];
  assert.match(ola(0), /nucleo \| US-1 \| api \| Ana \| 3/);
  // saldo-web e informe comparten capacidad web: no pueden ir en la misma ola
  assert.match(ola(1), /pagos/);
  assert.match(ola(1), /informe/);
  assert.match(ola(2), /saldo-web/);
  assert.doesNotMatch(ola(1), /saldo-web/);
  assert.match(p, /\| nuevo \|/);
});

test('plan: ciclo entre changes termina con exit 3', () => {
  const d = preparar();
  escribir(d, 'docs/trabajo/historias-E1.md', `## [US-1] Uno\n- Cubre: R1\n- Depende de: US-2\n- Change: a\n- Capacidad: api\n\n## [US-2] Dos\n- Cubre: R2\n- Depende de: US-1\n- Change: b\n- Capacidad: web\n`);
  const r = node(d, ['scripts/plan.mjs', 'E1']);
  assert.equal(r.code, 3);
  assert.match(r.err, /ciclo/);
  assert.equal(existsSync(join(d, 'docs/trabajo/plan-E1.md')), false);
});

test('plan: sin equipo.md usa un carril por defecto', () => {
  const d = preparar();
  escribir(d, 'docs/trabajo/historias-E1.md', HISTORIAS);
  const r = node(d, ['scripts/plan.mjs', 'E1']);
  assert.equal(r.code, 0, r.err);
  assert.match(leerF(d, 'docs/trabajo/plan-E1.md'), /sin-asignar/);
});

test('publicar: exige sello, ensaya por defecto y crea con --publicar', () => {
  const d = preparar();
  escribir(d, 'docs/trabajo/historias-E1.md', HISTORIAS);
  let r = node(d, ['scripts/publicar.mjs', 'E1']);
  assert.equal(r.code, 1);
  assert.match(r.err, /no están selladas \(SIN_SELLO\)/);

  assert.equal(node(d, ['scripts/aprobar.mjs', 'docs/trabajo/historias-E1.md']).code, 0);
  const bin = mkdtempSync(join(tmpdir(), 'gh-'));
  const log = join(bin, 'log.txt');
  writeFileSync(join(bin, 'gh'), `#!/bin/sh\ncat >> "${log}.body"\necho "$@" >> "${log}"\necho https://github.com/x/y/issues/1\n`);
  chmodSync(join(bin, 'gh'), 0o755);
  const env = { PATH: `${bin}:${process.env.PATH}` };

  r = node(d, ['scripts/publicar.mjs', 'E1'], '', env);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /ENSAYO: \[US-1\] Alquilar una bici/);
  assert.match(r.out, /ENSAYO: 4 issues/);
  assert.equal(existsSync(log), false, 'el ensayo no llama a gh');

  r = node(d, ['scripts/publicar.mjs', 'E1', '--publicar'], '', env);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /4 issues creadas/);
  assert.equal(readFileSync(log, 'utf8').trim().split('\n').length, 4);
  assert.match(readFileSync(log, 'utf8'), /issue create --title \[US-2\] Pagar con saldo --label historia,estimacion:S/);
  assert.match(readFileSync(`${log}.body`, 'utf8'), /Parte de la épica E1/);

  escribir(d, 'docs/trabajo/historias-E1.md', HISTORIAS + '\nextra\n');
  assert.equal(node(d, ['scripts/publicar.mjs', 'E1', '--publicar'], '', env).code, 1, 'sello roto');
});

const SPEC = `## ADDED Requirements
### Requirement: Alquilar
#### Scenario: [US-1] Alquilar una bici libre
- **WHEN** alquila
#### Scenario: [NUCLEO-2] No cuenta 'comillas'
#### Scenario: [E1-R3] Sin saldo
#### Scenario: sin etiqueta
`;

test('esqueletos: exige spec sellada, escribe it() y no sobrescribe sin --forzar', () => {
  const d = preparar();
  escribir(d, 'openspec/changes/alquilar/specs/alquiler/spec.md', SPEC);
  let r = node(d, ['scripts/esqueletos.mjs', 'alquilar']);
  assert.equal(r.code, 1);
  assert.match(r.err, /no está sellada/);

  assert.equal(node(d, ['scripts/aprobar.mjs', 'openspec/changes/alquilar']).code, 0);
  r = node(d, ['scripts/esqueletos.mjs', 'alquilar']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /3 esqueletos en apps\/api\/test\/aceptacion\/alquilar\.test\.ts/);
  const t = leerF(d, 'apps/api/test/aceptacion/alquilar.test.ts');
  assert.match(t, /it\('\[US-1\] Alquilar una bici libre', \(\) => \{\n\s+throw new Error\('PENDIENTE: lo rellena autor-tests'\);/);
  assert.match(t, /it\('\[NUCLEO-2\] No cuenta \\'comillas\\'', /);
  assert.match(t, /it\('\[E1-R3\] Sin saldo', /);
  assert.doesNotMatch(t, /sin etiqueta/);

  writeFileSync(join(d, 'apps/api/test/aceptacion/alquilar.test.ts'), 'editado');
  r = node(d, ['scripts/esqueletos.mjs', 'alquilar']);
  assert.equal(r.code, 1);
  assert.equal(leerF(d, 'apps/api/test/aceptacion/alquilar.test.ts'), 'editado');
  assert.equal(node(d, ['scripts/esqueletos.mjs', 'alquilar', '--forzar']).code, 0);
  assert.match(leerF(d, 'apps/api/test/aceptacion/alquilar.test.ts'), /PENDIENTE/);
});

test('esqueletos: change web va a testsWeb', () => {
  const d = preparar();
  escribir(d, 'openspec/changes/saldo-web/specs/x/spec.md', '#### Scenario: [US-3] Ver saldo\n');
  node(d, ['scripts/aprobar.mjs', 'openspec/changes/saldo-web']);
  const r = node(d, ['scripts/esqueletos.mjs', 'saldo-web']);
  assert.equal(r.code, 0, r.err);
  assert.equal(existsSync(join(d, 'apps/web/test/aceptacion/saldo-web.test.tsx')), true);
});
