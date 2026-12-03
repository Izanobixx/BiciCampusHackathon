import { Router } from "express";
import type { Db } from "../db/conexion.js";
import { estacionActiva, vehiculosEnEstacionesActivas } from "../db/consultas.js";
import { ErrorNegocio } from "../errors.js";

// Mínimo de e1-estaciones (E1-R1); filtros, validación y orden son de e1-busqueda y e1-contrato.
export function vehiculos(db: Db) {
  const r = Router();

  r.get("/vehiculos", (req, res) => {
    const estacionId = typeof req.query.estacionId === "string" ? req.query.estacionId : undefined;
    if (estacionId !== undefined && !estacionActiva(db, estacionId)) {
      throw new ErrorNegocio("NO_ENCONTRADO", "Estación no encontrada");
    }
    const lista = vehiculosEnEstacionesActivas(db, estacionId);
    res.json({ total: lista.length, vehiculos: lista });
  });

  return r;
}
