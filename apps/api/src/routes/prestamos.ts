import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/conexion.js";
import { leerEstacion, vehiculosPresentes } from "../db/consultas.js";
import { gravesDeUsuarioSobre, gravesSinResolver } from "../db/incidencias-repo.js";
import * as repo from "../db/prestamos-repo.js";
import { anulaCobro, estadoAlDevolver } from "../domain/incidencias.js";
import { bateriaTrasViaje, excedidoTrasViaje, minutosViaje, validarDevolucion } from "../domain/prestamos.js";
import { politicaBloqueo } from "../domain/extensiones.js";
import { bonoVigente, calcularCobro, diaLocalMadrid } from "../domain/tarifas.js";
import { ErrorNegocio } from "../errors.js";

const idSchema = z.string().regex(/^\d+$/);
const cuerpoSchema = z.object({ estacionId: z.string().regex(/^ST-\d{2}$/) });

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
    const cuerpo = cuerpoSchema.safeParse(req.body ?? {});
    if (!id.success || !cuerpo.success || !req.usuario) {
      throw new ErrorNegocio("PARAMETRO_INVALIDO", "Identificador, estación o usuario no válido");
    }
    const usuarioId = req.usuario;
    const now = req.now;
    const estacionId = cuerpo.data.estacionId;

    const salida = db.transaction(() => {
      const p = repo.leerPrestamo(db, Number(id.data));
      const estacion = leerEstacion(db, estacionId);
      validarDevolucion({
        usuarioId,
        prestamo: p && { usuarioId: p.usuario_id, estado: p.estado },
        estacion,
        presentes: estacion ? vehiculosPresentes(db, estacionId).length : 0,
      });
      if (!p) throw new ErrorNegocio("NO_ENCONTRADO", "Préstamo no encontrado");

      const v = repo.leerVehiculo(db, p.vehiculo_id);
      const minutos = minutosViaje(new Date(p.inicio), now);
      const bateria = bateriaTrasViaje(v?.bateria ?? null, minutos);
      const excedido = excedidoTrasViaje(minutos, p.excedido === 1);
      const estadoVehiculo = estadoAlDevolver(gravesSinResolver(db, p.vehiculo_id));
      const bono = bonoVigente(repo.bonosDe(db, usuarioId), diaLocalMadrid(new Date(p.inicio)));
      const cobroBase = calcularCobro({
        tipo: repo.tipoDeVehiculo(db, p.vehiculo_id),
        minutos,
        bono: bono?.tipo ?? null,
        yaPagadoHoy: repo.importePagadoEnDia(db, usuarioId, diaLocalMadrid(now)),
        excedido,
      });
      const anulado = anulaCobro(gravesDeUsuarioSobre(db, usuarioId, p.vehiculo_id), new Date(p.inicio));
      const cobro = anulado ? { importeCent: 0, recargoCent: 0, bonoAplicado: null, totalCent: 0 } : cobroBase;
      const excesos = repo.excesosDe(db, usuarioId);
      if (excedido) excesos.push(now);
      const { bloqueado, hasta } = politicaBloqueo(excesos, now);
      repo.finalizarPrestamo(db, {
        id: p.id,
        vehiculoId: p.vehiculo_id,
        destinoId: estacionId,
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
          inicio: p.inicio,
          fin: now.toISOString(),
          minutos,
          excedido,
          ...cobro,
        },
        vehiculo: { id: p.vehiculo_id, estado: estadoVehiculo, estacionId, bateria },
      };
    })();
    res.json(salida);
  });

  return router;
}
