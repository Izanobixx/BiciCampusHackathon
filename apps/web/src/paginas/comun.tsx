import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ErrorApi } from "../api";
import "./paginas.css";

/** Navega sin recargar: pushState y aviso a App por popstate. */
export function navegar(ruta: string) {
  history.pushState({}, "", ruta);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function Enlace({ a, className, actual, etiqueta, children }: { a: string; className?: string; actual?: boolean; etiqueta?: string; children: ReactNode }) {
  const pulsar = (e: MouseEvent) => {
    e.preventDefault();
    navegar(a);
  };
  return (
    <a href={a} className={className} aria-label={etiqueta} aria-current={actual ? "page" : undefined} onClick={pulsar}>
      {children}
    </a>
  );
}

type Carga<T> = { cargando: boolean; datos?: T; error?: string };

/** Carga datos al cambiar `clave`; un contador descarta las respuestas viejas. */
export function useDatos<T>(cargar: () => Promise<T>, clave: string): Carga<T> {
  const [estado, setEstado] = useState<Carga<T>>({ cargando: true });
  const contador = useRef(0);
  useEffect(() => {
    const mio = ++contador.current;
    setEstado((e) => ({ cargando: true, datos: e.datos }));
    cargar().then(
      (datos) => mio === contador.current && setEstado({ cargando: false, datos }),
      (e: ErrorApi) => mio === contador.current && setEstado({ cargando: false, error: e.code }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);
  return estado;
}

const AVISOS: Record<string, string> = {
  NO_ENCONTRADO: "Esa estación no existe o está cerrada. Elige otra del listado.",
  PARAMETRO_INVALIDO: "Algún filtro no es válido. La batería va de 0 a 100.",
};

export function Aviso({ code, mensaje, children }: { code: string; mensaje?: string; children?: ReactNode }) {
  return (
    <div className="aviso vidrio">
      <p role="status">{mensaje ?? AVISOS[code] ?? "No hemos podido cargar los datos. Inténtalo de nuevo."}</p>
      {children}
    </div>
  );
}
