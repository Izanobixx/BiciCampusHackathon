import { describe, expect, it } from "vitest";
import { calcularImporte, estadoAlDevolver, politicaBloqueo } from "../../src/domain/extensiones.js";

const now = new Date("2026-12-01T08:10:00Z");

describe("extensiones por defecto", () => {
  it("politicaBloqueo no bloquea", () => {
    expect(politicaBloqueo([now, now, now], now)).toEqual({ bloqueado: false, hasta: null });
  });
  it("calcularImporte devuelve 0 y 0", () => {
    expect(calcularImporte({}, {}, now)).toEqual({ importeCent: 0, recargoCent: 0 });
  });
  it("estadoAlDevolver devuelve DISPONIBLE", () => {
    expect(estadoAlDevolver({}, 3)).toBe("DISPONIBLE");
  });
});
