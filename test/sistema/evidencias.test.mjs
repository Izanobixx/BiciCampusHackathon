// Presupuesto del plan, medición, telemetría, panel y comando /planificar. Sobre repos temporales.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { escribir, node, repoTemporal } from './_util.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const leerF = (d, r) => readFileSync(join(d, r), 'utf8');

const META = (ep, cubre, est, dep, change, cap) => `Épica: ${ep} | Cubre: ${cubre} | Estimación: ${est} | Depende de: ${dep} | Change: ${change} | Capacidad: ${cap} | Estado-CR: -`;
const HISTORIAS = [
  '## [US-1] Base',
  META('E1', 'E1-R1', 'S', '-', 'nucleo', 'api'),
  '',
  '## [US-2] Pagar',
  META('E1', 'E1-R2', 'S', 'nucleo', 'pagos', 'api'),
  '',
  '## [US-3] Saldo en pantalla',
  META('E1', 'E1-R3', 'M', 'pagos', 'saldo-web', 'web'),
  '',
].join('\n');

test('plan: suma el coste y, si no cabe, sugiere dejar fuera lo de las últimas olas', () => {
  const d = repoTemporal();
  escribir(d, 'docs/trabajo/historias-E1.md', HISTORIAS);
  escribir(d, 'docs/equipo.md', '# Equipo\n- Ana: api, web\ncoste: S=1 M=3 L=5\npresupuesto restante: 3\n');
  const r = node(d, ['scripts/plan.mjs', 'E1']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /coste estimado 5, presupuesto restante 3/);
  assert.match(r.out, /AVISO: el plan cuesta 5 y el presupuesto restante es 3: no cabe/);
  assert.match(r.out, /AVISO: sugerencia: dejar fuera saldo-web \(3, ola 2\)/);
  const p = leerF(d, 'docs/trabajo/plan-E1.md');
  assert.match(p, /- resultado: no cabe/);
  assert.match(p, /- dejar fuera: saldo-web/);
});

test('plan: nunca sugiere recortar el núcleo ni un change del que depende otro que se mantiene', () => {
  const d = repoTemporal();
  escribir(d, 'docs/trabajo/historias-E1.md', HISTORIAS);
  escribir(d, 'docs/equipo.md', '# Equipo\n- Ana: api, web\ncoste: S=1 M=3 L=5\npresupuesto restante: 0.5\n');
  const r = node(d, ['scripts/plan.mjs', 'E1']);
  assert.equal(r.code, 0, r.err);
  assert.doesNotMatch(r.out, /dejar fuera [^\n]*nucleo/);
  assert.match(r.out, /dejar fuera saldo-web[^\n]*pagos/);
  assert.match(r.out, /aun así quedarían 1/);
});

test('plan: si cabe, lo dice; sin la línea de presupuesto avisa y no compara', () => {
  const d = repoTemporal();
  escribir(d, 'docs/trabajo/historias-E1.md', HISTORIAS);
  escribir(d, 'docs/equipo.md', '# Equipo\n- Ana: api, web\ncoste: S=1 M=3 L=5\npresupuesto restante: 10\n');
  let r = node(d, ['scripts/plan.mjs', 'E1']);
  assert.equal(r.code, 0, r.err);
  assert.match(leerF(d, 'docs/trabajo/plan-E1.md'), /- resultado: cabe/);
  assert.doesNotMatch(r.out, /no cabe/);
  escribir(d, 'docs/equipo.md', '# Equipo\n- Ana: api, web\ncoste: S=1 M=3 L=5\n');
  r = node(d, ['scripts/plan.mjs', 'E1']);
  assert.match(r.out, /AVISO: docs\/equipo\.md no tiene la línea "presupuesto restante:"/);
  assert.match(leerF(d, 'docs/trabajo/plan-E1.md'), /- resultado: sin comparar/);
});

test('docs/equipo.md real: plan.mjs lee las 5 personas y cada capacidad tiene dueño', () => {
  const d = repoTemporal();
  escribir(d, 'docs/equipo.md', readFileSync(join(REPO, 'docs/equipo.md'), 'utf8'));
  const caps = ['nucleo', 'estaciones', 'prestamos', 'tarifas', 'incidencias', 'exportacion', 'web'];
  escribir(d, 'docs/trabajo/historias-E1.md', caps.map((c, i) => `## [US-${i + 1}] H${i}\n${META('E1', 'E1-R1', 'S', '-', `c-${c}`, c)}\n`).join('\n'));
  const r = node(d, ['scripts/plan.mjs', 'E1']);
  assert.equal(r.code, 0, r.err);
  assert.doesNotMatch(r.out, /nadie en el equipo/);
  assert.doesNotMatch(r.out, /sin-asignar/);
  const p = leerF(d, 'docs/trabajo/plan-E1.md');
  const carriles = new Set([...p.matchAll(/^\| c-\w+ \| [^|]+ \| [^|]+ \| (\w+) \|/gm)].map((m) => m[1]));
  for (const n of carriles) assert.ok(['Jaume', 'Sergio', 'Izan', 'Mario', 'Enric'].includes(n), `carril inesperado: ${n}`);
  assert.equal(carriles.size, 5);
});

