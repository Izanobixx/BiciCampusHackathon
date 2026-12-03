import type { Vehiculo } from "../api";
import { IconoVehiculo } from "../estilo/FilaDocks";
import { Enlace } from "./comun";

const ESTADO = { DISPONIBLE: "Libre", RESERVADO: "Reservado", AVERIADO: "Averiado", EN_USO: "En uso" } as const;

export function TarjetaVehiculo({ v, estacion }: { v: Vehiculo; estacion?: string }) {
  const id = `veh-${v.id}`;
  return (
    <li className="tarjeta" aria-labelledby={id}>
      <span className={`icono icono-${v.tipo === "BICI" ? "bici" : "patinete"}`}>
        <IconoVehiculo tipo={v.tipo} />
      </span>
      <div className="tarjeta-datos">
        <strong id={id} className="tarjeta-id">{v.id}</strong>
        {(estacion || v.bateria !== null) && (
          <span className="secundario num">
            {[estacion, v.bateria !== null ? `${v.bateria} %` : null].filter(Boolean).join(", ")}
          </span>
        )}
        {v.reservable === false && <span className="etiqueta etiqueta-ambar">No reservable</span>}
      </div>
      <div className="tarjeta-estado">
        {v.bateriaBaja && <span className="pildora estado-bateria-baja">Batería baja</span>}
        <span className={`pildora estado-${v.estado.toLowerCase()}`}>{ESTADO[v.estado]}</span>
      </div>
      <Enlace a={`/vehiculos/${v.id}`} className="enlace" etiqueta={`Ver ficha de ${v.id}`}>Ver ficha</Enlace>
    </li>
  );
}
