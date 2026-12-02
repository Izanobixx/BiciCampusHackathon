import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { ErrorNegocio } from "./errors.js";

export type UsuarioId = "u1" | "u2" | "u3" | "u4" | "u5";

declare module "express-serve-static-core" {
  interface Request {
    now: Date;
    usuario?: UsuarioId;
  }
}

// ISO con zona obligatoria (Z o ±hh:mm), D-016.
const relojSchema = z.string().datetime({ offset: true });
const usuarioSchema = z.enum(["u1", "u2", "u3", "u4", "u5"]);

export function reloj(req: Request, _res: Response, next: NextFunction) {
  const cabecera = req.header("X-Reloj");
  if (cabecera === undefined || process.env.NODE_ENV === "production") {
    req.now = new Date();
    return next();
  }
  const r = relojSchema.safeParse(cabecera);
  if (!r.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "X-Reloj no es una fecha ISO con zona");
  req.now = new Date(r.data);
  next();
}

export function usuario(req: Request, _res: Response, next: NextFunction) {
  const cabecera = req.header("X-Usuario");
  if (cabecera !== undefined) {
    const r = usuarioSchema.safeParse(cabecera);
    if (!r.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "X-Usuario debe ser u1 a u5");
    req.usuario = r.data;
  }
  next();
}
