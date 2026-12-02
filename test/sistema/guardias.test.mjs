import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { escribir, git, node, repoTemporal } from './_util.mjs';

const GUARDIA = '.claude/guardias/guardia.mjs';

function hook(d, entrada, rol) {
  return node(d, [GUARDIA, ...(rol ? [rol] : [])], JSON.stringify(entrada));
}
const archivo = (d, rol, ruta, tool = 'Write', extra = {}) =>
  hook(d, { tool_name: tool, tool_input: { file_path: join(d, ruta), content: 'x', ...extra }, ...extra.raiz }, rol);
const bash = (d, rol, command) => hook(d, { tool_name: 'Bash', tool_input: { command } }, rol);

const bloquea = (r, re) => {
  assert.equal(r.code, 2, `debía bloquear. stderr: ${r.err}`);
  assert.match(r.err, /^BLOQUEADO \(/);
  if (re) assert.match(r.err, re);
};
const permite = (r) => assert.equal(r.code, 0, `debía permitir. stderr: ${r.err}`);

function changeListo(d, rama = 'feat-x') {
  git(d, `checkout -q -b ${rama}`);
  escribir(d, `openspec/changes/${rama}/proposal.md`, 'spec');
  const t = rama.endsWith('-web')
    ? `apps/web/test/aceptacion/${rama}.test.tsx`
    : `apps/api/test/aceptacion/${rama}.test.ts`;
  escribir(d, t, 'test');
  const r = node(d, ['scripts/aprobar.mjs', `openspec/changes/${rama}`, t]);
  assert.equal(r.code, 0, r.err);
  return t;
}

test('nadie (ni el orquestador) escribe en rutas protegidas', () => {
  const d = repoTemporal();
  for (const rol of [undefined, 'arquitecto']) {
    for (const r of [
      'docs/aprobaciones/x.json',
      '.claude/guardias/guardia.mjs',
      '.claude/hooks/budget.js',
      '.claude/settings.json',
      '.claude/settings.local.json',
      'openspec/specs/a/spec.md',
      'docs/trabajo/qa-feat-x.md',
    ])
      for (const tool of ['Write', 'Edit', 'MultiEdit'])
        bloquea(archivo(d, rol, r, tool), /nadie escribe/);
  }
  bloquea(hook(d, { tool_name: 'NotebookEdit', tool_input: { notebook_path: join(d, 'docs/aprobaciones/n.ipynb') } }), /nadie/);
  permite(archivo(d, undefined, 'docs/trabajo/plan-x.md'));
  permite(archivo(d, undefined, 'docs/memoria/decisiones.md'));
  permite(archivo(d, undefined, 'docs/epicas/E1.md'));
  permite(archivo(d, undefined, 'README.md'));
});

test('ningún subagente escribe en .claude/, docs/memoria ni docs/epicas', () => {
  const d = repoTemporal();
  for (const r of ['.claude/memory/a.md', '.claude/.estado/x.json', 'docs/memoria/decisiones.md', 'docs/epicas/E1.md'])
    bloquea(archivo(d, 'arquitecto', r), /subagente/);
  permite(archivo(d, 'arquitecto', 'openspec/changes/x/design.md'));
  permite(archivo(d, 'arquitecto', 'docs/trabajo/plan-x.md'));
});

test('prohibiciones por rol', () => {
  const d = repoTemporal();
  const TABLA = {
    orquestador: [
      ['apps/api/src/a.ts', 2], ['apps/web/src/a.tsx', 2],
      ['apps/api/test/aceptacion/x.test.ts', 2], ['apps/web/test/aceptacion/x.test.tsx', 2],
      ['openspec/changes/x/proposal.md', 0], ['apps/api/package.json', 0],
    ],
    'analista-a': [['apps/api/src/a.ts', 2], ['openspec/changes/x/a.md', 2], ['docs/trabajo/requisitos-a.md', 0]],
    'analista-b': [['apps/web/src/a.tsx', 2], ['openspec/changes/x/a.md', 2], ['docs/trabajo/requisitos-b.md', 0]],
    reconciliador: [['apps/api/package.json', 2], ['openspec/changes/x/a.md', 2], ['docs/trabajo/requisitos.md', 0]],
    historiador: [['apps/api/src/a.ts', 2], ['openspec/changes/x/a.md', 2], ['docs/trabajo/historias.md', 0]],
    arquitecto: [['apps/api/package.json', 2], ['apps/web/src/a.tsx', 2], ['openspec/changes/x/design.md', 0]],
    'autor-tests': [
      ['apps/api/src/a.ts', 2], ['apps/web/src/a.tsx', 2], ['openspec/changes/x/p.md', 2],
      ['apps/api/test/aceptacion/x.test.ts', 0], ['apps/web/test/aceptacion/x.test.tsx', 0],
    ],
    programador: [['apps/api/test/aceptacion/x.test.ts', 2], ['apps/web/test/aceptacion/x.test.tsx', 2], ['openspec/changes/x/p.md', 2]],
    fontanero: [['apps/api/src/a.ts', 2], ['openspec/changes/x/p.md', 2], ['docs/trabajo/x.md', 0]],
  };
  for (const [rol, casos] of Object.entries(TABLA))
    for (const [ruta, code] of casos) {
      const r = archivo(d, rol, ruta);
      assert.equal(r.code, code, `${rol} ${ruta}: ${r.err}`);
      if (code === 2) assert.match(r.err, new RegExp(`^BLOQUEADO \\(${rol}\\)`));
    }
});

test('el rol sale de argv[2] antes que de agent_type', () => {
  const d = repoTemporal();
  const entrada = { tool_name: 'Write', agent_type: 'autor-tests', tool_input: { file_path: join(d, 'apps/api/src/a.ts'), content: 'x' } };
  bloquea(hook(d, entrada), /^BLOQUEADO \(autor-tests\)/);
  bloquea(hook(d, entrada, 'arquitecto'), /^BLOQUEADO \(arquitecto\)/);
});

test('programador: exige spec intacto, tests intactos y change no pausado', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  bloquea(archivo(d, 'programador', 'apps/api/src/a.ts'), /spec/);
  escribir(d, 'openspec/changes/feat-x/proposal.md', 'spec');
  node(d, ['scripts/aprobar.mjs', 'openspec/changes/feat-x']);
  bloquea(archivo(d, 'programador', 'apps/api/src/a.ts'), /tests/);
  escribir(d, 'apps/api/test/aceptacion/feat-x.test.ts', 'test');
  bloquea(archivo(d, 'programador', 'apps/api/src/a.ts'), /sellados/);
  node(d, ['scripts/aprobar.mjs', 'apps/api/test/aceptacion/feat-x.test.ts']);
  permite(archivo(d, 'programador', 'apps/api/src/a.ts'));
  permite(archivo(d, 'programador', 'apps/web/src/a.tsx'));
  permite(bash(d, 'programador', 'echo x > apps/api/src/b.ts'));
  // spec roto
  escribir(d, 'openspec/changes/feat-x/proposal.md', 'spec cambiado');
  bloquea(archivo(d, 'programador', 'apps/api/src/a.ts'), /spec/);
  bloquea(bash(d, 'programador', 'touch apps/api/src/b.ts'), /spec/);
  escribir(d, 'openspec/changes/feat-x/proposal.md', 'spec');
  permite(archivo(d, 'programador', 'apps/api/src/a.ts'));
  // tests rotos
  escribir(d, 'apps/api/test/aceptacion/feat-x.test.ts', 'test trucado');
  bloquea(archivo(d, 'programador', 'apps/api/src/a.ts'), /tests/);
  escribir(d, 'apps/api/test/aceptacion/feat-x.test.ts', 'test');
  // pausado (lista y objeto)
  escribir(d, '.claude/.estado/pausados.json', '["feat-x"]');
  bloquea(archivo(d, 'programador', 'apps/api/src/a.ts'), /pausado/);
  escribir(d, '.claude/.estado/pausados.json', '{"feat-x": true}');
  bloquea(archivo(d, 'programador', 'apps/api/src/a.ts'), /pausado/);
  escribir(d, '.claude/.estado/pausados.json', '{"feat-x": false}');
  permite(archivo(d, 'programador', 'apps/api/src/a.ts'));
  // fuera de apps/ no hace falta nada
  escribir(d, '.claude/.estado/pausados.json', '["feat-x"]');
  permite(archivo(d, 'programador', 'docs/trabajo/nota.md'));
});

