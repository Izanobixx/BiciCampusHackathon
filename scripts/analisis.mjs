// Lectura de análisis, decisiones e historias. Sin dependencias.
import { existsSync, readFileSync } from 'node:fs';
import { abs, filasRegla, leerJSON } from './lib.mjs';
import { RUTAS } from './rutas.mjs';

// C1: id, regla, actor, dado, cuando, status, code, efectos, parametros, decision (+ afecta en un CR).
export const COLUMNAS = ['id', 'regla', 'actor', 'dado', 'cuando', 'status', 'code', 'efectos', 'parametros', 'decision', 'afecta'];
const RE_CODE = /[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+/g;
const RE_DEC = /\bD-\d+\b/gi;

export const leer = (ruta) => (existsSync(abs(ruta)) ? readFileSync(abs(ruta), 'utf8') : null);

export const rutaAnalisis = (id, lado) => `${RUTAS.trabajo}/analisis-${id}.${lado}.md`;

// Normaliza el texto de una celda: sin backticks, espacios colapsados, minúsculas.
export const normalizar = (t) => String(t ?? '').replace(/`/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

// Identificador de regla: "R1" pasa a "<ID>-R1" (y, en un CR, "C1" a "<ID>-C1").
export function claveRegla(id, t) {
  const s = String(t ?? '').replace(/[`*]/g, '').trim().toUpperCase();
  return /^R\d+$/.test(s) || (/^CR\d+$/.test(id) && /^[A-Z]+\d+$/.test(s)) ? `${id}-${s}` : s;
}

