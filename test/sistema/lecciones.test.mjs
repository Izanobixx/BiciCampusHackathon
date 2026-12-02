import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { escribir, node, repoTemporal } from './_util.mjs';

const SALIDA = 'docs/memoria/lecciones-candidatas.md';

const QA = `VEREDICTO: APROBADO

## HALLAZGOS
1. package.json [MEDIA]: dependencia zod con aviso de npm audit.
2. apps/api/src/app.ts [MEDIA]: express.json sin límite de tamaño explícito.
3. apps/api/src/otra.ts [BAJA]: nombre poco claro.

## EVIDENCIA
- [ALTA] esto ya no es un hallazgo
`;

function escenario() {
  const d = repoTemporal();
  escribir(d, 'docs/trabajo/qa-uno.md', QA);
  escribir(d, 'docs/trabajo/qa-dos.md', QA.replace('nombre poco claro', 'otro nombre'));
  escribir(d, 'docs/trabajo/rojo-uno.md', '# Change uno en rojo\n');
  escribir(d, '.claude/.estado/verde-dos.json', '{"intento":2}');
  escribir(d, '.claude/.estado/verde-tres.json', '{"intento":1}');
  escribir(
    d,
    'docs/trabajo/impl-uno.md',
    'Supuestos de arnés implementados: nuevaApp()\nDesviaciones: ninguna\n',
  );
  escribir(d, 'docs/trabajo/impl-dos.md', 'Supuestos de arnés implementados: ninguno\nDesviaciones: sobreconstrucción de un helper\n');
  escribir(d, 'apps/api/test/aceptacion/uno.test.ts', '// SUPUESTO-ARNÉS: algo(x)\nit("a", () => {});\n');
  escribir(d, 'docs/evidencias/embudo.csv', 'fecha,epica,modo,reglas,exactas,decididas,reconciliador,ligero,codes_inventados\nf,E2,completo,5,3,1,1,0,2\nf,E3,completo,5,3,1,1,0,0\n');
  escribir(
    d,
    'docs/trabajo/reconciliacion-E2.md',
    '| regla | clase | usar | pregunta |\n|---|---|---|---|\n| E2-R7 | INVENTADA | B-09 | - |\n| E2-R8 | INVENTADA | B-10 | - |\n| E2-R1 | CONFLICTO | PENDIENTE | duda |\n',
  );
  return d;
}

const filas = (d) =>
  readFileSync(join(d, SALIDA), 'utf8')
    .split('\n')
    .filter((l) => /^\| L-\d+ /.test(l))
    .map((l) => l.split('|').map((x) => x.trim()).slice(1, 7))
    .map(([id, senal, veces, evidencia, skill, estado]) => ({ id, senal, veces, evidencia, skill, estado }));

const ficherosClaude = (d) => {
  const lista = [];
  const rec = (p) => {
    for (const e of readdirSync(join(d, p), { withFileTypes: true })) {
      const r = `${p}/${e.name}`;
      if (e.isDirectory()) rec(r);
      else lista.push(r);
    }
  };
  rec('.claude');
  return lista.sort();
};

