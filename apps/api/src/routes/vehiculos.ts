import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/conexion.js";
import { estacionActiva, vehiculosEnEstacionesActivas } from "../db/consultas.js";
import { expiraEn, validarAcceso, type Accion } from "../domain/prestamos.js";
import * as repo from "../db/prestamos-repo.js";
import { ErrorNegocio } from "../errors.js";
import type { PoliticaBloqueo } from "../app.js";

const idSchema = z.string().regex(/^[BP]-\d{3}$/);

export function vehiculos(db: Db, politicaBloqueo: PoliticaBloqueo) {
  const router = Router();

  // Mínimo de e1-estaciones (E1-R1); filtros, validación y orden son de e1-busqueda y e1-contrato.
  router.get("/vehiculos", (req, res) => {
    const estacionId = typeof req.query.estacionId === "string" ? req.query.estacionId : undefined;
    if (estacionId !== undefined && !estacionActiva(db, estacionId)) {
      throw new ErrorNegocio("NO_ENCONTRADO", "Estación no encontrada");
    }
    const lista = vehiculosEnEstacionesActivas(db, estacionId);
    res.json({ total: lista.length, vehiculos: lista });
  });

  function operar(accion: Accion) {
    router.post(`/vehiculos/:id/${accion}`, (req, res) => {
      const id = idSchema.safeParse(req.params.id);
      if (!id.success || !req.usuario) {
        throw new ErrorNegocio("PARAMETRO_INVALIDO", "Identificador de vehículo o usuario no válido");
      }
      const usuarioId = req.usuario;
      const now = req.now;

      const cuerpo = db.transaction(() => {
        const v = repo.leerVehiculo(db, id.data);
        if (!v) throw new ErrorNegocio("NO_ENCONTRADO", "Vehículo no encontrado");
        const reservas = repo.reservasActivas(db, usuarioId);
        validarAcceso(
          {
            accion,
            vehiculo: v,
            reservasActivas: reservas,
            tienePrestamoEnCurso: repo.tienePrestamoEnCurso(db, usuarioId),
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
          },
          vehiculo: { id: v.id, estado: "EN_USO" },
        };
      })();
      res.status(201).json(cuerpo);
    });
  }

  operar("reservar");
  operar("desbloquear");
  return router;
}