test('programador en un change -web usa los tests de apps/web', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x-web');
  escribir(d, 'openspec/changes/feat-x-web/proposal.md', 'spec');
  escribir(d, 'apps/api/test/aceptacion/feat-x-web.test.ts', 'test equivocado');
  node(d, ['scripts/aprobar.mjs', 'openspec/changes/feat-x-web', 'apps/api/test/aceptacion/feat-x-web.test.ts']);
  bloquea(archivo(d, 'programador', 'apps/web/src/a.tsx'), /apps\/web\/test\/aceptacion\/feat-x-web\.test\.tsx/);
  escribir(d, 'apps/web/test/aceptacion/feat-x-web.test.tsx', 'test');
  node(d, ['scripts/aprobar.mjs', 'apps/web/test/aceptacion/feat-x-web.test.tsx']);
  permite(archivo(d, 'programador', 'apps/web/src/a.tsx'));
});

test('revisor: solo Write sobre su informe y con veredicto en la primera línea', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  const qa = join(d, 'docs/trabajo/qa-feat-x.md');
  const w = (content, file_path = qa, tool = 'Write') => hook(d, { tool_name: tool, agent_id: 'ag1', tool_input: { file_path, content } }, 'revisor');
  bloquea(w('VEREDICTO: APROBADO\n', join(d, 'docs/trabajo/otra.md')), /solo puede usar Write/);
  bloquea(w('VEREDICTO: APROBADO\n', join(d, 'docs/trabajo/qa-otro.md')), /solo puede usar Write/);
  bloquea(w('VEREDICTO: APROBADO\n', join(d, 'apps/api/src/a.ts')), /solo puede usar Write/);
  bloquea(w('VEREDICTO: APROBADO\n', qa, 'Edit'), /solo puede usar Write/);
  bloquea(w('VEREDICTO: APROBADO\n', qa, 'MultiEdit'), /solo puede usar Write/);
  for (const malo of ['', 'Resumen\nVEREDICTO: APROBADO\n', 'veredicto: aprobado\n', 'VEREDICTO: TAL VEZ\n', 'VEREDICTO: APROBADO pero\n']) {
    bloquea(w(malo), /VEREDICTO: APROBADO/);
    assert.equal(existsSync(join(d, 'docs/aprobaciones/qa-feat-x.json')), false);
  }
  permite(w('\n\nVEREDICTO: RECHAZADO\nFalla X\n'));
  const sello = JSON.parse(readFileSync(join(d, 'docs/aprobaciones/qa-feat-x.json'), 'utf8'));
  assert.equal(sello.change, 'feat-x');
  assert.equal(sello.veredicto, 'RECHAZADO');
  assert.equal(sello.revisor, 'ag1');
  assert.match(sello.diff, /^[0-9a-f]{64}$/);
  assert.match(sello.contenido, /^[0-9a-f]{64}$/);
  assert.ok(!Number.isNaN(Date.parse(sello.fecha)));
});