test('medir: inicio y fin escriben una fila con los minutos', () => {
  const d = repoTemporal();
  let r = node(d, ['scripts/medir.mjs', 'E1', 'planificar', 'fin']);
  assert.equal(r.code, 1);
  assert.match(r.err, /no hay un inicio abierto/);
  r = node(d, ['scripts/medir.mjs', 'E1', 'planificar', 'inicio']);
  assert.equal(r.code, 0, r.err);
  r = node(d, ['scripts/medir.mjs', 'E1', 'planificar', 'fin']);
  assert.equal(r.code, 0, r.err);
  const filas = leerF(d, 'docs/evidencias/medicion.csv').trim().split('\n');
  assert.equal(filas[0], 'id,fase,inicio,fin,minutos');
  assert.equal(filas.length, 2);
  assert.match(filas[1], /^E1,planificar,[^,]+,[^,]+,\d/);
});

const linea = (id, model, uso, rol = 'assistant') => JSON.stringify({ message: { id, role: rol, model, usage: uso } });

test('telemetría: suma usage sin repetir message.id, ignora lo que no es assistant y escribe el csv', () => {
  const d = repoTemporal();
  escribir(
    d,
    'transcripts/a.jsonl',
    [
      linea('m1', 'claude-sonnet-5-5', { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 100, cache_creation_input_tokens: 20 }),
      linea('m1', 'claude-sonnet-5-5', { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 100, cache_creation_input_tokens: 20 }),
      linea('m2', 'claude-sonnet-5-5', { input_tokens: 1, output_tokens: 2, cache_read_input_tokens: 3, cache_creation_input_tokens: 4 }),
      linea('u1', 'x', { input_tokens: 999, output_tokens: 999 }, 'user'),
      'esto no es json',
    ].join('\n'),
  );
  escribir(d, '.claude/.estado/agentes.jsonl', JSON.stringify({ t: '2026-12-01T10:00:00Z', rama: 'e1-x', agent_id: 'a1', agente: 'historiador', transcript: 'transcripts/a.jsonl' }) + '\n');
  const r = node(d, ['scripts/telemetria.mjs']);
  assert.equal(r.code, 0, r.err);
  const csv = leerF(d, 'docs/evidencias/telemetria.csv').trim().split('\n');
  assert.equal(csv[0], 'fecha,rama,agente,modelo,input,output,cache_read,cache_write');
  assert.equal(csv[1], '2026-12-01,e1-x,historiador,claude-sonnet-5-5,11,7,103,24');
});

test('telemetría: formato desconocido o transcript ausente da SIN DATO y nunca falla', () => {
  const d = repoTemporal();
  escribir(d, 'transcripts/raro.jsonl', '{"otra":"cosa"}\n');
  escribir(
    d,
    '.claude/.estado/agentes.jsonl',
    [
      JSON.stringify({ t: '2026-12-01T10:00:00Z', rama: 'r', agente: 'revisor', transcript: 'transcripts/raro.jsonl' }),
      JSON.stringify({ t: '2026-12-01T10:01:00Z', rama: 'r', agente: 'revisor', transcript: 'no/existe.jsonl' }),
      'linea rota',
    ].join('\n') + '\n',
  );
  const r = node(d, ['scripts/telemetria.mjs']);
  assert.equal(r.code, 0, r.err);
  const csv = leerF(d, 'docs/evidencias/telemetria.csv').trim().split('\n');
  assert.equal(csv.length, 3);
  assert.equal(csv[1], '2026-12-01,r,revisor,SIN DATO,SIN DATO,SIN DATO,SIN DATO,SIN DATO');
});

test('telemetría: sin agentes.jsonl escribe solo la cabecera y sale con 0', () => {
  const d = repoTemporal();
  const r = node(d, ['scripts/telemetria.mjs']);
  assert.equal(r.code, 0, r.err);
  assert.equal(leerF(d, 'docs/evidencias/telemetria.csv').trim(), 'fecha,rama,agente,modelo,input,output,cache_read,cache_write');
});

