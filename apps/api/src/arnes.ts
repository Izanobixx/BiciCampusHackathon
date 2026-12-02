import { crearApp } from "./app.js";
import { abrirDb } from "./db/conexion.js";
import { sembrar } from "./db/seed.js";

/** App nueva sobre una base en memoria nueva y sembrada. */
export function nuevaApp() {
  const db = abrirDb(":memory:");
  sembrar(db);
  return { app: crearApp(db), db };
}
