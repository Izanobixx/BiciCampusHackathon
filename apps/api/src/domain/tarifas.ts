import { negocio } from "./negocio.js";

export type TipoBono = "BASICO" | "PLUS";
export type TipoVehiculo = "BICI" | "PATINETE";

const formatoDia = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Madrid",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Día natural en Europe/Madrid, YYYY-MM-DD. */
export function diaLocalMadrid(fecha: Date): string {
  return formatoDia.format(fecha);
}

/** [E3-R1] Tarifa base en céntimos. */
export function tarifaBase(tipo: TipoVehiculo, minutos: number, conBono: boolean): number {
  if (tipo === "PATINETE") return negocio.patineteDesbloqueoCent + minutos * negocio.patineteMinCent;
  const gratis = conBono ? negocio.biciBonoGratisMin : negocio.biciGratisMin;
  return Math.ceil(Math.max(0, minutos - gratis) / negocio.bloqueMin) * negocio.bloqueCent;
}

/** [E3-R2] Bono con inicio <= día <= fin (cadenas YYYY-MM-DD). */
export function bonoVigente<T extends { inicio: string; fin: string }>(bonos: readonly T[], dia: string): T | null {
  return bonos.find((b) => b.inicio <= dia && dia <= b.fin) ?? null;
}

/** [E3-R2] Descuento PLUS con mitades hacia arriba. */
export function descuentoPlus(tarifa: number): number {
  return Math.floor((tarifa * (100 - negocio.plusDescuentoPct) + 50) / 100);
}

/** [E3-R3] */
export function aplicarTope(importe: number, yaPagadoHoy: number): number {
  return Math.min(importe, Math.max(0, negocio.topeDiarioCent - yaPagadoHoy));
}

export interface EntradaCobro {
  tipo: TipoVehiculo;
  minutos: number;
  bono: TipoBono | null;
  yaPagadoHoy: number;
  excedido: boolean;
}

/** [E3-R1] a [E3-R4]: minutos, tarifa, bono, tope, recargo aparte, total. */
export function calcularCobro(e: EntradaCobro) {
  let importe = tarifaBase(e.tipo, e.minutos, e.bono !== null);
  if (e.bono === "PLUS" && e.tipo === "PATINETE") importe = descuentoPlus(importe);
  const importeCent = aplicarTope(importe, e.yaPagadoHoy);
  const recargoCent = e.excedido ? negocio.recargoCent : 0;
  return { importeCent, recargoCent, bonoAplicado: e.bono, totalCent: importeCent + recargoCent };
}

/** [CR1-C5]: recargo libre aparte; no se suma si E4-R7 anula el cobro. */
export function cobroLibre<T extends { recargoCent: number; totalCent: number }>(cobro: T, anulado: boolean): T {
  if (anulado) return cobro;
  return { ...cobro, recargoCent: cobro.recargoCent + negocio.recargoLibreCent, totalCent: cobro.totalCent + negocio.recargoLibreCent };
}
