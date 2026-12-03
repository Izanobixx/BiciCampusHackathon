import { pedirEstacion, pedirEstaciones, type Estacion } from "../api";
import { FilaDocks } from "../estilo/FilaDocks";
import { Aviso, Enlace, navegar, useDatos } from "./comun";
import { TarjetaVehiculo } from "./TarjetaVehiculo";

const PILDORA = { VACIA: "Vacía", NORMAL: "Normal", LLENA: "Llena" } as const;
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

function Resumen({ e }: { e: Estacion }) {
  return (
    <div className="resumen">
      <span role="img" aria-label={plural(e.bicisDisponibles, "bici", "bicis")}>
        <span className="num">{e.bicisDisponibles}</span> Bicis
      </span>
      <span role="img" aria-label={plural(e.patinetesDisponibles, "patinete", "patinetes")}>
        <span className="num">{e.patinetesDisponibles}</span> Patinetes
      </span>
      <span className="num">{`Docks libres ${e.docksLibres}`}</span>
      <span className={`pildora semaforo-${e.semaforo.toLowerCase()}`}>{PILDORA[e.semaforo]}</span>
    </div>
  );
}

export function ListadoEstaciones() {
  const { cargando, datos, error } = useDatos(pedirEstaciones, "");
  if (error) return <Aviso code={error} />;
  if (!datos) return <p aria-busy="true">Cargando estaciones</p>;
  if (datos.estaciones.length === 0) return <p className="vacio">No hay estaciones abiertas ahora mismo.</p>;
  return (
    <section aria-busy={cargando}>
      <h1>Estaciones</h1>
      <ul className="rejilla" aria-label="Estaciones">
        {datos.estaciones.map((e) => (
          <li key={e.id} className="fila vidrio" aria-labelledby={`est-${e.id}`}>
            <h2 id={`est-${e.id}`}>{e.nombre}</h2>
            <Resumen e={e} />
            <button type="button" className="boton" onClick={() => navegar(`/estaciones/${e.id}`)}>
              {`Ver ${e.nombre}`}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DetalleEstacion({ id }: { id: string }) {
  const { datos, error } = useDatos(() => pedirEstacion(id), id);
  if (error) {
    return (
      <Aviso code={error}>
        {error === "NO_ENCONTRADO" && <Enlace a="/estaciones" className="enlace">Ver estaciones</Enlace>}
      </Aviso>
    );
  }
  if (!datos) return <p aria-busy="true">Cargando estaciones</p>;
  return (
    <section>
      <h1>{datos.nombre}</h1>
      <Resumen e={datos} />
      <div className="vidrio panel-anden">
        <FilaDocks nombre={datos.nombre} capacidad={datos.capacidad} vehiculos={datos.vehiculos} />
      </div>
      <div className="vidrio panel">
        <h2 id="vehiculos-aqui">Vehículos aquí</h2>
        <ul className="tarjetas" aria-labelledby="vehiculos-aqui">
          {datos.vehiculos.map((v) => (
            <TarjetaVehiculo key={v.id} v={v} />
          ))}
        </ul>
      </div>
    </section>
  );
}
