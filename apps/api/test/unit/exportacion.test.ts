import { describe, expect, it } from "vitest";
import { construirCsv, formatearFechaLocal, ordenarViajes } from "../../src/domain/exportacion.js";

describe("construirCsv", () => {
  it("escapa ;, comillas y saltos de línea", () => {
    const csv = construirCsv([["a;b", 'c"d', "e\nf", "", "", "", "", "", "", "", ""]]);
    expect(csv.split("\r\n")[1]?.startsWith('"a;b";"c""d";"e\nf";')).toBe(true);
    expect(csv.startsWith("﻿codigo;")).toBe(true);
    expect(csv.endsWith("\r\n")).toBe(true);
  });
});

describe("ordenarViajes", () => {
  it("fin descendente por instante y empate por id descendente", () => {
    const r = ordenarViajes([
      { id: 1, fin: "2026-11-10T12:00:00+01:00" },
      { id: 2, fin: "2026-11-10T11:00:00Z" },
      { id: 3, fin: "2026-11-10T11:00:00Z" },
    ]);
    expect(r.map((x) => x.id)).toEqual([3, 2, 1]);
  });
});

describe("formatearFechaLocal", () => {
  it("convierte +01:00 y Z a hora de Madrid", () => {
    expect(formatearFechaLocal("2026-11-20T12:00:00+01:00")).toBe("2026-11-20T12:00");
    expect(formatearFechaLocal("2026-11-20T11:00:00Z")).toBe("2026-11-20T12:00");
  });
});
