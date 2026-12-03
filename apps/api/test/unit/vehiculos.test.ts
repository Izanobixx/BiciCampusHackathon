import { describe, expect, it } from "vitest";
import { filtrarVehiculos } from "../../src/domain/vehiculos.js";

const v = (id: string, tipo: string, bateria: number | null, estado = "DISPONIBLE") => ({
  id,
  tipo,
  estacionId: "ST-01",
  zonaId: null,
  estado,
  bateria,
});
const lista = [v("B-1", "BICI", null), v("P-19", "PATINETE", 19), v("P-20", "PATINETE", 20), v("P-21", "PATINETE", 21)];
const ids = (bm: number) => filtrarVehiculos(lista, { bateriaMin: bm }).map((x) => x.id);

describe("filtrarVehiculos", () => {
  it("bateriaMin es inclusivo", () => {
    expect(ids(19)).toEqual(["P-19", "P-20", "P-21"]);
    expect(ids(20)).toEqual(["P-20", "P-21"]);
    expect(ids(21)).toEqual(["P-21"]);
  });
  it("bateriaMin 0 y 100 excluyen bicis", () => {
    expect(ids(0)).toEqual(["P-19", "P-20", "P-21"]);
    expect(ids(100)).toEqual([]);
  });
  it("soloDisponibles deja solo DISPONIBLE", () => {
    const l = [v("P-1", "PATINETE", 50, "RESERVADO"), v("P-2", "PATINETE", 50)];
    expect(filtrarVehiculos(l, { soloDisponibles: true }).map((x) => x.id)).toEqual(["P-2"]);
  });
});
