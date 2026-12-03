import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { pedirActual, pedirAhora, pedirEstaciones, type Actual, type Estacion, type Reserva } from "./api";

/** Constante de la web: cada cuántos ms se reconsulta la reserva o el préstamo actual. */
export const REFRESCO_MS = 10_000;

type Sesion = {
  /** Hora de la API en ms (null hasta recibirla). */
  ahora: number | null;
  /** undefined mientras carga. */
  actual: Actual | undefined;
  estaciones: Estacion[];
  /** Vehículo cuya reserva ha caducado y no se ha vuelto a reservar. */
  caducada: string | null;
  resumen: string | null;
  setResumen: (t: string | null) => void;
  /** Reconsulta `actual` y, si `limpiar`, oculta el aviso de reserva caducada. */
  recargar: (limpiar?: boolean) => Promise<void>;
};

const Contexto = createContext<Sesion | null>(null);

export function useSesion(): Sesion {
  const s = useContext(Contexto);
  if (!s) throw new Error("Falta ProveedorSesion");
  return s;
}

export function ProveedorSesion({ ruta, children }: { ruta: string; children: ReactNode }) {
  const [desfase, setDesfase] = useState<number | null>(null);
  const [, setTic] = useState(0);
  const [actual, setActual] = useState<Actual | undefined>(undefined);
  const [estaciones, setEstaciones] = useState<Estacion[]>([]);
  const [caducada, setCaducada] = useState<string | null>(null);
  const [resumen, setResumen] = useState<string | null>(null);
  const contador = useRef(0);
  const vista = useRef<Reserva | null>(null);

  const recargar = useCallback(async (limpiar = false) => {
    const mio = ++contador.current;
    try {
      const a = await pedirActual();
      if (mio === contador.current) setActual(a);
    } catch {
      /* se conserva lo último visto */
    }
    if (limpiar) setCaducada(null);
  }, []);

  useEffect(() => {
    pedirAhora().then((iso) => setDesfase(Date.parse(iso) - Date.now()), () => {});
    pedirEstaciones().then((r) => setEstaciones(r.estaciones), () => {});
    const reloj = setInterval(() => setTic((n) => n + 1), 1000);
    const refresco = setInterval(() => void recargar(), REFRESCO_MS);
    return () => {
      clearInterval(reloj);
      clearInterval(refresco);
    };
  }, [recargar]);

  useEffect(() => void recargar(), [ruta, recargar]);

  const ahora = desfase === null ? null : Date.now() + desfase;

  // Reserva caducada: por la hora, o porque una reconsulta quita la que se mostraba (D-080).
  useEffect(() => {
    if (actual === undefined || ahora === null) return;
    if (actual?.tipo === "RESERVA") {
      vista.current = actual.reserva;
      if (ahora >= Date.parse(actual.reserva.expiraEn)) setCaducada(actual.reserva.vehiculoId);
    } else {
      if (actual === null && vista.current) setCaducada(vista.current.vehiculoId);
      vista.current = null;
    }
  });

  useEffect(() => {
    if (actual) setResumen(null);
  }, [actual]);

  return (
    <Contexto.Provider value={{ ahora, actual, estaciones, caducada, resumen, setResumen, recargar }}>
      {children}
    </Contexto.Provider>
  );
}
