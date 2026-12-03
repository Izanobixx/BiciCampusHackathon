import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/conexion.js";
import { leerEstacion, leerZona, vehiculosPresentes } from "../db/consultas.js";
import { gravesDeUsuarioSobre, gravesSinResolver } from "../db/incidencias-repo.js";
import * as repo from "../db/prestamos-repo.js";
import { anulaCobro, estadoAlDevolver } from "../domain/incidencias.js";
import { bateriaTrasViaje, excedidoTrasViaje, minutosViaje, puedeDevolverLibre, validarEstacionDestino } from "../domain/prestamos.js";
import { politicaBloqueo } from "../domain/extensiones.js";
import { bonoVigente, calcularCobro, diaLocalMadrid } from "../domain/tarifas.js";
import { negocio } from "../domain/negocio.js";
import { ErrorNegocio } from "../errors.js";

const idSchema = z.string().regex(/^\d+$/);
// Exactamente uno de zonaId o estacionId [CR1-C2].
const cuerpoSchema = z
  .object({
    zonaId: z.string().regex(/^Z-\d{2}$/).optional(),
    estacionId: z.string().regex(/^ST-\d{2}$/).optional(),
  })
  .refine((c) => (c.zonaId === undefined) !== (c.estacionId === undefined));

export function prestamos(db: Db) {
  const router = Router();

  router.get("/prestamos/actual", (req, res) => {
    if (!req.usuario) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Usuario no válido");
    const prestamo = repo.prestamoEnCursoDe(db, req.usuario);
    if (prestamo) return void res.json({ tipo: "PRESTAMO", prestamo });
    const reserva = repo.reservaActivaDe(db, req.usuario);
    res.json(reserva ? { tipo: "RESERVA", reserva } : null);
  });

  router.post("/prestamos/:id/devolver", (req, res) => {
    const id = idSchema.safeParse(req.params.id);
    if (!id.success || !req.usuario) {
      throw new ErrorNegocio("PARAMETRO_INVALIDO", "Identificador o usuario no válido");
    }
    const usuarioId = req.usuario;
    const now = req.now;

    const salida = db.transaction(() => {
      const p = repo.leerPrestamo(db, Number(id.data));
      if (p && p.usuario_id !== usuarioId) throw new ErrorNegocio("NO_ES_TITULAR", "El préstamo no es tuyo");
      const cuerpo = cuerpoSchema.safeParse(req.body ?? {});
      if (!cuerpo.success) {
        throw new ErrorNegocio("PARAMETRO_INVALIDO", "Indica exactamente una zona o una estación válidas");
      }
      if (!p || p.estado === "FINALIZADO") throw new ErrorNegocio("NO_ENCONTRADO", "Préstamo no encontrado");
      const { zonaId = null, estacionId = null } = cuerpo.data;
      const vehiculo = repo.leerVehiculo(db, p.vehiculo_id);
      if (zonaId !== null) {
        puedeDevolverLibre(vehiculo ?? { tipo: "" }, leerZona(db, zonaId), repo.finalesLibresDe(db, usuarioId), now);
      } else {
        const estacion = leerEstacion(db, estacionId ?? "");
        validarEstacionDestino({
          estacion,
          presentes: estacion ? vehiculosPresentes(db, estacionId ?? "").length : 0,
        });
      }

      const v = vehiculo;
      const minutos = minutosViaje(new Date(p.inicio), now);
      const bateria = bateriaTrasViaje(v?.bateria ?? null, minutos);
      const excedido = excedidoTrasViaje(minutos, p.excedido === 1);
      const estadoVehiculo = zonaId !== null ? "FUERA_DE_ESTACION" : estadoAlDevolver(gravesSinResolver(db, p.vehiculo_id));
      const bono = bonoVigente(repo.bonosDe(db, usuarioId), diaLocalMadrid(new Date(p.inicio)));
      const cobroBase = calcularCobro({
        tipo: repo.tipoDeVehiculo(db, p.vehiculo_id),
        minutos,
        bono: bono?.tipo ?? null,
        yaPagadoHoy: repo.importePagadoEnDia(db, usuarioId, diaLocalMadrid(now)),
        excedido,
      });
      const anulado = anulaCobro(gravesDeUsuarioSobre(db, usuarioId, p.vehiculo_id), new Date(p.inicio));
      const cobroSinLibre = anulado ? { importeCent: 0, recargoCent: 0, bonoAplicado: null, totalCent: 0 } : cobroBase;
      const extraLibre = zonaId !== null ? negocio.recargoLibreCent : 0; // [CR1-C5]
      const cobro = {
        ...cobroSinLibre,
        recargoCent: cobroSinLibre.recargoCent + extraLibre,
        totalCent: cobroSinLibre.totalCent + extraLibre,
      };
      const excesos = repo.excesosDe(db, usuarioId);
      if (excedido) excesos.push(now);
      const { bloqueado, hasta } = politicaBloqueo(excesos, now);
      repo.finalizarPrestamo(db, {
        id: p.id,
        vehiculoId: p.vehiculo_id,
        destinoId: estacionId,
        zonaId,
        fin: now,
        excedido,
        bateria,
        estadoVehiculo,
        importeCent: cobro.importeCent,
        recargoCent: cobro.recargoCent,
      });
      return {
        bloqueo: bloqueado && hasta ? { hasta: hasta.toISOString() } : null,
        prestamo: {
          id: p.id,
          codigo: p.codigo,
          estado: "FINALIZADO",
          vehiculoId: p.vehiculo_id,
          usuarioId,
          estacionOrigenId: p.origen_id,
          estacionDestinoId: estacionId,
          zonaId,
          inicio: p.inicio,
          fin: now.toISOString(),
          minutos,
          excedido,
          ...cobro,
        },
        vehiculo: { id: p.vehiculo_id, estado: estadoVehiculo, estacionId, zonaId, bateria },
      };
    })();
    res.json(salida);
  });

  return router;
}
