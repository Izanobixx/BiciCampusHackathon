import { describe, it, expect } from "vitest";
import { docksLibres, semaforo } from "../../src/domain/estaciones";

describe("estaciones (dominio)", () => {
  it("docksLibres con sobrecapacidad devuelve 0 [E1-R2]", () => {
    expect(docksLibres(16, 18)).toBe(0);
  });
  it("semaforo con LLENA y VACIA a la vez gana LLENA [E1-R2]", () => {
    expect(semaforo(0, 0)).toBe("LLENA");
    expect(semaforo(3, 0)).toBe("VACIA");
    expect(semaforo(3, 2)).toBe("NORMAL");
  });
});
