import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FilaDocks, type VehiculoDock } from "../../src/estilo/FilaDocks";

const bici = (id: string): VehiculoDock => ({ id, tipo: "BICI", estado: "DISPONIBLE" });

describe("FilaDocks", () => {
  it("describe la ocupación en el aria-label", () => {
    const vehiculos: VehiculoDock[] = [
      ...["B-1", "B-2", "B-3", "B-4", "B-5"].map(bici),
      { id: "P-1", tipo: "PATINETE", estado: "DISPONIBLE", bateria: 80, bateriaBaja: false },
      { id: "P-2", tipo: "PATINETE", estado: "DISPONIBLE", bateria: 50, bateriaBaja: false },
      { id: "B-6", tipo: "BICI", estado: "AVERIADO" },
    ];
    render(<FilaDocks capacidad={12} vehiculos={vehiculos} />);
    expect(screen.getByRole("img", { name: "8 de 12 docks ocupados: 5 bicis, 2 patinetes, 1 averiado" })).toBeInTheDocument();
  });

  it("marca en ámbar solo el patinete con bateriaBaja", () => {
    const { container } = render(
      <FilaDocks
        capacidad={3}
        vehiculos={[
          { id: "P-1", tipo: "PATINETE", estado: "DISPONIBLE", bateria: 19, bateriaBaja: true },
          { id: "P-2", tipo: "PATINETE", estado: "DISPONIBLE", bateria: 90, bateriaBaja: false },
        ]}
      />,
    );
    expect(container.querySelectorAll(".dock-bateria-baja")).toHaveLength(1);
    expect(container.querySelector(".dock-patinete.dock-bateria-baja")).not.toBeNull();
  });
});