const partirHuecos = (md) => {
  const i = md.search(/^##\s+Huecos\s*$/im);
  return i < 0 ? [md, ''] : [md.slice(0, i), md.slice(i)];
};

// Cabecera de C1: "analista: A|B, ID: <ID>, reloj base: <fecha hora> Europe/Madrid" y, en un CR, "ALCANCE: ...".
export function leerCabecera(md) {
  const analista = /analista\s*:\s*([AB])\b/i.exec(md)?.[1]?.toUpperCase() ?? null;
  const id = /\bID\s*:\s*([A-Za-z0-9]+)/.exec(md)?.[1]?.toUpperCase() ?? null;
  const reloj = /reloj base\s*:\s*([^\n]*?)\s*$/im.exec(md)?.[1] ?? null;
  const alcance = /ALCANCE\s*:\s*(SOLO_VALOR|COMPORTAMIENTO)/.exec(md)?.[1] ?? null;
  return { analista, id, reloj, alcance };
}

// Devuelve { cabecera, filas, hayHuecos (true, false o null si falta la línea), huecos: [texto] }
export function leerAnalisis(id, md) {
  const [cuerpo, resto] = partirHuecos(md);
  const filas = filasRegla(cuerpo, COLUMNAS)
    .map((f) => ({ ...f, id: String(f.id).replace(/[`*]/g, '').trim().toUpperCase(), regla: claveRegla(id, f.regla) }))
    .filter((f) => /^[AB]-\d+$/.test(f.id) && f.regla);
  const lineas = [];
  for (const l of resto.split(/\r?\n/).slice(1)) {
    if (/^#/.test(l)) break;
    lineas.push(l.trim());
  }
  const cab = lineas.find((l) => /^HUECOS\s*:/i.test(l));
  const hayHuecos = cab === undefined ? null : !/^HUECOS\s*:\s*NO\b/i.test(cab);
  const huecos = lineas.filter((l) => /^[-*]\s+/.test(l)).map((l) => l.replace(/^[-*]\s*/, '').trim()).filter(Boolean);
  return { cabecera: leerCabecera(cuerpo), filas, hayHuecos, huecos };
}

// ---- Firma de una regla (C1): pares (status, code) y parametros normalizados ----
const sinCelda = (t) => (normalizar(t) === '-' ? '' : normalizar(t).replace(/\s+/g, ''));
export function firmaRegla(filas = []) {
  const pares = new Set();
  const params = new Set();
  for (const f of filas) {
    pares.add(`${sinCelda(f.status)}|${sinCelda(f.code)}`);
    for (const p of String(f.parametros ?? '').split(';')) if (sinCelda(p)) params.add(sinCelda(p));
  }
  return { pares, params };
}
const contenido = (a, b) => [...a].every((x) => b.has(x));
// Firma de A igual o contenida en la de B (ambas con filas).
export function firmaContenida(fa = [], fb = []) {
  if (!fa.length || !fb.length) return false;
  const a = firmaRegla(fa);
  const b = firmaRegla(fb);
  return contenido(a.pares, b.pares) && contenido(a.params, b.params);
}

export function agrupar(filas) {
  const m = new Map();
  for (const f of filas) m.set(f.regla, [...(m.get(f.regla) ?? []), f]);
  return m;
}

// ---- Decisiones y codes ----------------------------------------------------
// C5: "- D-xxx (tema): decisión. Decide: quién, fecha." Con "(PROPUESTA)" no está decidida.
export function decisiones() {
  const md = leer(RUTAS.memoria) ?? '';
  const ids = new Set();
  const propuestas = new Set();
  const codes = new Set();
  for (const l of md.split(/\r?\n/)) {
    const m = /^\s*[-*]\s+(D-\d+)\s*\([^)]*\)\s*:/i.exec(l);
    if (!m) continue;
    const d = m[1].toUpperCase();
    if (/\(PROPUESTA\)/i.test(l)) {
      propuestas.add(d);
      continue;
    }
    ids.add(d);
    for (const c of l.match(RE_CODE) ?? []) codes.add(c);
  }
  return { ids, propuestas, codes };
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

export const decisionesCitadas = (f) => (String(f.decision ?? '').match(RE_DEC) ?? []).map((x) => x.toUpperCase());

// ---- Historias -------------------------------------------------------------
const sinAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const lista = (v) =>
  /^(-|ninguna?|nada|n\/a)?$/i.test(v.trim()) ? [] : v.split(/[\s,;]+/).map((x) => x.trim().toUpperCase()).filter(Boolean);

// C3: "## [US-n] título" y, en la línea siguiente, los metadatos separados por " | ".
// "Depende de" son nombres de change, no ids de historia.
const listaChanges = (v) => (/^(-|ninguna?|nada|n\/a)?$/i.test(v.trim()) ? [] : v.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean));

export function leerHistorias(id, md) {
  const hs = [];
  let h = null;
  let metaLeida = false;
  for (const l of md.split(/\r?\n/)) {
    const t = /^##\s+\[([A-Za-z]+-\d+)\]\s*(.*?)\s*$/.exec(l);
    if (t) {
      h = { id: t[1].toUpperCase(), titulo: t[2], epica: id, cubre: [], estimacion: '', depende: [], change: '', capacidad: '', estadoCR: '', texto: '' };
      hs.push(h);
      metaLeida = false;
      continue;
    }
    if (!h) continue;
    if (/^##\s/.test(l)) {
      h = null;
      continue;
    }
    h.texto += l + '\n';
    if (metaLeida || !/^\s*[-*]?\s*[ÉE]pica\s*:/i.test(l)) continue;
    metaLeida = true;
    for (const campo of l.replace(/[*`]/g, '').replace(/^\s*[-*]\s*/, '').split(' | ')) {
      const m = /^\s*([^:]{2,20}?)\s*:\s*(.*?)\s*$/.exec(campo);
      if (!m) continue;
      const k = sinAcentos(m[1].toLowerCase()).replace(/\s+/g, '-');
      const v = m[2];
      if (k === 'epica') h.epica = v.toUpperCase();
      else if (k === 'cubre') h.cubre = lista(v).map((x) => claveRegla(id, x));
      else if (k === 'estimacion') h.estimacion = v.toUpperCase();
      else if (k === 'depende-de') h.depende = listaChanges(v);
      else if (k === 'change') h.change = v;
      else if (k === 'capacidad') h.capacidad = v.toLowerCase();
      else if (k === 'estado-cr') h.estadoCR = v === '-' ? '' : v.toUpperCase();
    }
  }
  return hs;
}
