import { describe, expect, it } from "vitest";
import { finDeBono, parsearFechaBono, solapaBono } from "../../src/domain/tarifas.js";

describe("bonos", () => {
  it("parsearFechaBono rechaza fechas inexistentes y formatos raros", () => {
    expect(parsearFechaBono("2026-02-30")).toBeNull();
    expect(parsearFechaBono("2026-2-3")).toBeNull();
    expect(parsearFechaBono(5)).toBeNull();
    expect(parsearFechaBono("2028-02-29")).not.toBeNull();
  });
  it("finDeBono cruza de mes y de año", () => {
    expect(finDeBono("2026-12-01")).toBe("2026-12-30");
    expect(finDeBono("2026-12-15")).toBe("2027-01-13");
    expect(finDeBono("2028-02-01")).toBe("2028-03-01");
  });
  it("solapaBono incluye los extremos", () => {
    const b = [{ inicio: "2026-12-01", fin: "2026-12-30" }];
    expect(solapaBono({ desde: "2026-12-30", hasta: "2027-01-28" }, b)).toBe(true);
    expect(solapaBono({ desde: "2026-12-31", hasta: "2027-01-29" }, b)).toBe(false);
    expect(solapaBono({ desde: "2026-11-02", hasta: "2026-12-01" }, b)).toBe(true);
    expect(solapaBono({ desde: "2026-11-01", hasta: "2026-11-30" }, b)).toBe(false);
  });
});
