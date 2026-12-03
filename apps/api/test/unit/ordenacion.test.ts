import { describe, expect, it } from "vitest";
import { compararIdsNatural, ordenarEstaciones } from "../../src/domain/ordenacion.js";

describe("ordenacion", () => {
  it("B-009 antes que B-010", () => {
    expect(compararIdsNatural("B-009", "B-010")).toBeLessThan(0);
  });
  it("B-060 antes que P-001", () => {
    expect(compararIdsNatural("B-060", "P-001")).toBeLessThan(0);
  });
  it("ids de distinta longitud: ST-2 antes que ST-10", () => {
    expect(compararIdsNatural("ST-2", "ST-10")).toBeLessThan(0);
  });
  it("Acceso antes que Ágora y empate de nombre por id", () => {
    const r = ordenarEstaciones([
      { id: "ST-10", nombre: "Ágora" },
      { id: "ST-01", nombre: "Ágora" },
      { id: "ST-08", nombre: "Acceso" },
    ]);
    expect(r.map((e) => e.id)).toEqual(["ST-08", "ST-01", "ST-10"]);
  });
});