test('lecciones: agrupa señales iguales, cuenta y asigna skill', () => {
  const d = escenario();
  const r = node(d, ['scripts/lecciones.mjs']);
  assert.equal(r.code, 0, r.err);
  const f = filas(d);
  const por = (txt) => f.find((x) => x.senal.includes(txt));
  const seg = por('hallazgo MEDIA de seguridad');
  assert.equal(seg.veces, '4');
  assert.equal(seg.skill, 'revision-seguridad');
  assert.match(seg.evidencia, /qa-dos\.md.*qa-uno\.md|qa-uno\.md/);
  assert.equal(por('hallazgo BAJA de otros').veces, '2');
  assert.equal(por('hallazgo BAJA de otros').skill, 'sin asignar');
  assert.equal(f.some((x) => x.senal.includes('ALTA')), false, 'solo cuenta la sección HALLAZGOS');
  assert.equal(por('intentos en rojo').skill, 'sin asignar');
  assert.equal(f.filter((x) => x.senal === 'change que necesitó varios intentos en rojo').length, 1);
  assert.equal(por('desviación de sobreconstrucción').skill, 'lo-justo');
  assert.equal(por('SUPUESTO-ARNÉS implementado').skill, 'tests-aceptacion, contrato-bicicampus');
  assert.equal(por('SUPUESTO-ARNÉS en un test').veces, '1');
  assert.match(por('codes inventados').skill, /formato-analisis, lente-funcional, lente-normativa/);
  assert.equal(por('regla INVENTADA').veces, '2');
  assert.equal(por('CONFLICTO').skill, 'sin asignar');
  assert.ok(f.every((x) => x.estado === 'PROPUESTA'));
  assert.equal(f.some((x) => /desviación declarada/.test(x.senal)), false, 'ninguna no cuenta');
});

test('lecciones: ids estables entre ejecuciones y al añadir señales', () => {
  const d = escenario();
  node(d, ['scripts/lecciones.mjs']);
  const a = filas(d);
  node(d, ['scripts/lecciones.mjs']);
  assert.deepEqual(filas(d), a);
  escribir(d, 'docs/trabajo/qa-tres.md', '## HALLAZGOS\n1. x.ts [ALTA]: la spec y el test se contradicen, SPEC-DESVIADA\n');
  node(d, ['scripts/lecciones.mjs']);
  const b = filas(d);
  for (const fila of a) assert.equal(b.find((x) => x.id === fila.id).senal, fila.senal);
  const nueva = b.find((x) => x.senal === 'hallazgo ALTA de SPEC-DESVIADA');
  assert.equal(nueva.skill, 'spec-bicicampus');
  assert.ok(!a.some((x) => x.id === nueva.id));
});

test('lecciones: conserva ACEPTADA y DESCARTADA', () => {
  const d = escenario();
  node(d, ['scripts/lecciones.mjs']);
  const md = readFileSync(join(d, SALIDA), 'utf8').split('\n');
  const f = filas(d);
  const a = f[0];
  const b = f[1];
  const nuevo = md.map((l) => {
    if (l.startsWith(`| ${a.id} `)) return l.replace(/PROPUESTA \|$/, 'ACEPTADA |');
    if (l.startsWith(`| ${b.id} `)) return l.replace(/PROPUESTA \|$/, 'DESCARTADA |');
    return l;
  });
  escribir(d, SALIDA, nuevo.join('\n'));
  node(d, ['scripts/lecciones.mjs']);
  const g = filas(d);
  assert.equal(g.find((x) => x.id === a.id).estado, 'ACEPTADA');
  assert.equal(g.find((x) => x.id === b.id).estado, 'DESCARTADA');
  assert.ok(g.filter((x) => x.estado === 'PROPUESTA').length >= 1);
});

test('lecciones: no escribe nada en .claude/ y no usa caracteres prohibidos', () => {
  const d = escenario();
  const antes = ficherosClaude(d);
  const contenido = antes.map((f) => readFileSync(join(d, f), 'utf8'));
  node(d, ['scripts/lecciones.mjs']);
  const despues = ficherosClaude(d);
  assert.deepEqual(despues, antes);
  assert.deepEqual(despues.map((f) => readFileSync(join(d, f), 'utf8')), contenido);
  assert.ok(existsSync(join(d, SALIDA)));
  const md = readFileSync(join(d, SALIDA), 'utf8');
  assert.doesNotMatch(md, /[—–·→…]/u);
  assert.match(md, /una persona decide/i);
});

test('lecciones: sin evidencia genera la tabla vacía', () => {
  const d = repoTemporal();
  const r = node(d, ['scripts/lecciones.mjs']);
  assert.equal(r.code, 0, r.err);
  assert.deepEqual(filas(d), []);
});
