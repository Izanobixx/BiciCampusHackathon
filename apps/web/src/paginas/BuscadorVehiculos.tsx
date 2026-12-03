import { useState } from "react";
import { pedirEstaciones, pedirVehiculos } from "../api";
import { Aviso, useDatos } from "./comun";
import { TarjetaVehiculo } from "./TarjetaVehiculo";

export function BuscadorVehiculos() {
  const [tipo, setTipo] = useState("");
  const [estacionId, setEstacionId] = useState("");
  const [bateria, setBateria] = useState("");
  const [solo, setSolo] = useState(false);

  // Un parámetro vacío no se envía (D-031); la API valida los valores.
  const consulta = new URLSearchParams();
  if (tipo) consulta.set("tipo", tipo);
  if (estacionId) consulta.set("estacionId", estacionId);
  if (bateria.trim()) consulta.set("bateriaMin", bateria.trim());
  if (solo) consulta.set("soloDisponibles", "true");
  const texto = consulta.toString();

  const estaciones = useDatos(pedirEstaciones, "").datos?.estaciones ?? [];
  const nombres = new Map(estaciones.map((e) => [e.id, e.nombre]));
  const { cargando, datos, error } = useDatos(() => pedirVehiculos(texto), texto);

  return (
    <section>
      <h1>Vehículos</h1>
      <form className="vidrio filtros" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="f-tipo">Tipo</label>
          <select id="f-tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Todos</option>
            <option value="BICI">Bici</option>
            <option value="PATINETE">Patinete</option>
          </select>
        </div>
        <div>
          <label htmlFor="f-estacion">Estación</label>
          <select id="f-estacion" value={estacionId} onChange={(e) => setEstacionId(e.target.value)}>
            <option value="">Todas</option>
            {estaciones.map((e) => (
              <option key={e.id} value={e.id}>{e.nombre}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-bateria">Batería ≥</label>
          <input id="f-bateria" type="text" inputMode="numeric" value={bateria} onChange={(e) => setBateria(e.target.value)} />
        </div>
        <div className="casilla">
          <input id="f-solo" type="checkbox" checked={solo} onChange={(e) => setSolo(e.target.checked)} />
          <label htmlFor="f-solo">Solo disponibles</label>
        </div>
      </form>

      {error ? (
        <Aviso code={error} />
      ) : !datos ? (
        <p aria-busy="true">Cargando vehículos</p>
      ) : (
        <div className="vidrio panel" aria-busy={cargando}>
          <h2 id="resultados">Resultados</h2>
          <p className="secundario num">{`${datos.total} ${datos.total === 1 ? "vehículo" : "vehículos"}`}</p>
          <ul className="tarjetas" aria-labelledby="resultados">
            {datos.vehiculos.map((v) => (
              <TarjetaVehiculo key={v.id} v={v} estacion={nombres.get(v.estacionId)} />
            ))}
          </ul>
          {datos.vehiculos.length === 0 && (
            <p className="vacio">Ningún vehículo cumple estos filtros. Prueba a bajar la batería mínima.</p>
          )}
        </div>
      )}
    </section>
  );
}
