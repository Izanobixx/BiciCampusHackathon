import { describe, expect, it } from "vitest";
import { anulaCobro, debeLiberarse, estadoAlDevolver } from "../../src/domain/incidencias.js";

describe("efectos de incidencias", () => {
  it("estadoAlDevolver", () => {
    expect(estadoAlDevolver(1)).toBe("AVERIADO");
    expect(estadoAlDevolver(0)).toBe("DISPONIBLE");
  });
  it("debeLiberarse solo si AVERIADO y sin GRAVE", () => {
    expect(debeLiberarse("AVERIADO", 0)).toBe(true);
    expect(debeLiberarse("AVERIADO", 1)).toBe(false);
    expect(debeLiberarse("EN_USO", 0)).toBe(false);
  });
  it("anulaCobro compara fechas como Date", () => {
    const inicio = new Date("2026-12-01T08:00:00Z");
    expect(anulaCobro([{ creada: "2026-12-01T09:05:00+01:00" }], inicio)).toBe(true);
    expect(anulaCobro([{ creada: "2026-12-01T08:00:00.000Z" }], inicio)).toBe(true);
    expect(anulaCobro([{ creada: "2026-12-01T08:59:00+01:00" }], inicio)).toBe(false);
    expect(anulaCobro([], inicio)).toBe(false);
  });
});
