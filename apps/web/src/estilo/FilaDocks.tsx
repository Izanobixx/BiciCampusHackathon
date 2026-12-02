import type { CSSProperties } from "react";
import "./tokens.css";
import "./FilaDocks.css";

export type VehiculoDock = {
  id: string;
  tipo: "BICI" | "PATINETE";
  estado: "DISPONIBLE" | "AVERIADO" | "RESERVADO" | "EN_USO";
  bateria?: number | null;
  /** La calcula la API (D-013). La web no repite el umbral. */
  bateriaBaja?: boolean;
};

type Props = {
  capacidad: number;
  vehiculos: VehiculoDock[];
  /** Id del vehículo que se está reservando: sale de su dock y queda marcado. */
  reservando?: string;
};

export function describirOcupacion(capacidad: number, vehiculos: VehiculoDock[]): string {
  const ocupados = vehiculos.slice(0, capacidad);
  const averiados = ocupados.filter((v) => v.estado === "AVERIADO").length;
  const bicis = ocupados.filter((v) => v.estado !== "AVERIADO" && v.tipo === "BICI").length;
  const patinetes = ocupados.filter((v) => v.estado !== "AVERIADO" && v.tipo === "PATINETE").length;
  const partes = [
    `${bicis} ${bicis === 1 ? "bici" : "bicis"}`,
    `${patinetes} ${patinetes === 1 ? "patinete" : "patinetes"}`,
  ];
  if (averiados > 0) partes.push(`${averiados} ${averiados === 1 ? "averiado" : "averiados"}`);
  return `${ocupados.length} de ${capacidad} docks ocupados: ${partes.join(", ")}`;
}

function Caja({ clase }: { clase: string }) {
  return (
    <div className={`caja ${clase}`}>
      <span className="cara frente" />
      <span className="cara lado" />
      <span className="cara cima" />
    </div>
  );
}

function Dock({ v, indice, total, reservando }: { v?: VehiculoDock; indice: number; total: number; reservando: boolean }) {
  const clases = ["dock"];
  const estilo = { "--indice": indice, "--total": total } as CSSProperties;
  if (!v) clases.push("dock-libre");
  else if (v.estado === "AVERIADO") clases.push("dock-averiado");
  else {
    clases.push(v.tipo === "BICI" ? "dock-bici" : "dock-patinete");
    if (v.tipo === "PATINETE" && v.bateriaBaja) clases.push("dock-bateria-baja");
  }
  if (reservando) clases.push("dock-reservado", "dock-reservando");
  return (
    <li className={clases.join(" ")} style={estilo}>
      <Caja clase="placa" />
      {v && v.estado !== "AVERIADO" && (
        <div className="caja vehiculo" style={{ "--nivel": `${v.bateria ?? 0}%` } as CSSProperties}>
          <span className="cara frente">{v.tipo === "PATINETE" && <span className="nivel" />}</span>
          <span className="cara lado" />
          <span className="cara cima" />
        </div>
      )}
      {v && v.estado === "AVERIADO" && <span className="franja" />}
    </li>
  );
}

export function FilaDocks({ capacidad, vehiculos, reservando }: Props) {
  const aria = describirOcupacion(capacidad, vehiculos) + (reservando ? `, ${reservando} reservado` : "");
  return (
    <ul className="fila-docks entrada" role="img" aria-label={aria}>
      {Array.from({ length: capacidad }, (_, i) => (
        <Dock key={i} v={vehiculos[i]} indice={i} total={capacidad} reservando={!!reservando && vehiculos[i]?.id === reservando} />
      ))}
    </ul>
  );
}
