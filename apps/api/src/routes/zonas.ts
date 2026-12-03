import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/conexion.js";
import { rolDeUsuario } from "../db/incidencias-repo.js";
import { exigirGestor } from "../domain/panel.js";
import { ErrorNegocio } from "../errors.js";

const zonaSchema = z.object({
  nombre: z.string().trim().min(1),
  tipo: z.enum(["LIBRE", "PROHIBIDA"]),
});

export function zonas(db: Db) {
  const router = Router();

  router.get("/zonas", (_req, res) => {
    const lista = db.prepare("SELECT id, nombre, tipo FROM zonas ORDER BY id").all();
    res.json({ total: lista.length, zonas: lista });
  });

  router.post("/zonas", (req, res) => {
    if (!req.usuario) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Usuario no válido");
    exigirGestor(rolDeUsuario(db, req.usuario));
    const cuerpo = zonaSchema.safeParse(req.body ?? {});
    if (!cuerpo.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Nombre o tipo de zona no válido");
    const zona = db.transaction(() => {
      const { sig } = db
        .prepare("SELECT COALESCE(MAX(CAST(SUBSTR(id, 3) AS INTEGER)), 0) + 1 AS sig FROM zonas")
        .get() as { sig: number };
      const z = { id: `Z-${String(sig).padStart(2, "0")}`, nombre: cuerpo.data.nombre, tipo: cuerpo.data.tipo };
      db.prepare("INSERT INTO zonas (id, nombre, tipo) VALUES (?, ?, ?)").run(z.id, z.nombre, z.tipo);
      return z;
    })();
    res.status(201).json({ zona });
  });

  return router;
}
