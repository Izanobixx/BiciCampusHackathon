// Propone lecciones para las skills a partir de la evidencia que el sistema ya produce.
// Solo escribe docs/memoria/lecciones-candidatas.md. NUNCA escribe en .claude/: una persona decide.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { abs, leerJSON, raiz, rel } from './lib.mjs';
import { RUTAS } from './rutas.mjs';

const SALIDA = 'docs/memoria/lecciones-candidatas.md';
const SIN_ASIGNAR = 'sin asignar';
const ESTADOS_FIJOS = ['ACEPTADA', 'DESCARTADA'];

const listar = (dir, re) => {
  const d = abs(dir);
  return existsSync(d) ? readdirSync(d).filter((f) => re.test(f)).sort().map((f) => `${dir}/${f}`) : [];
};
const leer = (ruta) => readFileSync(abs(ruta), 'utf8');
const limpia = (t) => t.replace(/\|/g, '/').replace(/\s+/g, ' ').trim();

// señales: Map clave (señal|skill) -> { señal, skill, veces, evidencia:Set }
const grupos = new Map();
function anotar(senal, skill, evidencia, veces = 1) {
  const s = limpia(senal);
  const clave = `${s}|${skill}`;
  const g = grupos.get(clave) ?? { senal: s, skill, veces: 0, evidencia: new Set() };
  g.veces += veces;
  g.evidencia.add(evidencia);
  grupos.set(clave, g);
}

// Tema de un hallazgo o desviación -> [nombre del tema, skill]
function tema(texto) {
  const t = texto.toLowerCase();
  if (/spec-desviada|spec desviada/.test(t)) return ['SPEC-DESVIADA', 'spec-bicicampus'];
  if (/sobreconstru|sobrante|no pedid|yagni|innecesari/.test(t)) return ['sobreconstrucción', 'lo-justo'];
  if (/segur|zod|audit|\bsql\b|secret|\beval\b|express\.json|x-usuario|límite de tamaño/.test(t))
    return ['seguridad', 'revision-seguridad'];
  if (/diseñ|captura|tokens\.css|vidrio|andén|maqueta|contraste|aria-|color/.test(t))
    return ['diseño', 'diseno-bicicampus'];
  return ['otros', SIN_ASIGNAR];
}

