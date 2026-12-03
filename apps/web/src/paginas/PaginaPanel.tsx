import { useCallback, useEffect, useState } from "react";
import { ErrorApi, pedirIncidencias, pedirPanel, tomarIncidencia, type Incidencia, type Panel } from "../api";
import { diaMes, euros, porcentaje1 } from "../formato";
import { useSesion } from "../Sesion";
import { Aviso409, textoAviso } from "./Paneles";

type Seccion<T> = { datos?: T; error?: ErrorApi };

const TIPOS: Record<string, string> = {
  FRENOS: "Frenos",
  PINCHAZO: "Pinchazo",
  BATERIA: "Batería",
  LUCES: "Luces",
  CADENA: "Cadena",
  OTRO: "Otro",
};

const GENERICO = "No hemos podido cargar los datos. Inténtalo de nuevo.";
const textoError = (e: ErrorApi) => (e.code === "ROL_NO_AUTORIZADO" ? null : GENERICO);

function Indicador({ nombre, valor }: { nombre: string; valor: string }) {
  return (
    <div role="group" aria-label={nombre} className="indicador">
      <span className="secundario">{nombre}</span>
      <span className="indicador-valor num">{valor}</span>
    </div>
  );
}

function PanelFlota({ p }: { p: Panel }) {
  const { ahora } = useSesion();
  const inc = p.incidenciasAbiertas;
  return (
    <section className="vidrio panel" aria-labelledby="panel-flota">
      <h2 id="panel-flota">Panel de flota</h2>
      {ahora !== null && <p className="secundario">{`hoy ${diaMes(ahora)}`}</p>}
      <div className="tarjetas">
        <Indicador nombre="Disponibilidad" valor={porcentaje1(p.disponibilidad)} />
        <Indicador nombre="Viajes hoy" valor={String(p.viajesHoy)} />
        <Indicador nombre="Ingresos" valor={euros(p.ingresosHoy)} />
        <Indicador nombre="Incidencias" valor={`${inc.total} (${inc.grave} ${inc.grave === 1 ? "grave" : "graves"})`} />
      </div>
      <h3 id="top-salidas">Top salidas (7 d)</h3>
      <ol aria-labelledby="top-salidas">
        {p.top3.map((t) => (
          <li key={t.estacionId}>
            <span>{t.nombre}</span> <span className="secundario">{`${t.salidas} salidas`}</span>
          </li>
        ))}
      </ol>
      {p.top3.length === 0 && <p className="vacio">Todavía no hay salidas en los últimos 7 días</p>}
    </section>
  );
}

function ColaOperario({ lista, recargar }: { lista: Incidencia[]; recargar: () => Promise<void> }) {
  const [volando, setVolando] = useState<number | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const filas = lista.filter((i) => i.estado !== "RESUELTA");

  async function tomar(id: number) {
    setAviso(null);
    setVolando(id);
    try {
      await tomarIncidencia(id);
    } catch (e) {
      setAviso(textoAviso(e));
    }
    await recargar();
    setVolando(null);
  }

  return (
    <section className="vidrio panel" aria-labelledby="cola-operario">
      <h2 id="cola-operario">Cola del operario</h2>
      <Aviso409 texto={aviso} />
      {filas.length === 0 ? (
        <p className="vacio">No hay incidencias pendientes. Cuando alguien reporte una, saldrá aquí.</p>
      ) : (
        <ul className="lista-cola">
          {filas.map((i) => (
            <li key={i.id} className="vidrio fila-cola">
              <span className={`pildora ${i.gravedad === "GRAVE" ? "estado-averiado" : "estado-reservado"}`}>{i.gravedad}</span>
              <strong>{i.vehiculoId}</strong>
              <span>{TIPOS[i.tipo] ?? i.tipo}</span>
              <span className="secundario">{`"${i.descripcion}"`}</span>
              <span className="secundario">{i.estado}</span>
              {i.estado === "ABIERTA" && (
                <button type="button" className="boton" disabled={volando === i.id} onClick={() => void tomar(i.id)}>
                  Tomar
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function PaginaPanel() {
  const [panel, setPanel] = useState<Seccion<Panel> | null>(null);
  const [cola, setCola] = useState<Seccion<Incidencia[]> | null>(null);

  const cargarCola = useCallback(async () => {
    try {
      setCola({ datos: (await pedirIncidencias()).incidencias });
    } catch (e) {
      setCola({ error: e as ErrorApi });
    }
  }, []);

  useEffect(() => {
    pedirPanel().then(
      (datos) => setPanel({ datos }),
      (e: ErrorApi) => setPanel({ error: e }),
    );
    void cargarCola();
  }, [cargarCola]);

  if (!panel || !cola) {
    return (
      <section aria-busy="true">
        <p className="vacio">Cargando el panel de flota</p>
      </section>
    );
  }
  if (panel.error?.code === "ROL_NO_AUTORIZADO" && cola.error?.code === "ROL_NO_AUTORIZADO") {
    return (
      <div className="vidrio panel">
        <Aviso409 texto={`${cola.error.message} (ROL_NO_AUTORIZADO)`} />
      </div>
    );
  }
  return (
    <>
      {panel.datos && <PanelFlota p={panel.datos} />}
      {panel.error && textoError(panel.error) && <div className="vidrio panel"><Aviso409 texto={GENERICO} /></div>}
      {cola.datos && <ColaOperario lista={cola.datos} recargar={cargarCola} />}
      {cola.error && textoError(cola.error) && <div className="vidrio panel"><Aviso409 texto={GENERICO} /></div>}
    </>
  );
}
