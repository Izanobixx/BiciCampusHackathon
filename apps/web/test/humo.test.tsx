import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";

describe("humo", () => {
  it("muestra el título", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "BiciCampus" })).toBeInTheDocument();
  });
});