test('notaría del QA de punta a punta', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  escribir(d, 'apps/api/src/a.ts', 'export const a = 1;\n');
  const informe = 'VEREDICTO: APROBADO\nTodo correcto.\n';
  permite(hook(d, { tool_name: 'Write', agent_id: 'ag1', tool_input: { file_path: join(d, 'docs/trabajo/qa-feat-x.md'), content: informe } }, 'revisor'));
  escribir(d, 'docs/trabajo/qa-feat-x.md', informe); // lo hace la herramienta Write
  const estado = () => node(d, ['scripts/estado.mjs']).out;
  assert.match(estado(), /QA APROBADO \(diff vigente\)/);
  git(d, 'add -A');
  git(d, 'commit -q -m cambio');
  assert.match(estado(), /QA APROBADO \(diff vigente\)/, 'commitear no invalida');
  escribir(d, 'apps/api/src/a.ts', 'export const a = 2;\n');
  assert.match(estado(), /QA APROBADO \(DIFF CAMBIADO: revisar otra vez\)/);
  escribir(d, 'apps/api/src/a.ts', 'export const a = 1;\n');
  assert.match(estado(), /QA APROBADO \(diff vigente\)/);
  escribir(d, 'docs/trabajo/qa-feat-x.md', 'VEREDICTO: APROBADO\nretocado a mano\n');
  assert.match(estado(), /QA ALTERADO/);
});

