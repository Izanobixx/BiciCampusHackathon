import { describe, expect, it } from "vitest";
import request from "supertest";
import { nuevaApp } from "../../src/arnes";

const U = { "X-Usuario": "u1" };

describe("GET /api/vehiculos/:id", () => {
  it("devuelve la ficha con marcas y reservaMin", async () => {
    const { app } = nuevaApp();
    const r = await request(app).get("/api/vehiculos/P-004").set(U);
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ id: "P-004", tipo: "PATINETE", reservadoPor: null, reservaMin: 10 });
  });
  it("422 antes que 404 y 404 si no existe", async () => {
    const { app } = nuevaApp();
    expect((await request(app).get("/api/vehiculos/XX").set(U)).status).toBe(422);
    expect((await request(app).get("/api/vehiculos/P-004")).status).toBe(422);
    expect((await request(app).get("/api/vehiculos/P-999").set(U)).status).toBe(404);
  });
});

describe("GET /api/prestamos/actual", () => {
  it("null, reserva y préstamo", async () => {
    const { app, db } = nuevaApp();
    expect((await request(app).get("/api/prestamos/actual").set(U)).body).toBeNull();
    expect((await request(app).get("/api/prestamos/actual")).status).toBe(422);
    await request(app).post("/api/vehiculos/P-004/reservar").set(U);
    const r = await request(app).get("/api/prestamos/actual").set(U);
    expect(r.body.tipo).toBe("RESERVA");
    expect(r.body.reserva.vehiculoId).toBe("P-004");
    await request(app).post("/api/vehiculos/P-004/desbloquear").set(U);
    const p = await request(app).get("/api/prestamos/actual").set(U);
    expect(p.body.tipo).toBe("PRESTAMO");
    expect(p.body.prestamo.vehiculoId).toBe("P-004");
    expect(db).toBeTruthy();
  });
});
