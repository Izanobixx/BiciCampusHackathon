import { Router } from "express";

export const salud = Router();

salud.get("/salud", (req, res) => {
  res.json({ estado: "ok", ahora: req.now.toISOString() });
});
