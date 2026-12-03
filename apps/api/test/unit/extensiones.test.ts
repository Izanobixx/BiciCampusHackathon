import { describe, expect, it } from "vitest";
import { estadoAlDevolver, politicaBloqueo } from "../../src/domain/extensiones.js";

const now = new Date("2026-12-01T08:10:00Z");

describe("extensiones", () => {
  it("politicaBloqueo sin dos excesos distintos no bloquea", () => {
    expect(politicaBloqueo([now, now, now], now)).toEqual({ bloqueado: false, hasta: null });
  });
  it("estadoAlDevolver devuelve DISPONIBLE", () => {
    expect(estadoAlDevolver({}, 3)).toBe("DISPONIBLE");
  });
});
