import { ErrorNegocio } from "../errors.js";
import { docksLibres } from "./estaciones.js";
import { negocio } from "./negocio.js";

export type Accion = "reservar" | "desbloquear";

export interface ContextoAcceso {
  accion: Accion;
  vehiculo: { id: string; estado: string; bateria: number | null };
  /** Reservas ACTIVA del usuario (cualquier vehículo). */
  reservasActivas: readonly { vehiculoId: string; expira: Date }[];
  tienePrestamoEnCurso: boolean;
  /** La reserva más reciente del usuario sobre este vehículo está CADUCADA y sin avisar. */
  reservaCaducadaSinAvisar: boolean;
  /** Fechas de fin de sus préstamos FINALIZADO con excedido. */
  excesos: readonly Date[];
  politicaBloqueo: (excesos: readonly Date[], now: Date) => { bloqueado: boolean; hasta: Date | null };
}

const formato = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Madrid",
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** Hora local en Europe/Madrid como "HH:MM:SS". */
export function horaLocalMadrid(now: Date): string {
  return formato.format(now);
}

/** Dentro si horaApertura <= hora <= horaCierre:00 (22:00:00 dentro, 22:00:01 fuera). */
export function dentroDeHorario(now: Date): boolean {
  const h = horaLocalMadrid(now);
  return h >= `${negocio.horaApertura}:00` && h <= `${negocio.horaCierre}:00`;
}

export function expiraEn(now: Date): Date {
  return new Date(now.getTime() + negocio.reservaMin * 60_000);
}

/** Minutos del viaje redondeados hacia arriba (0 si no hay segundos) [E2-R10]. */
export function minutosViaje(inicio: Date, fin: Date): number {
  return Math.max(0, Math.ceil((fin.getTime() - inicio.getTime()) / 60_000));
}

/** Batería tras el viaje; null en una bici [E2-R11]. */
export function bateriaTrasViaje(bateria: number | null, minutos: number): number | null {
  if (bateria === null) return null;
  return Math.max(0, bateria - Math.floor(minutos / negocio.descargaMinPorPunto));
}

/** [E2-R12] */
export function excedidoTrasViaje(minutos: number, yaExcedido: boolean): boolean {
  return yaExcedido || minutos > negocio.excesoMin;
}

/** Reservas ACTIVA ya vencidas [E2-R6]. */
export function reservasACaducar<T extends { expira: Date }>(reservas: readonly T[], now: Date): T[] {
  return reservas.filter((r) => now >= r.expira);
}

/** Préstamos EN_CURSO aún no excedidos que superan el límite [E2-R12]. */
export function prestamosAExceder<T extends { inicio: Date; excedido: boolean }>(prestamos: readonly T[], now: Date): T[] {
  return prestamos.filter((p) => !p.excedido && excedidoTrasViaje(minutosViaje(p.inicio, now), false));
}

export interface ContextoDevolucion {
  usuarioId: string;
  prestamo: { usuarioId: string; estado: string } | undefined;
  estacion: { activa: boolean; capacidad: number } | undefined;
  presentes: number;
}

/** R7 a R9 en orden; lanza el primer fallo. */
export function validarDevolucion(c: ContextoDevolucion): void {
  if (!c.prestamo) throw new ErrorNegocio("NO_ENCONTRADO", "Préstamo no encontrado");
  if (c.prestamo.usuarioId !== c.usuarioId) throw new ErrorNegocio("NO_ES_TITULAR", "El préstamo no es tuyo");
  if (c.prestamo.estado === "FINALIZADO") throw new ErrorNegocio("NO_ENCONTRADO", "Préstamo no encontrado");
  if (!c.estacion || !c.estacion.activa) throw new ErrorNegocio("ESTACION_NO_OPERATIVA", "Estación no operativa");
  if (docksLibres(c.estacion.capacidad, c.presentes) === 0) throw new ErrorNegocio("ESTACION_LLENA", "Estación llena");
}

/** Aplica R1 a R5 en orden y lanza el primer fallo. */
export function validarAcceso(c: ContextoAcceso, now: Date): void {
  if (!dentroDeHorario(now)) throw new ErrorNegocio("FUERA_DE_SERVICIO", "Fuera del horario de servicio");

  const v = c.vehiculo;
  const reservaPropia = c.reservasActivas.find((r) => r.vehiculoId === v.id);
  const disponible = v.estado === "DISPONIBLE" || (c.accion === "desbloquear" && v.estado === "RESERVADO" && !!reservaPropia);
  if (!disponible) throw new ErrorNegocio("VEHICULO_NO_DISPONIBLE", "El vehículo no está disponible");

  // [E2-R6]
  if (c.accion === "desbloquear" && ((reservaPropia && now >= reservaPropia.expira) || c.reservaCaducadaSinAvisar)) {
    throw new ErrorNegocio("RESERVA_CADUCADA", "Tu reserva ha caducado");
  }

  const b = c.politicaBloqueo(c.excesos, now);
  if (b.bloqueado && b.hasta !== null && now < b.hasta) {
    throw new ErrorNegocio("USUARIO_BLOQUEADO", "Usuario bloqueado");
  }

  if (c.tienePrestamoEnCurso || c.reservasActivas.some((r) => r.vehiculoId !== v.id && now < r.expira)) {
    throw new ErrorNegocio("PRESTAMO_ACTIVO", "Ya tienes un vehículo en préstamo o reserva");
  }

  if (v.bateria !== null && v.bateria < negocio.bateriaMinimaPct) {
    throw new ErrorNegocio("BATERIA_INSUFICIENTE", "Batería insuficiente");
  }
}
