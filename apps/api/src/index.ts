import { crearApp } from "./app.js";
import { abrirDb, rutaDb } from "./db/conexion.js";

const app = crearApp(abrirDb(rutaDb));
app.listen(3001, () => console.log("API en http://localhost:3001"));
