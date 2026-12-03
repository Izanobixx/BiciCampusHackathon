import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/conexion.js";
import { estacionActiva, vehiculosEnEstacionesActivas } from "../db/consultas.js";
import { expiraEn, validarAcceso, type Accion } from "../domain/prestamos.js";
import * as repo from "../db/prestamos-repo.js";
import { conMarcas, filtrarVehiculos, filtrosVehiculos } from "../domain/vehiculos.js";
import { ordenarVehiculos } from "../domain/ordenacion.js";
import { negocio } from "../domain/negocio.js";
import { ErrorNegocio } from "../errors.js";
import type { PoliticaBloqueo } from "../app.js";

const idSchema = z.string().regex(/^[BP]-\d{3}$/);

// Los 422 de valores inválidos y el orden estable son de e1-contrato.
export function vehiculos(db: Db, politicaBloqueo: PoliticaBloqueo) {
  const router = Router();

  router.get("/vehiculos", (req, res) => {
    const parsed = filtrosVehiculos.safeParse(req.query);
    if (!parsed.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Parámetros de búsqueda no válidos");
    const filtros = parsed.data;
    if (filtros.estacionId !== undefined && !estacionActiva(db, filtros.estacionId)) {
      throw new ErrorNegocio("NO_ENCONTRADO", "Estación no encontrada");
    }
    const lista = ordenarVehiculos(filtrarVehiculos(vehiculosEnEstacionesActivas(db, filtros.estacionId), filtros));
    res.json({ total: lista.length, vehiculos: lista.map(conMarcas) });
  });

  router.get("/vehiculos/:id", (req, res) => {
    const id = idSchema.safeParse(req.params.id);
    if (!id.success || !req.usuario) {
      throw new ErrorNegocio("PARAMETRO_INVALIDO", "Identificador de vehículo o usuario no válido");
    }
    const v = repo.leerVehiculoVista(db, id.data);
    if (!v) throw new ErrorNegocio("NO_ENCONTRADO", "Vehículo no encontrado");
    res.json({
      ...conMarcas(v),
      reservadoPor: repo.reservadoPor(db, v.id),
      reservaMin: negocio.reservaMin,
    });
  });

  function operar(accion: Accion) {
    router.post(`/vehiculos/:id/${accion}`, (req, res) => {
      const id = idSchema.safeParse(req.params.id);
      if (!id.success || !req.usuario) {
        throw new ErrorNegocio("PARAMETRO_INVALIDO", "Identificador de vehículo o usuario no válido");
      }
      const usuarioId = req.usuario;
      const now = req.now;

      const operacion = db.transaction(() => {
        const v = repo.leerVehiculo(db, id.data);
        if (!v) throw new ErrorNegocio("NO_ENCONTRADO", "Vehículo no encontrado");
        const reservas = repo.reservasActivas(db, usuarioId);
        validarAcceso(
          {
            accion,
            vehiculo: v,
            reservasActivas: reservas,
            tienePrestamoEnCurso: repo.tienePrestamoEnCurso(db, usuarioId),
            reservaCaducadaSinAvisar: repo.reservaCaducadaSinAvisar(db, usuarioId, v.id) !== undefined,
            excesos: repo.excesosDe(db, usuarioId),
            politicaBloqueo,
          },
          now,
        );

        if (accion === "reservar") {
          const expira = expiraEn(now);
          const rid = repo.crearReserva(db, usuarioId, v.id, now, expira);
          return {
            reserva: {
              id: rid,
              vehiculoId: v.id,
              usuarioId,
              estado: "ACTIVA",
              creadaEn: now.toISOString(),
              expiraEn: expira.toISOString(),
            },
            vehiculo: { id: v.id, estado: "RESERVADO" },
          };
        }
        const propia = reservas.find((r) => r.vehiculoId === v.id);
        const origenId = v.estacion_id ?? "";
        const p = repo.crearPrestamo(db, usuarioId, v.id, origenId, now, propia?.id);
        return {
          prestamo: {
            id: p.id,
            codigo: p.codigo,
            estado: "EN_CURSO",
            vehiculoId: v.id,
            usuarioId,
            estacionOrigenId: origenId,
            inicio: now.toISOString(),
            importeCent: null,
          },
          vehiculo: { id: v.id, estado: "EN_USO" },
        };
      });
      try {
        res.status(201).json(operacion());
      } catch (e) {
        // El aviso persiste aunque el 409 revierta la transacción [E2-R6].
        if (e instanceof ErrorNegocio && e.code === "RESERVA_CADUCADA") {
          const rid = repo.reservaCaducadaSinAvisar(db, usuarioId, id.data);
          if (rid !== undefined) repo.marcarAvisada(db, rid);
        }
        throw e;
      }
    });
  }

  operar("reservar");
  operar("desbloquear");
  return router;
}
