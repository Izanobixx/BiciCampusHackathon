// Lectura de análisis, decisiones e historias. Sin dependencias.
import { existsSync, readFileSync } from 'node:fs';
import { abs, filasRegla, leerJSON } from './lib.mjs';
import { RUTAS } from './rutas.mjs';

export const COLUMNAS = ['regla', 'caso', 'actor', 'disparador', 'dado', 'resultado', 'code', 'parametros', 'decision'];
const RE_CODE = /[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+/g;

export const leer = (ruta) => (existsSync(abs(ruta)) ? readFileSync(abs(ruta), 'utf8') : null);

export const rutaAnalisis = (id, lado) => `${RUTAS.trabajo}/analisis-${id}.${lado}.md`;

// Normaliza el texto de una celda: sin backticks, espacios colapsados, minúsculas.
export const normalizar = (t) => String(t ?? '').replace(/`/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

// Identificador de regla: "R1" pasa a "<ID>-R1".
export function claveRegla(id, t) {
  const s = String(t ?? '').replace(/[`*]/g, '').trim().toUpperCase();
  return /^R\d+$/.test(s) ? `${id}-${s}` : s;
}

const partirHuecos = (md) => {
  const i = md.search(/^##\s+Huecos\s*$/im);
  return i < 0 ? [md, ''] : [md.slice(0, i), md.slice(i)];
};

// Devuelve { filas: [{regla, ...columnas}], huecos: [texto] }
export function leerAnalisis(id, md) {
  const [cuerpo, resto] = partirHuecos(md);
  const filas = filasRegla(cuerpo, COLUMNAS)
    .map((f) => ({ ...f, regla: claveRegla(id, f.regla) }))
    .filter((f) => f.regla && f.regla !== 'REGLA');
  const huecos = [];
  for (const l of resto.split(/\r?\n/).slice(1)) {
    if (/^#/.test(l)) break;
    huecos.push(l);
  }
  return { filas, huecos: huecos.map((l) => l.replace(/^\s*[-*]\s*/, '').trim()).filter(Boolean) };
}

export const firma = (f) => COLUMNAS.map((c) => normalizar(f[c])).join('\u0001');

export function agrupar(filas) {
  const m = new Map();
  for (const f of filas) m.set(f.regla, [...(m.get(f.regla) ?? []), f]);
  return m;
}

// ---- Decisiones y codes ----------------------------------------------------
export function decisiones() {
  const md = leer(RUTAS.memoria) ?? '';
  const ids = new Set();
  const codes = new Set();
  for (const l of md.split(/\r?\n/)) {
    const m = /^\s*[-*]\s+(D-\d+)\s*\(/i.exec(l);
    if (!m) continue;
    ids.add(m[1].toUpperCase());
    for (const c of l.match(RE_CODE) ?? []) codes.add(c);
  }
  return { ids, codes };
}

export function codesConocidos(dec) {
  const c = leerJSON(RUTAS.contrato, {});
  const s = new Set(c._catalogo ?? []);
  for (const [k, e] of Object.entries(c))
    if (k !== '_catalogo') for (const r of e.reglas ?? []) (r.codes ?? []).forEach((x) => s.add(x));
  dec.codes.forEach((x) => s.add(x));
  return s;
}

export const codesDeFila = (f) =>
  String(f.code ?? '')
    .replace(/`/g, '')
    .split(/[\s,;/|]+/)
    .filter((t) => /^[A-Z][A-Z0-9_]+$/.test(t) && !['NA', 'NINGUNO'].includes(t));

export const decisionesCitadas = (f) => (String(f.decision ?? '').match(/\bD-\d+\b/gi) ?? []).map((x) => x.toUpperCase());

// ---- Historias -------------------------------------------------------------
const sinAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const lista = (v) =>
  /^(-|ninguna?|nada|n\/a)?$/i.test(v.trim()) ? [] : v.split(/[\s,;]+/).map((x) => x.trim().toUpperCase()).filter(Boolean);

export function leerHistorias(id, md) {
  const hs = [];
  let h = null;
  for (const l of md.split(/\r?\n/)) {
    const t = /^##\s+\[([A-Za-z]+-\d+)\]\s*(.*?)\s*$/.exec(l);
    if (t) {
      h = { id: t[1].toUpperCase(), titulo: t[2], epica: id, cubre: [], estimacion: '', depende: [], change: '', capacidad: '', estadoCR: '', texto: '' };
      hs.push(h);
      continue;
    }
    if (!h) continue;
    if (/^##\s/.test(l)) {
      h = null;
      continue;
    }
    h.texto += l + '\n';
    const m = /^[-*\s]*([^:]{2,20}?)\s*:\s*(.*)$/.exec(l.replace(/[*`]/g, ''));
    if (!m) continue;
    const k = sinAcentos(m[1].trim().toLowerCase()).replace(/\s+/g, '-');
    const v = m[2].trim();
    if (k === 'epica') h.epica = v.toUpperCase();
    else if (k === 'cubre') h.cubre = lista(v).map((x) => claveRegla(id, x));
    else if (k === 'estimacion') h.estimacion = v.toUpperCase();
    else if (k === 'depende-de') h.depende = lista(v);
    else if (k === 'change') h.change = v;
    else if (k === 'capacidad') h.capacidad = v.toLowerCase();
    else if (k === 'estado-cr') h.estadoCR = v;
  }
  return hs;
}
