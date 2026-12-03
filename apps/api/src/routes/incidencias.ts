import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/conexion.js";
import * as repo from "../db/incidencias-repo.js";
import { leerVehiculo } from "../db/prestamos-repo.js";
import {
  ESTADOS_INCIDENCIA,
  TIPOS,
  debeLiberarse,
  estadoTrasGrave,
  exigirOperario,
  gravedadDeTipo,
  idPublico,
  ordenarCola,
  parsearId,
  transicionValida,
  validarDescripcion,
  validarReporte,
  type EstadoIncidencia,
} from "../domain/incidencias.js";
import { ErrorNegocio } from "../errors.js";

const parametroInvalido = () => new ErrorNegocio("PARAMETRO_INVALIDO", "Parámetros no válidos");

function aJson(f: repo.FilaIncidencia) {
  const { id, creada, ...resto } = f;
  return { id: idPublico(id), ...resto, creadaEn: new Date(creada).toISOString() };
}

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
      let estadoVehiculo = vehiculo.estado;
      if (gravedad === "GRAVE") {
        estadoVehiculo = estadoTrasGrave(vehiculo.estado);
        if (estadoVehiculo !== vehiculo.estado) repo.averiarVehiculo(db, id);
        if (vehiculo.estado === "RESERVADO") repo.anularReservaActiva(db, id);
      }
      return {
        incidencia: {
          id: idPublico(nuevoId),
          vehiculoId: id,
          usuarioId: usuario,
          tipo,
          gravedad,
          descripcion,
          estado: "ABIERTA",
          creadaEn: now.toISOString(),
        },
        vehiculo: { id, estado: estadoVehiculo },
      };
    })();
    res.status(201).json(resultado);
  });

  function operario(usuario: string | undefined) {
    if (!usuario) throw parametroInvalido();
    exigirOperario(repo.rolDeUsuario(db, usuario));
  }

  router.get("/incidencias", (req, res) => {
    operario(req.usuario);
    const q = req.query.estado;
    const p = q === undefined ? { success: true as const, data: undefined } : z.enum(ESTADOS_INCIDENCIA).safeParse(q);
    if (!p.success) throw parametroInvalido();
    res.json({ incidencias: ordenarCola(repo.listarIncidencias(db, p.data)).map(aJson) });
  });

  router.patch("/incidencias/:id", (req, res) => {
    operario(req.usuario);
    const n = parsearId(req.params.id);
    const p = z.enum(ESTADOS_INCIDENCIA).safeParse(((req.body ?? {}) as Record<string, unknown>).estado);
    if (n === null || !p.success) throw parametroInvalido();
    const incidencia = db.transaction(() => {
      const actual = repo.leerIncidencia(db, n);
      if (!actual) throw new ErrorNegocio("NO_ENCONTRADO", "Incidencia no encontrada");
      transicionValida(actual.estado as EstadoIncidencia, p.data);
      repo.cambiarEstado(db, n, p.data);
      if (p.data === "RESUELTA") {
        if (actual.tipo === "BATERIA") repo.recargarBateria(db, actual.vehiculoId);
        const v = leerVehiculo(db, actual.vehiculoId);
        if (v && debeLiberarse(v.estado, repo.gravesSinResolver(db, v.id))) repo.liberarVehiculo(db, v.id);
      }
      return { ...actual, estado: p.data };
    })();
    res.json({ incidencia: aJson(incidencia) });
  });

  return router;
}
