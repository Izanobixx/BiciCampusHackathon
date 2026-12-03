import { Router } from "express";
import type { Db } from "../db/conexion.js";
import { estacionActiva, vehiculosEnEstacionesActivas } from "../db/consultas.js";
import { conMarcas, filtrarVehiculos, filtrosVehiculos } from "../domain/vehiculos.js";
import { ErrorNegocio } from "../errors.js";

// Los 422 de valores inválidos y el orden estable son de e1-contrato.
export function vehiculos(db: Db) {
  const r = Router();

  r.get("/vehiculos", (req, res) => {
    const filtros = filtrosVehiculos.parse(req.query);
    if (filtros.estacionId !== undefined && !estacionActiva(db, filtros.estacionId)) {
      throw new ErrorNegocio("NO_ENCONTRADO", "Estación no encontrada");
    }
    const lista = filtrarVehiculos(vehiculosEnEstacionesActivas(db, filtros.estacionId), filtros);
    res.json({ total: lista.length, vehiculos: lista.map(conMarcas) });
  });

  return r;
}
