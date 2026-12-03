import { Router } from "express";
import type { Db } from "../db/conexion.js";
import * as repo from "../db/prestamos-repo.js";
import { prestamosAExceder, reservasACaducar } from "../domain/prestamos.js";
import { ErrorNegocio } from "../errors.js";

export function mantenimiento(db: Db) {
  const router = Router();

  router.post("/mantenimiento/ejecutar", (req, res) => {
    if (!req.usuario) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Usuario no válido");
    const now = req.now;
    const cuerpo = db.transaction(() => {
      const caducar = reservasACaducar(repo.reservasActivasTodas(db), now);
      for (const r of caducar) repo.caducarReserva(db, r.id, r.vehiculoId);
      const exceder = prestamosAExceder(repo.prestamosEnCurso(db), now);
      for (const p of exceder) repo.marcarExcedido(db, p.id);
      return { reservasCaducadas: caducar.length, prestamosExcedidos: exceder.length };
    })();
    res.json(cuerpo);
  });

  return router;
}
