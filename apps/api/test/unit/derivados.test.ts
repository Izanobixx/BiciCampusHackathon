import { describe, expect, it } from "vitest";
import { bateriaBaja, reservable } from "../../src/domain/vehiculos.js";

const v = (tipo: string, bateria: number | null, estado = "DISPONIBLE") => ({
  id: "X-1",
  tipo,
  estacionId: "ST-01",
  zonaId: null,
  estado,
  bateria,
});

describe("bateriaBaja y reservable", () => {
  it("umbral 19, 20 y 21", () => {
    expect(bateriaBaja(v("PATINETE", 19))).toBe(true);
    expect(bateriaBaja(v("PATINETE", 20))).toBe(false);
    expect(bateriaBaja(v("PATINETE", 21))).toBe(false);
    expect(reservable(v("PATINETE", 19))).toBe(false);
    expect(reservable(v("PATINETE", 20))).toBe(true);
  });

  it("bici sin batería", () => {
    expect(bateriaBaja(v("BICI", null))).toBe(false);
    expect(reservable(v("BICI", null))).toBe(true);
  });

  it("RESERVADO y AVERIADO con batería 19", () => {
    for (const estado of ["RESERVADO", "AVERIADO"]) {
      expect(bateriaBaja(v("PATINETE", 19, estado))).toBe(true);
      expect(reservable(v("PATINETE", 19, estado))).toBe(false);
    }
  });
});