// 1. qa-*.md: líneas de HALLAZGOS con severidad
for (const f of listar(RUTAS.trabajo, /^qa-.*\.md$/)) {
  const md = leer(f);
  const ini = md.search(/^## HALLAZGOS\s*$/m);
  if (ini < 0) continue;
  const resto = md.slice(ini).split('\n').slice(1);
  for (const linea of resto) {
    if (/^## /.test(linea)) break;
    const m = linea.match(/\[(ALTA|MEDIA|BAJA)\]/);
    if (!m) continue;
    const [nombre, skill] = tema(linea);
    anotar(`hallazgo ${m[1]} de ${nombre}`, skill, f);
  }
}

// 2. rojo-*.md y verde-*.json: changes que necesitaron varios intentos en rojo
for (const f of listar(RUTAS.trabajo, /^rojo-.*\.md$/))
  anotar('change que agotó los intentos en rojo', SIN_ASIGNAR, f);
for (const f of listar(RUTAS.estado, /^verde-.*\.json$/)) {
  const n = Number(leerJSON(f, {}).intento) || 0;
  if (n >= 2) anotar('change que necesitó varios intentos en rojo', SIN_ASIGNAR, f);
}

// 3. impl-*.md: Desviaciones y Supuestos de arnés distintos de "ninguna"
for (const f of listar(RUTAS.trabajo, /^impl-.*\.md$/)) {
  for (const linea of leer(f).split('\n')) {
    const m = linea.match(/^(Desviaciones|Supuestos de arnés[^:]*):\s*(.*)$/i);
    if (!m) continue;
    const valor = m[2].trim().replace(/[.\s]+$/, '');
    if (!valor || /^ninguna?$/i.test(valor)) continue;
    if (/^desviaciones/i.test(m[1])) {
      const [nombre, skill] = tema(valor);
      anotar(nombre === 'otros' ? 'desviación declarada por el programador' : `desviación de ${nombre}`, skill, f);
    } else {
      anotar('SUPUESTO-ARNÉS implementado por el programador', 'tests-aceptacion, contrato-bicicampus', f);
    }
  }
}

// 4. tests de aceptación: líneas con SUPUESTO-ARNÉS
for (const raizApp of ['apps']) {
  const dirApps = abs(raizApp);
  if (!existsSync(dirApps)) continue;
  for (const app of readdirSync(dirApps).sort()) {
    for (const f of listar(`${raizApp}/${app}/test/aceptacion`, /./)) {
      let txt = '';
      try {
        txt = leer(f);
      } catch {
        continue;
      }
      const n = txt.split('\n').filter((l) => l.includes('SUPUESTO-ARNÉS')).length;
      if (n) anotar('SUPUESTO-ARNÉS en un test de aceptación', 'tests-aceptacion, contrato-bicicampus', f, n);
    }
  }
}

// 5. embudo.csv: codes inventados mayores que 0
const csv = `${RUTAS.evidencias}/embudo.csv`;
if (existsSync(abs(csv))) {
  const [cab, ...filas] = leer(csv).split('\n').filter(Boolean);
  const col = cab.split(',').indexOf('codes_inventados');
  if (col >= 0)
    for (const fila of filas)
      if ((Number(fila.split(',')[col]) || 0) > 0)
        anotar('codes inventados por los analistas', 'formato-analisis, lente-funcional, lente-normativa', csv);
}

// 6. reconciliacion-*.md: filas INVENTADA o CONFLICTO
for (const f of listar(RUTAS.trabajo, /^reconciliacion-.*\.md$/)) {
  for (const linea of leer(f).split('\n')) {
    if (!linea.trim().startsWith('|')) continue;
    if (/\|\s*INVENTADA\s*\|/.test(linea))
      anotar('regla INVENTADA por un analista', 'formato-analisis, lente-funcional, lente-normativa', f);
    else if (/\|\s*CONFLICTO\s*\|/.test(linea)) anotar('regla en CONFLICTO entre analistas', SIN_ASIGNAR, f);
  }
}

// Filas ya existentes (para conservar ids y estados)
const previas = new Map();
let maxId = 0;
const salidaAbs = abs(SALIDA);
if (existsSync(salidaAbs)) {
  for (const linea of readFileSync(salidaAbs, 'utf8').split('\n')) {
    const c = linea.split('|').map((x) => x.trim());
    const m = c[1]?.match(/^L-(\d+)$/);
    if (!m || c.length < 8) continue;
    const fila = { id: c[1], senal: c[2], veces: c[3], evidencia: c[4], skill: c[5], estado: c[6] };
    previas.set(`${fila.senal}|${fila.skill}`, fila);
    maxId = Math.max(maxId, Number(m[1]));
  }
}

const filas = [];
for (const [clave, g] of [...grupos].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
  const prev = previas.get(clave);
  let id = prev?.id;
  if (!id) id = `L-${String(++maxId).padStart(3, '0')}`;
  const estado = prev && ESTADOS_FIJOS.includes(prev.estado) ? prev.estado : 'PROPUESTA';
  filas.push({ id, senal: g.senal, veces: String(g.veces), evidencia: [...g.evidencia].sort().join(', '), skill: g.skill, estado });
  previas.delete(clave);
}
// Lecciones ya decididas cuya señal ya no aparece: se conservan tal cual
for (const prev of previas.values()) if (ESTADOS_FIJOS.includes(prev.estado)) filas.push(prev);
filas.sort((a, b) => a.id.localeCompare(b.id));

const salida = [
  '# Lecciones candidatas para las skills',
  '',
  'Regla: este fichero solo propone. Una persona decide cada fila y cambia su estado a ACEPTADA o DESCARTADA.',
  'Si se acepta, quien es dueño de la skill la edita en un commit normal "feat(skill): ... (lección L-xxx)".',
  'Nunca se edita una skill durante un CR abierto. Lo genera node scripts/lecciones.mjs y no escribe en .claude/.',
  '',
  '| id | señal | veces | evidencia | skill propuesta | estado |',
  '|---|---|---|---|---|---|',
  ...filas.map((f) => `| ${f.id} | ${f.senal} | ${f.veces} | ${f.evidencia} | ${f.skill} | ${f.estado} |`),
  '',
].join('\n');

if (rel(salidaAbs).startsWith('.claude/')) throw new Error('lecciones.mjs no escribe en .claude/');
mkdirSync(dirname(salidaAbs), { recursive: true });
writeFileSync(salidaAbs, salida);
console.log(`${rel(salidaAbs)}: ${filas.length} lecciones (${filas.filter((f) => f.estado === 'PROPUESTA').length} propuestas) en ${raiz()}`);
