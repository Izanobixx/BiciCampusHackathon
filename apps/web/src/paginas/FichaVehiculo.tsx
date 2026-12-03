import { useState } from "react";
import { desbloquear, pedirVehiculo, reservar } from "../api";
import { useSesion } from "../Sesion";
import { Aviso, Enlace, useDatos } from "./comun";
import { Aviso409, textoAviso } from "./Paneles";

export function FichaVehiculo({ id }: { id: string }) {
  const { actual, ahora, estaciones, caducada, recargar } = useSesion();
  const [version, setVersion] = useState(0);
  const [aviso, setAviso] = useState<string | null>(null);
  const { datos: v, error } = useDatos(() => pedirVehiculo(id), `${id}|${JSON.stringify(actual)}|${version}`);

  if (error === "NO_ENCONTRADO") {
    return (
      <Aviso code="NO_ENCONTRADO" mensaje="Ese vehículo no existe. Elige otro de la búsqueda.">
        <Enlace a="/vehiculos" className="enlace">Ver vehículos</Enlace>
      </Aviso>
    );
  }
  if (error) return <Aviso code={error} />;
  if (!v || actual === undefined || ahora === null) return <p aria-busy="true">Cargando vehículo</p>;

  const reserva = actual?.tipo === "RESERVA" ? actual.reserva : null;
  const vigente = reserva !== null && ahora < Date.parse(reserva.expiraEn);
  const propiaCaducada = reserva !== null && !vigente && reserva.vehiculoId === v.id;
  const bateriaBaja = v.estado === "DISPONIBLE" && v.bateriaBaja;
  const libre = v.estado === "DISPONIBLE" && !bateriaBaja;

  let puedeReservar: boolean;
  let puedeDesbloquear: boolean;
  if (actual?.tipo === "PRESTAMO" || (vigente && reserva.vehiculoId !== v.id)) {
    puedeReservar = puedeDesbloquear = false;
  } else if (vigente) {
    puedeReservar = false;
    puedeDesbloquear = true;
  } else {
    puedeReservar = libre || propiaCaducada;
    puedeDesbloquear = libre;
  }

  async function actuar(accion: typeof reservar | typeof desbloquear) {
    setAviso(null);
    try {
      await accion(id);
      await recargar(true);
    } catch (e) {
      setAviso(textoAviso(e));
    }
    setVersion((n) => n + 1);
  }

  const estacion = v.estacionId ? (estaciones.find((e) => e.id === v.estacionId)?.nombre ?? v.estacionId) : null;
  const cabecera = [v.id, v.tipo === "BICI" ? "Bici" : "Patinete", estacion, v.bateria !== null ? `batería ${v.bateria} %` : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <section aria-labelledby="ficha-titulo">
      <h1 id="ficha-titulo">{`Ficha de ${v.id}`}</h1>
      <div className="vidrio panel">
        <h2 className="num">{cabecera}</h2>
        <p className={`pildora estado-${v.estado.toLowerCase()}`}>{`● ${v.estado}`}</p>
        {bateriaBaja && <Aviso409 texto="Este patinete no tiene batería suficiente (BATERIA_INSUFICIENTE)" />}
        {caducada === v.id && <Aviso409 texto="Tu reserva ha caducado (RESERVA_CADUCADA)" />}
        <Aviso409 texto={aviso} />
        <div className="acciones">
          <button type="button" className="boton" disabled={!puedeReservar} onClick={() => actuar(reservar)}>
            {`Reservar ${v.reservaMin} min`}
          </button>
          <button type="button" className="boton" disabled={!puedeDesbloquear} onClick={() => actuar(desbloquear)}>
            Desbloquear
          </button>
        </div>
      </div>
    </section>
  );
}
