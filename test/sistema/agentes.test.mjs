// Comprueba los agentes de .claude/agents y las skills de .claude/skills.
// Se ejecuta sobre el repo real (solo lee ficheros).
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIR_AGENTES = join(REPO, '.claude', 'agents');
const DIR_SKILLS = join(REPO, '.claude', 'skills');

const CAMPOS_VALIDOS = [
  'name', 'description', 'tools', 'disallowedTools', 'model', 'effort', 'maxTurns',
  'omitClaudeMd', 'skills', 'permissionMode', 'hooks', 'memory',
];

const leer = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');

// Devuelve {campos, cuerpo} o null si el fichero no empieza por frontmatter.
function parsear(txt) {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(txt);
  if (!m) return null;
  const campos = {};
  for (const l of m[1].split('\n')) {
    const k = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(l);
    if (k) campos[k[1]] = k[2].trim();
  }
  return { campos, cuerpo: m[2] };
}

const lista = (v) =>
  (v ?? '')
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const agentes = existsSync(DIR_AGENTES)
  ? readdirSync(DIR_AGENTES)
      .filter((n) => n.endsWith('.md'))
      .map((n) => ({ nombre: n, ruta: join(DIR_AGENTES, n), fm: parsear(leer(join(DIR_AGENTES, n))) }))
      .filter((a) => a.fm)
  : [];

const skills = existsSync(DIR_SKILLS)
  ? readdirSync(DIR_SKILLS, { withFileTypes: true })
      .filter((e) => e.isDirectory() && existsSync(join(DIR_SKILLS, e.name, 'SKILL.md')))
      .map((e) => join(DIR_SKILLS, e.name, 'SKILL.md'))
  : [];

test('hay al menos un agente con frontmatter', () => {
  assert.ok(agentes.length > 0, 'no hay ningún agente con frontmatter en .claude/agents');
});

for (const a of agentes) {
  const { campos, cuerpo } = a.fm;

  test(`${a.nombre}: tiene name, description, tools y model`, () => {
    for (const c of ['name', 'description', 'tools', 'model'])
      assert.ok(campos[c], `falta el campo ${c}`);
  });

  test(`${a.nombre}: el name coincide con el nombre del fichero`, () => {
    assert.equal(campos.name, a.nombre.replace(/\.md$/, ''));
  });

  test(`${a.nombre}: model es sonnet o haiku`, () => {
    assert.ok(['sonnet', 'haiku'].includes(campos.model), `model inválido: ${campos.model}`);
  });

  test(`${a.nombre}: solo usa campos de la lista permitida`, () => {
    for (const c of Object.keys(campos))
      assert.ok(CAMPOS_VALIDOS.includes(c), `campo no permitido (Claude Code lo ignora en silencio): ${c}`);
  });

  test(`${a.nombre}: la description contiene "Úsalo cuando" y "NO"`, () => {
    assert.ok(campos.description.includes('Úsalo cuando'), 'falta "Úsalo cuando" en la description');
    assert.ok(/\bNO\b/.test(campos.description), 'falta "NO" en la description');
  });

  test(`${a.nombre}: el cuerpo tiene Misión, Hecho cuando y Mensaje final`, () => {
    assert.ok(/^## Misión\s*$/m.test(cuerpo), 'falta "## Misión"');
    assert.ok(/^## Hecho cuando\s*$/m.test(cuerpo), 'falta "## Hecho cuando"');
    const i = cuerpo.search(/^## Mensaje final\s*$/m);
    assert.ok(i >= 0, 'falta "## Mensaje final"');
    assert.ok(/ESTADO:|VEREDICTO:/.test(cuerpo.slice(i)), 'el mensaje final no tiene ESTADO: ni VEREDICTO:');
  });

  test(`${a.nombre}: define maxTurns numérico`, () => {
    assert.ok(/^\d+$/.test(campos.maxTurns ?? ''), 'falta maxTurns o no es un número');
  });

  test(`${a.nombre}: no tiene la herramienta Agent`, () => {
    const tools = lista(campos.tools);
    assert.ok(!tools.some((t) => /^Agent(\(|$)/.test(t)), 'un agente no puede lanzar otros agentes (herramienta Agent)');
  });

  test(`${a.nombre}: skills listadas existen en .claude/skills (aviso, no falla)`, () => {
    for (const s of lista(campos.skills))
      if (!existsSync(join(DIR_SKILLS, s, 'SKILL.md')))
        console.log(`AVISO: ${a.nombre} usa la skill ${s} y .claude/skills/${s}/SKILL.md aún no existe`);
  });

  test(`${a.nombre}: sin rayas largas, puntos medios ni flechas`, () => {
    assert.doesNotMatch(leer(a.ruta), /[—–·→←⇒]/u);
  });
}

const revisor = agentes.find((a) => a.fm.campos.name === 'revisor');
test('revisor: no tiene Edit ni memory', { skip: revisor ? false : 'no existe el agente revisor' }, () => {
  const { campos } = revisor.fm;
  const tools = lista(campos.tools);
  assert.ok(!tools.includes('Edit'), 'el revisor no puede tener Edit');
  assert.ok(!tools.includes('MultiEdit'), 'el revisor no puede tener MultiEdit');
  assert.ok(!tools.some((t) => /^memory$/i.test(t)), 'el revisor no puede tener memory en tools');
  assert.ok(!('memory' in campos), 'el revisor no puede tener el campo memory');
});

for (const f of skills) {
  test(`skill ${f.replace(REPO, '').replace(/\\/g, '/')}: sin rayas largas, puntos medios ni flechas`, () => {
    assert.doesNotMatch(leer(f), /[—–·→←⇒]/u);
  });
}
