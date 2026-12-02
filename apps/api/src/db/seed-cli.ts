import { mkdirSync, rmSync } from "node:fs";
import { dirname } from "node:path";
import { abrirDb, rutaDb } from "./conexion.js";
import { sembrar } from "./seed.js";

mkdirSync(dirname(rutaDb), { recursive: true });
rmSync(rutaDb, { force: true });
const db = abrirDb(rutaDb);
sembrar(db);
db.close();
console.log(`Semilla cargada en ${rutaDb}`);