test('panel: con datos, cada cifra lleva su fuente y el coste se calcula', () => {
  const d = repoTemporal();
  escribir(d, 'docs/evidencias/embudo.csv', 'fecha,epica,modo,reglas,exactas,decididas,reconciliador,ligero,codes_inventados\n2026-12-01,E2,completo,10,6,2,2,0,1\n');
  escribir(d, 'docs/memoria/decisiones.md', '# Decisiones\n- D-001 (status): 409 y 422. Decide: Ana, 2026-12-01.\n- D-002 (x): algo (PROPUESTA). Decide: pendiente.\n');
  escribir(d, 'openspec/changes/archive/2026-12-01-e1-x/proposal.md', 'x');
  escribir(d, 'openspec/specs/estaciones/spec.md', '#### Scenario: [US-1] CA1 [E1-R1] algo\n- **WHEN** x\n#### Scenario: [US-1] CA2 [E1-R1] otro\n');
  escribir(d, 'apps/api/test/aceptacion/e1-x.test.ts', "it('[US-1] CA1 [E1-R1] algo', () => {});\nit('[US-1] CA2 [E1-R1] otro', () => { throw new Error('PENDIENTE: lo rellena autor-tests'); });\n");
  escribir(d, 'docs/evidencias/medicion.csv', 'id,fase,inicio,fin,minutos\nE1,planificar,a,b,12.5\nE1,planificar,a,b,2\n');
  escribir(d, 'transcripts/a.jsonl', linea('m1', 'claude-sonnet-5-5', { input_tokens: 1000000, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }));
  escribir(d, '.claude/.estado/agentes.jsonl', JSON.stringify({ t: '2026-12-01T10:00:00Z', rama: 'r', agente: 'historiador', transcript: 'transcripts/a.jsonl' }) + '\n');
  escribir(d, 'docs/trabajo/historias-E1.md', 'texto');
  assert.equal(node(d, ['scripts/aprobar.mjs', 'docs/trabajo/historias-E1.md']).code, 0);
  const r = node(d, ['scripts/panel.mjs']);
  assert.equal(r.code, 0, r.err);
  const p = leerF(d, 'docs/evidencias/panel.md');
  assert.match(p, /\| E2 \| completo \| 10 \| 6 \(60 %\)/);
  assert.match(p, /- decididas: 1\n- propuestas sin decidir: 1/);
  assert.match(p, /- archivados: 1/);
  assert.match(p, /- escenarios en las specs: 2/);
  assert.match(p, /- tests cuyo título coincide con un escenario de spec: 2 \(100 % de los escenarios\)/);
  assert.match(p, /- tests aún pendientes de rellenar: 1/);
  assert.match(p, /- intactos: 1/);
  assert.match(p, /\| historiador \| 1 \| 1\.000\.000 \| 0 \| 0 \| 0 \| 2 \|/);
  assert.match(p, /\| planificar \| 14,5 \|/);
  assert.match(p, /coste estimado total: 2 USD/);
  for (const f of ['embudo.csv', 'decisiones.md', 'openspec/changes', 'telemetria.csv', 'medicion.csv']) assert.ok(p.includes(f), `falta la fuente ${f}`);
});

test('panel: sin ningún dato escribe SIN DATO en lugar de fallar', () => {
  const d = repoTemporal();
  const r = node(d, ['scripts/panel.mjs']);
  assert.equal(r.code, 0, r.err);
  const p = leerF(d, 'docs/evidencias/panel.md');
  assert.ok((p.match(/SIN DATO/g) ?? []).length >= 4);
  assert.ok(existsSync(join(d, 'docs/evidencias/telemetria.csv')));
});

test('comando /planificar: frontmatter, estado inicial, PUERTA 2 y publicar en ensayo', () => {
  const t = readFileSync(join(REPO, '.claude/commands/planificar.md'), 'utf8');
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(t.replace(/\r\n/g, '\n'))?.[1] ?? '';
  assert.match(fm, /^description: /m);
  assert.match(fm, /^disable-model-invocation: true$/m);
  assert.match(fm, /^allowed-tools: Bash\(node scripts\/estado\.mjs\)$/m);
  const cuerpo = t.replace(/\r\n/g, '\n').split('\n---\n').slice(1).join('\n---\n').trimStart();
  assert.ok(cuerpo.startsWith('!`node scripts/estado.mjs`'));
  assert.match(t, /\$ARGUMENTS/);
  assert.match(t, /PUERTA 2/);
  assert.match(t, /en TU terminal: node scripts\/aprobar\.mjs docs\/trabajo\/historias-\$ARGUMENTS\.md docs\/trabajo\/plan-\$ARGUMENTS\.md/);
  assert.match(t, /--publicar/);
  assert.match(t, /INTACTO/);
  assert.match(t, /medir\.mjs \$ARGUMENTS planificar inicio/);
  assert.match(t, /medir\.mjs \$ARGUMENTS planificar fin/);
  assert.doesNotMatch(t, /[—–·→«»…≤≥×]|[\u{1F300}-\u{1FAFF}]/u);
});
