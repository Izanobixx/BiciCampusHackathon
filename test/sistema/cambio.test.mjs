import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { escribir, git, node, repoTemporal } from './_util.mjs';
import { titulosIt, valoresSinEtiqueta } from './_repo.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const leerF = (d, r) => readFileSync(join(d, r), 'utf8');
const json = (d, r) => JSON.parse(leerF(d, r));

const CONTRATO = {
  E2: { reglas: [{ id: 'E2-R5', texto: 'bateria', codes: [] }] },
  E3: { reglas: [{ id: 'E3-R1', texto: 'tarifa', codes: [] }] },
  CR1: { reglas: [] },
  CR2: { reglas: [{ id: 'CR2-R1', texto: 'nueva', codes: [] }] },
  _catalogo: [],
};
const SPEC = (r) => `## ADDED Requirements\n### Requirement: [${r}] algo\nEl sistema MUST algo.\n\n#### Scenario: [US-21] CA1 [${r}] u1 hace algo\n- **WHEN** x\n- **THEN** y\n`;

function escenario() {
  const d = repoTemporal();
  escribir(d, 'docs/epicas/contrato.json', JSON.stringify(CONTRATO));
  escribir(d, 'docs/epicas/CR1.md', 'El CR1 cambia E2-R5: la batería mínima pasa de 20 a 25.\n');
  escribir(d, 'docs/epicas/CR2.md', 'El CR2 toca E2-R5 y añade CR2-R1.\n');
  escribir(d, 'apps/api/src/domain/negocio.ts', 'export const negocio = {\n  bateriaMinimaPct: 20, // [E2-R5]\n};\n');
  escribir(d, 'openspec/changes/e2-reservar/specs/prestamos/spec.md', SPEC('E2-R5'));
  escribir(d, 'openspec/changes/e3-tarifas/specs/tarifas/spec.md', SPEC('E3-R1'));
  escribir(d, 'openspec/changes/archive/2026-11-30-e1-base/x.md', 'x');
  escribir(d, 'openspec/specs/prestamos/spec.md', SPEC('E2-R5'));
  escribir(d, 'apps/api/test/aceptacion/e2-reservar.test.ts', "it('[US-21] CA1 [E2-R5] u1 hace algo', () => {});\n");
  git(d, 'add -A');
  git(d, 'commit -q -m base');
  return d;
}

// ---- impacto-cr -------------------------------------------------------------
test('impacto-cr: reglas, changes, tests y modo LIGERO', () => {
  const d = escenario();
  const r = node(d, ['scripts/impacto-cr.mjs', 'CR1']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /^REGLAS: E2-R5$/m);
  assert.match(r.out, /^CHANGES: e2-reservar$/m);
  assert.match(r.out, /test: apps\/api\/test\/aceptacion\/e2-reservar\.test\.ts: E2-R5/);
  assert.match(r.out, /spec archivada: openspec\/specs\/prestamos\/spec\.md \(prestamos\)/);
  assert.match(r.out, /^MODO: LIGERO$/m);
  const j = json(d, 'docs/trabajo/impacto-CR1.json');
  assert.deepEqual(j.changes, ['e2-reservar']);
  assert.equal(j.modo, 'LIGERO');
});

test('impacto-cr: COMPLETO si el CR define reglas propias o falta la etiqueta en negocio.ts', () => {
  const d = escenario();
  const propias = node(d, ['scripts/impacto-cr.mjs', 'CR2']);
  assert.match(propias.out, /^MODO: COMPLETO$/m);
  assert.match(propias.out, /^REGLAS: CR2-R1, E2-R5$/m);
  escribir(d, 'apps/api/src/domain/negocio.ts', 'export const negocio = {\n  bateriaMinimaPct: 20,\n};\n');
  assert.match(node(d, ['scripts/impacto-cr.mjs', 'CR1']).out, /^MODO: COMPLETO$/m);
});

