import { ErrorNegocio } from "../errors.js";
import { negocio } from "./negocio.js";

export type Accion = "reservar" | "desbloquear";

export interface ContextoAcceso {
  accion: Accion;
  vehiculo: { id: string; estado: string; bateria: number | null };
  /** Reservas ACTIVA del usuario (cualquier vehículo). */
  reservasActivas: readonly { vehiculoId: string; expira: Date }[];
  tienePrestamoEnCurso: boolean;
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

/** Aplica R1 a R5 en orden y lanza el primer fallo. */
export function validarAcceso(c: ContextoAcceso, now: Date): void {
  if (!dentroDeHorario(now)) throw new ErrorNegocio("FUERA_DE_SERVICIO", "Fuera del horario de servicio");

  const v = c.vehiculo;
  const reservaPropia = c.reservasActivas.some((r) => r.vehiculoId === v.id && now < r.expira);
  const disponible = v.estado === "DISPONIBLE" || (c.accion === "desbloquear" && v.estado === "RESERVADO" && reservaPropia);
  if (!disponible) throw new ErrorNegocio("VEHICULO_NO_DISPONIBLE", "El vehículo no está disponible");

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
