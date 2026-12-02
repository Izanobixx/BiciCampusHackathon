#!/usr/bin/env node
// Telemetría de tokens, A POSTERIORI. Lee .claude/.estado/agentes.jsonl y suma message.usage de cada transcript
// (solo líneas con message.role assistant, sin repetir message.id). Si no entiende el formato escribe SIN DATO.
// Nunca bloquea nada: siempre sale con 0.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { abs } from './lib.mjs';
import { RUTAS } from './rutas.mjs';

export const CABECERA = 'fecha,rama,agente,modelo,input,output,cache_read,cache_write';
export const SIN_DATO = 'SIN DATO';

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

// Devuelve { modelo, input, output, cache_read, cache_write } o null si no entiende el formato.
export function sumarTranscript(ruta) {
  try {
    if (!ruta || !existsSync(abs(ruta))) return null;
    const porId = new Map();
    for (const l of readFileSync(abs(ruta), 'utf8').split(/\r?\n/)) {
      if (!l.trim()) continue;
      let o;
      try {
        o = JSON.parse(l);
      } catch {
        continue;
      }
      const m = o?.message;
      if (!m || m.role !== 'assistant' || !m.usage || typeof m.usage !== 'object' || !m.id) continue;
      porId.set(m.id, m); // si un id se repite, se queda la última aparición (la cifra final)
    }
    if (!porId.size) return null;
    const t = { modelo: '', input: 0, output: 0, cache_read: 0, cache_write: 0 };
    for (const m of porId.values()) {
      t.modelo = m.model || t.modelo;
      t.input += num(m.usage.input_tokens);
      t.output += num(m.usage.output_tokens);
      t.cache_read += num(m.usage.cache_read_input_tokens);
      t.cache_write += num(m.usage.cache_creation_input_tokens);
    }
    return t;
  } catch {
    return null;
  }
}

export function generarTelemetria() {
  const filas = [];
  try {
    const f = abs(`${RUTAS.estado}/agentes.jsonl`);
    const lineas = existsSync(f) ? readFileSync(f, 'utf8').split(/\r?\n/) : [];
    for (const l of lineas) {
      if (!l.trim()) continue;
      let r;
      try {
        r = JSON.parse(l);
      } catch {
        continue;
      }
      const t = sumarTranscript(r.transcript);
      const fecha = String(r.t ?? '').slice(0, 10) || SIN_DATO;
      filas.push(
        t
          ? [fecha, r.rama ?? '', r.agente ?? '', t.modelo || SIN_DATO, t.input, t.output, t.cache_read, t.cache_write]
          : [fecha, r.rama ?? '', r.agente ?? '', SIN_DATO, SIN_DATO, SIN_DATO, SIN_DATO, SIN_DATO],
      );
    }
  } catch {}
  try {
    const csv = abs(`${RUTAS.evidencias}/telemetria.csv`);
    mkdirSync(dirname(csv), { recursive: true });
    writeFileSync(csv, [CABECERA, ...filas.map((c) => c.join(','))].join('\n') + '\n');
  } catch {}
  return filas;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const filas = generarTelemetria();
    const sin = filas.filter((c) => c[3] === SIN_DATO).length;
    console.log(`telemetría: ${filas.length} ejecuciones de agentes, ${sin} sin dato`);
  } catch (e) {
    console.log(`telemetría: SIN DATO (${e?.message ?? e})`);
  }
  process.exit(0);
}
