import { describe, expect, it } from "vitest";
import { estadoAlDevolverLibre } from "../../src/domain/incidencias.js";
import { negocio } from "../../src/domain/negocio.js";
import { cobroLibre } from "../../src/domain/tarifas.js";

describe("cobroLibre [CR1-C5]", () => {
  it("suma el recargo libre al recargo y al total sin tocar el importe", () => {
    const c = cobroLibre({ importeCent: 200, recargoCent: 0, totalCent: 200 }, false);
    expect(c).toEqual({ importeCent: 200, recargoCent: negocio.recargoLibreCent, totalCent: 200 + negocio.recargoLibreCent });
  });
  it("lo suma al recargo por exceso", () => {
    const c = cobroLibre({ recargoCent: negocio.recargoCent, totalCent: negocio.recargoCent }, false);
    expect(c.recargoCent).toBe(negocio.recargoCent + negocio.recargoLibreCent);
  });
  it("no suma nada si el cobro está anulado", () => {
    expect(cobroLibre({ recargoCent: 0, totalCent: 0 }, true)).toEqual({ recargoCent: 0, totalCent: 0 });
  });
});

describe("estadoAlDevolverLibre", () => {
  it("AVERIADO con GRAVE, si no FUERA_DE_ESTACION", () => {
    expect(estadoAlDevolverLibre(1)).toBe("AVERIADO");
    expect(estadoAlDevolverLibre(0)).toBe("FUERA_DE_ESTACION");
  });
});
