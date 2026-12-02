import { FilaDocks, type VehiculoDock } from "./FilaDocks";
import "./tokens.css";
import "./PaginaEstilo.css";

// Pantalla de muestra del sistema de diseño. Datos de ejemplo escritos aquí: no llama a la API.
const bici = (n: string): VehiculoDock => ({ id: `B-${n}`, tipo: "BICI", estado: "DISPONIBLE" });
const pat = (n: string, bateria: number, bateriaBaja = false): VehiculoDock => ({
  id: `P-${n}`, tipo: "PATINETE", estado: "DISPONIBLE", bateria, bateriaBaja,
});
const averiado = (n: string): VehiculoDock => ({ id: `B-${n}`, tipo: "BICI", estado: "AVERIADO" });

type Estacion = { id: string; nombre: string; capacidad: number; vehiculos: VehiculoDock[] };

const ESTACIONES: Estacion[] = [
  { id: "ST-01", nombre: "Acceso Camino de Vera", capacidad: 12,
    vehiculos: [bici("001"), bici("002"), bici("003"), bici("004"), pat("001", 92), pat("002", 64)] },
  { id: "ST-02", nombre: "Ágora", capacidad: 12,
    vehiculos: [bici("005"), bici("006"), bici("007"), bici("008"), bici("009"), bici("010"),
      pat("003", 100), pat("004", 80), pat("005", 56), bici("011"), bici("012"), bici("013")] },
  { id: "ST-03", nombre: "Biblioteca Central", capacidad: 12, vehiculos: [] },
  { id: "ST-04", nombre: "Escuela de Informática", capacidad: 12,
    vehiculos: [bici("014"), bici("015"), averiado("060"), pat("017", 20), pat("018", 19, true), bici("016"), pat("019", 44)] },
];

/** Una sola cifra por estación: libres, llena o vacía. */
function cifra(e: Estacion): string {
  const libres = e.capacidad - e.vehiculos.length;
  if (libres === 0) return "llena";
  if (e.vehiculos.length === 0) return "vacía";
  return `${libres} ${libres === 1 ? "libre" : "libres"}`;
}

const FICHA = ESTACIONES[3];
const RESERVA = "P-017";

export function PaginaEstilo() {
  return (
    <div className="app">
      <header className="cabecera">
        <div className="cabecera-linea">
          <span className="marca">BiciCampus</span>
          <time className="reloj" dateTime="09:10">09:10</time>
        </div>
        <div className="filtros" role="group" aria-label="Filtros">
          <button type="button" className="chip" aria-pressed="false">Bici</button>
          <button type="button" className="chip" aria-pressed="false">Patinete</button>
          <button type="button" className="chip" aria-pressed="false">20 % o más</button>
        </div>
      </header>

      <div className="contenido">
        <section aria-labelledby="titulo-lista">
          <h1 id="titulo-lista" className="oculto">Estaciones</h1>
          <ul className="lista-estaciones">
            {ESTACIONES.map((e) => (
              <li key={e.id} className="estacion">
                <div className="estacion-linea">
                  <h2 className="estacion-nombre">{e.nombre}</h2>
                  <span className="cifra estacion-cifra">{cifra(e)}</span>
                </div>
                <FilaDocks capacidad={e.capacidad} vehiculos={e.vehiculos} />
              </li>
            ))}
          </ul>
        </section>

        <section className="ficha" aria-labelledby="titulo-ficha">
          <h2 id="titulo-ficha" className="estacion-nombre">{FICHA.nombre}</h2>
          <p className="ficha-resumen"><span className="cifra">{cifra(FICHA)}</span> de {FICHA.capacidad} docks</p>
          <div className="ficha-fila">
            <FilaDocks capacidad={FICHA.capacidad} vehiculos={FICHA.vehiculos} reservando={RESERVA} />
          </div>
          <div className="hoja" role="dialog" aria-labelledby="titulo-hoja">
            <h3 id="titulo-hoja" className="hoja-titulo">Patinete <span className="id">{RESERVA}</span></h3>
            <p>Batería <span className="cifra">20 %</span>. Dock 4 de {FICHA.nombre}.</p>
            <button type="button" className="boton">Reservar {RESERVA}</button>
          </div>
        </section>
      </div>
    </div>
  );
}
