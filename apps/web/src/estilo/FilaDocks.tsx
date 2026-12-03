import type { CSSProperties, PointerEvent } from "react";
import "./tokens.css";
import "./FilaDocks.css";

export type VehiculoDock = {
  id: string;
  tipo: "BICI" | "PATINETE";
  estado: "DISPONIBLE" | "AVERIADO" | "RESERVADO" | "EN_USO";
  bateriaBaja?: boolean;
};

type Props = {
  nombre: string;
  capacidad: number;
  vehiculos: VehiculoDock[];
};

const POR_FILA = 8;

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** Resumen para lectores de pantalla: "Ágora: 16 docks, 6 libres, 0 reservados, 1 averiado". */
export function describirAnden(nombre: string, capacidad: number, vehiculos: VehiculoDock[]): string {
  const reservados = vehiculos.filter((v) => v.estado === "RESERVADO").length;
  const averiados = vehiculos.filter((v) => v.estado === "AVERIADO").length;
  const libres = Math.max(capacidad - vehiculos.length, 0);
  return `${nombre}: ${capacidad} docks, ${plural(libres, "libre", "libres")}, ${plural(reservados, "reservado", "reservados")}, ${plural(averiados, "averiado", "averiados")}`;
}

export function IconoVehiculo({ tipo }: { tipo: "BICI" | "PATINETE" }) {
  const bici = tipo === "BICI";
  return (
    <svg viewBox="0 0 30 48" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="15" cy={bici ? 10 : 6} r={bici ? 7 : 4} />
      <circle cx="15" cy={bici ? 38 : 42} r={bici ? 7 : 4} />
      <path d={bici ? "M15 10v28M9 22h12" : "M15 10v28M8 26h14"} />
    </svg>
  );
}

function Caja({ clase, hijos }: { clase: string; hijos?: React.ReactNode }) {
  return (
    <div className={`caja ${clase}`}>
      <i className="cara tapa">{hijos}</i>
      <i className="cara frente" />
      <i className="cara lado" />
    </div>
  );
}

function Dock({ numero, v }: { numero: number; v?: VehiculoDock }) {
  const luz = !v ? "apagada" : v.estado === "AVERIADO" ? "averiado" : v.estado === "RESERVADO" ? "reservado" : v.estado === "DISPONIBLE" ? (v.bateriaBaja ? "bateria-baja" : "libre") : "apagada";
  const color = v ? (v.estado === "AVERIADO" ? "averiado" : v.estado === "RESERVADO" ? "reservado" : v.tipo === "BICI" ? "bici" : "patinete") : "";
  return (
    <div className="dock">
      <Caja clase="base" hijos={<b className={`luz luz-${luz}`} />} />
      {v && <Caja clase={`vehiculo ${color}`} hijos={<IconoVehiculo tipo={v.tipo} />} />}
      <span className="dock-numero num">{numero}</span>
    </div>
  );
}

export function FilaDocks({ nombre, capacidad, vehiculos }: Props) {
  const filas: number[][] = [];
  for (let i = 0; i < capacidad; i += POR_FILA) {
    filas.push(Array.from({ length: Math.min(POR_FILA, capacidad - i) }, (_, j) => i + j));
  }
  const girar = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const giro = ((e.clientX - r.left) / r.width - 0.5) * 10;
    e.currentTarget.style.setProperty("--giro", `${giro}deg`);
  };
  return (
    <div
      className="escena"
      onPointerMove={girar}
      onPointerLeave={(e) => e.currentTarget.style.removeProperty("--giro")}
    >
      <div className={`anden filas-${filas.length}`} role="group" aria-label={describirAnden(nombre, capacidad, vehiculos)}>
        {filas.map((fila) => (
          <div className="anden-fila" key={fila[0]} style={{ "--n": fila.length } as CSSProperties}>
            {fila.map((i) => (
              <Dock key={i} numero={i + 1} v={vehiculos[i]} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
