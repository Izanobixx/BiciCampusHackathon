import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FilaDocks, describirAnden, type VehiculoDock } from "../../src/estilo/FilaDocks";

const bici = (id: string, estado: VehiculoDock["estado"] = "DISPONIBLE"): VehiculoDock => ({ id, tipo: "BICI", estado });

describe("FilaDocks", () => {
  it("describe el andén en el aria-label del grupo", () => {
    const vehiculos = [bici("B-1"), bici("B-2", "RESERVADO"), bici("B-3", "AVERIADO"), bici("B-4")];
    expect(describirAnden("Acceso Camino de Vera", 16, vehiculos)).toBe(
      "Acceso Camino de Vera: 16 docks, 12 libres, 1 reservado, 1 averiado",
    );
  });

  it("es un grupo con ese nombre y no tiene botones ni elementos de lista", () => {
    render(<FilaDocks nombre="Ágora" capacidad={12} vehiculos={[bici("B-1")]} />);
    expect(screen.getByRole("group", { name: "Ágora: 12 docks, 11 libres, 0 reservados, 0 averiados" })).toBeInTheDocument();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("reparte los docks en filas de 8 como máximo", () => {
    const { container } = render(<FilaDocks nombre="X" capacidad={16} vehiculos={[]} />);
    expect(container.querySelectorAll(".anden-fila")).toHaveLength(2);
    expect(container.querySelectorAll(".dock")).toHaveLength(16);
  });
});