test('notaría del QA en un change -web', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x-web');
  escribir(d, 'apps/web/src/a.tsx', 'export const a = 1;\n');
  const informe = 'VEREDICTO: RECHAZADO\nmotivo\n';
  permite(hook(d, { tool_name: 'Write', agent_id: 'ag2', tool_input: { file_path: join(d, 'docs/trabajo/qa-feat-x-web.md'), content: informe } }, 'revisor'));
  escribir(d, 'docs/trabajo/qa-feat-x-web.md', informe);
  assert.match(node(d, ['scripts/estado.mjs']).out, /change feat-x-web: .*QA RECHAZADO \(diff vigente\)/);
  bloquea(hook(d, { tool_name: 'Write', tool_input: { file_path: join(d, 'docs/trabajo/qa-feat-x.md'), content: informe } }, 'revisor'), /solo puede usar Write/);
});

test('Bash prohibido para todos', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  const MALOS = [
    'node scripts/aprobar.mjs docs/trabajo/plan-x.md',
    'node ./scripts/aprobar docs/trabajo/plan-x.md',
    'cd x && node scripts/aprobar.mjs y',
    'node scripts/pausa.mjs quitar feat-x',
    'git push origin main',
    'git push origin master',
    'git push origin HEAD:main',
    'git push --force origin main',
    'gh pr merge 3 --squash',
    'gh issue close 4',
    'gh issue delete 4',
    'gh repo close x',
    'gh repo delete x --yes',
    'git commit --no-verify -m x',
    'git push --no-verify origin feat-x',
    'git stash',
    'git stash pop',
    'git reset --hard HEAD~1',
    'git -C . reset --hard',
    'git restore x.ts',
    'git clean -fd',
    'git checkout -- x.ts',
    'git checkout .',
    'ls && git reset --hard',
  ];
  for (const rol of [undefined, 'programador', 'arquitecto', 'revisor'])
    for (const c of MALOS) bloquea(bash(d, rol, c), undefined);
  for (const c of [
    'git status',
    'git checkout -b otra',
    'git checkout feat-x',
    'git push origin feat-x',
    'git push -u origin feat-x',
    'git push',
    'git commit -m "no usar git reset ni git stash"',
    'gh issue create --title x',
    'gh pr create --title x',
    'npm test',
  ])
    permite(bash(d, undefined, c));
  git(d, 'checkout -q main');
  bloquea(bash(d, undefined, 'git push'), /main/);
  bloquea(bash(d, undefined, 'git push origin'), /main/);
});

test('Bash del revisor: solo lectura', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  for (const c of [
    'cat apps/api/src/a.ts', 'head -5 a', 'tail -n 5 a', 'grep -rn "a;b" apps', "grep -E 'x$' a", 'rg foo apps', 'ls -la', 'wc -l a',
    'find apps -name "*.ts"', 'npx vitest run', 'npx vitest run a.test.ts 2>&1 | tail -30', 'npx tsc --noEmit', 'npm test', 'npm audit',
    'npm run build', 'npm run test', 'npm run test:api', 'npm -w apps/api test', 'npm -w apps/web run build', 'npm -w apps/web run test:unit',
    'npx playwright screenshot http://localhost:5173 /tmp/a.png', 'node scripts/estado.mjs', 'node scripts/estado.mjs feat-x',
    'openspec show feat-x', 'openspec list', 'openspec validate feat-x', 'git diff main', 'git log --oneline | tail -5',
    'git show HEAD', 'git status', 'rg foo | grep bar | head -3', 'git diff 2>&1',
  ])
    permite(bash(d, 'revisor', c));
  for (const c of [
    'echo hola', 'git diff > x', 'cat a | tee x', 'ls; rm -rf x', 'ls && ls', 'cat $(pwd)', 'cat `pwd`', 'npm install', 'npm run lint',
    'git commit -m x', 'git add -A', 'sed -i s/a/b/ x', 'find . -delete', 'find . -exec rm {} +', 'cat x | sh', 'cat a | wc -l',
    'grep a "$HOME"', 'cat a\nrm x', 'node x.mjs', 'ls &', 'git diff --output=x', 'cat a || ls', 'rg --pre ./x foo', 'cat a > b', 'rm x',
    'cat "a', 'npx vitest run; ls', 'git -C /tmp diff', 'cat a \; ls',
  ])
    bloquea(bash(d, 'revisor', c), undefined);
});