test('impacto-cr: error si el CR no está en el contrato y no pausa changes cr', () => {
  const d = escenario();
  assert.equal(node(d, ['scripts/impacto-cr.mjs', 'CR9']).code, 1);
  assert.equal(node(d, ['scripts/impacto-cr.mjs', 'x']).code, 1);
  escribir(d, 'openspec/changes/cr2-otro/specs/prestamos/spec.md', SPEC('E2-R5'));
  assert.match(node(d, ['scripts/impacto-cr.mjs', 'CR1']).out, /^CHANGES: e2-reservar$/m);
});

// ---- pausa ------------------------------------------------------------------
test('pausa: poner, listar y quitar (bloqueado con CLAUDECODE)', () => {
  const d = repoTemporal();
  assert.equal(node(d, ['scripts/pausa.mjs', 'listar']).out.trim(), 'ninguno');
  assert.equal(node(d, ['scripts/pausa.mjs', 'poner', 'e2-reservar']).code, 0);
  assert.equal(node(d, ['scripts/pausa.mjs', 'poner', 'e1-base']).code, 0);
  assert.equal(node(d, ['scripts/pausa.mjs', 'listar']).out.trim(), 'e1-base\ne2-reservar');
  assert.deepEqual(json(d, '.claude/.estado/pausados.json'), ['e1-base', 'e2-reservar']);

  const env = { ...process.env, CLAUDE_PROJECT_DIR: d, CLAUDECODE: '1' };
  const bloq = spawnSync(process.execPath, ['scripts/pausa.mjs', 'quitar', 'e2-reservar'], { cwd: d, env, encoding: 'utf8' });
  assert.equal(bloq.status, 2);
  assert.deepEqual(json(d, '.claude/.estado/pausados.json'), ['e1-base', 'e2-reservar']);

  assert.equal(node(d, ['scripts/pausa.mjs', 'quitar', 'e2-reservar']).code, 0);
  assert.deepEqual(json(d, '.claude/.estado/pausados.json'), ['e1-base']);
  assert.equal(node(d, ['scripts/pausa.mjs', 'quitar', 'e2-reservar']).code, 1);
  assert.equal(node(d, ['scripts/pausa.mjs', 'poner']).code, 1);
  assert.equal(node(d, ['scripts/pausa.mjs']).code, 1);
});

test('pausa: el programador queda bloqueado mientras el change está pausado', () => {
  const d = repoTemporal();
  git(d, 'switch -q -c e2-reservar');
  assert.equal(node(d, ['scripts/pausa.mjs', 'poner', 'e2-reservar']).code, 0);
  const entrada = JSON.stringify({ tool_name: 'Write', tool_input: { file_path: join(d, 'apps/api/src/x.ts'), content: 'x' }, agent_type: 'programador' });
  const r = node(d, ['.claude/guardias/guardia.mjs'], entrada);
  assert.equal(r.code, 2);
});

// ---- medir ------------------------------------------------------------------
test('medir: inicio y fin escriben medicion.csv en minutos', () => {
  const d = repoTemporal();
  assert.equal(node(d, ['scripts/medir.mjs', 'E2', 'requisitos', 'fin']).code, 1);
  const ini = node(d, ['scripts/medir.mjs', 'E2', 'requisitos', 'inicio']);
  assert.equal(ini.code, 0, ini.err);
  const est = json(d, '.claude/.estado/medicion-E2-requisitos.json');
  assert.match(est.commit, /^[0-9a-f]{40}$/);
  escribir(d, '.claude/.estado/medicion-E2-requisitos.json', JSON.stringify({ ...est, inicio: new Date(Date.now() - 90000).toISOString() }));
  const fin = node(d, ['scripts/medir.mjs', 'E2', 'requisitos', 'fin']);
  assert.equal(fin.code, 0, fin.err);
  const filas = leerF(d, 'docs/evidencias/medicion.csv').trim().split('\n');
  assert.equal(filas[0], 'id,fase,inicio,fin,minutos');
  const c = filas[1].split(',');
  assert.deepEqual(c.slice(0, 2), ['E2', 'requisitos']);
  assert.ok(Number(c[4]) >= 1.5 && Number(c[4]) < 2, c[4]);
  assert.ok(!existsSync(join(d, 'docs/evidencias/cambios-requisitos.md')), 'un id que no es CR no genera sección');
  assert.equal(node(d, ['scripts/medir.mjs', 'E2', 'requisitos', 'fin']).code, 1);
  assert.equal(node(d, ['scripts/medir.mjs', 'E2', 'requisitos', 'ahora']).code, 1);
});

