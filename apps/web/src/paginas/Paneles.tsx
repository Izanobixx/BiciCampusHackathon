import { useState } from "react";
import { desbloquear, devolver, ErrorApi, type Prestamo, type Reserva } from "../api";
import { cronometro, cuentaAtras } from "../formato";
import { useSesion } from "../Sesion";

export const textoAviso = (e: unknown) =>
  e instanceof ErrorApi ? `${e.message} (${e.code})` : "No hemos podido completar la acción. Inténtalo de nuevo.";

export function Aviso409({ texto }: { texto: string | null }) {
  return texto ? (
    <p role="status" className="aviso-error">
      {texto}
    </p>
  ) : null;
}

function PanelReserva({ r, ahora }: { r: Reserva; ahora: number }) {
  const { recargar } = useSesion();
  const [aviso, setAviso] = useState<string | null>(null);
  const total = Date.parse(r.expiraEn) - Date.parse(r.creadaEn);
  const resto = Math.max(0, Date.parse(r.expiraEn) - ahora);
  const fraccion = total > 0 ? Math.min(1, resto / total) : 0;

  async function pulsar() {
    setAviso(null);
    try {
      await desbloquear(r.vehiculoId);
      await recargar(true);
    } catch (e) {
      setAviso(textoAviso(e));
    }
  }

  return (
    <section className="reserva" aria-label="Tu reserva">
      <svg className="anillo" viewBox="0 0 76 76" aria-hidden="true">
        <circle className="anillo-pista" cx="38" cy="38" r="32" />
        <circle className="anillo-trazo" cx="38" cy="38" r="32" pathLength="1" strokeDasharray={`${fraccion} 1`} />
      </svg>
      <span className="cuenta num">{cuentaAtras(r.expiraEn, ahora)}</span>
      <div className="reserva-texto">
        <h2>{`${r.vehiculoId} es tuya`}</h2>
        <p className="secundario">Ve al dock y desbloquéala antes de que se acabe el tiempo.</p>
        <button type="button" className="boton" onClick={pulsar}>
          Desbloquear
        </button>
        <Aviso409 texto={aviso} />
      </div>
    </section>
  );
}

function PanelPrestamo({ p, ahora }: { p: Prestamo; ahora: number }) {
  const { estaciones, recargar, setResumen } = useSesion();
  const [destino, setDestino] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);
  const nombre = (id: string) => estaciones.find((e) => e.id === id)?.nombre ?? id;

  async function pulsar() {
    setAviso(null);
    try {
      const r = await devolver(p.id, destino);
      const n = r.prestamo.minutos ?? r.minutos;
      setResumen(`Has devuelto ${p.vehiculoId} en ${nombre(destino)}. Has usado ${n} ${n === 1 ? "minuto" : "minutos"}.`);
      await recargar();
    } catch (e) {
      setAviso(textoAviso(e));
    }
  }

  return (
    <section className="vidrio panel prestamo" aria-labelledby="prestamo-titulo">
      <h2 id="prestamo-titulo">{`Tu préstamo ${p.codigo}`}</h2>
      <p>{`${p.vehiculoId} · desde ${nombre(p.estacionOrigenId)}`}</p>
      <p className="cronometro num">{cronometro(p.inicio, ahora)}</p>
      <div className="campo">
        <label htmlFor="devolver-en">Devolver en</label>
        <select id="devolver-en" value={destino} onChange={(e) => setDestino(e.target.value)}>
          <option value="">Elige una estación</option>
          {estaciones.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre}
            </option>
          ))}
        </select>
      </div>
      <button type="button" className="boton" disabled={destino === ""} onClick={pulsar}>
        Devolver
      </button>
      <Aviso409 texto={aviso} />
    </section>
  );
}

/** Paneles globales: reserva vigente, préstamo en curso y resumen de la última devolución. */
export function Paneles() {
  const { actual, ahora, resumen } = useSesion();
  return (
    <>
      {resumen && (
        <p role="status" className="vidrio panel resumen-devolucion">
          {resumen}
        </p>
      )}
      {ahora !== null && actual?.tipo === "RESERVA" && ahora < Date.parse(actual.reserva.expiraEn) && (
        <PanelReserva r={actual.reserva} ahora={ahora} />
      )}
      {ahora !== null && actual?.tipo === "PRESTAMO" && <PanelPrestamo p={actual.prestamo} ahora={ahora} />}
    </>
  );
}
