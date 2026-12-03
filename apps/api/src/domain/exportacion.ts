export const COLUMNAS_VIAJES = [
  "codigo",
  "vehiculo",
  "tipo",
  "origen",
  "destino",
  "inicio",
  "fin",
  "minutos",
  "importe_eur",
  "recargo_eur",
  "total_eur",
] as const;

const BOM = "﻿";

function escapar(campo: string): string {
  return /[;"\r\n]/.test(campo) ? `"${campo.replace(/"/g, '""')}"` : campo;
}

export function construirCsv(filas: string[][]): string {
  const lineas = [[...COLUMNAS_VIAJES] as string[], ...filas];
  return BOM + lineas.map((l) => l.map(escapar).join(";") + "\r\n").join("");
}

export function ordenarViajes<T extends { id: number; fin: string }>(prestamos: T[]): T[] {
  return [...prestamos].sort(
    (a, b) => new Date(b.fin).getTime() - new Date(a.fin).getTime() || b.id - a.id,
  );
}

const formato = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Madrid",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatearFechaLocal(iso: string): string {
  const p = Object.fromEntries(formato.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