test('Bash que muta rutas prohibidas para el rol', () => {
  const d = repoTemporal();
  for (const c of [
    'echo x > docs/aprobaciones/a.json', 'echo x >> .claude/settings.json', 'echo x | tee .claude/guardias/guardia.mjs',
    'tee -a docs/aprobaciones/a', 'sed -i s/a/b/ .claude/hooks/budget.js', 'sed -ni p .claude/settings.json', 'mv a docs/aprobaciones/b',
    'cp a openspec/specs/b', 'rm -rf docs/aprobaciones', 'rm -rf .claude', 'touch docs/trabajo/qa-x.md', 'chmod +x .claude/guardias/guardia.mjs',
    'truncate -s0 .claude/settings.json', 'dd if=/dev/zero of=.claude/settings.json', 'bash -c "echo x > docs/aprobaciones/a"',
    'echo x > apps/api/src/a.ts', 'cp a apps/web/src/b.tsx', 'rm -rf apps', 'echo x 2>&1 > docs/aprobaciones/a', 'cp -t docs/aprobaciones a',
  ])
    bloquea(bash(d, undefined, c), undefined);
  for (const c of [
    'echo x > docs/trabajo/plan-x.md', 'echo x > /dev/null', 'npm test 2>&1', 'echo x > docs/trabajo/a.md 2>&1', 'cat docs/aprobaciones/a.json',
    'ls docs/aprobaciones > /tmp/x', 'grep a apps/api/src/a.ts > /dev/null', 'ls .claude/guardias', 'cp docs/aprobaciones/a /tmp/b',
    'sed -n p .claude/settings.json', 'mkdir -p openspec/changes/x', 'echo "a > b" > docs/trabajo/n.md',
  ])
    permite(bash(d, undefined, c));
  bloquea(bash(d, 'arquitecto', 'echo x > apps/api/src/a.ts'), /arquitecto/);
  bloquea(bash(d, 'arquitecto', 'echo x > .claude/memory/a.md'), /subagente/);
  bloquea(bash(d, 'arquitecto', 'rm docs/epicas/E1.md'), /subagente/);
  permite(bash(d, 'arquitecto', 'echo x > openspec/changes/a/p.md'));
  bloquea(bash(d, 'programador', 'echo x > apps/api/test/aceptacion/a.test.ts'), /programador/);
  bloquea(bash(d, 'autor-tests', 'echo x > apps/api/src/a.ts'), /autor-tests/);
  permite(bash(d, 'autor-tests', 'echo x > apps/api/test/aceptacion/a.test.ts'));
});

test('fail-closed: entrada rota o excepciones bloquean', () => {
  const d = repoTemporal();
  bloquea(node(d, [GUARDIA], ''), /ilegible/);
  bloquea(node(d, [GUARDIA], 'esto no es json'), /ilegible/);
  bloquea(hook(d, { tool_name: 'Write' }), /tool_input/);
  bloquea(hook(d, { tool_name: 'Write', tool_input: {} }), /sin ruta/);
  bloquea(hook(d, { tool_name: 'Write', tool_input: { file_path: 5 } }), /sin ruta/);
  bloquea(hook(d, { tool_name: 'Bash', tool_input: { command: 5 } }), /sin comando/);
  bloquea(hook(d, { tool_name: 'Bash', tool_input: {} }), /sin comando/);
  // excepción interna: lib.mjs ilegible
  escribir(d, 'scripts/lib.mjs', 'throw new Error("roto");\n');
  bloquea(archivo(d, undefined, 'docs/trabajo/a.md'));
});
