import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/conexion.js";
import * as repo from "../db/incidencias-repo.js";
import { leerVehiculo } from "../db/prestamos-repo.js";
import { TIPOS, gravedadDeTipo, validarDescripcion, validarReporte } from "../domain/incidencias.js";
import { ErrorNegocio } from "../errors.js";

const entrada = z.object({
  id: z.string().regex(/^[BP]-\d{3}$/),
  tipo: z.enum(TIPOS),
});

export function incidencias(db: Db) {
  const router = Router();

  router.post("/vehiculos/:id/incidencias", (req, res) => {
    const usuario = req.usuario;
    const cuerpo = (req.body ?? {}) as Record<string, unknown>;
    const p = entrada.safeParse({ id: req.params.id, tipo: cuerpo.tipo });
    if (!usuario || !p.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Parámetros no válidos");
    const { id, tipo } = p.data;
    const now = req.now;
    const descripcion = validarDescripcion(cuerpo.descripcion);

    const resultado = db.transaction(() => {
      const vehiculo = leerVehiculo(db, id);
      if (!vehiculo) throw new ErrorNegocio("NO_ENCONTRADO", "Vehículo no encontrado");
      validarReporte(
        {
          vehiculoId: id,
          tipo,
          duplicada: repo.hayDuplicada(db, usuario, id, tipo),
          fechasUsuario: repo.fechasDeUsuario(db, usuario),
        },
        now,
      );
      const gravedad = gravedadDeTipo(tipo);
      const nuevoId = repo.crearIncidencia(db, {
        vehiculoId: id,
        usuarioId: usuario,
        tipo,
        gravedad,
        descripcion,
        creada: now,
      });
      return {
        incidencia: {
          id: nuevoId,
          vehiculoId: id,
          usuarioId: usuario,
          tipo,
          gravedad,
          descripcion,
          estado: "ABIERTA",
          creadaEn: now.toISOString(),
        },
        vehiculo: { id, estado: vehiculo.estado },
      };
    })();
    res.status(201).json(resultado);
  });

  return router;
}
