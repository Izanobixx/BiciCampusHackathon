import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/conexion.js";
import { estacionActiva, estacionesActivas, vehiculosPresentes, type EstacionFila } from "../db/consultas.js";
import { contarDisponibles, docksLibres, semaforo } from "../domain/estaciones.js";
import { ordenarEstaciones, ordenarVehiculos } from "../domain/ordenacion.js";
import { conMarcas } from "../domain/vehiculos.js";
import { ErrorNegocio } from "../errors.js";

const params = z.object({ id: z.string().min(1) });

function resumen(db: Db, e: EstacionFila) {
  const vehiculos = vehiculosPresentes(db, e.id);
  const { bicisDisponibles, patinetesDisponibles, total } = contarDisponibles(vehiculos);
  const libres = docksLibres(e.capacidad, vehiculos.length);
  return {
    id: e.id,
    nombre: e.nombre,
    capacidad: e.capacidad,
    bicisDisponibles,
    patinetesDisponibles,
    docksLibres: libres,
    semaforo: semaforo(libres, total),
    vehiculos: ordenarVehiculos(vehiculos).map(conMarcas),
  };
}

export function estaciones(db: Db) {
  const r = Router();

  r.get("/estaciones", (_req, res) => {
    const lista = ordenarEstaciones(estacionesActivas(db)).map((e) => {
      const { vehiculos: _v, ...sin } = resumen(db, e);
      return sin;
    });
    res.json({ total: lista.length, estaciones: lista });
  });

  r.get("/estaciones/:id", (req, res) => {
    const p = params.safeParse(req.params);
    if (!p.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Identificador no válido");
    const e = estacionActiva(db, p.data.id);
    if (!e) throw new ErrorNegocio("NO_ENCONTRADO", "Estación no encontrada");
    res.json(resumen(db, e));
  });

  return r;
}
