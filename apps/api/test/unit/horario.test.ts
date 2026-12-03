import { describe, expect, it } from "vitest";
import { dentroDeHorario } from "../../src/domain/prestamos.js";

describe("dentroDeHorario en verano (+02:00)", () => {
  it("22:00:00 dentro y 22:00:01 fuera", () => {
    expect(dentroDeHorario(new Date("2026-07-01T22:00:00+02:00"))).toBe(true);
    expect(dentroDeHorario(new Date("2026-07-01T22:00:01+02:00"))).toBe(false);
  });
  it("06:59:59 fuera y 07:00:00 dentro", () => {
    expect(dentroDeHorario(new Date("2026-07-01T06:59:59+02:00"))).toBe(false);
    expect(dentroDeHorario(new Date("2026-07-01T07:00:00+02:00"))).toBe(true);
  });
});