test('medir: al cerrar un CR añade su sección a cambios-requisitos.md', () => {
  const d = escenario();
  node(d, ['scripts/impacto-cr.mjs', 'CR1']);
  assert.equal(node(d, ['scripts/medir.mjs', 'CR1', 'cambio', 'inicio']).code, 0);
  node(d, ['scripts/pausa.mjs', 'poner', 'e2-reservar']);
  escribir(d, 'docs/trabajo/analisis-CR1.B.md', 'analista: B, ID: CR1, reloj base: 2026-12-01 09:10 Europe/Madrid\nALCANCE: COMPORTAMIENTO\n');
  escribir(d, 'openspec/changes/cr1-bateria/specs/prestamos/spec.md', SPEC('E2-R5'));
  escribir(d, 'apps/api/test/aceptacion/cr1-bateria.test.ts', "it('[US-100] CA1 [E2-R5] u1 hace algo', () => {});\n");
  escribir(d, '.claude/agents/algo.md', 'x\n');
  git(d, 'add -A');
  git(d, 'commit -q -m cambio');
  const fin = node(d, ['scripts/medir.mjs', 'CR1', 'cambio', 'fin']);
  assert.equal(fin.code, 0, fin.err);
  assert.match(fin.err, /INCUMPLIDO/);
  const md = leerF(d, 'docs/evidencias/cambios-requisitos.md');
  assert.match(md, /^## CR1$/m);
  assert.match(md, /- Modo: COMPLETO \(escalado desde LIGERO\)/);
  assert.match(md, /- Reglas tocadas: E2-R5/);
  assert.match(md, /- Changes pausados: e2-reservar/);
  assert.match(md, /- Changes creados: cr1-bateria/);
  assert.match(md, /cr1-bateria\.test\.ts/);
  assert.match(md, /INCUMPLIDO: durante un CR/);
  assert.match(md, /- Coste: SIN DATO/);
  assert.match(md, /- Minutos: \d/);
  assert.ok(existsSync(join(d, 'docs/evidencias/medicion.csv')));
});

test('medir: un CR que no toca agentes ni skills sale sin INCUMPLIDO', () => {
  const d = escenario();
  node(d, ['scripts/medir.mjs', 'CR1', 'cambio', 'inicio']);
  const fin = node(d, ['scripts/medir.mjs', 'CR1', 'cambio', 'fin']);
  assert.doesNotMatch(fin.err, /INCUMPLIDO/);
  const md = leerF(d, 'docs/evidencias/cambios-requisitos.md');
  assert.match(md, /- Agentes o skills modificados: ninguno/);
  assert.match(md, /- Tests modificados: ninguno/);
  assert.match(md, /- Modo: SIN DATO/);
});

// ---- repo.test.mjs: utilidades ------------------------------------------------
test('titulosIt: hasta la misma comilla de apertura, seguida de coma', () => {
  const src = [
    "it('[US-1] CA1 [E1-R1] uno', () => {});",
    'it("[US-2] CA1 [E1-R2] con \'comilla\' dentro", async () => {});',
    "it('[US-3] CA1 [E1-R3] escapada \\' dentro', () => {});",
    "it('sin coma' + x);",
  ].join('\n');
  assert.deepEqual(titulosIt(src), [
    '[US-1] CA1 [E1-R1] uno',
    "[US-2] CA1 [E1-R2] con 'comilla' dentro",
    "[US-3] CA1 [E1-R3] escapada ' dentro",
  ]);
});

test('valoresSinEtiqueta: detecta valores sin [Ex-Rn] e ignora estructura', () => {
  const src = [
    "import { x } from './x';",
    'export const negocio = {',
    '  bateriaMinimaPct: 20, // [E1-R6] [E2-R5]',
    '  reservaMin: 10,',
    '  tope: { // [E3-R3]',
    '    dia: 600, // [E3-R3]',
    '  },',
    '} as const;',
  ].join('\n');
  const r = valoresSinEtiqueta(src);
  assert.equal(r.sin.length, 1);
  assert.match(r.sin[0], /reservaMin/);
  assert.deepEqual(r.reglas, ['E1-R6', 'E2-R5', 'E3-R3']);
});

// ---- el comando -------------------------------------------------------------------
test('cambio.md: frontmatter, primera línea y estilo', () => {
  const md = readFileSync(join(REPO, '.claude/commands/cambio.md'), 'utf8');
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(md);
  assert.ok(m, 'falta el frontmatter');
  const claves = m[1].split('\n').map((l) => l.split(':')[0]);
  assert.deepEqual(claves, ['description', 'disable-model-invocation', 'allowed-tools']);
  assert.match(m[1], /^disable-model-invocation: true$/m);
  assert.match(m[1], /^allowed-tools: Bash\(node scripts\/estado\.mjs\)$/m);
  assert.ok(m[2].startsWith('!`node scripts/estado.mjs`\n'));
  assert.match(m[2], /\$ARGUMENTS/);
  assert.match(m[2], /PUERTA/);
  for (const s of ['epicas.mjs', 'impacto-cr.mjs', 'pausa.mjs poner', 'pausa.mjs quitar', 'JUNTAR', 'ENCOLAR', 'ALCANCE: COMPORTAMIENTO', 'medir.mjs CR<n> cambio fin'])
    assert.ok(m[2].includes(s), `falta ${s}`);
  assert.doesNotMatch(md, /[—–·→←«»…≥≤]|[\u{1F300}-\u{1FAFF}]/u);
});

test('los scripts nuevos no usan símbolos prohibidos', () => {
  for (const f of ['scripts/impacto-cr.mjs', 'scripts/pausa.mjs', 'scripts/medir.mjs'])
    assert.doesNotMatch(readFileSync(join(REPO, f), 'utf8'), /[—–·→←«»…≥≤]|[\u{1F300}-\u{1FAFF}]/u, f);
});

test('impacto-cr: usa el campo afecta con rangos expandidos y etiquetas [CRn-Cm]', () => {
  const d = escenario();
  const contrato = {
    ...CONTRATO,
    E2: { reglas: [8, 9, 10].map((n) => ({ id: `E2-R${n}`, texto: 'x', codes: [] })) },
    CR1: { reglas: [{ id: 'CR1-C2', texto: 'libre', codes: [], afecta: ['E2-R8', 'E2-R9'] }, { id: 'CR1-C3', texto: 'prohibida', codes: [], afecta: ['E2-R10'] }] },
  };
  escribir(d, 'docs/epicas/contrato.json', JSON.stringify(contrato));
  escribir(d, 'docs/epicas/CR1.md', 'Ejemplos que citan E2 R5 y no deben contar.\n');
  escribir(d, 'openspec/changes/cr1-zonas/specs/prestamos/spec.md', SPEC('CR1-C2'));
  const r = node(d, ['scripts/impacto-cr.mjs', 'CR1']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /^REGLAS: CR1-C2, CR1-C3, E2-R8, E2-R9, E2-R10$/m);
  assert.match(r.out, /^MODO: COMPLETO$/m);
  assert.match(r.out, /^CHANGES: ninguno$/m);
});
